import express from "express";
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
            return res.status(400).json({
                message: "user_id, book_id, and date are required",
            });
        }

        const newReservation = new Reservation({
            user_id,
            book_id,
            date,
            status: status || "Active",
        });

        const savedReservation = await newReservation.save();
        res.status(201).json(savedReservation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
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
/**
 * @swagger
 * /reservations/{id}:
 *   put:
 *     summary: Update a reservation
 *     description: Updates a reservation using its MongoDB _id
 *     tags: [Reservations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               book_id:
 *                 type: string
 *               date:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reservation updated successfully
 *       404:
 *         description: Reservation not found
 */
router.put("/:id", async (req, res) => {
    try {
        const reservationId = req.params.id;
        const updatedData = req.body;

        const updatedReservation = await Reservation.findByIdAndUpdate(
        reservationId,
        updatedData,
        { new: true, runValidators: true }
        );

        if (!updatedReservation) {
            return res.status(404).json({ message: "Reservation not found" });
        }

        res.status(200).json(updatedReservation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


// DELETE 
/**
 * @swagger
 * /reservations/{id}:
 *   delete:
 *     summary: Delete a reservation
 *     description: Deletes a reservation using its MongoDB _id
 *     tags: [Reservations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reservation deleted successfully
 *       404:
 *         description: Reservation not found
 */
router.delete("/:id", async (req, res) => {
    try {
        const reservationId = req.params.id;

        const deletedReservation = await Reservation.findByIdAndDelete(reservationId);

        if (!deletedReservation) {
            return res.status(404).json({ message: "Reservation not found" });
        }

        res.status(200).json({
            message: "Reservation deleted successfully",
            reservation: deletedReservation,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;
