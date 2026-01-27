import React, { useEffect, useMemo, useState } from "react";
import "../css/reservation.css";

function pad2(n) {
    return String(n).padStart(2, "0");
}

function makeIsoDate({ year, month, day }) {
    if (!year || !month || !day) return "";
    return `${year}-${pad2(month)}-${pad2(day)}`;
}

function addWeeksIso(isoDate, weeks) {
    if (!isoDate) return "";
    const d = new Date(`${isoDate}T00:00:00`);
    d.setDate(d.getDate() + Number(weeks) * 7);
    const yyyy = d.getFullYear();
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    return `${yyyy}-${mm}-${dd}`;
}

export default function ReservationCreateModal({
    isOpen,
    onClose,
    onCreated,
    bookId,
    availableCopies = 0,

    // "user" | "librarian"
    mode = "user",
    defaultUserId = "",

    apiBase = "http://localhost:5050",
}) {
    const [values, setValues] = useState({
        day: "",
        month: "",
        year: "",
        weeks: "3",
    });

    const [books, setBooks] = useState([]);
    const [selectedBookId, setSelectedBookId] = useState(bookId || "");

    const [userIdInput, setUserIdInput] = useState(defaultUserId);
    const [error, setError] = useState("");
    const [touched, setTouched] = useState({ day: false, month: false, year: false });
    const [saving, setSaving] = useState(false);

    const effectiveBookId = mode === "librarian" ? selectedBookId : bookId;

    const iso = useMemo(() => makeIsoDate(values), [values]);
    const retIso = useMemo(
        () => (iso ? addWeeksIso(iso, values.weeks) : ""),
        [iso, values.weeks]
    );
    const [ry, rm, rd] = retIso ? retIso.split("-") : ["", "", ""];

    const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), []);
    const months = useMemo(() => Array.from({ length: 12 }, (_, i) => i + 1), []);
    const years = useMemo(() => {
        const yearNow = new Date().getFullYear();
        return Array.from({ length: 2 }, (_, i) => yearNow + i);
    }, []);

    // load books for librarian dropdown
    useEffect(() => {
        if (!isOpen) return;

        setError("");
        setTouched({ day: false, month: false, year: false });
        setSaving(false);

        if (mode !== "librarian") {
            setSelectedBookId(bookId || "");
            return;
        }

        async function loadBooks() {
            try {
                const res = await fetch(`${apiBase}/books/homepage`, {
                    headers: { "x-role": "librarian" },
                });

                if (!res.ok) {
                    console.error("Failed to load books:", res.status);
                    setBooks([]);
                    return;
                }

                const data = await res.json();
                setBooks(Array.isArray(data) ? data : []);
            } catch (e) {
                console.error(e);
                setBooks([]);
            }
        }

        loadBooks();
    }, [isOpen, mode, apiBase, bookId]);

    if (!isOpen) return null;

    function validate() {
        if (!values.day || !values.month || !values.year) return "Please fill in DD / MM / YYYY.";
        if (!effectiveBookId) return "Please select a book.";
        if (mode === "librarian") {
            if (!String(userIdInput || "").trim()) return "Please input a user_id.";
            return "";
        }
        if (availableCopies <= 0) return "No copies available to reserve.";
        return "";
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setTouched({ day: true, month: true, year: true });

        const msg = validate();
        if (msg) {
            setError(msg);
            return;
        }

        try {
            setSaving(true);

            const body = {
                book_id: effectiveBookId,
                date: iso,
                weeks: Number(values.weeks),
                status: "Active",
            };

            if (mode === "librarian") {
                body.user_id = String(userIdInput).trim();
            }

            const res = await fetch(`${apiBase}/reservations`, {
                method: "POST",
                headers: {
                "Content-Type": "application/json",
                ...(mode === "librarian" ? { "x-role": "librarian" } : {}),
                },
                body: JSON.stringify(body),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data?.message || "Reservation failed");

            onCreated?.(data);
            onClose();
        } catch (err) {
        console.error(err);
            setError(err.message || "Backend not responding :(");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className = "editModalOverlay" onClick = {onClose}>
        <div className = "editModalCard" onClick = {(e) => e.stopPropagation()}>
            <div className = "editModalTopBar">
            <button className = "editModalClose" onClick = {onClose}>×</button>
            </div>

            <div className = "reservationFormPane">
            <h2 className = "reservationFormTitle"> Select Date </h2>
            <p className = "reservationHelpText">
                You may be able borrow a book for up to 3 weeks !
            </p>

            <form className = "reservationForm" onSubmit = {handleSubmit}>
                {mode === "librarian" && (
                <>
                    <div className = "reservationLabelBlock">
                    <p className = "reservationLabelText"> User ID </p>
                    <input
                        className = "reservationSelect"
                        value = {userIdInput}
                        onChange = {(e) => setUserIdInput(e.target.value)}
                        placeholder = "e.g. U1001"
                    />
                    </div>

                    <div className = "reservationLabelBlock">
                        <p className = "reservationLabelText"> Book </p>

                        <select
                            className = "reservationSelect"
                            value = {selectedBookId}
                            onChange = {(e) => setSelectedBookId(e.target.value)}
                        >
                            <option value = ""> Select a book </option>

                            {books.map((b) => (
                                <option key = {b.book_id} value = {b.book_id}>
                                    {b.title} — {b.authorName}
                                    {typeof b.availableCopies === "number"
                                        ? ` (${b.availableCopies} available)`
                                        : ""}
                                </option>
                            ))}
                        </select>

                        {books.length === 0 && (
                            <p className = "reservationHelpText">
                                No books available.
                            </p>
                        )}
                    </div>
                </>
                )}

                <div className = "reservationLabelBlock">
                <p className = "reservationLabelText"> When do you want to collect the book ? </p>

                <div className = "reservationSelectRow">
                    <select
                    className = {`reservationSelect ${touched.day && !values.day ? "invalid" : ""}`}
                    value = {values.day}
                    onChange = {(e) => setValues((v) => ({ ...v, day: e.target.value }))}
                    >
                    <option value = ""> DD </option>
                    {days.map((d) => (
                        <option key = {d} value = {String(d)}>{pad2(d)}</option>
                    ))}
                    </select>

                    <select
                    className = {`reservationSelect ${touched.month && !values.month ? "invalid" : ""}`}
                    value = {values.month}
                    onChange = {(e) => setValues((v) => ({ ...v, month: e.target.value }))}
                    >
                    <option value = ""> MM </option>
                    {months.map((m) => (
                        <option key = {m} value = {String(m)}>{pad2(m)}</option>
                    ))}
                    </select>

                    <select
                    className = {`reservationSelect ${touched.year && !values.year ? "invalid" : ""}`}
                    value = {values.year}
                    onChange = {(e) => setValues((v) => ({ ...v, year: e.target.value }))}
                    >
                    <option value = "">YYYY</option>
                    {years.map((y) => (
                        <option key = {y} value = {String(y)}> {y} </option>
                    ))}
                    </select>
                </div>
                </div>

                <div className = "reservationLabelBlock">
                <select
                    className = "reservationWeeksSelect"
                    value = {values.weeks}
                    onChange = {(e) => setValues((v) => ({ ...v, weeks: e.target.value }))}
                >
                    <option value = "1"> 1 week </option>
                    <option value = "2"> 2 weeks </option>
                    <option value = "3"> 3 weeks </option>
                </select>
                </div>

                <div className = "reservationLabelBlock">
                <p className = "reservationLabelText muted"> Please return the book by this date ! </p>

                <div className = "reservationReturnRow">
                    <input value = {rd} placeholder = "DD" readOnly />
                    <input value = {rm} placeholder = "MM" readOnly />
                    <input value = {ry} placeholder = "YYYY" readOnly />
                </div>
                </div>

                {error && <p className = "reservationFormError"> {error} </p>}

                <button
                type = "submit"
                className = "reservationSubmitButton"
                disabled = {saving || (mode !== "librarian" && availableCopies <= 0)}
                >
                {saving ? "Saving..." : "Reserve the Book"}
                </button>
            </form>
            </div>
        </div>
        </div>
    );
}

export { makeIsoDate };
