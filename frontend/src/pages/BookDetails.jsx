import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { trackEvent } from "../utils/trackEvent";

// css stuff
import "../css/bookdetail.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBackward } from "@fortawesome/free-solid-svg-icons";
import { faBookmark as faBookmarkSolid } from "@fortawesome/free-solid-svg-icons";
import { faBookmark as faBookmarkRegular } from "@fortawesome/free-regular-svg-icons";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";


function BookDetails() {
    const { bookId } = useParams();
    const navigate = useNavigate();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);

    const { currentUser } = useAuth();
    const isLibrarian = currentUser?.role === "librarian";


    useEffect(() => {
        let alive = true;

        async function loadBook() {
        try {
            const res = await fetch(`http://localhost:5050/books/${bookId}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to load book");
            if (alive) setBook(data);
        } catch (err) {
            console.error(err);
        } finally {
            if (alive) setLoading(false);
        }
        }

        loadBook();
        return () => { alive = false; };
    }, [bookId]);

    useEffect(() => {
        if (!book) return;

        trackEvent(
        "VIEW_BOOK",
        {
            book_id: book.book_id,
            author_id: book.author_id,
            language: book.language,
            genres: book.genres || [],
            title: book.title,
        },
        currentUser
        );
    }, [book?.book_id]);

    if (loading) return <div>Loading book...</div>;
    if (!book) return <div>Book not found</div>;

    
    const toggleBookmark = async () => {
        if (!book) return;

        const prevBookmark = book.bookmark;

        setBook((prev) => ({ ...prev, bookmark: !prev.bookmark }));

        trackEvent(
            "BOOKMARK_BOOK",
            {
                book_id: book.book_id,
                author_id: book.author_id,
                language: book.language,
                genres: book.genres || [],
                nextBookmarkState: !prevBookmark
            },
            currentUser
        );

        try {
            const res = await fetch(
                `http://localhost:5050/books/${book.book_id}/bookmark`,
                { method: "PATCH" }
            );

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to toggle bookmark");

            setBook((prev) => ({ ...prev, bookmark: data.bookmark }));
        } catch (err) {
            console.error(err);

            setBook((prev) => ({ ...prev, bookmark: prevBookmark }));
        }
    };
    const copiesText =
    book.totalCopies === 0
        ? "No copies in library"
        : `${book.availableCopies} of ${book.totalCopies} copies available`;

    async function handleDelete() {
        const ok = window.confirm(
            "Are you sure you want to delete this book ?\nThis cannot be undone !!"
        );
        if (!ok) return;

        try {
            const res = await fetch(
                `http://localhost:5050/books/${bookId}`,
                { method: "DELETE" }
            );

            const text = await res.text();
            let data;
            try {
                data = JSON.parse(text);
            } catch {
                data = { message: text };
            }

            if (!res.ok) {
                alert(data.message || "Delete failed");
                return;
            }

            alert("Book deleted !");
            navigate("/");
        } catch (err) {
            console.error(err);
            alert("Backend not responding :(");
        }
    }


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
                type = "button"
                className = "bookDetailsBackButton"
                onClick = {() => navigate(-1)}
                >
                <FontAwesomeIcon icon = {faBackward} />
                </button>

                {/* LEFT */}
                <section className = "bookDetailsInfo">
                    <div className="bookDetailsCover">
                        {book.cover_url ? (
                            <img
                            src={`http://localhost:5050${book.cover_url}`}
                            alt={book.title}
                            className="bookDetailsCoverImg"
                            />
                        ) : (
                            <div className="bookDetailsCoverPlaceholder" />
                        )}
                    </div>

                    <div className = "bookDetailsText">
                    <h1 className = "bookDetailsTitle">{book.title}</h1>
                    <h2 className = "bookDetailsAuthor">{book.authorName}</h2>
                    <p className = "bookDetailsDescription">{book.description}</p>
                    </div>
                </section>

                {/* RIGHT */}
                <section className = "bookDetailsActions">
                    <button
                    className = "bookDetailsBookmarkButton"
                    type = "button"
                    onClick = {toggleBookmark}
                    aria-label = "Bookmark"
                    title = {book.bookmark ? "Remove bookmark" : "Add to bookmark"}
                    >
                    <FontAwesomeIcon
                        icon = {book.bookmark ? faBookmarkSolid : faBookmarkRegular}
                    />
                    </button>

                    <div className="bookDetailsLocationBox">
                        <h3 >Location </h3>

                        {book.location ? (
                            <p>
                            Level {book.location.level} · Shelf {book.location.shelf}
                            </p>
                        ) : (
                            <p style = {{ color: "var(--muted)" }}> Location unavailable </p>
                        )}
                    </div>

                    <div className = "bookDetailsCopiesPill">{copiesText}</div>

                    <button
                    className = "bookDetailsReserveButton"
                    onClick = {() => navigate(`/reservationForm/${book.book_id}`)}
                    >
                    Make A <br /> Reservation
                    </button>

                    {isLibrarian && (
                        <div className = "bookDetailsLibrarianRow">
                            <button
                            type = "button"
                            className = "bookDetailsEditButton"
                            onClick = {() => navigate(`/editBook/${book.book_id}`)}
                            >
                            Edit
                            </button>

                            <button
                            type = "button"
                            className = "bookDetailsDeleteButton"
                            onClick = {handleDelete}
                            >
                            Delete
                            </button>
                        </div>
                    )}

                    {(book.genres?.length ?? 0) > 0 && (
                        <div className="bookDetailsGenres">
                            {book.genres.map((g) => (
                            <span key={g} className="bookDetailsGenreChip">{g}</span>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default BookDetails;
