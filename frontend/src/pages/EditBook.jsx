import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

import "../css/editBook.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBackward } from "@fortawesome/free-solid-svg-icons";

const API_BASE = "http://localhost:5050";

function normalizeGenre(raw) {
    return raw
        .trim()
        .replace(/\s+/g, " ")
        .replace(/^./, (c) => c.toUpperCase());
}

export default function EditBook() {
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
    const [level, setLevel] = useState("");
    const [shelf, setShelf] = useState("");

    // genres
    const [genreOptions, setGenreOptions] = useState([]);
    const [selectedGenres, setSelectedGenres] = useState([]);
    const [genreInput, setGenreInput] = useState("");

    // cover
    const [newCover, setNewCover] = useState(null);
    const [newCoverPreview, setNewCoverPreview] = useState("");

    // load genres
    useEffect(() => {
        let alive = true;

        async function loadGenres() {
            try {
                const res = await fetch(`${API_BASE}/genres/unique`);
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || "Failed to load genres");
                }

                if (alive) {
                    setGenreOptions(Array.isArray(data) ? data : []);
                }
            } catch (e) {
                console.error(e);
            }
        }

        loadGenres();

        return () => {
            alive = false;
        };
    }, []);

    // load book
    useEffect(() => {
        let alive = true;

        async function loadBook() {
            try {
                setLoading(true);
                setError("");

                const res = await fetch(`${API_BASE}/books/${bookId}`);
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || "Failed to load book");
                }

                if (!alive) return;

                setBook(data);

                setTitle(data.title ?? "");
                setAuthorId(data.author_id ?? "");
                setDescription(data.description ?? "");
                setLanguage(data.language ?? "English");
                setLevel(data.location?.level ?? "");
                setShelf(data.location?.shelf ?? "");

                setSelectedGenres(Array.isArray(data.genres) ? data.genres : []);
                setGenreInput("");

                if (Array.isArray(data.genres) && data.genres.length > 0) {
                    setGenreOptions((prev) => {
                        const merged = [
                            ...new Set([...(prev || []), ...data.genres]),
                        ];
                        return merged.sort();
                    });
                }
            } catch (e) {
                console.error(e);
                if (!alive) return;

                setBook(null);
                setError(e.message || "Book not found");
            } finally {
                if (alive) {
                    setLoading(false);
                }
            }
        }

        if (bookId) {
            loadBook();
        }

        return () => {
            alive = false;
        };
    }, [bookId]);

    function toggleGenre(g) {
        setSelectedGenres((prev) =>
            prev.includes(g)
                ? prev.filter((x) => x !== g)
                : [...prev, g]
        );
    }

    function addGenreFromInput() {
        const g = normalizeGenre(genreInput);
        if (!g) return;

        setSelectedGenres((prev) =>
            prev.includes(g) ? prev : [...prev, g]
        );

        setGenreOptions((prev) =>
            prev.includes(g) ? prev : [...prev, g].sort()
        );

        setGenreInput("");
    }

    function onCoverChange(e) {
        const file = e.target.files?.[0] || null;
        setNewCover(file);

        if (file) {
            const url = URL.createObjectURL(file);
            setNewCoverPreview(url);
        } else {
            setNewCoverPreview("");
        }
    }

    function resolveCoverSrc(cover_url) {
        if (!cover_url) return "";
        if (cover_url.startsWith("blob:")) return cover_url;
        if (cover_url.startsWith("/uploads/")) {
            return `${API_BASE}${cover_url}`;
        }
        return cover_url;
    }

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

    const preview = useMemo(() => {
        const fallbackCover = book?.cover_url || "";
        const cover_url = newCoverPreview || fallbackCover;

        return {
            title: title || book?.title || "",
            authorName: book?.authorName || "(author)",
            description: description || book?.description || "",
            cover_url,
            location: {
                level:
                    level !== ""
                        ? Number(level)
                        : book?.location?.level,
                shelf: shelf || book?.location?.shelf,
            },
            genresList: selectedGenres,
        };
    }, [
        title,
        description,
        newCoverPreview,
        level,
        shelf,
        selectedGenres,
        book,
    ]);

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
            const fd = new FormData();

            fd.append("author_id", authorId.trim());
            fd.append("title", title.trim());
            fd.append("description", description.trim());
            fd.append("language", language.trim());
            fd.append("genres", JSON.stringify(selectedGenres));
            fd.append(
                "location",
                JSON.stringify({
                    level: Number(level),
                    shelf: String(shelf).trim(),
                })
            );

            if (newCover) {
                fd.append("cover", newCover);
            }

            const res = await fetch(`${API_BASE}/books/${bookId}`, {
                method: "PUT",
                body: fd,
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Update failed");
            }

            alert("Book updated!");
            navigate(`/books/${bookId}`);
        } catch (e) {
            console.error(e);
            setError(e.message || "Backend not responding :(");
        }
    }

    // ===== UI STATES =====
    if (!isLibrarian) {
        return (
        <div className="editBookPage">
            <Header
            primary = "BookEasy"
            secondary = "Request Box"
            emphasize = "primary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />
            <MenuSidebar isOpen = {isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            <main className = "editBookContent">
            <button
                className = "editBookBackButton"
                onClick = {() => navigate(-1)}
                aria-label = "Back"
                type = "button"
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
        <div className="editBookPage">
            <Header
            primary="BookEasy"
            secondary="Edit Book"
            emphasize="primary"
            onMenuClick={() => setIsMenuOpen(true)}
            />
            <MenuSidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            <main className="editBookContent">
            <p style={{ color: "var(--muted)" }}>Loading book ..</p>
            </main>
        </div>
        );
    }

    if (!book) {
        return (
        <div className="editBookPage">
            <Header
            primary="BookEasy"
            secondary="Edit Book"
            emphasize="primary"
            onMenuClick={() => setIsMenuOpen(true)}
            />
            <MenuSidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            <main className="editBookContent">
            <button
                className="editBookBackButton"
                onClick={() => navigate(-1)}
                aria-label="Back"
                type="button"
            >
                <FontAwesomeIcon icon={faBackward} />
            </button>

            <p style={{ color: "var(--muted)" }}>{error || "Book not found?"}</p>
            </main>
        </div>
        );
    }

    // ===== MAIN EDIT UI =====
    return (
        <div className="editBookPage">
        <Header
            primary="BookEasy"
            secondary="Edit Book"
            emphasize="primary"
            onMenuClick={() => setIsMenuOpen(true)}
        />

        <MenuSidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

        <main className="editBookContent">
            <button
            className="editBookBackButton"
            onClick={() => navigate(-1)}
            aria-label="Back"
            type="button"
            >
            <FontAwesomeIcon icon={faBackward} />
            </button>

            <div className="editBookShell">
            {/* LEFT */}
            <section className="editBookPreviewPane">
                <div className="editBookCover">
                {preview.cover_url ? (
                    <img
                    src={resolveCoverSrc(preview.cover_url)}
                    alt={preview.title}
                    className="editBookCoverImg"
                    />
                ) : (
                    <div className="editBookCoverPlaceholder" />
                )}
                </div>

                <div className="editBookMeta">
                <h2 className="editBookTitle">{preview.title}</h2>
                <h3 className="editBookAuthor">{preview.authorName}</h3>
                <p className="editBookDesc">{preview.description}</p>
                </div>

                <div className="editBookMiniBox">
                <h4>Location</h4>
                {preview.location?.level && preview.location?.shelf ? (
                    <p>
                    Level {preview.location.level} · Shelf {preview.location.shelf}
                    </p>
                ) : (
                    <p style={{ color: "var(--muted)" }}>Location unavailable</p>
                )}
                </div>
            </section>

            {/* RIGHT */}
            <section className="editBookFormPane">
                <div className="editBookCard">
                <div className="editBookCardHeader">
                    <h2 className="editBookCardTitle">Edit Book Details</h2>
                    <p className="editBookCardSubtitle">
                    Update the fields below and save your changes.
                    </p>
                </div>

                <form className="editBookForm" onSubmit={handleSave}>
                    <label className="editBookLabel">
                    Title
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="editBookInput"
                        placeholder="e.g. Crime and Punishment"
                    />
                    </label>

                    <label className="editBookLabel">
                    Author ID
                    <input
                        value={authorId}
                        onChange={(e) => setAuthorId(e.target.value)}
                        className="editBookInput"
                        placeholder="e.g. AU1001"
                    />
                    </label>

                    <label className="editBookLabel">
                    Description
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="editBookTextarea"
                        rows={5}
                        placeholder="Write a short description…"
                    />
                    </label>

                    {/* GENRES */}
                    <div className="editBookLabel">
                    <p style={{ margin: 0 }}>Genres (optional)</p>

                    {genreOptions.length > 0 && (
                        <div className="genrePillWrap" style={{ marginTop: 8 }}>
                        {genreOptions.map((g) => {
                            const active = selectedGenres.includes(g);

                            return (
                            <button
                                key={g}
                                type="button"
                                className={`genrePill ${active ? "active" : ""}`}
                                onClick={() => toggleGenre(g)}
                                aria-pressed={active}
                                title={active ? "Remove genre" : "Add genre"}
                            >
                                {g}
                            </button>
                            );
                        })}
                        </div>
                    )}

                    <input
                        className="editBookInput"
                        type="text"
                        value={genreInput}
                        onChange={(e) => setGenreInput(e.target.value)}
                        placeholder="Add a new genre and press Enter"
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                addGenreFromInput(); // this should also add to options + select it
                            }
                        }}
                        style={{ marginTop: 10 }}
                    />
                    </div>

                    <div className="editBookRow2">
                    <label className="editBookLabel">
                        Language
                        <input
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="editBookInput"
                        placeholder="English"
                        />
                    </label>

                    <label className="editBookLabel">
                        Cover Photo
                        <div className="coverUpload">
                        <input type="file" accept="image/*" onChange={onCoverChange} />
                        <span className="coverHint">
                            {newCover ? newCover.name : "Click to upload image"}
                        </span>
                        </div>
                    </label>
                    </div>

                    <div className="editBookLocationBox">
                    <p className="editBookLocationTitle">Location</p>

                    <div className="editBookRow2">
                        <label className="editBookLabel">
                        Level (3–8)
                        <input
                            value={level}
                            onChange={(e) => setLevel(e.target.value)}
                            className="editBookInput"
                            inputMode="numeric"
                            placeholder="3"
                        />
                        </label>

                        <label className="editBookLabel">
                        Shelf
                        <input
                            value={shelf}
                            onChange={(e) => setShelf(e.target.value)}
                            className="editBookInput"
                            placeholder="A-12"
                        />
                        </label>
                    </div>
                    </div>

                    {error && <p className="editBookError">{error}</p>}

                    <div className="editBookButtons">
                    <button
                        type="button"
                        className="editBookSecondaryBtn"
                        onClick={() => navigate(-1)}
                    >
                        Cancel
                    </button>

                    <button type="submit" className="editBookPrimaryBtn">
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
