import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import "../css/menubar.css";

function MenuSidebar({ isOpen, onClose }) {
    const navigate = useNavigate();

    const auth = useAuth();
    const currentUser = auth?.currentUser;
    const logout = auth?.logout;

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
        startClose();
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
        <div
            className = {`menuOverlay ${closing ? "closing" : ""}`}
            onClick = {startClose}
        >
            <aside
                className = {`menuSidebar ${closing ? "closing" : ""}`}
                onClick = {(e) => e.stopPropagation()}
            >
                <div className = "menuSidebarHeader">
                    <div className = "menuSidebarUserMeta">
                        <span className = "menuSidebarUserRole">
                            {currentUser?.role ?? "guest"}
                        </span>
                    </div>
                    <button className = "menuSidebarClose" onClick = {startClose}>
                        ✕
                    </button>
                </div>

                <nav className = "menuSidebarNav">
                    <button onClick = {() => goTo("/profile")}> Profile </button>
                    <button onClick = {() => goTo("/reservations")}> Reservations </button>

                    <button
                        className = "menuSidebarThemeToggle"
                        onClick = {toggleTheme}
                    >
                        {isDark ? "Light Mode" : "Dark Mode"}
                    </button>

                    <button onClick = {() => goTo("/info")}> Information </button>

                    {currentUser ? (
                        <button
                            onClick = {() => {
                                logout();
                                navigate("/");
                                startClose();
                            }}
                        >
                            Log Out
                        </button>
                    ) : (
                        <button
                            onClick = {() => {
                                navigate("/login");
                                startClose();
                            }}
                        >
                            Log In
                        </button>
                    )}
                </nav>
            </aside>
        </div>
    );
}

export default MenuSidebar;