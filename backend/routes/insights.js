import express from "express";
import Reservation from "../models/Reservation.js"; // or "../models/Reservations.js" depending on your filename
import Book from "../models/Book.js";
import Author from "../models/Author.js";
import BookGenre from "../models/BookGenre.js";
import GenreMaster from "../models/GenreMaster.js";

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const role = req.user?.role || req.headers["x-role"];
        if (role !== "librarian") {
        return res.status(403).json({ message: "Librarian only" });
        }

        // Top Book (by reservations)
        const topBookAgg = await Reservation.aggregate([
        { $group: { _id: "$book_id", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
        ]);

        const topBookId = topBookAgg[0]?._id || null;
        const topBookCount = topBookAgg[0]?.count || 0;

        const topBookDoc = topBookId
        ? await Book.findOne({ book_id: topBookId }).lean()
        : null;

        const topBook = topBookId
        ? {
            book_id: topBookId,
            title: topBookDoc?.title || topBookId,
            count: topBookCount,
            }
        : null;

        // Top Author (join Book -> Author)
        const topAuthorAgg = await Reservation.aggregate([
        {
            $lookup: {
            from: "books",
            localField: "book_id",
            foreignField: "book_id",
            as: "book",
            },
        },
        { $unwind: "$book" },
        { $group: { _id: "$book.author_id", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
        ]);

        const topAuthorId = topAuthorAgg[0]?._id || null;
        const topAuthorCount = topAuthorAgg[0]?.count || 0;

        const topAuthorDoc = topAuthorId
        ? await Author.findOne({ author_id: topAuthorId }).lean()
        : null;

        const topAuthor = topAuthorId
        ? {
            author_id: topAuthorId,
            name: topAuthorDoc?.author_name || topAuthorId,
            count: topAuthorCount,
            }
        : null;

        // Top Genre (Reservation -> BookGenre -> GenreMaster)
        const topGenreAgg = await Reservation.aggregate([
            {
                $lookup: {
                from: "book_genres",
                localField: "book_id",
                foreignField: "book_id",
                as: "link",
                },
            },
            { $unwind: "$link" },

            { $group: { _id: "$link.genre_id", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 },

            {
                $lookup: {
                from: "genre_master",
                localField: "_id",
                foreignField: "genre_id",
                as: "genre",
                },
            },
            { $unwind: { path: "$genre", preserveNullAndEmptyArrays: true } },

            {
                $project: {
                _id: 0,
                name: { $ifNull: ["$genre.genre_name", "—"] },
                count: 1,
                },
            },
        ]);

        const topGenre = topGenreAgg[0] || { name: "—", count: 0 };

        return res.json({
        topBook,
        topAuthor,
        topGenre,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

export default router;
