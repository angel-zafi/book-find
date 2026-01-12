import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";

import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

import "../css/editBook.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBackward } from "@fortawesome/free-solid-svg-icons";

function AddBook() {
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const { currentUser } = useAuth();
    const isLibrarian = currentUser?.role === "librarian";

    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [summary, setSummary] = useState("");
    const [genres, setGenres] = useState("");
    const [copiesCount, setCopiesCount] = useState(1);
    const [floor, setFloor] = useState("");
    const [shelf, setShelf] = useState("");
    const [cover, setCover] = useState(null);

    const [error, setError] = useState("");

    const preview = useMemo(() => {
        return {
        title: title || "Untitled Book",
        authorName: author || "(author)",
        description: summary || "Your short summary will appear here !",
        copiesText: copiesCount ? `${copiesCount} copies` : "Copies unknown",
        location: {
            level: floor ? Number(floor) : null,
            shelf: shelf || "",
        },
        coverName: cover?.name || "",
        genresText: genres?.trim() ? genres.trim() : "",
        };
    }, [title, author, summary, copiesCount, floor, shelf, cover, genres]);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (!isLibrarian) {
            setError("Only librarians can add books.");
            return;
        }

        if (!title.trim() || !author.trim() || !summary.trim()) {
            setError("Please fill in Title, Author, and Short Summary !");
            return;
        }
        if (!floor || !shelf.trim()) {
            setError("Please fill in Location (Floor and Shelf) !");
            return;
        }

        const fd = new FormData();

        const newId = `BK${Date.now()}`;
        fd.append("book_id", newId);
        fd.append("title", title);
        fd.append("description", summary);
        fd.append("author_name", author);
        fd.append("copies_count", String(copiesCount));
        fd.append("language", "English");
        fd.append(
            "location",
            JSON.stringify({
                level: Number(floor),
                shelf: shelf.trim(),
            })
        );

        if (genres.trim()) fd.append("genres", genres);
        if (cover) fd.append("cover", cover);

        try {
        const res = await fetch("http://localhost:5050/books", {
            method: "POST",
            body: fd,
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.message || "Failed to add book");
            return;
        }

        alert("Book added !");
        navigate(`/books/${newId}`);
        } catch (err) {
            console.error(err);
            setError("Backend not responding :(");
        }
    }

    return (
        <div className = "editBookPage">
        <Header
            primary = "BookEasy"
            secondary = "Request Box"
            emphasize = "primary"
            onMenuClick = {() => setIsMenuOpen(true)}
        />

        <MenuSidebar 
        isOpen = {isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        />

        <main className = "editBookContent">
            <button
            className = "editBookBackButton"
            onClick = {() => navigate(-1)}
            aria-label = "Back"
            >
            <FontAwesomeIcon icon={faBackward} />
            </button>

            <div className = "editBookShell">
            {/* LEFT */}
            <section className = "editBookPreviewPane">
                <div className = "editBookCover" />

                <div className = "editBookMeta">
                <h2 className = "editBookTitle"> {preview.title} </h2>
                <h3 className = "editBookAuthor"> {preview.authorName} </h3>
                <p className = "editBookDesc"> {preview.description} </p>
                </div>

                <div className = "editBookMiniBox">
                <h4> Location </h4>
                {preview.location.level && preview.location.shelf ? (
                    <p style = {{ color: "var(--muted)" }}>
                    Level {preview.location.level} · Shelf {preview.location.shelf}
                    </p>
                ) : (
                    <p style = {{ color: "var(--muted)" }}> Location unavailable </p>
                )}
                </div>

                <div className = "editBookMiniCopyBox">
                <h4 style = {{ color: "var(--muted)" }}> {preview.copiesText} </h4>
                </div>

                {preview.genresText && (
                <div className = "editBookMiniBox">
                    <h4> Genres </h4>
                    <p style = {{ color: "var(--muted)" }}>{preview.genresText}</p>
                </div>
                )}

                {preview.coverName && (
                <div className = "editBookMiniBox">
                    <h4> Cover File </h4>
                    <p style = {{ color: "var(--muted)" }}>{preview.coverName}</p>
                </div>
                )}
            </section>

            {/* RIGHT */}
            <section className = "editBookFormPane">
                <div className  = "editBookCard">
                <div className =  "editBookCardHeader">
                    <h2 className = "editBookCardTitle"> Add New Book </h2>
                    <p className = "editBookCardSubtitle">
                    Fill in the details and then click Add Book !
                    </p>
                </div>

                <form className = "editBookForm" onSubmit = {handleSubmit}>
                    <label className = "editBookLabel">
                    Title
                    <input
                        className = "editBookInput"
                        type = "text"
                        value = {title}
                        onChange = {(e) => setTitle(e.target.value)}
                        required
                    />
                    </label>

                    <label className = "editBookLabel">
                    Author
                    <input
                        className = "editBookInput"
                        type = "text"
                        value = {author}
                        onChange = {(e) => setAuthor(e.target.value)}
                        required
                    />
                    </label>

                    <label className = "editBookLabel">
                    Short Summary
                    <textarea
                        className = "editBookTextarea"
                        rows = "4"
                        value = {summary}
                        onChange = {(e) => setSummary(e.target.value)}
                        required
                    />
                    </label>

                    <label className = "editBookLabel">
                    Genres (optional)
                    <input
                        className = "editBookInput"
                        type = "text"
                        value = {genres}
                        onChange = {(e) => setGenres(e.target.value)}
                        placeholder = "e.g. Crime, Fiction"
                    />
                    </label>

                    <label className = "editBookLabel">
                    Number of Copies
                    <input
                        className = "editBookInput"
                        type = "number"
                        min = "1"
                        max = "10"
                        value = {copiesCount}
                        onChange = {(e) => setCopiesCount(Number(e.target.value))}
                        required
                    />
                    </label>

                    <div className = "editBookLocationBox">
                    <p className = "editBookLocationTitle"> Location </p>

                    <div className = "editBookRow2">
                        <label className = "editBookLabel">
                        Floor
                        <input
                            className = "editBookInput"
                            type = "number"
                            min = "3"
                            max = "8"
                            value = {floor}
                            onChange = {(e) => setFloor(e.target.value)}
                            required
                        />
                        </label>

                        <label className = "editBookLabel">
                        Shelf
                        <input
                            className = "editBookInput"
                            type = "text"
                            placeholder = "e.g. FIC-2"
                            value = {shelf}
                            onChange = {(e) => setShelf(e.target.value)}
                            required
                        />
                        </label>
                    </div>
                    </div>

                    <label className = "editBookLabel">
                    Cover Photo (optional)
                    <div className = "coverUpload">
                        <input
                        type = "file"
                        accept = "image/*"
                        onChange = {(e) => setCover(e.target.files?.[0] ?? null)}
                        />
                        <span className = "coverHint">
                        {cover ? cover.name : "Click to upload image"}
                        </span>
                    </div>
                    </label>

                    {error && <p className = "editBookError">{error}</p>}

                    <div className = "editBookButtons">
                    <button
                        type = "button"
                        className = "editBookSecondaryBtn"
                        onClick = {() => navigate(-1)}
                    >
                        Cancel
                    </button>

                    <button type = "submit" className = "editBookPrimaryBtn">
                        Add Book
                    </button>
                    </div>
                </form>
                </div>
            </section>
            </div>
        </main>
        </div>
    );
}

export default AddBook;
