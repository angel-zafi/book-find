
import React, { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";

import "../css/reservation.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import ReservationEditModal, { makeIsoDate } from "../components/ReservationEditModal";


function ReservationsPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { currentUser } = useAuth();

    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingReservation, setEditingReservation] = useState(null);

    const [editValues, setEditValues] = useState({
        day: "",
        month: "",
        year: "",
        weeks: "3",
    });

    const maxReservations = 3;
    const canAddMore = reservations.length < maxReservations;

    useEffect(() => {
        let alive = true;

        async function load() {
            if (!currentUser) {
            setReservations([]);
            setLoading(false);
            return;
            }

            try {
            setLoading(true);

            const res = await fetch(
                `http://localhost:5050/reservations?user_id=${currentUser.user_id}`
            );
            const reservationsData = await res.json();
            if (!res.ok) throw new Error(reservationsData.message || "Failed to load");

            const uniqueBookIds = [...new Set(reservationsData.map(r => r.book_id))];

            const bookEntries = await Promise.all(
                uniqueBookIds.map(async (bookId) => {
                    const bRes = await fetch(`http://localhost:5050/books/${bookId}`);
                    const bData = await bRes.json();
                    if (!bRes.ok) return [bookId, null];
                    return [bookId, bData];
                })
            );

            const bookMap = Object.fromEntries(bookEntries);

            const enriched = reservationsData.map((r) => {
                const b = bookMap[r.book_id];
                return {
                    ...r,
                    bookTitle: b?.title ?? r.book_id,
                    authorName: b?.authorName ?? "Unknown author",
                    cover_url: b?.cover_url ?? "",
                };
            });

            if (alive) setReservations(enriched);
            } catch (e) {
                console.error(e);
            if (alive) setReservations([]);
            } finally {
                if (alive) setLoading(false);
            }
        }

        load();
        return () => { alive = false; };
    }, [currentUser]);

    function startEdit(reservation) {
        setEditingReservation(reservation);

        const [y, m, d] = (reservation.date || "").split("-");

        setEditValues({
            day: d || "",
            month: m || "",
            year: y || "",
            weeks: reservation.weeks ? String(reservation.weeks) : "3",
        });

        setIsEditOpen(true);
    }

    function closeEditModal() {
        setIsEditOpen(false);
        setEditingReservation(null);
    }

    async function saveEditModal() {
        if (!editingReservation) return;
        if (!currentUser) {
            alert("Please log in !");
            return;
        }

        const isoDate = makeIsoDate(editValues);
        if (!isoDate) {
            alert("Please select DD / MM / YYYY.");
            return;
        }

        try {
            const res = await fetch(`http://localhost:5050/reservations/${editingReservation._id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: currentUser.user_id,
                date: isoDate,
                weeks: Number(editValues.weeks),
            }),
            });

            const updated = await res.json();
            if (!res.ok) throw new Error(updated.message || "Failed to update");

            setReservations(prev =>
            prev.map(r => (r._id === updated._id ? { ...r, ...updated } : r))
            );

            closeEditModal();
        } catch (err) {
            console.error(err);
            alert(err.message || "Error updating reservation");
        }
    }

    function formatDate(dateStr) {
        const d = new Date(dateStr);
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    }

    function addWeeks(dateStr, weeks) {
        if (!dateStr) return "—";
        const d = new Date(`${dateStr}T00:00:00`);
        d.setDate(d.getDate() + Number(weeks) * 7);
        const dd = String(d.getDate()).padStart(2, "0");
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const yyyy = d.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    }

    async function deleteReservation(id) {
        if (!currentUser) {
            alert("Please log in.");
            return;
        }

        const ok = window.confirm("Delete this reservation?");
        if (!ok) return;

        try {
            const res = await fetch(`http://localhost:5050/reservations/${id}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: currentUser.user_id }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to delete");

            setReservations((prev) => prev.filter((r) => r._id !== id));
        } catch (err) {
            console.error(err);
            alert(err.message || "Error deleting reservation");
        }
    }

    function resolveCoverSrc(cover_url) {
        if (!cover_url) return "";
        if (cover_url.startsWith("blob:")) return cover_url;
        if (cover_url.startsWith("/uploads/")) {
            return `http://localhost:5050${cover_url}`;
        }
        return cover_url;
    }

    return (
        <div className = "reservationsPage">
            {/* top bar */}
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

            <main className = "reservationsContent">

                <h1 className = "reservationsTitle"> Reservations </h1>

                {!currentUser && (
                <p className = "reservationsInfoText">
                    Please log in to view your reservations !!
                </p>
                )}

                <p className = "reservationsInfoText">
                You can have up to {maxReservations} reservations at a time.{" "}
                {canAddMore
                    ? `You may create ${maxReservations - reservations.length} more reservation(s).`
                    : "You have reached the maximum number of reservations."}
                </p>

                <section className = "reservationsList">
                {reservations.length === 0 && (
                    <p> You have no reservations yet ! </p>
                )}
                {loading && <p> Loading your reservations .. </p>}

                {reservations.map((res, index) => {
                    return (
                    <article
                    key = {res._id}
                    className = "reservationsCard"
                    >
                        <div className = "reservationsCardMain">
                        <div className = "reservationsBookCover">
                            {res.cover_url ? (
                                <img
                                    src = {resolveCoverSrc(res.cover_url)}
                                    alt = {res.bookTitle}
                                    className = "reservationsBookCoverImg"
                                />
                            ) : (
                                <div className = "reservationsBookCoverPlaceholder" />
                            )}
                        </div>

                        <div className = "reservationsText">
                            <h2 className = "reservationsBookTitle"> {res.bookTitle} </h2>
                            <h3 className = "reservationBookAuthor" > by {res.authorName} </h3>

                            <div className = "reservationDates">
                            <span> {formatDate(res.date)} </span>
                            <span> to </span>
                            <span>
                            {res.return_date ? formatDate(res.return_date) : addWeeks(res.date, res.weeks ?? 3)}
                            </span>
                            </div>
                        </div>

                        </div>
                        <footer className = "reservationsCardFooter">
                        <span className = "reservationsIndex">
                            Reservation {index + 1}
                        </span>

                        <div className = "reservationsActions">
                            <button
                            type = "button"
                            className = "reservationsEditButton"
                            onClick = {() => startEdit(res)}
                            >
                            Edit
                            </button>

                            <button
                            type="button"
                            className="reservationDeleteButton"
                            onClick={() => deleteReservation(res._id)}
                            >
                            <FontAwesomeIcon icon={faTrash} />
                            </button>
                        </div>
                        </footer>
                    </article>
                    );
                })}

                <ReservationEditModal
                isOpen = {isEditOpen}
                values = {editValues}
                setValues = {setEditValues}
                onClose = {closeEditModal}
                onSave = {saveEditModal}
                showStatus = {false}
                />
                </section>
            </main>
        </div>
    );
}

export default ReservationsPage;
