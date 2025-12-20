
import React from "react";
import { useNavigate } from "react-router";

import "../../public/css/menubar.css"

function MenuSidebar({ isOpen, onClose }) {
    if (!isOpen) return null;

    const navigate = useNavigate();

    function goTo(path) {
        navigate(path);
        onClose();
    }

    function toggleTheme() {
        const current = document.body.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.body.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
    }

    const isDark = document.body.getAttribute("data-theme") === "dark";

    return (
        <div className="menuOverlay" onClick={onClose}>
            <aside className = "menuSidebar">
                <button className = "menuSidebarClose" onClick = { onClose }>
                    ✕
                </button>

                <nav className = "menuSidebarNav">
                    <button onClick={() => goTo("/profile")}> Profile </button>
                    <button onClick={() => goTo("/bookmarks")}> Bookmarks </button>
                    <button onClick={() => goTo("/reservations")}> Reservations </button>
                    <button
                        className="menuSidebarThemeToggle"
                        onClick={toggleTheme}
                    >
                        {isDark ? "Light Mode" : "Dark Mode"}
                    </button>
                    <button> Log Out </button>
                </nav>
            </aside>
        </div>
    );
}

export default MenuSidebar;
