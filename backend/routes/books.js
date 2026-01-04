import express from "express";
import Book from "../models/Book.js";
import Author from "../models/Author.js";
import Genre from "../models/Genre.js";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";


const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Books
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Book:
 *       type: object
 *       required:
 *         - book_id
 *         - author_id
 *         - title
 *         - description
 *       properties:
 *         book_id:
 *           type: string
 *           example: BK1001
 *         author_id:
 *           type: string
 *           example: AU1001
 *         title:
 *           type: string
 *           example: Crime and Punishment
 *         description:
 *           type: string
 *           example: A story where Raskolnikov...
 *         language:
 *           type: string
 *           example: English
 *         bookmark:
 *           type: boolean
 *           example: false
 *         location:
 *           type: object
 *           required:
 *             - level
 *             - shelf
 *          properties:
 *             level:
 *               type: integer
 *               minimum: 3
 *               maximum: 8
 *               example: 6
 *            shelf:
 *               type: string
 *               example: FIC-2
 */



// POST /books
/**
 * @swagger
 * /books:
 *   post:
 *     summary: Create a book
 *     tags: [Books]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - book_id
 *               - author_id
 *               - title
 *               - description
 *               - location
 *             properties:
 *               book_id:
 *                 type: string
 *                 example: BK1001
 *               author_id:
 *                 type: string
 *                 example: AU1001
 *               title:
 *                 type: string
 *                 example: Crime and Punishment
 *               description:
 *                 type: string
 *                 example: A story where Raskolnikov...
 *               language:
 *                 type: string
 *                 example: English
 *               bookmark:
 *                 type: boolean
 *                 example: false
 *               location:
 *                 type: object
 *                 required:
 *                   - level
 *                   - shelf
 *                 properties:
 *                   level:
 *                     type: integer
 *                     minimum: 3
 *                     maximum: 8
 *                     example: 6
 *                   shelf:
 *                     type: string
 *                     example: FIC-2
 *     responses:
 *       201:
 *         description: Book created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Duplicate book_id
 */
router.post("/", async (req, res) => {
    try {
        const { book_id, author_id, title, description, language, location, bookmark } = req.body;

        if (!book_id || !author_id || !title || !description) {
            return res.status(400).json({
                message: "book_id, author_id, title, and description are required !",
            });
        }

        if (!location || !location.level || !location.shelf) {
            return res.status(400).json({
                message: "location.level and location.shelf are required !",
            });
        }

        const exists = await Book.findOne({ book_id: book_id.trim() });
        if (exists) return res.status(409).json({ message: "book_id already exists !" });

        const created = await Book.create({
            book_id: book_id.trim(),
            author_id: author_id.trim(),
            title: title.trim(),
            description,
            language: (language || "English").trim(),
            bookmark: typeof bookmark === "boolean" ? bookmark : false,
            location: {
                level: Number(location.level),
                shelf: location.shelf.trim(),
            },
        });

        res.status(201).json(created);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /books/homepage
router.get("/homepage", async (req, res) => {
    try {
        const books = await Book.find().sort({ book_id: 1 }).lean();

        const enriched = await Promise.all(
            books.map(async (book) => {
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
            })
        );

        res.json(enriched);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});
// GET /books  -> all books
/**
 * @swagger
 * /books:
 *   get:
 *     summary: Get all books
 *     tags: [Books]
 *     responses:
 *       200:
 *         description: List of books
 *         content:
 *           application/json:
 *             schema:
 *             type: object
 *             required:
 *               - book_id
 *               - author_id
 *               - title
 *               - description
 *               - location
 *             properties:
 *               book_id:
 *                 type: string
 *                 example: BK1001
 *               author_id:
 *                 type: string
 *                 example: AU1001
 *               title:
 *                 type: string
 *                 example: Crime and Punishment
 *               description:
 *                 type: string
 *                 example: A story where Raskolnikov...
 *               language:
 *                 type: string
 *                 example: English
 *               bookmark:
 *                 type: boolean
 *                 example: false
 *               location:
 *                 type: object
 *                 required:
 *                   - level
 *                   - shelf
 *                 properties:
 *                   level:
 *                     type: integer
 *                     minimum: 3
 *                     maximum: 8
 *                     example: 6
 *                   shelf:
 *                     type: string
 *                     example: FIC-2
 */
router.get("/", async (req, res) => {
    try {
        const books = await Book.find().sort({ book_id: 1 });
        res.json(books);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// new schema for id
/**
 * @swagger
 * components:
 *   schemas:
 *     BookDetails:
 *       allOf:
 *         - $ref: '#/components/schemas/Book'
 *         - type: object
 *           properties:
 *             authorName:
 *               type: string
 *               example: Fyodor Dostoevsky
 *             genres:
 *               type: array
 *               items:
 *                 type: string
 *               example: ["Novel", "Crime Fiction"]
 *             totalCopies:
 *               type: integer
 *               example: 3
 *             availableCopies:
 *               type: integer
 *               example: 2
 */

// GET ID
/**
 * @swagger
 * /books/{book_id}:
 *   get:
 *     summary: Get full book details by book_id
 *     tags: [Books]
 *     parameters:
 *       - in: path
 *         name: book_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Book details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BookDetails'
 *       404:
 *         description: Book not found
 */

router.get("/:book_id", async (req, res) => {
    try {
        const { book_id } = req.params;

        const book = await Book.findOne({ book_id }).lean();
        if (!book) return res.status(404).json({ message: "Book not found" });

        const author = await Author.findOne({
        author_id: book.author_id,
        }).lean();

        const genres = await Genre.find({ book_id }).lean();
        const genreNames = genres.map((g) => g.genre_name);

        const copies = await BookCopy.find({ book_id }).lean();
        const totalCopies = copies.length;

        const reservations = await Reservation.find({
        book_id,
        return_date: { $in: [null, undefined] },
        }).lean();

        const borrowedCopyIds = new Set(reservations.map((r) => r.copy_id));
        const borrowedCount = borrowedCopyIds.size;

        const availableCopies = Math.max(totalCopies - borrowedCount, 0);

        res.json({
        ...book,
        authorName: author ? author.author_name : "Unknown author",
        genres: genreNames,
        totalCopies,
        availableCopies,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// PATCH /books/:book_id/bookmark
router.patch("/:book_id/bookmark", async (req, res) => {
    try {
        const { book_id } = req.params;

        const book = await Book.findOne({ book_id });
        if (!book) {
            return res.status(404).json({ message: "Book not found" });
        }

        book.bookmark = !book.bookmark;
        await book.save();

        res.json(book);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


export default router;