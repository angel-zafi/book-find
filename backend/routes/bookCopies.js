
import express from "express";
import BookCopy from "../models/BookCopy.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: BookCopies
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     BookCopy:
 *       type: object
 *       required:
 *         - copy_id
 *         - book_id
 *         - barcode
 *       properties:
 *         copy_id:
 *           type: string
 *           example: CB1001
 *         book_id:
 *           type: string
 *           example: BK1001
 *         barcode:
 *           type: string
 *           example: BR-100012
 */


// POST
/**
 * @swagger
 * /bookCopies:
 *   post:
 *     summary: Create a book copy
 *     tags: [BookCopies]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookCopy'
 *     responses:
 *       201:
 *         description: Book copy created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Duplicate copy_id or barcode
 */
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
/**
 * @swagger
 * /bookCopies:
 *   get:
 *     summary: Get all copies
 *     tags: [BookCopies]
 *     responses:
 *       200:
 *         description: List of copies
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/BookCopies'
 */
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
