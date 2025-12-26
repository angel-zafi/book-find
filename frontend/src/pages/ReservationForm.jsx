
import React, { useMemo, useState } from "react";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSidebar";

// data ?? yeah data folder
import { AUTHORS } from "../data/authors";
import { BOOK_COPIES } from "../data/bookCopies";
import { BOOKS } from "../data/books";
import { GENRES } from "../data/genres";
import { RESERVATIONS } from "../data/reservations";


function ReservationForm() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // the fomr
    const [collectDay, setCollectDay] = useState("");
    const [collectMonth, setCollectMonth] = useState("");
    const [collectYear, setCollectYear] = useState("");
    const [weeks, setWeeks] = useState("3"); // default 3 weeks

    const baseBook = BOOKS[0];

    const initialViewModel = useMemo(() => {
        if (!baseBook) return null;

        // author
        const author = AUTHORS.find(
            (a) => a.author_id === baseBook.author_id
        );

        // genre
        const genres = GENRES.filter(
            (g) => g.book_id === baseBook.book_id
        ).map(
            (g) => g.genre_name
        );

        // bookcoppoyygek >:(
        const copies = BOOK_COPIES.filter(
            (c) => c.book_id === baseBook.book_id
        );
        // count number !
        const totalCopies = copies.length;

        // reserfsvda
        const activeReservation = RESERVATIONS.filter(
            (r) => r.book_id === baseBook.book_id && !r.return_date
        );

        const borrowedCopyIds = new Set(
            activeReservation.map((r) => r.copy_id)
        );
        const borrowedCount = borrowedCopyIds.size;

        const availableCopies = Math.max(totalCopies - borrowedCount, 0);

        return {
            ...baseBook,
            authorName: author ? author.author_name : "Unknown author",
            genres,
            totalCopies,
            availableCopies,
        };
    }, []);

    // how manu available
    const [availableCopies, setAvailableCopies] = useState(
        initialViewModel ? initialViewModel.availableCopies : 0
    );

    if (!initialViewModel) {
        return <div> No book available for reservation </div>;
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
            day: String(d.getDate()).padStart(2, "0"),
            month: String(d.getMonth() + 1).padStart(2, "0"),
            year: String(d.getFullYear()),
        };
    }

    function handleReserve(e) {
        e.preventDefault();

        if (!collectDay || !collectMonth || !collectYear) return;
        if (availableCopies <= 0) return;

        // pretend we create a reservation – for now just update available copies
        setAvailableCopies((prev) => Math.max(prev - 1, 0));

        // to clear form
        setCollectDay(""); setCollectMonth(""); setCollectYear("");

        alert("Reservation created!");
    }

    const copiesText =
        initialViewModel.totalCopies === 0
        ? "No copies in library"
        : `${availableCopies} of ${initialViewModel.totalCopies} copies available`;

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

            <main className="reservationContent">
            {/* left side */}
            <section className = "reservationBookPane">
                <div className = "reservationBookCover" />
                <h2 className = "reservationBookTitle"> {initialViewModel.title} </h2>
                <h3 className = "reservationBookAuthor"> {initialViewModel.authorName} </h3>
                <p className = "reservationBookDescription"> {initialViewModel.description} </p>
                <div className = "reservationCopiesPill"> {copiesText} </div>
            </section>

            {/* right side */}
            <section className = "reservationFormPane">
            <h2 className = "reservationFormTitle"> Select Date </h2>
            <p className = "reservationHelpText"> You may be able borrow a book for up to 4 weeks! </p>

            <form className = "reservationForm" onSubmit = {handleReserve}>
                {/* collect date */}
                <label className = "reservationLabel">
                    When do you want to collect the book?
                <div className = "reservationDateRow">
                    <input
                    type = "number"
                    placeholder = "DD"
                    min = "1"
                    max = "31"
                    value = {collectDay}
                    onChange = {(e) => setCollectDay(e.target.value)}
                    />
                    <input
                    type = "number"
                    placeholder = "MM"
                    min = "1"
                    max = "12"
                    value = {collectMonth}
                    onChange = {(e) => setCollectMonth(e.target.value)}
                    />
                    <input
                    type = "number"
                    placeholder = "YYYY"
                    value = {collectYear}
                    onChange = {(e) => setCollectYear(e.target.value)}
                    />
                </div>
                </label>

                {/* how long */}
                <label className = "reservationLabel">
                How long would you like to keep the book?
                <select
                    value = {weeks}
                    onChange = {(e) => setWeeks(e.target.value)}
                >
                    <option value = "1"> 1 week </option>
                    <option value = "2"> 2 weeks </option>
                    <option value = "3"> 3 weeks </option>
                    <option value = "4"> 4 weeks </option>
                </select>
                </label>

                {/* return by */}
                <label className = "reservationLabel">
                Please return the book by this date!
                <div className = "reservationDateRow">
                    <input
                    type = "text"
                    placeholder = "DD"
                    value = {returnDate.day}
                    readOnly
                    />
                    <input
                    type = "text"
                    placeholder = "MM"
                    value = {returnDate.month}
                    readOnly
                    />
                    <input
                    type = "text"
                    placeholder = "YYYY"
                    value = {returnDate.year}
                    readOnly
                    />
                </div>
                </label>

                <button type="submit" className = "reservationSubmitButton">
                Reserve the Book !
                </button>
            </form>
            </section>
        </main>
        </div>
    );
}

export default ReservationForm;
