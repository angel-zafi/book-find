import React, { useMemo, useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { trackEvent } from "../utils/trackEvent";

import "../css/homepage.css";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import FilterModal from "../components/FilterModal";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";
import AddBookButton from "../components/AddBookButton";

// alphabetical sort
function getRangeFromTitle(title) {
    const first = title?.[0]?.toUpperCase() || "#";

    if (first >= "A" && first <= "F") return "A - F";
    if (first >= "G" && first <= "L") return "G - L";
    if (first >= "M" && first <= "R") return "M - R";
    if (first >= "S" && first <= "Z") return "S - Z";
    return "#";
}

function safeLower(s) {
  return (s || "").toString().toLowerCase();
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

  // load homepage books
  useEffect(() => {
    let alive = true;

    async function loadBooks() {
      try {
        setLoading(true);
        setLoadErr("");

        const res = await fetch("http://localhost:5050/books/homepage");
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to load books");

        if (alive) setBooksForHomepage(Array.isArray(data) ? data : []);
      } catch (e) {
        if (alive) setLoadErr(e.message || "Failed to load");
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadBooks();
    return () => { alive = false; };
  }, []);

  // load genres
  useEffect(() => {
    let alive = true;

    async function loadGenres() {
      try {
        const res = await fetch("http://localhost:5050/genres/unique");
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to load genres");

        if (alive) setGenreOptions(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
      }
    }

    loadGenres();
    return () => { alive = false; };
  }, []);

  // load recommendations (depends on identity)
  useEffect(() => {
    let alive = true;

    async function loadRecommendations() {
      try {
        setRecLoading(true);
        setRecErr("");

        const userId = currentUser?.user_id || currentUser?._id || null;
        const sessionId = localStorage.getItem("session_id");

        if (!userId && !sessionId) {
            if (alive) setRecommended([]);
            return;
        }

        const qs = userId
            ? `user_id=${encodeURIComponent(userId)}`
            : `session_id=${encodeURIComponent(sessionId)}`;

        const res = await fetch(`http://localhost:5050/recommendations?${qs}`);
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || data.message || "Failed to load recommendations");

        const recs = Array.isArray(data) ? data : (data.recommendations || []);
        if (alive) setRecommended(recs);
      } catch (e) {
        if (alive) setRecErr(e.message || "Failed to load recommendations");
      } finally {
        if (alive) setRecLoading(false);
      }
    }

    loadRecommendations();
    return () => { alive = false; };
  }, [currentUser]);

  // track search (debounced)
  useEffect(() => {
    const q = searchText.trim();
    if (!q) return;

    const t = setTimeout(() => {
      trackEvent("SEARCH", { query: q }, currentUser);
    }, 600);

    return () => clearTimeout(t);
  }, [searchText, currentUser]);

  // track genre click (latest)
  useEffect(() => {
    if (!filters.genres || filters.genres.length === 0) return;

    const last = filters.genres[filters.genres.length - 1];
    trackEvent("CLICK_GENRE", { genre: last }, currentUser);
  }, [filters.genres, currentUser]);

  const filteredBooks = useMemo(() => {
    const q = safeLower(searchText.trim());

    return booksForHomepage.filter((book) => {
      const matchesSearch =
        !q ||
        safeLower(book.title).includes(q) ||
        safeLower(book.authorName).includes(q) ||
        safeLower(book.author_id).includes(q);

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
        (Array.isArray(book.genres) &&
          book.genres.some((g) => filters.genres.includes(g)));

      return (
        matchesSearch &&
        matchesBookmark &&
        matchesAvailability &&
        matchesGenre
      );
    });
  }, [
    booksForHomepage,
    searchText,
    filters.showHasCopies,
    filters.showNoCopies,
    filters.bookmarkedOnly,
    filters.genres,
  ]);

  const grouped = useMemo(() => {
    return filteredBooks.reduce((groups, book) => {
      const range = getRangeFromTitle(book.title);
      if (!groups[range]) groups[range] = [];
      groups[range].push(book);
      return groups;
    }, {});
  }, [filteredBooks]);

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
        {loading && <p style = {{ color: "var(--muted)" }}>Loading books...</p>}
        {loadErr && <p style = {{ color: "var(--muted)" }}>{loadErr}</p>}

        {!loading && !loadErr && orderedRanges.map((rangeLabel) => {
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
