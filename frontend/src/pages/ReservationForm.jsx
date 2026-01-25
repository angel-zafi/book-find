import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";


// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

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

    const [book, setBook] = useState(null);
    const [availableCopies, setAvailableCopies] = useState(0);
    const [loading, setLoading] = useState(true);

    const [formError, setFormError] = useState("");
    const [touched, setTouched] = useState({
        day: false,
        month: false,
        year: false,
    });

    const { currentUser } = useAuth();

    useEffect(() => {
        async function loadBook() {
            try {
                setLoading(true);

                const res = await fetch(`http://localhost:5050/books/${bookId}`);
                const data = await res.json();

                if (!res.ok) {
                    setBook(null);
                    setAvailableCopies(0);
                    return;
                }

                setBook(data);
                setAvailableCopies(data.availableCopies ?? 0);
            } catch (err) {
                console.error(err);
                setBook(null);
                setAvailableCopies(0);
            } finally {
                setLoading(false);
            }
        }

        if (bookId) loadBook();
    }, [bookId]);



    if (loading) {
        return (
            <div className = "reservationPage">
            <Header
                primary = "BookEasy"
                secondary = "Request Box"
                emphasize = "primary"
                onMenuClick = {() => setIsMenuOpen(true)}
            />
            <MenuSidebar isOpen ={ isMenuOpen} onClose = {() => setIsMenuOpen(false)} />
            <main className = "reservationContent">
                <p style = {{ color: "var(--muted)" }}> Loading book ..</p>
            </main>
            </div>
        );
    }
    if (!book) {
        return (
        <div className = "reservationPage">
            <Header
            primary = "BookEasy"
            secondary = "Request Box"
            emphasize = "primary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />
            <MenuSidebar isOpen = {isMenuOpen} onClose = {() => setIsMenuOpen(false)} />
            <main className = "reservationContent">
            <p style = {{ color: "var(--muted)" }}> Book not found ? </p>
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

    function validate() {
        if (!collectDay || !collectMonth || !collectYear) {
            return "Please fill in DD / MM / YYYY.";
        }
        if (availableCopies <= 0) {
            return "No copies available to reserve.";
        }
        return "";
    }

    async function handleReserve(e) {
        e.preventDefault();
        setFormError("");

        if (!currentUser) {
            setFormError("Please log in to reserve a book.");
            return;
        }
        setTouched({ day: true, month: true, year: true });

        const msg = validate();
        if (msg) {
            setFormError(msg);
            return;
        }

        const yyyy = String(collectYear).padStart(4, "0");
        const mm = String(collectMonth).padStart(2, "0");
        const dd = String(collectDay).padStart(2, "0");
        const dateStr = `${yyyy}-${mm}-${dd}`;

        try {
            const res = await fetch("http://localhost:5050/reservations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: currentUser.user_id,
                book_id: bookId,
                date: dateStr,
                status: "Active",
            }),
            });

            const data = await res.json();
            if (!res.ok) {
                alert(data.message || "Reservation failed");
            return;
            }

            alert("Reservation saved to MongoDB !");
            navigate("/reservations");
        } catch (err) {
            console.error(err);
            alert("Backend not responding :( ");
        }
    }

    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const yearNow = new Date().getFullYear();
    const years = Array.from({ length: 4 }, (_, i) => yearNow + i);

    function resolveCoverSrc(cover_url) {
        if (!cover_url) return "";
        if (cover_url.startsWith("blob:")) return cover_url;
        if (cover_url.startsWith("/uploads/")) {
            return `http://localhost:5050${cover_url}`;
        }
        return cover_url;
    }

    return (
        <div className = "reservationPage">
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
                        <div className = "reservationBookCover">
                            {book.cover_url ? (
                                <img
                                    src = {resolveCoverSrc(book.cover_url)}
                                    alt = {book.title}
                                    className = "reservationBookCoverImg"
                                />
                            ) : (
                                <div className = "reservationBookCoverPlaceholder" />
                            )}
                        </div>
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

                    <form className = "reservationForm" onSubmit={handleReserve}>
                    <div className = "reservationLabelBlock">
                        <p className = "reservationLabelText">
                        When do you want to collect the book ?
                        </p>

                        <div className = "reservationSelectRow">
                        <select 
                        className = {`reservationSelect ${touched.day && !collectDay ? "invalid" : ""}`}
                        value = {collectDay} 
                        onChange={(e) => setCollectDay(e.target.value)}
                        >
                            <option value = ""> DD </option>
                            {days.map((d) => (
                            <option key = {d} value={String(d)}>{pad2(d)}</option>
                            ))}
                        </select>

                        <select 
                        className = {`reservationSelect ${touched.day && !collectDay ? "invalid" : ""}`}
                        value = {collectMonth} 
                        onChange = {(e) => setCollectMonth(e.target.value)}
                        >
                            <option value = ""> MM </option>
                            {months.map((m) => (
                            <option key = {m} value = {String(m)}>{pad2(m)}</option>
                            ))}
                        </select>

                        <select 
                        className = {`reservationSelect ${touched.day && !collectDay ? "invalid" : ""}`}
                        value = {collectYear} 
                        onChange = {(e) => setCollectYear(e.target.value)}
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
                        value = {weeks}
                        onChange = {(e) => setWeeks(e.target.value)}
                        >
                        <option value = "1"> 1 week </option>
                        <option value = "2"> 2 weeks </option>
                        <option value = "3"> 3 weeks </option>
                        <option value = "4"> 4 weeks </option>
                        </select>
                    </div>

                    <div className = "reservationLabelBlock">
                        <p className = "reservationLabelText muted">
                        Please return the book by this date !
                        </p>

                        <div className = "reservationReturnRow">
                        <input value = {returnDate.day} placeholder = "DD" readOnly />
                        <input value = {returnDate.month} placeholder = "MM" readOnly />
                        <input value = {returnDate.year} placeholder = "YYYY" readOnly />
                        </div>
                    </div>
                    {formError && <p className="reservationFormError">{formError}</p>}
                    <button
                        type = "submit"
                        className = "reservationSubmitButton"
                        disabled = {availableCopies <= 0}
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
