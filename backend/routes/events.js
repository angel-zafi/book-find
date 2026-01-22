import express from "express";
import UserEvent from "../models/UserEvent.js";

const router = express.Router();

// POST /events
router.post("/", async (req, res) => {
    try {
        const { user_id, session_id, type, payload, ts } = req.body;

        if (!type || !ts) {
            return res.status(400).json({ error: "Missing type/ts" });
        }
        if (!user_id && !session_id) {
            return res.status(400).json({ error: "Missing user_id or session_id" });
        }

        const created = await UserEvent.create({
            user_id: user_id || null,
            session_id: session_id || null,
            type,
            payload: payload || {},
            ts,
        });

        res.status(201).json({ ok: true, event_id: created._id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to save event" });
    }
});

export default router;
