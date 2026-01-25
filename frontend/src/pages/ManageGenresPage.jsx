import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

// css
import "../css/manage.css";

function ManageGenresPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [genres, setGenres] = useState([]);


    const [isAddOpen, setIsAddOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [addError, setAddError] = useState("");

    const [newGenreName, setNewGenreName] = useState("");

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingGenre, setEditingGenre] = useState(null);

    const [editName, setEditName] = useState("");
    const [editError, setEditError] = useState("");
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        let alive = true;

        async function load() {
            try {
                await fetchGenres();
            } catch (err) {
                console.error(err);
            } finally {
                if (alive) setLoading(false);
            }
        }

        load();
        return () => { alive = false; };
    }, []);

    async function fetchGenres() {
        const res = await fetch("http://localhost:5050/genres", {
            headers: { "x-role": "librarian" },
        });

        if (!res.ok) throw new Error("Failed to load genres");

        const data = await res.json();
        setGenres(data);
    }

    function openAddModal() {
        setAddError("");
        setNewGenreName("");
        setIsAddOpen(true);
    }

    function closeAddModal() {
        if (saving) return;
        setIsAddOpen(false);
    }


    function openEditModal(genre) {
        setEditingGenre(genre);
        setEditName(genre.genre_name || "");
        setEditError("");
        setIsEditOpen(true);
    }

    function closeEditModal() {
        if (updating) return;
        setIsEditOpen(false);
        setEditingGenre(null);
    }

    async function handleCreateGenre(e) {
        e.preventDefault();

        const genre_name = newGenreName.trim();

        if (!genre_name) {
            setAddError("Please enter Genre Name");
            return;
        }

        setSaving(true);
        setAddError("");

        try {
            const res = await fetch("http://localhost:5050/genres", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-role": "librarian",
                },
                body: JSON.stringify({ genre_name }),
            });

            if (!res.ok) {
                const msg = await res.json().catch(() => null);
                throw new Error(msg?.message || "Failed to create genre");
            }

            await fetchGenres();
            setIsAddOpen(false);
        } catch (err) {
            setAddError(err.message || "Something went wrong");
        } finally {
            setSaving(false);
        }
    }

    async function handleUpdateGenre(e) {
        e.preventDefault();
        if (!editingGenre) return;

        const genre_id = editingGenre.genre_id;
        const genre_name = editName.trim();

        if (!genre_name) {
            setEditError("Please enter a Genre Name.");
            return;
        }

        setUpdating(true);
        setEditError("");

        try {
            const res = await fetch(`http://localhost:5050/genres/${genre_id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "x-role": "librarian",
                },
                body: JSON.stringify({ genre_name }),
            });

            if (!res.ok) {
                const msg = await res.json().catch(() => null);
                throw new Error(msg?.message || "Failed to update genre");
            }

            await fetchGenres();
            closeEditModal();
        } catch (err) {
            setEditError(err.message || "Update failed");
        } finally {
            setUpdating(false);
        }
    }

    function isActive(path) {
        return location.pathname === path;
    }

    async function handleDelete(genre_id) {
        if (!window.confirm("Delete this genre?")) return;

        try {
            const res = await fetch(
                `http://localhost:5050/genres/${genre_id}`,
                {
                    method: "DELETE",
                    headers: { "x-role": "librarian" },
                }
            );

            if (!res.ok) throw new Error("Failed to delete");

            await fetchGenres();
        } catch (err) {
            alert(err.message || "Delete failed");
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
            <div className = "manageHeaderRow">
                <h1 className = "manageTitle"> Manage Genres </h1>

                <button
                    className = "managePrimaryBtn"
                    type = "button"
                    onClick = {openAddModal}
                >
                    + Add Genre
                </button>
            </div>

            {loading && (
            <div className = "manageHint"> Loading genres… </div>
            )}

            {!loading && genres.length === 0 && (
            <div className = "manageHint"> No genres found. </div>
            )}

            {!loading && genres.length > 0 && (
            <table className = "manageTable">
                <thead>
                <tr>
                    <th> ID </th>
                    <th> Name </th>
                    <th> Actions </th>
                </tr>
                </thead>

                <tbody>
                {genres.map((g) => (
                <tr key = {g.genre_id}>
                    <td>{g.genre_id}</td>
                    <td>{g.genre_name}</td>
                    <td className = "manageActions">
                        <button
                            className = "manageActionBtn"
                            onClick = {() => openEditModal(g)}
                        >
                            Edit
                        </button>
                        <button
                            className = "manageActionBtn danger"
                            onClick = {() => handleDelete(g.genre_id)}
                        >
                            Delete
                        </button>
                    </td>
                </tr>
                ))}
                </tbody>
            </table>
            )}

            {isAddOpen && (
                <div className = "modalOverlay" onMouseDown = {closeAddModal}>
                    <div
                        className = "modalCard"
                        onMouseDown = {(e) => e.stopPropagation()}
                        role = "dialog"
                        aria-modal = "true"
                    >
                        <div className = "modalHeader">
                            <h2 className = "modalTitle"> Add Genre </h2>

                            <button
                                className = "modalClose"
                                type = "button"
                                onClick = {closeAddModal}
                                aria-label = "Close"
                            >
                                X
                            </button>
                        </div>

                        <form className = "modalForm" onSubmit = {handleCreateGenre}>    
                            <label className = "formLabel">
                                Genre Name
                                <input
                                    value = {newGenreName}
                                    onChange = {(e) => setNewGenreName(e.target.value)}
                                    placeholder = "e.g. Crime Fiction"
                                    disabled = {saving}
                                />
                            </label>

                            {addError && (
                                <div className = "modalError"> {addError} </div>
                            )}

                            <div className = "modalActions">
                                <button
                                    className = "modalBtn"
                                    type = "button"
                                    onClick = {closeAddModal}
                                    disabled = {saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    className = "modalBtn"
                                    type = "submit"
                                    disabled = {saving}
                                >
                                    {saving ? "Saving..." : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isEditOpen && (
                <div className = "modalOverlay" onMouseDown = {closeEditModal}>
                    <div
                        className = "modalCard"
                        onMouseDown = {(e) => e.stopPropagation()}
                        role = "dialog"
                        aria-modal = "true"
                    >
                        <div className = "modalHeader">
                            <h2 className = "modalTitle"> Edit Genre </h2>

                            <button
                                className = "modalClose"
                                type = "button"
                                onClick = {closeEditModal}
                                aria-label = "Close"
                            >
                                ✕
                            </button>
                        </div>

                        <div className = "modalSub">
                            <span className = "modalMeta">
                                ID: <strong>{editingGenre?.genre_id}</strong>
                            </span>
                        </div>

                        <form className = "modalForm" onSubmit = {handleUpdateGenre}>
                            <label className = "formLabel">
                                Genre Name
                                <input
                                    value = {editName}
                                    onChange = {(e) => setEditName(e.target.value)}
                                    placeholder = "e.g. Crime Fiction"
                                    disabled = {updating}
                                />
                            </label>

                            {editError && (
                                <div className = "modalError"> {editError} </div>
                            )}

                            <div className = "modalActions">
                                <button
                                    className = "modalBtn"
                                    type = "button"
                                    onClick = {closeEditModal}
                                    disabled = {updating}
                                >
                                    Cancel
                                </button>

                                <button className = "modalBtn primary" type = "submit" disabled = {updating}>
                                    {updating ? "Saving..." : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
        </div>
    );
}

export default ManageGenresPage;
