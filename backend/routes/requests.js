
import express from "express";
import Request from "../models/Request.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Requests
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Request:
 *       type: object
 *       required:
 *         - request_id
 *         - book_name
 *         - author_name
 *       properties:
 *         request_id:
 *           type: string
 *           example: RQ0001
 *         book_name:
 *           type: string
 *           example: White Nights
 *         author_name:
 *           type: string
 *           example: Fyodor Dostoevsky
 *         completed:
 *           type: boolean
 *           example: false
 */

// POST
/**
 * @swagger
 * /requests:
 *   post:
 *     summary: Create a book request
 *     tags: [Requests]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Request'
 *     responses:
 *       201:
 *         description: Request created
 *       400:
 *         description: Validation error
 *       409:
 *         description: Duplicate request_id
 */
// POST /requests
router.post("/", async (req, res) => {
    try {
        const { book_name, author_name, createdBy } = req.body;

        if (!book_name || !author_name || !createdBy) {
        return res.status(400).json({ message: "Missing fields" });
        }

        const count = await Request.countDocuments();
        const request_id = `RQ${String(count + 1).padStart(4, "0")}`;

        const created = await Request.create({
        request_id,
        book_name: book_name.trim(),
        author_name: author_name.trim(),
        createdBy,
        });

        res.status(201).json(created);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});


// GET /requests
/**
 * @swagger
 * /authors:
 *   get:
 *     summary: Get all Requests
 *     tags: [Requests]
 *     responses:
 *       200:
 *         description: List of requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Requests'
 */
router.get("/", async (req, res) => {
    try {
        const requests = await Request.find().sort({ request_id: 1 });
        res.json(requests);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
    });

    // GET /requests/:request_id
    router.get("/:request_id", async (req, res) => {
    try {
        const reqItem = await Request.findOne({ request_id: req.params.request_id });
        if (!reqItem) return res.status(404).json({ message: "Request not found" });
        res.json(reqItem);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


// DELETE /requests/:request_id
router.delete("/:request_id", async (req, res) => {
    try {
        const { request_id } = req.params;
        const { userId } = req.body; // sent from frontend

        const request = await Request.findOne({ request_id });
        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        if (request.createdBy !== userId) {
            return res.status(403).json({ message: "Not allowed to delete this request" });
        }

        await request.deleteOne();
        res.json({ message: "Request deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});


export default router;
