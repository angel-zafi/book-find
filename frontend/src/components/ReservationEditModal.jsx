import React, { useEffect, useMemo, useRef, useState } from "react";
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

function SearchDropdown({
    label,
    placeholder = "Select…",
    value,
    onChange,
    options,
    getKey,
    getValue,
    getLabel,
}) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const wrapRef = useRef(null);

    useEffect(() => {
        function onDocDown(e) {
            if (!wrapRef.current) return;
            if (!wrapRef.current.contains(e.target)) setOpen(false);
        }

        function onEsc(e) {
            if (e.key === "Escape") setOpen(false);
        }

        document.addEventListener("mousedown", onDocDown);
        document.addEventListener("keydown", onEsc);

        return () => {
            document.removeEventListener("mousedown", onDocDown);
            document.removeEventListener("keydown", onEsc);
        };
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;

        return options.filter((opt) => {
            const v = String(getValue(opt) || "").toLowerCase();
            const l = String(getLabel(opt) || "").toLowerCase();
            return v.includes(q) || l.includes(q);
        });
    }, [options, query, getValue, getLabel]);

    const selectedLabel = useMemo(() => {
        const match = options.find((o) => String(getValue(o)) === String(value));
        return match ? getLabel(match) : "";
    }, [options, value, getValue, getLabel]);

    function select(opt) {
        onChange(getValue(opt));
        setOpen(false);
        setQuery("");
    }

    return (
        <div className = "reservationLabelBlock" ref = {wrapRef}>
            <p className = "reservationLabelText"> {label} </p>

            <button
                type = "button"
                className = "reservationComboBtn"
                onClick = {() => setOpen((v) => !v)}
                aria-expanded = {open}
            >
                <span className = "reservationComboValue">
                    {value ? `${value} — ${selectedLabel}` : placeholder}
                </span>

                <span className = "reservationComboChevron"> ▾ </span>
            </button>

            {open && (
                <div className = "reservationComboPanel">
                    <input
                        className = "reservationComboSearch"
                        value = {query}
                        onChange = {(e) => setQuery(e.target.value)}
                        placeholder = "Type to search…"
                        autoFocus
                    />

                    <div className = "reservationComboList">
                        {filtered.length === 0 && (
                            <div className = "reservationComboEmpty"> No matches </div>
                        )}

                        {filtered.map((opt) => {
                            const k = getKey(opt);
                            const v = getValue(opt);
                            const l = getLabel(opt);

                            const active = String(v) === String(value);

                            return (
                                <button
                                    key = {k}
                                    type = "button"
                                    className = {`reservationComboItem ${active ? "active" : ""}`}
                                    onClick = {() => select(opt)}
                                >
                                    <div className = "reservationComboItemMain">
                                        <strong> {v} </strong>
                                        <span className = "reservationComboItemLabel"> {l} </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ReservationEditModal({
    isOpen,
    title = "Select Date",
    helpText = "You may be able borrow a book for up to 3 weeks !",

    values,
    setValues,

    onClose,
    onSave,

    showStatus = false,

    // IMPORTANT: pass mode = "librarian" to see the user/book dropdowns
    mode = "user",
    userOptions = [],
    bookOptions = [],
}) {
    const iso = useMemo(() => makeIsoDate(values), [values]);
    const retIso = useMemo(() => (iso ? addWeeksIso(iso, values.weeks) : ""), [iso, values.weeks]);
    const [ry, rm, rd] = retIso ? retIso.split("-") : ["", "", ""];

    if (!isOpen) return null;

    return (
        <div className = "editModalOverlay" onClick = {onClose}>
            <div className = "editModalCard" onClick = {(e) => e.stopPropagation()}>
                <div className = "editModalTopBar">
                    <button className = "editModalClose" onClick = {onClose}> × </button>
                </div>

                <div className = "reservationFormPane">
                    <h2 className = "reservationFormTitle"> {title} </h2>
                    <p className = "reservationHelpText"> {helpText} </p>

                    <form
                        className = "reservationForm"
                        onSubmit = {(e) => {
                            e.preventDefault();
                            onSave();
                        }}
                    >
                        {mode === "librarian" && (
                            <>
                                <SearchDropdown
                                    label = "User"
                                    placeholder = "Select a user…"
                                    value = {values.user_id || ""}
                                    onChange = {(val) => setValues((v) => ({ ...v, user_id: val }))}
                                    options = {userOptions}
                                    getKey = {(u) => u.user_id}
                                    getValue = {(u) => u.user_id}
                                    getLabel = {(u) => `${u.name} · ${u.email}`}
                                />

                                <SearchDropdown
                                    label = "Book"
                                    placeholder = "Select a book…"
                                    value = {values.book_id || ""}
                                    onChange = {(val) => setValues((v) => ({ ...v, book_id: val }))}
                                    options = {bookOptions}
                                    getKey = {(b) => b.book_id}
                                    getValue = {(b) => b.book_id}
                                    getLabel = {(b) => b.title}
                                />
                            </>
                        )}

                        <div className = "reservationLabelBlock">
                            <p className = "reservationLabelText"> When do you want to collect the book ? </p>

                            <div className = "reservationSelectRow">
                                <select
                                    value = {values.day}
                                    onChange = {(e) => setValues((v) => ({ ...v, day: e.target.value }))}
                                >
                                    <option value = ""> DD </option>
                                    {Array.from({ length: 31 }, (_, i) => {
                                        const v = String(i + 1).padStart(2, "0");
                                        return <option key = {v} value = {v}> {v} </option>;
                                    })}
                                </select>

                                <select
                                    value = {values.month}
                                    onChange = {(e) => setValues((v) => ({ ...v, month: e.target.value }))}
                                >
                                    <option value = ""> MM </option>
                                    {Array.from({ length: 12 }, (_, i) => {
                                        const v = String(i + 1).padStart(2, "0");
                                        return <option key = {v} value = {v}> {v} </option>;
                                    })}
                                </select>

                                <select
                                    value = {values.year}
                                    onChange = {(e) => setValues((v) => ({ ...v, year: e.target.value }))}
                                >
                                    <option value = ""> YYYY </option>
                                    {Array.from({ length: 2 }, (_, i) => {
                                        const y = String(new Date().getFullYear() + i);
                                        return <option key = {y} value = {y}> {y} </option>;
                                    })}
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

                        {showStatus && (
                            <div className = "reservationLabelBlock">
                                <p className = "reservationLabelText"> Status </p>
                                <select
                                    className = "reservationWeeksSelect"
                                    value = {values.status || "Active"}
                                    onChange = {(e) => setValues((v) => ({ ...v, status: e.target.value }))}
                                >
                                    <option value = "Active"> Active </option>
                                    <option value = "Cancelled"> Cancelled </option>
                                    <option value = "Completed"> Completed </option>
                                </select>
                            </div>
                        )}

                        <div className = "reservationLabelBlock">
                            <p className = "reservationLabelText muted">
                                Please return the book by this date !
                            </p>

                            <div className = "reservationReturnRow">
                                <input value = {rd} placeholder = "DD" readOnly />
                                <input value = {rm} placeholder = "MM" readOnly />
                                <input value = {ry} placeholder = "YYYY" readOnly />
                            </div>
                        </div>

                        <button type = "submit" className = "reservationSubmitButton">
                            Save changes
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export { makeIsoDate };
