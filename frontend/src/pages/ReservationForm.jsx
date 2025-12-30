import React, { useMemo, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

// data ?? yeah data folder
import { AUTHORS } from "../data/authors";
import { BOOK_COPIES } from "../data/bookCopies";
import { BOOKS } from "../data/books";
import { RESERVATIONS } from "../data/reservations";

// css stuff things
import "../css/reservation.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBackward } from "@fortawesome/free-solid-svg-icons";

// keep it 2 digits
function pad2(n) {
  return String(n).padStart(2, "0");
}

function ReservationForm() {
    const { bookId } = useParams();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // the fomr
    const [collectDay, setCollectDay] = useState("");
    const [collectMonth, setCollectMonth] = useState("");
    const [collectYear, setCollectYear] = useState("");
    const [weeks, setWeeks] = useState("3"); // default 3 weeks


    const book = useMemo(() => {
        const base = BOOKS.find((b) => b.book_id === bookId);
        if (!base) return null;

        // author
        const author = AUTHORS.find(
            (a) => a.author_id === base.author_id
        );

        // bookcoppoyygek >:(
        const copies = BOOK_COPIES.filter(
            (c) => c.book_id === base.book_id
        );
        // count number !
        const totalCopies = copies.length;

        // reserfsvda
        const activeReservation = RESERVATIONS.filter(
            (r) => r.book_id === base.book_id && !r.return_date
        );

        const borrowedCopyIds = new Set(
            activeReservation.map((r) => r.copy_id)
        );
        const borrowedCount = borrowedCopyIds.size;

        const availableCopies = Math.max(totalCopies - borrowedCount, 0);

        return {
            ...base,
            authorName: author ? author.author_name : "Unknown author",
            totalCopies,
            availableCopies,
        };
    }, [bookId]);

    // how manu available
    const [availableCopies, setAvailableCopies] = useState(
        book ? book.availableCopies : 0
    );

    useEffect(() => {
        setAvailableCopies(book ? book.availableCopies : 0);
    }, [book]);

    if (!book) {
        return (
        <div className = "reservationPage">
            <Header
            primary = "BookEasy"
            secondary = "Request Box"
            emphasize = "primary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />
            <MenuSidebar isOpen = {isMenuOpen} onClose={() => setIsMenuOpen(false)} />
            <main className = "reservationContent">
            <p style = {{ color: "var(--muted)" }}> Book not found. </p>
            </main>
        </div>
        );
    }

    // compute return date when form is filled
    let returnDate = { day: "", month: "", year: "" };
    if (collectDay && collectMonth && collectYear && weeks) {
        const d = new Date(
            Number(collectYear),
            Number(collectMonth) - 1,
            Number(collectDay)
        );
        d.setDate(d.getDate() + Number(weeks) * 7);
        returnDate = {
            day: pad2(d.getDate()),
            month: pad2(d.getMonth() + 1),
            year: String(d.getFullYear()),
        };
    }

    const copiesText =
    book.totalCopies === 0
    ? "No copies in library"
    : `${availableCopies} copies available`;

    function handleReserve(e) {
        e.preventDefault();

        if (!collectDay || !collectMonth || !collectYear) return;
        if (availableCopies <= 0) return;

        // provide the real oen later
        setAvailableCopies((prev) => Math.max(prev - 1, 0));
        alert("Reservation created!");
    }

    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const yearNow = new Date().getFullYear();
    const years = Array.from({ length: 4 }, (_, i) => yearNow + i);

    return (
        <div className="reservationPage">
            {/* top */}
            <Header
            primary = "BookEasy"
            secondary = "Request Box"
            emphasize = "primary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />

            {/* menu */}
            <MenuSidebar
            isOpen = {isMenuOpen}
            onClose = {() => setIsMenuOpen(false)}
            />

            <main className = "reservationContent">
                {/* left side */}
                <button
                className = "reservationBackButton"
                onClick = {() => navigate(-1)}
                aria-label = "Back"
                >
                <FontAwesomeIcon icon={faBackward} />
                </button>

                <div className = "reservationShell">
                    {/* left */}
                    <section className = "reservationBookPane">
                        <div className = "reservationBookCover" />
                        <div className = "reservationBookMeta">
                            <h2 className = "reservationBookTitle">{book.title}</h2>
                            <h3 className = "reservationBookAuthor">{book.authorName}</h3>
                            <p className = "reservationBookDescription">{book.description}</p>
                        </div>

                        <div className  = "reservationCopiesPill">{copiesText}</div>
                    </section>

                    {/* RIGHT */}
                    <section className = "reservationFormPane">
                        <h2 className = "reservationFormTitle">Select Date</h2>
                        <p className = "reservationHelpText">
                            You may be able borrow a book for up to 4 weeks !
                        </p>

                    <form className="reservationForm" onSubmit={handleReserve}>
                    <div className="reservationLabelBlock">
                        <p className="reservationLabelText">
                        When do you want to collect the book?
                        </p>

                        <div className="reservationSelectRow">
                        <select value={collectDay} onChange={(e) => setCollectDay(e.target.value)}>
                            <option value="">DD</option>
                            {days.map((d) => (
                            <option key={d} value={String(d)}>{pad2(d)}</option>
                            ))}
                        </select>

                        <select value={collectMonth} onChange={(e) => setCollectMonth(e.target.value)}>
                            <option value="">MM</option>
                            {months.map((m) => (
                            <option key={m} value={String(m)}>{pad2(m)}</option>
                            ))}
                        </select>

                        <select value={collectYear} onChange={(e) => setCollectYear(e.target.value)}>
                            <option value="">YYYY</option>
                            {years.map((y) => (
                            <option key={y} value={String(y)}>{y}</option>
                            ))}
                        </select>
                        </div>
                    </div>

                    <div className="reservationLabelBlock">
                        <select
                        className="reservationWeeksSelect"
                        value={weeks}
                        onChange={(e) => setWeeks(e.target.value)}
                        >
                        <option value="1">1 week</option>
                        <option value="2">2 weeks</option>
                        <option value="3">3 weeks</option>
                        <option value="4">4 weeks</option>
                        </select>
                    </div>

                    <div className="reservationLabelBlock">
                        <p className="reservationLabelText muted">
                        Please return the book by this date !
                        </p>

                        <div className="reservationReturnRow">
                        <input value={returnDate.day} placeholder="DD" readOnly />
                        <input value={returnDate.month} placeholder="MM" readOnly />
                        <input value={returnDate.year} placeholder="YYYY" readOnly />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="reservationSubmitButton"
                        disabled={availableCopies <= 0}
                    >
                        Reserve the Book
                    </button>
                    </form>
                </section>
            </div>
        </main>
    </div>
  );
}

export default ReservationForm;
