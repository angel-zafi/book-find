import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      required: true,
      index: true,
    },

    book_id: {
      type: String,
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Cancelled", "Completed"],
      default: "Active",
    },
    
    copy_id: { 
      type: String, 
      required: true 
    },

    return_date: { 
      type: Date, 
      default: null 
    },

  },
  { timestamps: true }
);

export default mongoose.model("Reservations", reservationSchema);
