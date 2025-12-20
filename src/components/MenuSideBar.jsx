
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import "../../public/css/menubar.css"

function MenuSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();
    const [visible, setVisible] = useState(isOpen);
    const [closing, setClosing] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setVisible(true);
            setClosing(false);
        }
    }, [isOpen]);

    function goTo(path) {
        navigate(path);
        startClose()
    }
    
    function startClose() {
        setClosing(true);
        setTimeout(() => {
            setVisible(false);
            setClosing(false);
            onClose();
        }, 200); 
    }

    function toggleTheme() {
        const current = document.body.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.body.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
    }

    const isDark = document.body.getAttribute("data-theme") === "dark";
    if (!visible) return null;

    return (
        <div className = {`menuOverlay ${closing ? "closing" : ""}`} onClick = { startClose }>
            <aside className = {`menuSidebar ${closing ? "closing" : ""}`} onClick = {(e) => e.stopPropagation()}>
                <button className = "menuSidebarClose" onClick = { startClose }>
                    ✕
                </button>

                <nav className = "menuSidebarNav">
                    <button onClick = {() => goTo("/profile")}> Profile </button>
                    <button onClick = {() => goTo("/bookmarks")}> Bookmarks </button>
                    <button onClick = {() => goTo("/reservations")}> Reservations </button>
                    <button
                        className="menuSidebarThemeToggle"
                        onClick = {toggleTheme}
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
