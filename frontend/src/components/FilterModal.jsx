
import React, { useMemo } from "react";
import "../css/menubar.css" 
function FilterModal({ isOpen, filters, onChange, onClose, genres = [] }) {
    if (!isOpen) return null;

    const uniqueGenres = useMemo(() => {
        return [...new Set(genres)].sort();
    }, [genres]);
    
    function toggleAvailability(field) {
        onChange({ ...filters, [field]: !filters[field] });
    }

    function toggleGenre(genre) {
        const hasGenre = filters.genres.includes(genre);
        const genres = hasGenre
        ? filters.genres.filter((g) => g !== genre)
        : [...filters.genres, genre];
        onChange({ ...filters, genres });
    }

    return (
        <div className = "filterModal">
            <header className = "filterModalHeader">
                <span> Filter </span>
                <button onClick = {onClose}> ✕ </button>
            </header>

            <section>
                <h3> Availability </h3>
                
                <label>
                <input
                    type = "checkbox"
                    checked = {filters.showHasCopies}
                    onChange = {() => toggleAvailability("showHasCopies")}
                />
                Show books with available copies
                </label>

                <label>
                <input
                    type = "checkbox"
                    checked = {filters.showNoCopies}
                    onChange = {() => toggleAvailability("showNoCopies")}
                />
                Show books with no copies
                </label>
            </section>

            <section>
                <h3> Bookmarks </h3>
                <label className="filterCheckbox">
                    <input
                        type="checkbox"
                        checked={filters.bookmarkedOnly}
                        onChange={(e) =>
                        onChange({ ...filters, bookmarkedOnly: e.target.checked })
                        }
                    />
                    Show bookmarked books only
                </label>
            </section>

            <section>
                <h3> Genre </h3>
                <div className = "filterGenres">
                {uniqueGenres.map((genre) => (
                    <button
                    key = {genre}
                    type = "button"
                    className = {
                        filters.genres.includes(genre)
                        ? "filterGenre filterGenreSelected"
                        : "filterGenre"
                    }
                    onClick = {() => toggleGenre(genre)}
                    >
                    {genre}
                    </button>
                ))}
                </div>
            </section>
        </div>
    );
}

export default FilterModal;
