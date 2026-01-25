import express from "express";
import Genre from "../models/Genre.js";
import { requireLibrarian } from "../middleware/requireLibrarian.js";

const router = express.Router();

function cleanString(v) {
    return String(v || "").trim();
}

function dedupe(list) {
    return [...new Set(list)];
}

// ==============================
// PUBLIC (optional)
// ==============================

// GET /genres/unique
// Useful for filter UI (anyone can see genre names)
router.get("/unique", async (req, res) => {
    try {
        const names = await Genre.distinct("genre_name");
        return res.json(names.sort());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// ==============================
// LIBRARIAN ONLY
// ==============================

// GET /genres  (all genre docs)
router.get("/", requireLibrarian, async (req, res) => {
    try {
        const genres = await Genre.find().sort({ book_id: 1, genre_name: 1 }).lean();
        return res.json(genres);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// GET /genres/by-book/:book_id
router.get("/by-book/:book_id", requireLibrarian, async (req, res) => {
    try {
        const { book_id } = req.params;

        const genres = await Genre.find({ book_id: cleanString(book_id) })
            .sort({ genre_name: 1 })
            .lean();

        return res.json(genres);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// PUT /genres/by-book/:book_id
// Replace all genres for a book (recommended)
router.put("/by-book/:book_id", requireLibrarian, async (req, res) => {
    try {
        const { book_id } = req.params;
        const cleanBookId = cleanString(book_id);

        const incoming = req.body.genres;

        if (!Array.isArray(incoming)) {
            return res.status(400).json({ message: "genres must be an array" });
        }

        const genreNames = dedupe(
            incoming.map((g) => cleanString(g)).filter(Boolean)
        );

        await Genre.deleteMany({ book_id: cleanBookId });

        if (genreNames.length) {
            const now = Date.now();

            const docs = genreNames.map((genre_name, idx) => ({
                genre_id: `GN${now}${idx}`,
                genre_name,
                book_id: cleanBookId,
            }));

            await Genre.insertMany(docs, { ordered: false });
        }

        return res.json({ book_id: cleanBookId, genres: genreNames });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: err.message || "Server error" });
    }
});

export default router;
