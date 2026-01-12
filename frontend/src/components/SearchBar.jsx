import React from "react";
import "../css/searchbar.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilter } from "@fortawesome/free-solid-svg-icons";


function SearchBar({ value, onChange, onFilterClick }) {
    return (
        <div className = "searchBar">
            <input
                type = "text"
                className = "searchBarInput"
                placeholder = "Title, Author, Genre"
                value = {value}
                onChange = {(e) => onChange(e.target.value)}
            />
            <button
            className = "searchDropdownButton"
            type = "button"
            aria-label = "Filter"
            onClick = {onFilterClick}
            >
            <FontAwesomeIcon icon={faFilter} />
            </button>
        </div>
    );
}

export default SearchBar;
