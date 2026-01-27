import express from "express";
import GenreMaster from "../models/GenreMaster.js";
import BookGenre from "../models/BookGenre.js";
import { requireLibrarian } from "../middleware/requireLibrarian.js";

const router = express.Router();

function cleanString(v) {
    return String(v || "").trim();
}

function dedupe(list) {
    return [...new Set(list)];
}


// GET /genres/unique  -> unique names (for filters)
router.get("/unique", async (req, res) => {
    try {
        const names = await GenreMaster.distinct("genre_name");
        return res.json(names.sort());
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

//
// LIBRARIAN MASTER GENRES (pure CRUD)
//

// GET /genres  -> all master genres
router.get("/", requireLibrarian, async (req, res) => {
    try {
        const genres = await GenreMaster.find().sort({ genre_name: 1 }).lean();
        return res.json(genres);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// POST /genres  -> create master genre
router.post("/", requireLibrarian, async (req, res) => {
    try {
        const genre_name = cleanString(req.body.genre_name);
        let genre_id = cleanString(req.body.genre_id);

        if (!genre_name) {
            return res.status(400).json({ message: "genre_name is required" });
        }

        const nameExists = await GenreMaster.findOne({ genre_name }).lean();
        if (nameExists) {
            return res.status(409).json({ message: "Genre already exists" });
        }

        // make the genre id
        if (!genre_id) {
            const last = await GenreMaster.findOne({ genre_id: /^GN\d{4}$/ })
                .sort({ genre_id: -1 })
                .lean();

            const lastNum = last ? parseInt(String(last.genre_id).slice(2), 10) : 0;
            genre_id = `GN${String(lastNum + 1).padStart(4, "0")}`;
        }

        const idExists = await GenreMaster.findOne({ genre_id }).lean();
        if (idExists) {
            return res.status(409).json({ message: "Genre ID already exists" });
        }

        const created = await GenreMaster.create({ genre_id, genre_name });
        return res.status(201).json(created);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: err.message || "Server error" });
    }
});

// PUT /genres/:genre_id  -> rename master genre
router.put("/:genre_id", requireLibrarian, async (req, res) => {
    try {
        const { genre_id } = req.params;
        const genre_name = cleanString(req.body.genre_name);

        if (!genre_name) {
            return res.status(400).json({ message: "genre_name is required" });
        }

        const updated = await GenreMaster.findOneAndUpdate(
            { genre_id: cleanString(genre_id) },
            { $set: { genre_name } },
            { new: true }
        ).lean();

        if (!updated) return res.status(404).json({ message: "Genre not found" });

        return res.json(updated);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// DELETE /genres/:genre_id  -> delete master genre + unlink from books
router.delete("/:genre_id", requireLibrarian, async (req, res) => {
    try {
        const genre_id = cleanString(req.params.genre_id);

        const deleted = await GenreMaster.findOneAndDelete({ genre_id }).lean();
        if (!deleted) return res.status(404).json({ message: "Genre not found" });

        await BookGenre.deleteMany({ genre_id });

        return res.json({ message: "Genre deleted successfully", genre_id });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});



//
// LIBRARIAN: BOOK-GENRE LINKS
//

// GET /genres/by-book/:book_id  -> returns master genres linked to book
router.get("/by-book/:book_id", requireLibrarian, async (req, res) => {
    try {
        const book_id = cleanString(req.params.book_id);

        const links = await BookGenre.find({ book_id }).lean();
        const genreIds = links.map((l) => l.genre_id);

        const masters = genreIds.length
            ? await GenreMaster.find({ genre_id: { $in: genreIds } }).sort({ genre_name: 1 }).lean()
            : [];

        return res.json(masters);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// PUT /genres/by-book/:book_id  -> replace links for a book using genre_ids
router.put("/by-book/:book_id", requireLibrarian, async (req, res) => {
    try {
        const book_id = cleanString(req.params.book_id);

        const incoming = req.body.genre_ids;
        if (!Array.isArray(incoming)) {
            return res.status(400).json({ message: "genre_ids must be an array" });
        }

        const genre_ids = dedupe(incoming.map(cleanString).filter(Boolean));

        // optional safety: ensure all ids exist in master list
        const exists = await GenreMaster.find({ genre_id: { $in: genre_ids } }).lean();
        if (exists.length !== genre_ids.length) {
            return res.status(400).json({ message: "One or more genre_ids do not exist" });
        }

        await BookGenre.deleteMany({ book_id });

        if (genre_ids.length) {
            const docs = genre_ids.map((genre_id) => ({
                book_id,
                genre_id,
            }));
            await BookGenre.insertMany(docs, { ordered: false });
        }

        return res.json({ book_id, genre_ids });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: err.message || "Server error" });
    }
});

export default router;
