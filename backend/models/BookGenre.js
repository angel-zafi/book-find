import mongoose from "mongoose";

const bookGenreSchema = new mongoose.Schema(
    {
        book_id: { type: String, required: true },
        genre_id: { type: String, required: true },
    },
    { timestamps: true }
);

bookGenreSchema.index({ book_id: 1, genre_id: 1 }, { unique: true });

export default mongoose.model("BookGenre", bookGenreSchema, "book_genres");
