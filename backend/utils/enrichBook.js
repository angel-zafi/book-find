import Author from "../models/Author.js";
import Genre from "../models/Genre.js";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";

export async function enrichBook(book) {
    const [author, genres, copies, reservations] = await Promise.all([
        Author.findOne({ author_id: book.author_id }).lean(),
        Genre.find({ book_id: book.book_id }).lean(),
        BookCopy.find({ book_id: book.book_id }).lean(),
        Reservation.find({
            book_id: book.book_id,
            return_date: { $in: [null, undefined] },
        }).lean(),
    ]);

    const genreNames = genres.map((g) => g.genre_name);
    const totalCopies = copies.length;

    const borrowedCopyIds = new Set(reservations.map((r) => r.copy_id));
    const availableCopies = Math.max(totalCopies - borrowedCopyIds.size, 0);

    return {
        ...book,
        authorName: author ? author.author_name : "Unknown author",
        genres: genreNames,
        totalCopies,
        availableCopies,
    };
}
