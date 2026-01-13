
import express from "express";
import Request from "../models/Request.js";

const router = express.Router();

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

router.get("/", async (req, res) => {
    try {
        const requests = await Request.find().sort({ request_id: 1 });
        res.json(requests);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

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
        const { userId, role } = req.body;

        const request = await Request.findOne({ request_id });
        if (!request) {
            return res.status(404).json({ message: "Request not found" });
        }

        const isOwner = request.createdBy === userId;
        const isLibrarian = role === "librarian";

        if (!isOwner && !isLibrarian) {
            return res.status(403).json({ message: "Not allowed" });
        }
        
        await request.deleteOne();
        res.json({ message: "Request deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

router.patch("/:request_id", async (req, res) => {
    try {
        const { request_id } = req.params;
        const { completed, userId, role } = req.body;

        // simple guard: only librarian can toggle completed
        if (role !== "librarian") {
        return res.status(403).json({ message: "Only librarians can update status" });
        }

        const updated = await Request.findOneAndUpdate(
        { request_id },
        { $set: { completed: !!completed } },
        { new: true }
        );

        if (!updated) return res.status(404).json({ message: "Request not found" });

        res.json(updated);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


export default router;
