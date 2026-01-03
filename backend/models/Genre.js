import mongoose from "mongoose";

const genreSchema = new mongoose.Schema(
    {
        genre_id: { 
            type: String, 
            required: true 
        },

        genre_name: { 
            type: String, 
            required: true, 
            trim: true 
        },

        book_id: { 
            type: String, 
            required: true 
        },
    },
    { timestamps: true }
);

genreSchema.index({ genre_id: 1, book_id: 1 }, { unique: true });

export default mongoose.model("Genre", genreSchema, "genres");
