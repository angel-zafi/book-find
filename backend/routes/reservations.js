import express from "express";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";
import User from "../models/User.js";
import Book from "../models/Book.js";


const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const role = req.user?.role || req.headers["x-role"];

        const book_id = String(req.body.book_id || "").trim();
        const date = String(req.body.date || "").trim();
        const status = String(req.body.status || "Active").trim();

        // who is this reservation for?
        // librarian can choose, user can't (use req.user later)
        const bodyUserId = String(req.body.user_id || "").trim();
        const authedUserId = String(req.user?.user_id || "").trim();
        const effectiveUserId = role === "librarian" ? bodyUserId : (authedUserId || bodyUserId);

        if (!effectiveUserId || !book_id || !date) {
            return res.status(400).json({ message: "user_id, book_id, and date are required" });
        }

        const finalStatus = role === "librarian" ? status : "Active";

        const copies = await BookCopy.find({ book_id }).lean();
        if (copies.length === 0) {
            return res.status(409).json({ message: "No copies exist for this book" });
        }

        const activeReservations = await Reservation.find({
            book_id,
            status: "Active",
        }).lean();

        const borrowed = new Set(activeReservations.map((r) => r.copy_id));
        const freeCopy = copies.find((c) => !borrowed.has(c.copy_id));

        if (!freeCopy) {
            return res.status(409).json({ message: "No copies available" });
        }

        const created = await Reservation.create({
            user_id: effectiveUserId,
            book_id,
            copy_id: freeCopy.copy_id,
            date,
            status: finalStatus,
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
        const role = req.user?.role || req.headers["x-role"];
        const user_id = String(req.query.user_id || "").trim();

        // librarian: see all (or filter by user_id if provided)
        if (role === "librarian") {
        const filter = {};
        if (user_id) filter.user_id = user_id;

        const all = await Reservation
            .find(filter)
            .sort({ date: -1 })
            .lean();

        return res.json(all);
        }

        // normal user: must specify user_id
        if (!user_id) {
        return res.status(400).json({ message: "user_id query is required" });
        }

        const mine = await Reservation
        .find({ user_id , status: "Active"})
        .sort({ date: -1 })
        .lean();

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
        const authedUserId = req.user?.id; // preferred when real auth exists
        const fallbackUserId = String(req.body.user_id || "").trim(); // temp only (for user self-edit)

        const update = {};

        if (req.body.date !== undefined) update.date = String(req.body.date).trim();
        if (req.body.weeks !== undefined) update.weeks = Number(req.body.weeks);
        if (req.body.status !== undefined) update.status = String(req.body.status).trim();

        if (update.status) {
            const normalized = update.status.trim().toLowerCase();

            if (normalized === "completed" || normalized === "cancelled") {
                update.return_date = new Date(); // “closed” timestamp
            }

            if (normalized === "active") {
                update.return_date = null; // re-open if needed
            }
        }

        if (
            update.weeks !== undefined &&
            (Number.isNaN(update.weeks) || update.weeks < 1 || update.weeks > 3)
        ) {
            return res.status(400).json({ message: "weeks must be between 1 and 3" });
        }

        const existing = await Reservation.findById(id);
        if (!existing) return res.status(404).json({ message: "Reservation not found" });

        // Non-librarian: can only edit their own reservation and cannot change user/book
        if (role !== "librarian") {
            const effectiveUserId = authedUserId || fallbackUserId;
            if (!effectiveUserId) {
                return res.status(400).json({ message: "user_id is required" });
            }

            // must own it
            if (String(existing.user_id) !== String(effectiveUserId)) {
                return res.status(403).json({ message: "Not allowed to edit this reservation" });
            }

            // user is allowed to send user_id as proof, but only if it matches (which it does above)
            // still block changing book
            if (req.body.book_id !== undefined) {
                return res.status(403).json({ message: "Not allowed to change user/book" });
            }
        }

        // Librarian: may change user_id / book_id (validate they exist)
        if (role === "librarian") {
            if (req.body.user_id !== undefined) {
                const newUserId = String(req.body.user_id).trim();
                if (!newUserId) return res.status(400).json({ message: "user_id is required" });

                const userExists = await User.exists({ user_id: newUserId });
                if (!userExists) return res.status(400).json({ message: "Invalid user_id" });

                update.user_id = newUserId;
            }

            if (req.body.book_id !== undefined) {
                const newBookId = String(req.body.book_id).trim();
                if (!newBookId) return res.status(400).json({ message: "book_id is required" });

                const bookExists = await Book.exists({ book_id: newBookId });
                if (!bookExists) return res.status(400).json({ message: "Invalid book_id" });

                update.book_id = newBookId;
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

        const body = req.body || {};
        const user_id = String(body.user_id || "").trim();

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
