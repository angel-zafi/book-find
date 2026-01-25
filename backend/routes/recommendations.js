import express from "express";
import OpenAI from "openai";

import Book from "../models/Book.js";
import UserEvent from "../models/UserEvent.js";

import { enrichBook } from "../utils/enrichBook.js";

const router = express.Router();

function getOpenAIClient() {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return null;
    return new OpenAI({ apiKey: key });
}

function buildSignals(events) {
    const signals = {
        viewed: [],
        bookmarked: [],
        reserved: [],
        searches: [],
    };

    for (const e of events) {
        const p = e.payload || {};

        if (e.type === "VIEW_BOOK" && p.book_id) signals.viewed.push(p.book_id);
        if (e.type === "BOOKMARK_BOOK" && p.book_id) signals.bookmarked.push(p.book_id);
        if (e.type === "RESERVE_BOOK" && p.book_id) signals.reserved.push(p.book_id);

        if (e.type === "SEARCH" && p.query) signals.searches.push(p.query);

        // optional: treat genre clicks like search intent
        if (e.type === "CLICK_GENRE" && p.genre) signals.searches.push(p.genre);
    }

    return signals;
}

router.get("/", async (req, res) => {
    try {
        const { user_id, session_id } = req.query;

        if (!user_id && !session_id) {
            return res.status(400).json({ error: "Provide user_id or session_id" });
        }

        const openai = getOpenAIClient();
        if (!openai) {
            return res.status(500).json({ error: "OPENAI_API_KEY is missing on the server" });
        }

        const match = user_id ? { user_id } : { session_id };

        // 1) recent events → signals
        const events = await UserEvent.find(match)
            .sort({ ts: -1 })
            .limit(50)
            .lean();

        const signals = buildSignals(events);

        // 2) candidates (exclude seen)
        const seen = new Set([
            ...signals.viewed,
            ...signals.bookmarked,
            ...signals.reserved,
        ]);

        const candidates = await Book.find({ book_id: { $nin: [...seen] } })
            .sort({ createdAt: -1 })
            .limit(60)
            .lean();

        if (candidates.length === 0) {
            return res.json({
                strategy: "openai_ranker",
                recommendations: [],
                reasoning: "No candidate books available to recommend.",
            });
        }

        // 3) JSON schema
        const jsonSchema = {
            name: "ranked_recommendations",
            strict: true,
            schema: {
                type: "object",
                additionalProperties: false,
                properties: {
                    ranked_book_ids: {
                        type: "array",
                        items: { type: "string" },
                        minItems: 1,
                        maxItems: 12,
                    },
                    reasoning: { type: "string" },
                },
                required: ["ranked_book_ids", "reasoning"],
            },
        };

        const prompt = {
            signals,
            candidates: candidates.map((b) => ({
                book_id: b.book_id,
                title: b.title,
                description: b.description,
                author_id: b.author_id,
                language: b.language,
                genres: b.genres || [],
                location: b.location,
            })),
        };

        const completion = await openai.chat.completions.create({
            model: "gpt-4.1-mini",
            messages: [
                {
                    role: "system",
                    content:
                        "You are a recommendation engine for a library app. Rank candidate books for the user using their signals. Only recommend from the provided candidates. Return JSON only.",
                },
                { role: "user", content: JSON.stringify(prompt) },
            ],
            response_format: {
                type: "json_schema",
                json_schema: jsonSchema,
            },
        });

        const raw = completion.choices?.[0]?.message?.content || "{}";

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch {
            return res.status(500).json({
                error: "AI recommendations failed",
                details: "OpenAI returned invalid JSON",
            });
        }

        // 4) fetch ranked books in order
        const idOrder = Array.isArray(parsed.ranked_book_ids) ? parsed.ranked_book_ids : [];

        const books = await Book.find({ book_id: { $in: idOrder } }).lean();
        const byId = new Map(books.map((b) => [b.book_id, b]));
        const ordered = idOrder.map((id) => byId.get(id)).filter(Boolean);

        // 5) enrich so frontend BookCard always has authorName / copies
        const enrichedOrdered = await Promise.all(ordered.map(enrichBook));

        return res.json({
            strategy: "openai_ranker",
            recommendations: enrichedOrdered,
            reasoning: parsed.reasoning || "",
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "AI recommendations failed",
            details: err?.message || String(err),
        });
    }
});

export default router;
