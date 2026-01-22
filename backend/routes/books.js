import express from "express";
import path from "path";
import multer from "multer";
import fs from "fs";

// models
import Book from "../models/Book.js";
import Author from "../models/Author.js";
import Genre from "../models/Genre.js";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";

const router = express.Router();

// picture
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads"),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname || "");
        cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
    fileFilter: (req, file, cb) => {
        if (!file.mimetype?.startsWith("image/")) {
            return cb(new Error("Only image uploads are allowed"));
        }
        cb(null, true);
    },
});

const UPLOAD_DIR = "uploads";
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}


function parseLocation(location) {
    if (!location) return null;
    if (typeof location === "string") {
        try {
            return JSON.parse(location);
        } catch {
            return null;
        }
    }
    return location;
}

function validateBookBody(body) {
    const { book_id, author_id, title, description } = body;

    if (!book_id || !author_id || !title || !description) {
        return { ok: false, status: 400, message: "book_id, author_id, title, and description are required !" };
    }

    const parsedLocation = parseLocation(body.location);
    if (!parsedLocation?.level || !parsedLocation?.shelf) {
        return { ok: false, status: 400, message: "location.level and location.shelf are required !" };
    }

    return { ok: true, parsedLocation };
}

async function createBookFromBody(body, file) {
    const { book_id, author_id, title, description, language, bookmark } = body;
    const { parsedLocation } = validateBookBody(body);

    const exists = await Book.findOne({ book_id: book_id.trim() });
    if (exists) return { ok: false, status: 409, message: "book_id already exists !" };

    const cover_url = file ? `/uploads/${file.filename}` : "";

    const created = await Book.create({
        book_id: book_id.trim(),
        author_id: author_id.trim(),
        title: title.trim(),
        description,
        language: (language || "English").trim(),
        bookmark: typeof bookmark === "boolean" ? bookmark : false,
        location: {
            level: Number(parsedLocation.level),
            shelf: String(parsedLocation.shelf).trim(),
        },
        ...(cover_url ? { cover_url } : {}),
    });

    return { ok: true, created };
}

async function enrichBook(book) {
    const [author, genres, copies, reservations] = await Promise.all([
        Author.findOne({ author_id: book.author_id }).lean(),
        Genre.find({ book_id: book.book_id }).lean(),
        BookCopy.find({ book_id: book.book_id }).lean(),
        Reservation.find({
            book_id: book.book_id,
            return_date: { $in: [null, undefined] },
        }).lean(),
    ]);

    const genreNames = genres.map((g) => g.genre_name);
    const totalCopies = copies.length;

    const borrowedCopyIds = new Set(reservations.map((r) => r.copy_id));
    const availableCopies = Math.max(totalCopies - borrowedCopyIds.size, 0);

    return {
        ...book,
        authorName: author ? author.author_name : "Unknown author",
        genres: genreNames,
        totalCopies,
        availableCopies,
    };
}




// POST /books
router.post("/", upload.single("cover"), async (req, res) => {
    try {
        const { book_id, title, description, author_name, language, bookmark, genres } = req.body;

        const parsedLocation =
        typeof req.body.location === "string"
            ? JSON.parse(req.body.location)
            : req.body.location;

        if (!book_id || !title || !description || !author_name) {
            return res.status(400).json({
                message: "book_id, title, description, and author_name are required",
            });
        }

        if (!parsedLocation?.level || !parsedLocation?.shelf) {
            return res.status(400).json({
                message: "location.level and location.shelf are required",
            });
        }

        const exists = await Book.findOne({ book_id: book_id.trim() });
        if (exists) return res.status(409).json({ message: "book_id already exists !" });

        const cleanAuthorName = author_name.trim();
        let author = await Author.findOne({ author_name: cleanAuthorName }).lean();

        if (!author) {
            const author_id = `AU${Date.now()}`;
            author = await Author.create({
                author_id,
                author_name: cleanAuthorName,
            });
        }

        const cover_url = req.file ? `/uploads/${req.file.filename}` : "";

        const createdBook = await Book.create({
            book_id: book_id.trim(),
            author_id: author.author_id,
            title: title.trim(),
            description,
            language: (language || "English").trim(),
            bookmark: typeof bookmark === "boolean" ? bookmark : false,
            location: {
                level: Number(parsedLocation.level),
                shelf: String(parsedLocation.shelf).trim(),
            },
            cover_url,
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

        let genreList = [];
        if (typeof genres === "string" && genres.trim()) {
            const trimmed = genres.trim();
            if (trimmed.startsWith("[")) {
                genreList = JSON.parse(trimmed).map((g) => String(g).trim()).filter(Boolean);
            } else {
                genreList = trimmed.split(",").map((g) => g.trim()).filter(Boolean);
            }
        }

        if (genreList.length) {
        const now = Date.now();
        const genreDocs = genreList.map((genre_name, idx) => ({
            genre_id: `GN${now}${idx}`,
            genre_name,
            book_id: createdBook.book_id,
        }));

        await Genre.insertMany(genreDocs, { ordered: false });
        }

        return res.status(201).json({
            book: createdBook,
            author,
            genres: genreList,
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
        res.json(enriched);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /books/:book_id
router.get("/:book_id", async (req, res) => {
    try {
        const { book_id } = req.params;

        const book = await Book.findOne({ book_id }).lean();
        if (!book) return res.status(404).json({ message: "Book not found" });

        const enriched = await enrichBook(book);
        res.json(enriched);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});



// PUT /:bookId
router.put("/:book_id", upload.single("cover"), async (req, res) => {
    try {
        const { book_id } = req.params;

        // location may come as JSON string
        const parsedLocation =
        typeof req.body.location === "string"
            ? JSON.parse(req.body.location)
            : req.body.location;

        // build updates
        const updates = {
        author_id: req.body.author_id?.trim(),
        title: req.body.title?.trim(),
        description: req.body.description,
        language: req.body.language?.trim(),
        location: parsedLocation
            ? {
                level: Number(parsedLocation.level),
                shelf: String(parsedLocation.shelf).trim(),
            }
            : undefined,
        };

        // remove undefined keys
        Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);

        // new cover
        if (req.file) {
        updates.cover_url = `/uploads/${req.file.filename}`;
        }

        const updated = await Book.findOneAndUpdate(
        { book_id },
        { $set: updates },
        { new: true }
        ).lean();

        if (!updated) return res.status(404).json({ message: "Book not found" });

        const { genres } = req.body;
        let genreList = [];

        if (typeof genres === "string" && genres.trim()) {
        const trimmed = genres.trim();

        if (trimmed.startsWith("[")) {
            genreList = JSON.parse(trimmed)
            .map((g) => String(g).trim())
            .filter(Boolean);
        } else {
            genreList = trimmed
            .split(",")
            .map((g) => g.trim())
            .filter(Boolean);
        }
        }

        // dedupe genres
        genreList = [...new Set(genreList)];

        await Genre.deleteMany({ book_id });

        if (genreList.length) {
        const now = Date.now();
        const genreDocs = genreList.map((genre_name, idx) => ({
            genre_id: `GN${now}${idx}`,
            genre_name,
            book_id,
        }));

        await Genre.insertMany(genreDocs, { ordered: false });
        }

        // return enriched-ish response (include genres so frontend can prefill)
        return res.json({
        ...updated,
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
        const deleted = await Book.findOneAndDelete({ book_id });

        if (!deleted) {
            return res.status(404).json({ message: "Book not found" });
        }

        return res.json({
            message: "Book deleted successfully",
            book_id,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            message: "Failed to delete book",
        });
    }
});

// PATCH BOOKMARK
router.patch("/:book_id/bookmark", async (req, res) => {
    try {
        const { book_id } = req.params;

        const book = await Book.findOne({ book_id });
        if (!book) return res.status(404).json({ message: "Book not found" });

        book.bookmark = !book.bookmark;
        await book.save();

        res.json(book);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;