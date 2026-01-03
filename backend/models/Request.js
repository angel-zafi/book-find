import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
    {
        request_id: { 
            type: String, 
            required: true, 
            unique: true 
        },

        book_name: { 
            type: String, 
            required: true, 
            trim: true 
        },

        author_name: { 
            type: String, 
            required: true, 
            trim: true 
        },

        completed: { 
            type: Boolean, 
            default: false 
        },

        createdBy: { 
            type: String, 
            required: true
        }
    },
    { timestamps: true }
);

export default mongoose.model("Request", requestSchema, "requests");
