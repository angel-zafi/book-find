import mongoose from "mongoose";

const authorSchema = new mongoose.Schema(
    {
        author_id: { 
            type: String, 
            required: true, 
            unique: true 
        },

        author_name: { 
            type: String, 
            required: true, 
            trim: true 
        },
    },
    { timestamps: true }
);

export default mongoose.model("Author", authorSchema, "authors");
