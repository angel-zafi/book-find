import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

// css
import "../css/manage.css";

function ManageBooksPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [books, setBooks] = useState([]);

    useEffect(() => {
        let alive = true;

        async function load() {
            try {
                setLoading(true);

                const res = await fetch("http://localhost:5050/books/homepage", {
                    headers: {
                        "x-role": "librarian",
                    },
                });

                if (!res.ok) throw new Error("Failed to load books");

                const data = await res.json();
                if (alive) setBooks(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error(err);
                if (alive) setBooks([]);
            } finally {
                if (alive) setLoading(false);
            }
        }

        load();
        return () => {
            alive = false;
        };
    }, []);

    function isActive(path) {
        return location.pathname === path;
    }

    async function handleDelete(book_id) {
        try {
            const res = await fetch(`http://localhost:5050/books/${book_id}`, {
                method: "DELETE",
                headers: {
                    "x-role": "librarian",
                },
            });

            if (!res.ok) throw new Error("Failed to delete");

            setBooks((prev) => prev.filter((b) => b.book_id !== book_id));
        } catch (err) {
            console.error(err);
        }
    }

    return (
        <div className = "managePage">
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

        <LibrarianSubNav />

        <main className = "manageContent">
            <h1 className = "manageTitle"> Manage Books </h1>

            {loading && (
            <div className = "manageHint"> Loading books… </div>
            )}

            {!loading && books.length === 0 && (
            <div className = "manageHint"> No books found. </div>
            )}

            {!loading && books.length > 0 && (
            <table className = "manageTable">
                <thead>
                <tr>
                    <th> ID </th>
                    <th> Title </th>
                    <th> Author </th>
                    <th> Language </th>
                    <th> Copies Available </th>
                    <th> Location </th>
                </tr>
                </thead>

                <tbody>
                {books.map((b) => (
                    <tr
                    key = {b.book_id}
                    className = "clickableRow"
                    onClick = {() => navigate(`/books/${b.book_id}`)}
                    >
                    <td>{b.book_id}</td>
                    <td>{b.title}</td>
                    <td>{b.authorName}</td>

                    <td>
                        <div className = "genreChips">
                        {(b.genres || []).slice(0, 3).map((g) => (
                            <span key = {g} className = "genreChip">
                            {g}
                            </span>
                        ))}

                        {(b.genres || []).length > 3 && (
                            <span className = "genreMore">
                            +{(b.genres || []).length - 3}
                            </span>
                        )}
                        </div>
                    </td>

                    <td>
                        {b.availableCopies} / {b.totalCopies}
                    </td>

                    <td>
                        L{b.location?.level} - {b.location?.shelf}
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            )}
        </main>
        </div>
    );
}

export default ManageBooksPage;
