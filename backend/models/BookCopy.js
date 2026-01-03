import mongoose from "mongoose";

const bookCopySchema = new mongoose.Schema(
    {
        copy_id: { 
            type: String, 
            required: true, 
            unique: true 
        },

        book_id: { 
            type: String, 
            required: true 
        },

        barcode: { 
            type: String, 
            required: true, 
            unique: true, 
            trim: true 
        },
    },
    { timestamps: true }
);

export default mongoose.model("BookCopy", bookCopySchema, "book_copies");
