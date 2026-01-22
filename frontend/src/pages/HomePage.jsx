
import React, { useMemo, useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { trackEvent } from "../utils/trackEvent";

import "../css/homepage.css"

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import FilterModal from "../components/FilterModal";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";

import AddBookButton from "../components/AddBookButton";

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
  const { currentUser } = useAuth();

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

  const [recommended, setRecommended] = useState([]);
  const [recLoading, setRecLoading] = useState(false);
  const [recErr, setRecErr] = useState("");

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

  useEffect(() => {
    let alive = true;

    async function loadRecommendations() {
      try {
        setRecLoading(true);
        setRecErr("");

        const userId = currentUser?.user_id || currentUser?._id;
        const sessionId = localStorage.getItem("session_id");

        const qs = userId ? `user_id=${userId}` : `session_id=${sessionId}`;
        const res = await fetch(`http://localhost:5050/recommendations?${qs}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || data.message || "Failed to load recommendations");

        if (alive) setRecommended(data.recommendations || []);
      } catch (e) {
        if (alive) setRecErr(e.message || "Failed to load recommendations");
      } finally {
        if (alive) setRecLoading(false);
      }
    }

    loadRecommendations();
    return () => { alive = false; };
  }, [currentUser]);

  useEffect(() => {
    const q = searchText.trim();
    if (!q) return;

    const t = setTimeout(() => {
      trackEvent("SEARCH", { query: q }, currentUser);
    }, 600);

    return () => clearTimeout(t);
  }, [searchText]);

  useEffect(() => {
    if (!filters.genres || filters.genres.length === 0) return;

    const last = filters.genres[filters.genres.length - 1];
    trackEvent("CLICK_GENRE", { genre: last }, currentUser);
  }, [filters.genres]);

  const filteredBooks = useMemo(() => {
    return booksForHomepage.filter((book) => {
      const q = searchText.toLowerCase();

      const matchesSearch =
        !q ||
        book.title?.toLowerCase().includes(q) ||
        book.authorName?.toLowerCase().includes(q) ||
        book.author_id?.toLowerCase().includes(q);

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
    <div className = "homepage">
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

      <FilterModal
        isOpen = {isFilterOpen}
        filters = {filters}
        onChange = {setFilters}
        onClose = {() => setIsFilterOpen(false)}
        genres = {genreOptions}
      />

      <div className = "homepageToolsRow">
        <AddBookButton />
        <div className = "homepageSearchWrap">
          <SearchBar
            value = {searchText}
            onChange = {setSearchText}
            onFilterClick = {() => setIsFilterOpen(true)}
          />
        </div>
      </div>

      <main className = "homepageContent">
        {orderedRanges.map((rangeLabel) => {
          const booksInRange = grouped[rangeLabel];
          if (!booksInRange || booksInRange.length === 0) return null;

          return (
            <section key = {rangeLabel} className = "homepageSection">
              <h2 className = "homepageSectionTitle">{rangeLabel}</h2>

              <div className = "homepageBooksRow">
                {booksInRange.map((book) => (
                  <BookCard key = {book.book_id} book = {book} />
                ))}
              </div>
            </section>
          );
        })}

        <section className = "homepageSection">
          <h2 className = "homepageSectionTitle">Recommended for you</h2>

          {recLoading && <p style = {{ color: "var(--muted)" }}>Loading recommendations...</p>}
          {recErr && <p style = {{ color: "var(--muted)" }}>{recErr}</p>}

          {!recLoading && !recErr && recommended.length === 0 && (
              <p style = {{ color: "var(--muted)" }}>
                  No recommendations yet — try searching or bookmarking a few books!
              </p>
          )}

          {!recLoading && !recErr && recommended.length > 0 && (
              <div className = "homepageBooksRow">
                  {recommended.map((book) => (
                      <BookCard key = {book.book_id} book = {book} />
                  ))}
              </div>
          )}
      </section>

      </main>
    </div>
  );
}

export default HomePage;
