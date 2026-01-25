import GenreMaster from "../models/GenreMaster.js";
import BookGenre from "../models/BookGenre.js";
import Author from "../models/Author.js";
import BookCopy from "../models/BookCopy.js";
import Reservation from "../models/Reservation.js";

export async function enrichBook(book) {
    const [author, links, copies, reservations] = await Promise.all([
        Author.findOne({ author_id: book.author_id }).lean(),
        BookGenre.find({ book_id: book.book_id }).lean(),
        BookCopy.find({ book_id: book.book_id }).lean(),
        Reservation.find({
            book_id: book.book_id,
            return_date: { $in: [null, undefined] },
        }).lean(),
    ]);

    const genreIds = links.map((l) => l.genre_id);

    const masters = genreIds.length
        ? await GenreMaster.find({ genre_id: { $in: genreIds } }).lean()
        : [];

    const byId = new Map(masters.map((g) => [g.genre_id, g.genre_name]));
    const genreNames = genreIds.map((id) => byId.get(id)).filter(Boolean);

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
export default enrichBook;
