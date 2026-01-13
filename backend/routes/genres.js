import express from "express";
import Genre from "../models/Genre.js";

const router = express.Router();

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


router.get("/", async (req, res) => {
  try {
    const genres = await Genre.find().sort({ genre_id: 1, book_id: 1 });
    res.json(genres);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /genres/unique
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
