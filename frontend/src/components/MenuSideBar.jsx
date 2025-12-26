
import React from "react";
import { useNavigate } from "react-router";

function MenuSidebar({ isOpen, onClose }) {
    if (!isOpen) return null;

    const navigate = useNavigate();

    function goTo(path) {
        navigate(path);
        onClose();
    }

    return (
        <aside className = "menuSidebar">
        <button className = "menuSidebarClose" onClick = { onClose }>
            ✕
        </button>

        <nav className = "menuSidebarNav">
            <button onClick={() => goTo("/profile")}> Profile </button>
            <button onClick={() => goTo("/bookmarks")}> Bookmarks </button>
            <button onClick={() => goTo("/reservations")}> Reservations </button>
            <button> Log Out </button>
        </nav>
        </aside>
    );
}

export default MenuSidebar;
