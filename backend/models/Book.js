import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
    {
        book_id: { 
            type: String, 
            required: true, 
            unique: true 
        },

        author_id: { 
            type: String, 
            required: true 
        },

        title: { 
            type: String, 
            required: true, 
            trim: true 
        },

        description: { 
            type: String, 
            required: true 
        },

        language: { 
            type: String, 
            required: true, 
            default: "English" 
        },

        bookmark: { 
            type: Boolean, 
            default: false 
        },
    },
    { timestamps: true }
);

export default mongoose.model("Book", bookSchema, "books")
