
import express from "express";
import Author from "../models/Author.js";

const router = express.Router();

// POST
router.post("/", async (req, res) => {
    try {
        const { author_id, author_name } = req.body;

        if (!author_id || !author_name) {
            return res.status(400).json({ message: "author_id and author_name are required" });
        }

        const exists = await Author.findOne({ author_id: author_id.trim() });
        if (exists) return res.status(409).json({ message: "author_id already exists" });

        const created = await Author.create({
            author_id: author_id.trim(),
            author_name: author_name.trim(),
        });

        res.status(201).json(created);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /authors
router.get("/", async (req, res) => {
    try {
        const authors = await Author.find().sort({ author_id: 1 });
        res.json(authors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /authors/:author_id
router.get("/:author_id", async (req, res) => {
    try {
        const author = await Author.findOne({ author_id: req.params.author_id });
        if (!author) return res.status(404).json({ message: "Author not found" });
        res.json(author);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;
