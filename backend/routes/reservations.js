import express from "express";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";
import { requireLibrarian } from "../middleware/requireLibrarian.js";

const router = express.Router();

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


router.get("/", async (req, res) => {
    try {
        const role = req.user?.role || req.headers["x-role"];
        const user_id = String(req.query.user_id || "").trim();

        if (role === "librarian") {
            const filter = {};
            if (user_id) filter.user_id = user_id;

            const all = await Reservation.find(filter).sort({ date: -1 }).lean();
            return res.json(all);
        }

        // normal user must provide user_id, and must match their identity later (req.user.user_id)
        if (!user_id) {
            return res.status(400).json({ message: "user_id query is required" });
        }

        const mine = await Reservation.find({ user_id }).sort({ date: -1 }).lean();
        return res.json(mine);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});



// UPDATE
// PUT /reservations/:id  (edit reservation)
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const role = req.user?.role || req.headers["x-role"];
        const user_id = String(req.body.user_id || "").trim();

        const update = {};

        if (req.body.date !== undefined) update.date = String(req.body.date).trim();
        if (req.body.weeks !== undefined) update.weeks = Number(req.body.weeks);
        if (req.body.status !== undefined) update.status = String(req.body.status).trim();

        if (
            update.weeks !== undefined &&
            (Number.isNaN(update.weeks) || update.weeks < 1 || update.weeks > 4)
        ) {
            return res.status(400).json({ message: "weeks must be between 1 and 4" });
        }

        const existing = await Reservation.findById(id);
        if (!existing) {
            return res.status(404).json({ message: "Reservation not found" });
        }

        // ownership check
        if (role !== "librarian") {
            if (!user_id) {
                return res.status(400).json({ message: "user_id is required" });
            }

            if (existing.user_id !== user_id) {
                return res.status(403).json({ message: "Not allowed to edit this reservation" });
            }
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

        const role = req.user?.role || req.headers["x-role"];
        const user_id = String(req.body.user_id || "").trim();

        const existing = await Reservation.findById(id);
        if (!existing) return res.status(404).json({ message: "Reservation not found" });

        if (role !== "librarian") {
            if (!user_id) return res.status(400).json({ message: "user_id is required" });

            if (existing.user_id !== user_id) {
                return res.status(403).json({ message: "Not allowed to delete this reservation" });
            }
        }

        await Reservation.findByIdAndDelete(id);
        return res.json({ message: "Reservation deleted", _id: id });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

export default router;
