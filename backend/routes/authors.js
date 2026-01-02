
import express from "express";
import Author from "../models/Author.js";

const router = express.Router();
/**
 * @swagger
 * tags:
 *   name: Authors
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Author:
 *       type: object
 *       required: [author_id, author_name]
 *       properties:
 *         author_id:
 *           type: string
 *           example: AU1001
 *         author_name:
 *           type: string
 *           example: Fyodor Dostoevsky
 */



// POST
/**
 * @swagger
 * /authors:
 *   post:
 *     summary: Create an author
 *     tags: [Authors]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Author'
 *     responses:
 *       201:
 *         description: Author created
 */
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
/**
 * @swagger
 * /authors:
 *   get:
 *     summary: Get all authors
 *     tags: [Authors]
 *     responses:
 *       200:
 *         description: List of authors
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Author'
 */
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
