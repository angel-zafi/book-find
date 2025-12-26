
import React, { useMemo, useState } from "react";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import FilterModal from "../components/FilterModal";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";

// data ?? yeah data folder
import { AUTHORS } from "../data/authors";
import { BOOK_COPIES } from "../data/bookCopies";
import { BOOKS } from "../data/books";
import { GENRES } from "../data/genres";
import { RESERVATIONS } from "../data/reservations";

// csss
import "../../public/css/homepage.css"

// alphabeticla sort
function getRangeFromTitle(title) {
    const first = title?.[0]?.toUpperCase() || "#";

    if (first >= "A" && first <= "F") return "A - F";
    if (first >= "G" && first <= "L") return "G - L";
    if (first >= "M" && first <= "R") return "M - R";
    if (first >= "S" && first <= "Z") return "S - Z";
    return "#";
}

function HomePage() {
    const [searchText, setSearchText] = useState("");
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState({
        showHasCopies: true,   
        showNoCopies: true,    
        genres: [],
    });

    // combine data into 'view model ' for homapg
    const booksForHomepage = useMemo(() => { 
        return BOOKS.map((book) => {
            // author
            const author = AUTHORS.find(
                (a) => a.author_id === book.author_id
            );

            // genre
            const genres = GENRES.filter(
                (g) => g.book_id === book.book_id
            ).map((g) => g.genre_name);

            // bookcoppoyygek >:(
            const copies = BOOK_COPIES.filter(
                (c) => c.book_id === book.book_id
            );
            const totalCopies = copies.length;

            // reserfsvda
            const activeReservation = RESERVATIONS.filter(
                (r) => r.book_id === book.book_id && !r.return_date
            );

            const borrowedCopyIds = new Set(
                activeReservation.map((r) => r.copy_id)
            );
            const borrowedCount = borrowedCopyIds.size;

            const availableCopies = Math.max(totalCopies - borrowedCount, 0);

            return {
                ...book,
                author: author ? author.author_name : "Unknown author",
                genres,
                totalCopies,
                availableCopies,
            };
        });
    }, []);

    // search filter
    const filteredBooks = booksForHomepage.filter((book) => {
        const q = searchText.toLowerCase();
        const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.genres.some((g) => g.toLowerCase().includes(q));

        const matchesStatus =
        (filters.showHasCopies && book.availableCopies > 0) ||
        (filters.showNoCopies && book.availableCopies === 0);

        const matchesGenre =
        filters.genres.length === 0 ||
        book.genres.some((g) => filters.genres.includes(g));

        return matchesSearch && matchesStatus && matchesGenre;
    });

    

    // alphabetical range
    const grouped = filteredBooks.reduce((groups, book) => {
        const range = getRangeFromTitle(book.title);
        if (!groups[range]) groups[range] = [];
        groups[range].push(book);
        return groups;
    }, {});

    const orderedRanges = ["A - F", "G - L", "M - R", "S - Z", "#"];

    return (
        <div className="homepage">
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

            {/* filte */}
            <FilterModal
            isOpen = {isFilterOpen}
            filters = {filters}
            onChange = {setFilters}
            onClose = {() => setIsFilterOpen(false)}
            />

            {/* searcg */}
            <SearchBar
            value = {searchText}
            onChange = {setSearchText}
            onFilterClick = {() => setIsFilterOpen(true)}
            />

            {/* letter sections */}
            <main className = "homepageContent">
            {orderedRanges.map((rangeLabel) => {
                const booksInRange = grouped[rangeLabel];
                if (!booksInRange || booksInRange.length === 0) return null;

                return (
                <section
                    key = {rangeLabel}
                    className = "homepageSection"
                >
                    <h2 className = "homepageSectionTitle">{rangeLabel}</h2>

                    <div className = "homepageBooksRow">
                    {booksInRange.map((book) => (
                        <BookCard key = {book.book_id} book = {book} />
                    ))}
                    </div>
                </section>
                );
            })}
            </main>
        </div>
    );
}

export default HomePage;
