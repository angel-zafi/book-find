import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

// css
import "../css/manage.css";

function ManageUsersPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);

    // add
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [addError, setAddError] = useState("");

    const [newUsername, setNewUsername] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");


    // edit modal state
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const [editUsername, setEditUsername] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editPassword, setEditPassword] = useState("");


    const [editRole, setEditRole] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [editError, setEditError] = useState("");
    const [updating, setUpdating] = useState(false);

    async function fetchUsers() {
        const res = await fetch("http://localhost:5050/users", {
            headers: {
                "x-role": "librarian",
            },
        });

        if (!res.ok) throw new Error("Failed to load users");

        const data = await res.json();
        setUsers(data);
    }

    useEffect(() => {
        let alive = true;

        async function load() {
            try {
                await fetchUsers();
            } catch (err) {
                console.error(err);
            } finally {
                if (alive) setLoading(false);
            }
        }

        load();
        return () => { alive = false; };
    }, []);

    function isActive(path) {
        return location.pathname === path;
    }

    function isValidEmail(email) {
        // simple, fine for UI validation
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }


    function openAddModal() {
        setAddError("");
        setNewUsername("");
        setNewEmail("");
        setNewPassword("");
        setIsAddOpen(true);
    }

    function closeAddModal() {
        if (saving) return;
        setIsAddOpen(false);
    }

    async function handleCreateUser(e) {
        e.preventDefault();

        const username = newUsername.trim();
        const email = newEmail.trim();
        const password = newPassword;

        if (!username || !email || !password) {
            setAddError("Please enter Username, Email, and Password.");
            return;
        }

        if (!isValidEmail(email)) {
            setAddError("Please enter a valid email address.");
            return;
        }

        setSaving(true);
        setAddError("");

        try {
            const res = await fetch("http://localhost:5050/users", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-role": "librarian",
                },
                body: JSON.stringify({
                    name: username,
                    email,
                    password,
                    role: "librarian",
                }),
            });

            if (!res.ok) {
                const msg = await res.json().catch(() => null);
                throw new Error(msg?.message || "Failed to create user");
            }

            await fetchUsers();
            setIsAddOpen(false);
        } catch (err) {
            setAddError(err.message || "Create failed");
        } finally {
            setSaving(false);
        }
    }


    function openEditModal(user) {
        setEditingUser(user);
        setEditUsername(user?.name || "");
        setEditEmail(user?.email || "");
        setEditPassword("");
        setEditRole(user?.role || "user");
        setConfirmPassword("");
        setEditError("");
        setIsEditOpen(true);
    }

    function closeEditModal() {
        if (updating) return;
        setIsEditOpen(false);
        setEditingUser(null);
    }

    async function handleUpdateUser(e) {
        e.preventDefault();
        if (!editingUser) return;

        const user_id = editingUser.user_id;
        const username = editUsername.trim();
        const email = editEmail.trim();

        if (!username || !email) {
            setEditError("Please enter username and email.");
            return;
        }

        if (!isValidEmail(email)) {
            setEditError("Please enter a valid email address.");
            return;
        }

        if (
            editRole === "librarian" &&
            editingUser.role !== "librarian" &&
            !confirmPassword
        ) {
            setEditError("Confirmation password is required to promote to librarian.");
            return;
        }

        const payload = { username, email };

        if (editRole === "librarian" && editingUser.role !== "librarian") {
            payload.role = "librarian";
            payload.confirmPassword = confirmPassword;
        }

        setUpdating(true);
        setEditError("");

        try {
            const res = await fetch(`http://localhost:5050/users/${user_id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "x-role": "librarian",
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const msg = await res.json().catch(() => null);
                throw new Error(msg?.message || "Failed to update user");
            }

            await fetchUsers();
            closeEditModal();
        } catch (err) {
            setEditError(err.message || "Update failed");
        } finally {
            setUpdating(false);
        }
    }

    async function handleDeleteUser(user) {
        const user_id = user.user_id;
        if (user.is_current) {
            alert("You cannot delete the currently logged-in user.");
            return;
        }

        const ok = window.confirm(`Delete user ${user_id}? This cannot be undone.`);
        if (!ok) return;

        try {
            const res = await fetch(`http://localhost:5050/users/${user_id}`, {
                method: "DELETE",
                headers: { "x-role": "librarian" },
            });

            if (!res.ok) {
                const msg = await res.json().catch(() => null);

                // if backend blocks delete (409), show reason
                if (res.status === 409) {
                    alert(msg?.message || "Cannot delete this user.");
                    return;
                }

                throw new Error(msg?.message || "Failed to delete user");
            }

            await fetchUsers();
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
                    <h1 className = "manageTitle"> Manage Users </h1>

                    <button
                        className = "managePrimaryBtn"
                        type = "button"
                        onClick = {openAddModal}
                    >
                        + Add User
                    </button>
                </div>

                {loading && (
                    <div className = "manageHint"> Loading users… </div>
                )}

                {!loading && users.length === 0 && (
                    <div className = "manageHint"> No users found. </div>
                )}

                {!loading && users.length > 0 && (
                    <table className = "manageTable">
                        <thead>
                            <tr>
                                <th> ID </th>
                                <th> Username </th>
                                <th> Email </th>
                                <th> Role </th>
                                <th> Actions </th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map((u) => (
                                <tr key = {u.user_id}>
                                    <td>{u.user_id}</td>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>{u.role}</td>

                                    <td className = "manageActions">
                                        <button
                                            className = "manageActionBtn"
                                            type = "button"
                                            onClick = {() => openEditModal(u)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className = "manageActionBtn danger"
                                            type = "button"
                                            onClick = {() => handleDeleteUser(u)}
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
                                <h2 className = "modalTitle"> Add User </h2>

                                <button
                                    className = "modalClose"
                                    type = "button"
                                    onClick = {closeAddModal}
                                    aria-label = "Close"
                                >
                                    ✕
                                </button>
                            </div>

                            <form className = "modalForm" onSubmit = {handleCreateUser}>
                                <label className = "formLabel">
                                    Username
                                    <input
                                        value = {newUsername}
                                        onChange = {(e) => setNewUsername(e.target.value)}
                                        placeholder = "e.g. souuu"
                                        disabled = {saving}
                                    />
                                </label>

                                <label className = "formLabel">
                                    Email
                                    <input
                                        value = {newEmail}
                                        onChange = {(e) => setNewEmail(e.target.value)}
                                        placeholder = "user@email.com"
                                        disabled = {saving}
                                    />
                                </label>

                                <label className = "formLabel">
                                    Password
                                    <input
                                        type = "password"
                                        value = {newPassword}
                                        onChange = {(e) => setNewPassword(e.target.value)}
                                        placeholder = "Set a password"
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

                                    <button className = "modalBtn primary" type = "submit" disabled = {saving}>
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
                                <h2 className = "modalTitle"> Edit User </h2>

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
                                    ID: <strong>{editingUser?.user_id}</strong>
                                </span>
                            </div>

                            <form className = "modalForm" onSubmit = {handleUpdateUser}>
                                <label className = "formLabel">
                                    Username
                                    <input
                                        value = {editUsername}
                                        onChange = {(e) => setEditUsername(e.target.value)}
                                        placeholder = "Username"
                                        disabled = {updating}
                                    />
                                </label>

                                <label className = "formLabel">
                                    Email
                                    <input
                                        value = {editEmail}
                                        onChange = {(e) => setEditEmail(e.target.value)}
                                        placeholder = "user@email.com"
                                        disabled = {updating}
                                    />
                                </label>

                                <label className = "formLabel">
                                    Password
                                    <input
                                        type = "password"
                                        value = {editPassword}
                                        onChange = {(e) => setEditPassword(e.target.value)}
                                        placeholder = "Leave blank to keep current password"
                                        disabled = {updating}
                                    />
                                </label>

                                {editError && (
                                    <div className = "modalError"> {editError} </div>
                                )}

                                <label className = "formLabel">
                                    Role
                                    <select
                                        value = {editRole}
                                        onChange = {(e) => setEditRole(e.target.value)}
                                        disabled = {updating}
                                    >
                                        <option value = "user"> User </option>
                                        <option value = "librarian"> Librarian </option>
                                    </select>
                                </label>

                                {editRole === "librarian" && editingUser?.role !== "librarian" && (
                                    <label className = "formLabel">
                                        Confirm Promotion Password
                                        <input
                                            type = "password"
                                            value = {confirmPassword}
                                            onChange = {(e) => setConfirmPassword(e.target.value)}
                                            placeholder = "Admin confirmation password"
                                            disabled = {updating}
                                        />
                                    </label>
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

                                    <button
                                        className = "modalBtn primary"
                                        type = "submit"
                                        disabled = {updating}
                                    >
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

export default ManageUsersPage;
