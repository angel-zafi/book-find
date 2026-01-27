import React, { useMemo } from "react";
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

export default function ReservationEditModal({
    isOpen,
    title = "Select Date",
    helpText = "You may be able borrow a book for up to 3 weeks !",
    values,
    setValues,
    onClose,
    onSave,
    showStatus = false,
}) {
    const iso = useMemo(() => makeIsoDate(values), [values]);
    const retIso = useMemo(() => (iso ? addWeeksIso(iso, values.weeks) : ""), [iso, values.weeks]);
    const [ry, rm, rd] = retIso ? retIso.split("-") : ["", "", ""];

    if (!isOpen) return null;

    return (
        <div className = "editModalOverlay" onClick = {onClose}>
        <div className = "editModalCard" onClick = {(e) => e.stopPropagation()}>
            <div className = "editModalTopBar">
            <button className = "editModalClose" onClick = {onClose}>×</button>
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
                    <option value = "">YYYY</option>
                    {Array.from({ length: 6 }, (_, i) => {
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
                    <option value = "1">1 week</option>
                    <option value = "2">2 weeks</option>
                    <option value = "3">3 weeks</option>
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
                    <option value = "Active">Active</option>
                    <option value = "Cancelled">Cancelled</option>
                    <option value = "Completed">Completed</option>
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
