import express from "express";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";

const router = express.Router();
/**
 * @swagger
 * tags:
 *   name: Reservations
 */

// POST
/**
 * @swagger
 * /reservations:
 *   post:
 *     summary: Create a new reservation
 *     description: Creates a reservation for a specific user
 *     tags: [Reservations]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - book_id
 *               - date
 *             properties:
 *               user_id:
 *                 type: string
 *                 example: U0001
 *               book_id:
 *                 type: string
 *                 example: BK1001
 *               date:
 *                 type: string
 *                 example: 2025-10-01
 *               status:
 *                 type: string
 *                 example: Active
 *     responses:
 *       201:
 *         description: Reservation created successfully
 *       400:
 *         description: Missing required fields
 */
router.post("/", async (req, res) => {
    try {
        const { user_id, book_id, date, status } = req.body;
        if (!user_id || !book_id || !date) {
            return res.status(400).json({ message: "user_id, book_id, and date are required" });
        }

        const copies = await BookCopy.find({ book_id: book_id.trim() }).lean();
        if (copies.length === 0) {
            return res.status(409).json({ message: "No copies exist for this book" });
        }

        const activeReservations = await Reservation.find({
            book_id: book_id.trim(),
            return_date: null,
        }).lean();

        const borrowed = new Set(activeReservations.map(r => r.copy_id));
        const freeCopy = copies.find(c => !borrowed.has(c.copy_id));

        if (!freeCopy) {
            return res.status(409).json({ message: "No copies available" });
        }

        const created = await Reservation.create({
            user_id: user_id.trim(),
            book_id: book_id.trim(),
            copy_id: freeCopy.copy_id,
            date,
            status: status || "Active",
            return_date: null,
        });

        return res.status(201).json(created);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// GET ALL
/**
 * @swagger
 * /reservations:
 *   get:
 *     summary: Retrieve all reservations
 *     description: Returns all reservations, or only reservations belonging to a user if user_id is provided
 *     tags: [Reservations]
 *     parameters:
 *       - in: query
 *         name: user_id
 *         schema:
 *           type: string
 *         description: Filter reservations by user ID
 *     responses:
 *       200:
 *         description: A list of reservations
 */
router.get("/", async (req, res) => {
    try {
        const { user_id } = req.query;

        const filter = {};
        if (user_id) filter.user_id = user_id;

        const reservations = await Reservation.find(filter);
        res.status(200).json(reservations);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


// GET ID
/**
 * @swagger
 * /reservations/{id}:
 *   get:
 *     summary: Retrieve a reservation by ID
 *     description: Returns a reservation using its MongoDB _id
 *     tags: [Reservations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB _id of the reservation
 *     responses:
 *       200:
 *         description: Reservation found
 *       404:
 *         description: Reservation not found
 */
router.get("/:id", async (req, res) => {
    try {
        const reservationId = req.params.id;

        const reservation = await Reservation.findById(reservationId);

        if (!reservation) {
            return res.status(404).json({ message: "Reservation not found" });
        }

        res.status(200).json(reservation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


// UPDATE
// PUT /reservations/:id  (edit reservation)
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // IMPORTANT: require user id to prevent editing others' reservations
        const { user_id, date, weeks, status } = req.body;

        if (!user_id) {
            return res.status(400).json({ message: "user_id is required" });
        }

        const update = {};

        if (date !== undefined) update.date = String(date).trim();
        if (weeks !== undefined) update.weeks = Number(weeks);
        if (status !== undefined) update.status = status;

            if (update.weeks !== undefined && (Number.isNaN(update.weeks) || update.weeks < 1 || update.weeks > 4)) {
            return res.status(400).json({ message: "weeks must be between 1 and 4" });
        }

        const existing = await Reservation.findById(id);
        if (!existing) return res.status(404).json({ message: "Reservation not found" });

        if (existing.user_id !== user_id) {
            return res.status(403).json({ message: "Not allowed to edit this reservation" });
        }

        Object.assign(existing, update);
        await existing.save();

        return res.json(existing);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});


// DELETE 
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { user_id } = req.body;

        if (!user_id) {
        return res.status(400).json({ message: "user_id is required" });
        }

        const existing = await Reservation.findById(id);
        if (!existing) {
        return res.status(404).json({ message: "Reservation not found" });
        }

        // ownership check
        if (existing.user_id !== user_id) {
        return res.status(403).json({ message: "Not allowed to delete this reservation" });
        }

        await Reservation.findByIdAndDelete(id);
        return res.json({ message: "Reservation deleted", _id: id });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

export default router;
