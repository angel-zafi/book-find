import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

import ReservationCreateModal from "../components/ReservationAddModal";
import ReservationEditModal, { makeIsoDate } from "../components/ReservationEditModal";

// css
import "../css/manage.css";

function ManageReservationsPage() {
    const API_BASE = "http://localhost:5050";
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // data
    const [loading, setLoading] = useState(true);
    const [reservations, setReservations] = useState([]);
    const [userOptions, setUserOptions] = useState([]);
    const [bookOptions, setBookOptions] = useState([]);

    // modals
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingReservation, setEditingReservation] = useState(null);

    const [editValues, setEditValues] = useState({
        user_id: "",
        book_id: "",
        day: "",
        month: "",
        year: "",
        weeks: "3",
        status: "Active",
    });

    async function refreshReservations() {
        const res = await fetch(`${API_BASE}/reservations`, {
            headers: { "x-role": "librarian" },
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load reservations");

        setReservations(Array.isArray(data) ? data : []);
    }

    async function loadOptions() {
        const [uRes, bRes] = await Promise.all([
            fetch(`${API_BASE}/users`, { headers: { "x-role": "librarian" } }),
            fetch(`${API_BASE}/books/homepage`, { headers: { "x-role": "librarian" } }),
        ]);

        const [users, books] = await Promise.all([uRes.json(), bRes.json()]);

        if (!uRes.ok) throw new Error(users.message || "Failed to load users");
        if (!bRes.ok) throw new Error(books.message || "Failed to load books");

        setUserOptions(Array.isArray(users) ? users : []);
        setBookOptions(Array.isArray(books) ? books : []);
    }

    useEffect(() => {
        let alive = true;

        async function init() {
            try {
                setLoading(true);
                await Promise.all([refreshReservations(), loadOptions()]);
            } catch (err) {
                console.error(err);
                if (!alive) return;
                setReservations([]);
                setUserOptions([]);
                setBookOptions([]);
            } finally {
                if (alive) setLoading(false);
            }
        }

        init();

        return () => { alive = false; };
    }, []);

    function openAddModal() {
        setIsAddOpen(true);
    }

    function closeAddModal() {
        setIsAddOpen(false);
    }

    function startEdit(reservation) {
        setEditingReservation(reservation);

        const [y, m, d] = String(reservation.date || "").split("-");

        setEditValues({
            user_id: reservation.user_id || "",
            book_id: reservation.book_id || "",
            day: d || "",
            month: m || "",
            year: y || "",
            weeks: reservation.weeks ? String(reservation.weeks) : "3",
            status: reservation.status || "Active",
        });

        setIsEditOpen(true);
    }

    function closeEditModal() {
        setIsEditOpen(false);
        setEditingReservation(null);
    }

    async function saveEditModal() {
        if (!editingReservation) return;

        const isoDate = makeIsoDate(editValues);
        if (!isoDate) {
            alert("Please select DD / MM / YYYY.");
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/reservations/${editingReservation._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "x-role": "librarian",
                },
                body: JSON.stringify({
                    user_id: String(editValues.user_id || "").trim(),
                    book_id: String(editValues.book_id || "").trim(),
                    date: isoDate,
                    weeks: Number(editValues.weeks),
                    status: String(editValues.status || "Active"),
                }),
            });

            const updated = await res.json();
            if (!res.ok) throw new Error(updated.message || "Failed to update reservation");

            setReservations((prev) =>
                prev.map((r) => (r._id === updated._id ? { ...r, ...updated } : r))
            );

            closeEditModal();
        } catch (err) {
            console.error(err);
            alert(err.message || "Error updating reservation");
        }
    }

    async function deleteReservation(id) {
        const ok = window.confirm("Delete this reservation?");
        if (!ok) return;

        try {
            const res = await fetch(`${API_BASE}/reservations/${id}`, {
                method: "DELETE",
                headers: { "x-role": "librarian" },
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to delete");

            setReservations((prev) => prev.filter((r) => r._id !== id));
        } catch (err) {
            console.error(err);
            alert(err.message || "Error deleting reservation");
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
            <h1 className = "manageTitle"> Manage Reservations </h1>

            <button
                className = "managePrimaryBtn"
                type = "button"
                onClick = {openAddModal}
            >
                + Add Reservation
            </button>
            </div>

            {loading && (
            <div className = "manageHint"> Loading reservations… </div>
            )}

            {!loading && reservations.length === 0 && (
            <div className = "manageHint"> No reservations found. </div>
            )}

            {!loading && reservations.length > 0 && (
            <table className = "manageTable">
                <thead>
                <tr>
                    <th> ID </th>
                    <th> Book </th>
                    <th> User </th>
                    <th> Date </th>
                    <th> Weeks </th>
                    <th> Status </th>
                    <th> Actions </th>
                </tr>
                </thead>

                <tbody>
                {reservations.map((r) => (
                    <tr key = {r._id}>
                    <td> {r._id} </td>
                    <td> {r.book_id} </td>
                    <td> {r.user_id} </td>
                    <td> {r.date} </td>
                    <td> {r.weeks ?? 3} </td>
                    <td> {r.status} </td>

                    <td className = "manageActions">
                        <button
                        className = "manageActionBtn"
                        onClick = {() => startEdit(r)}
                        >
                        Edit
                        </button>

                        <button
                        className = "manageActionBtn danger"
                        onClick = {() => deleteReservation(r._id)}
                        >
                        Delete
                        </button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            )}

            <ReservationCreateModal
            isOpen = {isAddOpen}
            onClose = {closeAddModal}
            onCreated = {(created) => {
                setReservations((prev) => [created, ...prev]);
                closeAddModal();
            }}
            mode = "librarian"
            />

            <ReservationEditModal
            isOpen = {isEditOpen}
            values = {editValues}
            setValues = {setEditValues}
            mode = "librarian"
            userOptions = {userOptions}
            bookOptions = {bookOptions}
            onClose = {closeEditModal}
            onSave = {saveEditModal}
            showStatus = {true}
            />
        </main>
        </div>
    );
}

export default ManageReservationsPage;

