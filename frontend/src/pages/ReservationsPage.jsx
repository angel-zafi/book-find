
import React, { useMemo, useState } from "react";
import "../css/reservation.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

// data ?? yeah data folder
import { BOOKS } from "../data/books";
import { AUTHORS } from "../data/authors";
import { RESERVATIONS } from "../data/reservations";


function ReservationsPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const initialReservations = useMemo(() => {
        return RESERVATIONS.map((res, index) => {
        const book = BOOKS.find((b) => b.book_id === res.book_id);
        const author = book
            ? AUTHORS.find((a) => a.author_id === book.author_id)
            : null;

        return {
            reservation_id:
            res.reservation_id ||
            res.id ||
            `RES-${index + 1}`, // the id thing
            bookTitle: book ? book.title : "Unknown title",
            authorName: author ? author.author_name : "Unknown author",
            startDate: res.borrow_date || "", 
            endDate: res.return_date || "",   
        };
        });
    }, []);

    const [reservations, setReservations] = useState(initialReservations);
    const [editingId, setEditingId] = useState(null);
    const [editValues, setEditValues] = useState({
        startDate: "",
        endDate: "",
    });

    const maxReservations = 3;
    const canAddMore = reservations.length < maxReservations;

    function startEdit(reservation) {
        setEditingId(reservation.reservation_id);
        setEditValues({
        startDate: reservation.startDate || "",
        endDate: reservation.endDate || "",
        });
    }

    function cancelEdit() {
        setEditingId(null);
        setEditValues({ startDate: "", endDate: "" });
    }

    function saveEdit(id) {
        setReservations((prev) =>
        prev.map((r) =>
            r.reservation_id === id ? { ...r, ...editValues } : r
        )
        );
        cancelEdit();
    }

    function deleteReservation(id) {
        setReservations((prev) =>
        prev.filter((r) => r.reservation_id !== id)
        );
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

                {reservations.map((res, index) => {
                    const isEditing = editingId === res.reservation_id;

                    return (
                    <article
                    key = {res.reservation_id}
                    className = "reservationCard"
                    >
                        <div className = "reservationCardMain">
                        <div className = "reservationBookCover" />

                        <div className = "reservationText">
                            <h2 className = "reservationBookTitle">
                            {res.bookTitle}
                            </h2>
                            <h3 className = "reservationBookAuthor">
                            by {res.authorName}
                            </h3>

                            <div className = "reservationDates">
                            {isEditing ? (
                                <>
                                <input
                                    type = "text"
                                    placeholder = "DD/MM/YYYY"
                                    value = {editValues.startDate}
                                    onChange = {(e) =>
                                    setEditValues((prev) => ({
                                        ...prev,
                                        startDate: e.target.value,
                                    }))
                                    }
                                />
                                <span> to </span>
                                <input
                                    type = "text"
                                    placeholder = "DD/MM/YYYY"
                                    value = {editValues.endDate}
                                    onChange = {(e) =>
                                    setEditValues((prev) => ({
                                        ...prev,
                                        endDate: e.target.value,
                                    }))
                                    }
                                />
                                </>
                            ) : ( // :(
                                <>
                                <span>
                                    {res.startDate || "DD/MM/YYYY"}
                                </span>
                                <span> to </span>
                                <span>
                                    {res.endDate || "DD/MM/YYYY"}
                                </span>
                                </>
                            )}
                            </div>
                        </div>
                        </div>

                        <footer className = "reservationCardFooter">
                        <span className = "reservationIndex">
                            Reservation {index + 1}
                        </span>

                        <div className = "reservationActions">
                            {isEditing ? (
                            <>
                                <button
                                type = "button"
                                className = "reservationEditButton"
                                onClick={() => saveEdit(res.reservation_id)}
                                >
                                Save
                                </button>
                                <button
                                type = "button"
                                className = "reservationCancelButton"
                                onClick = {cancelEdit}
                                >
                                Cancel
                                </button>
                            </>
                            ) : (
                            <>
                                <button
                                type = "button"
                                className = "reservationEditButton"
                                onClick = {() => startEdit(res)}
                                >
                                Edit
                                </button>
                                <button
                                type = "button"
                                className = "reservationDeleteButton"
                                onClick = {() =>
                                    deleteReservation(res.reservation_id)
                                }
                                >
                                <FontAwesomeIcon icon={faTrash} />
                                </button>
                            </>
                            )}
                        </div>
                        </footer>
                    </article>
                    );
                })}
                </section>
            </main>
        </div>
    );
}

export default ReservationsPage;
