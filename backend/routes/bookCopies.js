
import express from "express";
import BookCopy from "../models/BookCopy.js";

const router = express.Router();

// POST
router.post("/", async (req, res) => {
    try {
        const { copy_id, book_id, barcode } = req.body;

        if (!copy_id || !book_id || !barcode) {
            return res.status(400).json({ message: "copy_id, book_id, and barcode are required" });
        }

        const copyExists = await BookCopy.findOne({ copy_id: copy_id.trim() });
        if (copyExists) return res.status(409).json({ message: "copy_id already exists" });

        const barcodeExists = await BookCopy.findOne({ barcode: barcode.trim() });
        if (barcodeExists) return res.status(409).json({ message: "barcode already exists" });

        const created = await BookCopy.create({
            copy_id: copy_id.trim(),
            book_id: book_id.trim(),
            barcode: barcode.trim(),
        });

        res.status(201).json(created);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


// GET /bookCopies
router.get("/", async (req, res) => {
    try {
        const copies = await BookCopy.find().sort({ copy_id: 1 });
        res.json(copies);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /bookCopies/byBook/:book_id  -> all copies for a book
router.get("/byBook/:book_id", async (req, res) => {
    try {
        const copies = await BookCopy.find({ book_id: req.params.book_id }).sort({
            copy_id: 1,
        });
        res.json(copies);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;
