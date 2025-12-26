import React, { useMemo, useState } from "react";
import { useParams, useNavigate  } from "react-router";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

// data ?? yeah data folder
import { AUTHORS } from "../data/authors";
import { BOOK_COPIES } from "../data/bookCopies";
import { BOOKS } from "../data/books";
import { GENRES } from "../data/genres";
import { RESERVATIONS } from "../data/reservations";


function BookDetails() {
    const { bookId } = useParams(); // get from the url
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const book = useMemo(() => {
        const base = BOOKS.find((b) => b.book_id === bookId);
        if (!base) return null;
        
        // author
        const author = AUTHORS.find(
            (a) => a.author_id === base.author_id
        );

        // genre
        const genres = GENRES.filter(
            (g) => g.book_id === base.book_id
        ).map(
            (g) => g.genre_name
        );

        // bookcoppoyygek >:(
        const copies = BOOK_COPIES.filter(
            (c) => c.book_id === base.book_id
        );
        // count number !
        const totalCopies = copies.length;

        // reserfsvda
        const activeReservation = RESERVATIONS.filter(
            (r) => r.book_id === base.book_id && !r.return_date
        );

        const borrowedCopyIds = new Set(
            activeReservation.map((r) => r.copy_id)
        );
        const borrowedCount = borrowedCopyIds.size;

        const availableCopies = Math.max(totalCopies - borrowedCount, 0);

        return {
            ...base,
            authorName: author ? author.author_name : "Unknown author",
            genres,
            totalCopies,
            availableCopies,
        };
    }, [bookId]);

    if (!book) {
        return <div> Book not found </div>;
    }

     const copiesText =
        book.totalCopies === 0
        ? "No copies in library"
        : `${book.availableCopies} of ${book.totalCopies} copies available`;


    return (
        <div className = "bookDetailsPage">
            {/* top */}
            <Header
            primary = "BookEasy"
            secondary = "Request Box"
            emphasize = "primary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />

            {/* menu */}
            <MenuSidebar
            isOpen = {isMenuOpen}
            onClose = {() => setIsMenuOpen(false)}
            />

            <main className = "bookDetailsMain">
                {/* back */}
                <button
                type="button"
                className="bookDetailsBackButton"
                onClick={() => navigate(-1)}
                >
                ←
                </button>
                {/* info */}
                <section className = "bookDetailsInfo">
                <div className = "bookDetailsCover" />

                <div className = "bookDetailsText">
                    <h1 className = "bookDetailsTitle"> {book.title} </h1>
                    <h2 className = "bookDetailsAuthor"> {book.authorName} </h2>

                    <p className = "bookDetailsDescription"> {book.description} </p>

                    {/* num of copies */}
                    <div className = "bookDetailsCopiesPill">
                    {copiesText}
                    </div>

                    {/* genre */}
                    {book.genres.length > 0 && (
                    <p className = "bookDetailsGenres">
                        Genres: {book.genres.join(", ")}
                    </p>
                    )}
                </div>
                </section>
                    {/* location + actions */}
                    <section className = "bookDetailsActions">
                    <div className = "bookDetailsLocationBox">
                        <h3> Location </h3>
                        <p> {book.location} </p>
                    </div>

                    <button 
                    className = "bookDetailsReserveButton" 
                    onClick = {() => goTo("/reservationForm")}>
                        Make a Reservation
                    </button>

                    <button className = "bookDetailsBookmarkButton">
                        Add to Bookmark
                    </button>
                </section>
            </main>
        </div>
    );
}

export default BookDetails;
