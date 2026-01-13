import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

import "../css/editBook.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBackward } from "@fortawesome/free-solid-svg-icons";

const API_BASE = "http://localhost:5050";

function EditBook() {
    const { bookId } = useParams();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const { currentUser } = useAuth();
    const isLibrarian = currentUser?.role === "librarian";

    const [loading, setLoading] = useState(true);
    const [book, setBook] = useState(null);
    const [error, setError] = useState("");

    // form fields
    const [title, setTitle] = useState("");
    const [authorId, setAuthorId] = useState("");
    const [description, setDescription] = useState("");
    const [language, setLanguage] = useState("English");
    const [coverUrl, setCoverUrl] = useState("");
    const [level, setLevel] = useState("");
    const [shelf, setShelf] = useState("");

    const preview = useMemo(() => {
        return {
        title: title || book?.title || "",
        authorName: book?.authorName || "(author)",
        description: description || book?.description || "",
        cover_url: coverUrl || book?.cover_url || "",
        location: {
            level: level !== "" ? Number(level) : book?.location?.level,
            shelf: shelf || book?.location?.shelf,
        },
        };
    }, [title, description, coverUrl, level, shelf, book]);

    useEffect(() => {
        async function loadBook() {
        try {
            setLoading(true);
            setError("");

            const res = await fetch(`${API_BASE}/books/${bookId}`);
            const data = await res.json();

            if (!res.ok) throw new Error(data.message || "Failed to load book");

            setBook(data);

            // prefill form (match your schema)
            setTitle(data.title ?? "");
            setAuthorId(data.author_id ?? "");
            setDescription(data.description ?? "");
            setLanguage(data.language ?? "English");
            setCoverUrl(data.cover_url ?? "");
            setLevel(data.location?.level ?? "");
            setShelf(data.location?.shelf ?? "");
        } catch (e) {
            console.error(e);
            setBook(null);
            setError(e.message || "Book not found");
        } finally {
            setLoading(false);
        }
        }

        if (bookId) loadBook();
    }, [bookId]);

    function validate() {
        if (!title.trim()) return "Title is required.";
        if (!authorId.trim()) return "Author ID is required.";
        if (!description.trim()) return "Description is required.";
        if (!language.trim()) return "Language is required.";

        const lvl = Number(level);
        if (!Number.isFinite(lvl)) return "Level must be a number.";
        if (lvl < 3 || lvl > 8) return "Level must be between 3 and 8.";
        if (!String(shelf).trim()) return "Shelf is required.";

        return "";
    }

    async function handleSave(e) {
        e.preventDefault();
        setError("");

        if (!isLibrarian) {
            setError("Only librarians can edit books.");
            return;
        }

        const msg = validate();
        if (msg) {
            setError(msg);
            return;
        }

        try {
            const res = await fetch(`http://localhost:5050/books/${bookId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    // only editable fields
                    author_id: authorId,
                    title,
                    description,
                    language,
                    cover_url: coverUrl,
                    location: {
                        level: Number(level),
                        shelf: String(shelf).trim(),
                    },
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Update failed");

            alert("Book updated!");
            navigate(`/books/${bookId}`); // adjust if your details route differs
        } catch (e) {
            console.error(e);
            setError(e.message || "Backend not responding :(");
        }
    }

    if (!isLibrarian) {
        return (
        <div className = "editBookPage">
            <Header
            primary = "BookEasy"
            secondary = "Edit Book"
            emphasize = "primary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />
            <MenuSidebar isOpen = {isMenuOpen} onClose = {() => setIsMenuOpen(false)} />
            <main className = "editBookContent">
            <button
                className = "editBookBackButton"
                onClick = {() => navigate(-1)}
                aria-label = "Back"
            >
                <FontAwesomeIcon icon={faBackward} />
            </button>
            <p style = {{ color: "var(--muted)" }}>
                You don’t have permission to edit books !
            </p>
            </main>
        </div>
        );
    }

    if (loading) {
        return (
            <div className = "editBookPage">
                <Header
                primary = "BookEasy"
                secondary = "Edit Book"
                emphasize = "primary"
                onMenuClick = {() => setIsMenuOpen(true)}
                />
                <MenuSidebar isOpen = {isMenuOpen} onClose = {() => setIsMenuOpen(false)} />
                <main className = "editBookContent">
                <p style = {{ color: "var(--muted)" }}> Loading book ..</p>
                </main>
            </div>
        );
    }

    if (!book) {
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
                onClose = {() => setIsMenuOpen(false)}
                />
                <main className = "editBookContent">
                <button
                    className = "editBookBackButton"
                    onClick = {() => navigate(-1)}
                    aria-label = "Back"
                >
                    <FontAwesomeIcon icon={faBackward} />
                </button>
                <p style = {{ color: "var(--muted)" }}>{error || "Book not found?"}</p>
                </main>
            </div>
        );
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
        onClose = {() => setIsMenuOpen(false)}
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
                <h3 className = "editBookAuthor"> {preview.authorName}</h3>
                <p className = "editBookDesc"> {preview.description} </p>
                </div>

                <div className = "editBookMiniBox">
                <h4>Location</h4>
                {preview.location?.level && preview.location?.shelf ? (
                    <p>
                    Level {preview.location.level} · Shelf {preview.location.shelf}
                    </p>
                ) : (
                    <p style = {{ color: "var(--muted)" }}> Location unavailable </p>
                )}
                </div>
            </section>

            {/* RIGHT */}
            <section className = "editBookFormPane">
                <div className = "editBookCard">
                <div className = "editBookCardHeader">
                    <h2 className = "editBookCardTitle"> Edit Book Details </h2>
                    <p className = "editBookCardSubtitle">
                    Update the fields below and save your changes.
                    </p>
                </div>

                <form className = "editBookForm" onSubmit = {handleSave}>
                    <label className = "editBookLabel">
                    Title
                    <input
                        value = {title}
                        onChange = {(e) => setTitle(e.target.value)}
                        className = "editBookInput"
                        placeholder = "e.g. Crime and Punishment"
                    />
                    </label>

                    <label className = "editBookLabel">
                    Author ID
                    <input
                        value = {authorId}
                        onChange = {(e) => setAuthorId(e.target.value)}
                        className = "editBookInput"
                        placeholder = "e.g. AU1001"
                    />
                    </label>

                    <label className = "editBookLabel">
                    Description
                    <textarea
                        value = {description}
                        onChange = {(e) => setDescription(e.target.value)}
                        className = "editBookTextarea"
                        rows = {5}
                        placeholder = "Write a short description…"
                    />
                    </label>

                    <div className = "editBookRow2">
                    <label className = "editBookLabel">
                        Language
                        <input
                        value = {language}
                        onChange = {(e) => setLanguage(e.target.value)}
                        className = "editBookInput"
                        placeholder = "English"
                        />
                    </label>

                    <label className = "editBookLabel">
                        Cover URL
                        <input
                        value = {coverUrl}
                        onChange = {(e) => setCoverUrl(e.target.value)}
                        className = "editBookInput"
                        placeholder = "https://..."
                        />
                    </label>
                    </div>

                    <div className = "editBookLocationBox">
                    <p className = "editBookLocationTitle"> Location </p>

                    <div className = "editBookRow2">
                        <label className = "editBookLabel">
                        Level (3–8)
                        <input
                            value = {level}
                            onChange = {(e) => setLevel(e.target.value)}
                            className = "editBookInput"
                            inputMode = "numeric"
                            placeholder = "3"
                        />
                        </label>

                        <label className = "editBookLabel">
                        Shelf
                        <input
                            value = {shelf}
                            onChange = {(e) => setShelf(e.target.value)}
                            className = "editBookInput"
                            placeholder = "A-12"
                        />
                        </label>
                    </div>
                    </div>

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
                        Save Changes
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

export default EditBook;