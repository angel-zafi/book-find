import mongoose from "mongoose";

const userEventSchema = new mongoose.Schema(
    {
        user_id: { type: String, default: null },
        session_id: { type: String, default: null },

        type: {
        type: String,
        required: true,
        enum: ["VIEW_BOOK", "BOOKMARK_BOOK", "RESERVE_BOOK", "CLICK_GENRE", "SEARCH"],
        },

        payload: { type: Object, default: {} },
        ts: { type: Number, required: true },
    },
    { timestamps: true }
);

export default mongoose.model("UserEvent", userEventSchema, "user_events");
