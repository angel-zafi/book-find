
import React, { useMemo, useState, useEffect } from "react";
import "../css/homepage.css"

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import FilterModal from "../components/FilterModal";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";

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
  const [genreOptions, setGenreOptions] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    showHasCopies: true,
    showNoCopies: true,
    bookmarkedOnly: false,
    genres: [],
  });

  const [booksForHomepage, setBooksForHomepage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        setLoading(true);
        setLoadErr("");

        const res = await fetch("http://localhost:5050/books/homepage")
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to load books");
        if (alive) setBooksForHomepage(data);
      } catch (e) {
        if (alive) setLoadErr(e.message || "Failed to load");
      } finally {
        if (alive) setLoading(false);
      }
    }

    load();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;

    async function loadGenres() {
      try {
        const res = await fetch("http://localhost:5050/genres/unique");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load genres");
        if (alive) setGenreOptions(data);
      } catch (e) {
        console.error(e);
      }
    }

    loadGenres();
    return () => { alive = false; };
  }, []);

  const filteredBooks = useMemo(() => {
    return booksForHomepage.filter((book) => {
      const q = searchText.toLowerCase();

      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author_id.toLowerCase().includes(q);

      const matchesBookmark =
        !filters.bookmarkedOnly || book.bookmark === true;

      const hasAvailabilityData =
        typeof book.availableCopies === "number";

      const matchesAvailability =
        !hasAvailabilityData ||
        (filters.showHasCopies && book.availableCopies > 0) ||
        (filters.showNoCopies && book.availableCopies === 0);

      const matchesGenre =
        filters.genres.length === 0 ||
        (book.genres &&
          book.genres.some((g) => filters.genres.includes(g)));

      return (
        matchesSearch &&
        matchesBookmark &&
        matchesAvailability &&
        matchesGenre
      );
    });
  }, [booksForHomepage, searchText, filters]);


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
            genres = {genreOptions}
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
