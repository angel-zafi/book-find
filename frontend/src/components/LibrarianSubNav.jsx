import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

function LibrarianSubNav() {
    const navigate = useNavigate();
    const location = useLocation();

    function isActive(path) {
        return location.pathname === path;
    }

    return (
        <nav className = "librarianNav">
        <button
            className = {`librarianNavItem ${isActive("/manage-books") ? "active" : ""}`}
            onClick = {() => navigate("/manage-books")}
        >
            Books
        </button>

        <button
            className = {`librarianNavItem ${isActive("/manage-users") ? "active" : ""}`}
            onClick = {() => navigate("/manage-users")}
        >
            Users
        </button>

        <button
            className = {`librarianNavItem ${isActive("/manage-genres") ? "active" : ""}`}
            onClick = {() => navigate("/manage-genres")}
        >
            Genres
        </button>

        <button
            className = {`librarianNavItem ${isActive("/manage-reservations") ? "active" : ""}`}
            onClick = {() => navigate("/manage-reservations")}
        >
            Reservations
        </button>

        <button
            className = {`librarianNavItem ${isActive("/manage-insights") ? "active" : ""}`}
            onClick = {() => navigate("/manage-insights")}
        >
            Insights
        </button>
        </nav>
    );
}

export default LibrarianSubNav;
