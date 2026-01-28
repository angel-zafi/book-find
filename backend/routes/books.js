import express from "express";
import path from "path";
import multer from "multer";
import fs from "fs";

// models
import Book from "../models/Book.js";
import Author from "../models/Author.js";
import BookGenre from "../models/BookGenre.js";
import GenreMaster from "../models/GenreMaster.js";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";

import { enrichBook } from "../utils/enrichBook.js";

const router = express.Router();

const UPLOAD_DIR = "uploads";
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// picture upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname || "");
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype?.startsWith("image/")) {
            return cb(new Error("Only image uploads are allowed"));
        }
        cb(null, true);
    },
});

function parseLocation(raw) {
    if (!raw) return null;

    if (typeof raw === "string") {
        try {
            return JSON.parse(raw);
        } catch {
            return null;
        }
    }

    return raw;
}

function normalizeLocation(raw) {
    const loc = parseLocation(raw);
    if (!loc?.level || !loc?.shelf) return null;

    return {
        level: Number(loc.level),
        shelf: String(loc.shelf).trim(),
    };
}

function parseGenres(raw) {
    if (typeof raw !== "string") return [];

    const trimmed = raw.trim();
    if (!trimmed) return [];

    try {
        if (trimmed.startsWith("[")) {
            return JSON.parse(trimmed)
                .map((g) => String(g).trim())
                .filter(Boolean);
        }
    } catch {
        // fall through to csv parsing
    }

    return trimmed
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);
}

function dedupe(list) {
    return [...new Set(list)];
}

async function getOrCreateAuthorByName(author_name) {
    const clean = String(author_name || "").trim();
    if (!clean) return null;

    const existing = await Author.findOne({ author_name: clean }).lean();
    if (existing) return existing;

    const author_id = `AU${Date.now()}`;
    const created = await Author.create({ author_id, author_name: clean });
    return created;
}

async function replaceGenresForBook(book_id, genreIds) {
    await BookGenre.deleteMany({ book_id });

    if (!genreIds.length) return;

    const masters = await GenreMaster.find({ genre_id: { $in: genreIds } })
        .select("genre_id")
        .lean();

    const valid = new Set(masters.map((g) => g.genre_id));
    const cleaned = genreIds.filter((id) => valid.has(id));

    if (!cleaned.length) return;

    const docs = cleaned.map((genre_id) => ({
        book_id,
        genre_id,
    }));

    await BookGenre.insertMany(docs, { ordered: false });
}

// POST /books
router.post("/", upload.single("cover"), async (req, res) => {
    try {
        const { book_id, title, description, author_name, language } = req.body;

        if (!book_id || !title || !description || !author_name) {
            return res.status(400).json({
                message: "book_id, title, description, and author_name are required",
            });
        }

        const location = normalizeLocation(req.body.location);
        if (!location) {
            return res.status(400).json({
                message: "location.level and location.shelf are required",
            });
        }

        const exists = await Book.findOne({ book_id: book_id.trim() }).lean();
        if (exists) {
            return res.status(409).json({ message: "book_id already exists !" });
        }

        const author = await getOrCreateAuthorByName(author_name);
        if (!author) {
            return res.status(400).json({ message: "author_name is invalid" });
        }

        const cover_url = req.file ? `/uploads/${req.file.filename}` : undefined;

        const createdBook = await Book.create({
            book_id: book_id.trim(),
            author_id: author.author_id,
            title: title.trim(),
            description,
            language: (language || "English").trim(),
            bookmark: false,
            location,
            ...(cover_url ? { cover_url } : {}),
        });

        const copies_count = Math.max(Number(req.body.copies_count || 1), 1);

        const copyDocs = Array.from({ length: copies_count }, (_, i) => {
            const index = String(i + 1).padStart(2, "0");
            return {
                copy_id: `${createdBook.book_id}-C${index}`,
                book_id: createdBook.book_id,
                barcode: `${createdBook.book_id}-BC${index}`,
            };
        });

        await BookCopy.insertMany(copyDocs);

        let genreIds = dedupe(parseGenres(req.body.genres));
        if (genreIds.length) {
            await replaceGenresForBook(createdBook.book_id, genreIds);
        }

        const enriched = await enrichBook(createdBook.toObject ? createdBook.toObject() : createdBook);

        return res.status(201).json({
            book: enriched,
            author,
            genres: genreIds,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: err.message || "Server error" });
    }
});

// GET /books/homepage
router.get("/homepage", async (req, res) => {
    try {
        const books = await Book.find().sort({ book_id: 1 }).lean();
        const enriched = await Promise.all(books.map(enrichBook));
        return res.json(enriched);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// GET /books/:book_id
router.get("/:book_id", async (req, res) => {
    try {
        const { book_id } = req.params;

        const book = await Book.findOne({ book_id }).lean();
        if (!book) return res.status(404).json({ message: "Book not found" });

        const enriched = await enrichBook(book);
        return res.json(enriched);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// PUT /books/:book_id
router.put("/:book_id", upload.single("cover"), async (req, res) => {
    try {
        const { book_id } = req.params;

        const updates = {};

        if (req.body.author_id) updates.author_id = String(req.body.author_id).trim();
        if (req.body.title) updates.title = String(req.body.title).trim();
        if (req.body.description !== undefined) updates.description = req.body.description;
        if (req.body.language) updates.language = String(req.body.language).trim();

        const location = normalizeLocation(req.body.location);
        if (req.body.location !== undefined) {
            if (!location) {
                return res.status(400).json({
                    message: "location.level and location.shelf are required",
                });
            }
            updates.location = location;
        }

        if (req.file) {
            updates.cover_url = `/uploads/${req.file.filename}`;
        }

        const updated = await Book.findOneAndUpdate(
            { book_id },
            { $set: updates },
            { new: true }
        ).lean();

        if (!updated) return res.status(404).json({ message: "Book not found" });

        const genreList = dedupe(parseGenres(req.body.genres));
        await replaceGenresForBook(book_id, genreList);

        const enriched = await enrichBook(updated);

        return res.json({
            ...enriched,
            genres: genreList,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: err.message || "Server error" });
    }
});

// DELETE /books/:book_id
router.delete("/:book_id", async (req, res) => {
    try {
        const { book_id } = req.params;

        const deleted = await Book.findOneAndDelete({ book_id }).lean();
        if (!deleted) return res.status(404).json({ message: "Book not found" });

        await Promise.all([
            BookGenre.deleteMany({ book_id }),
            BookCopy.deleteMany({ book_id }),
            Reservation.deleteMany({ book_id }),
        ]);

        return res.json({
            message: "Book deleted successfully",
            book_id,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to delete book" });
    }
});

// PATCH /books/:book_id/bookmark
router.patch("/:book_id/bookmark", async (req, res) => {
    try {
        const { book_id } = req.params;

        const book = await Book.findOne({ book_id });
        if (!book) return res.status(404).json({ message: "Book not found" });

        book.bookmark = !book.bookmark;
        await book.save();

        return res.json({ book_id, bookmark: book.bookmark });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

export default router;