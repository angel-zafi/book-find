import express from "express";
import Genre from "../models/Genre.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Genres
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Genre:
 *       type: object
 *       required:
 *         - genre_id
 *         - genre_name
 *         - book_id
 *       properties:
 *         genre_id:
 *           type: string
 *           example: GN1001
 *         genre_name:
 *           type: string
 *           example: Novel
 *         book_id:
 *           type: string
 *           example: BK1001
 */


//POST
/**
 * @swagger
 * /genres:
 *   post:
 *     summary: Assign a genre to a book
 *     tags: [Genres]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Genre'
 *     responses:
 *       201:
 *         description: Genre assigned to book
 *       400:
 *         description: Validation error
 *       409:
 *         description: Genre already assigned to this book
 */
router.post("/", async (req, res) => {
  try {
    const { genre_id, genre_name, book_id } = req.body;

    if (!genre_id || !genre_name || !book_id) {
      return res.status(400).json({
        message: "genre_id, genre_name, and book_id are required",
      });
    }

    const exists = await Genre.findOne({
      genre_id: genre_id.trim(),
      book_id: book_id.trim(),
    });
    if (exists) return res.status(409).json({ message: "Genre already mapped to this book" });

    const created = await Genre.create({
      genre_id: genre_id.trim(),
      genre_name: genre_name.trim(),
      book_id: book_id.trim(),
    });

    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    // if the unique index triggers, Mongo might throw duplicate key error
    if (err.code === 11000) {
      return res.status(409).json({ message: "Duplicate genre mapping" });
    }
    res.status(500).json({ message: "Server error" });
  }
});


// GET /genres
/**
 * @swagger
 * /genres
 *   get:
 *     summary: Get all genres
 *     tags: [Genres]
 *     responses:
 *       200:
 *         description: List of genres
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Genre'
 */
router.get("/", async (req, res) => {
  try {
    const genres = await Genre.find().sort({ genre_id: 1, book_id: 1 });
    res.json(genres);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /genres/unique  -> returns ["Novel", "Romance", ...]
router.get("/unique", async (req, res) => {
  try {
    const names = await Genre.distinct("genre_name");
    res.json(names.sort());
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


export default router;
