
import React from "react";

import "../../public/css/searchbar.css"

function SearchBar({ value, onChange, onFilterClick }) {
    return (
        <div className="searchBar">
            <input
                type = "text"
                className = "searchBarInput"
                placeholder = "Title, Author, Genre"
                value = {value}
                onChange = {(e) => onChange(e.target.value)}
            />
            <button
                type = "button"
                className = "searchBarFilter"
                onClick = {onFilterClick}
            >
                ⏷
            </button>
        </div>
    );
}

export default SearchBar;
