import mongoose from "mongoose";

const genreMasterSchema = new mongoose.Schema(
    {
        genre_id: { type: String, required: true, unique: true },
        genre_name: { type: String, required: true, trim: true, unique: true },
    },
    { timestamps: true }
);

export default mongoose.model("GenreMaster", genreMasterSchema, "genre_master");
