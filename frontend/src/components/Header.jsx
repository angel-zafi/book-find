
import React from "react";
import { useNavigate } from "react-router";

import "../../public/css/header.css"

function Header({
    primary,
    secondary,
    emphasize = "primary", // or secondrsy
    onMenuClick,
}) {
    const navigate = useNavigate();
    const primaryIsMain = emphasize === "primary";

    return (
        <header className = "appHeader">
            <div className = "appHeaderTitle">
                <span
                className = {primaryIsMain ? "appHeaderMainText" : "appHeaderSubText"}
                onClick = {() => navigate("/")}
                style = {{ cursor: "pointer" }}
                >
                {primary}
                </span>

                {secondary && (
                <>
                    <span className = "appHeaderSeparator"> / </span>
                    <span
                    className = {!primaryIsMain ? "appHeaderMainText" : "appHeaderSubText"}
                    onClick = {() => navigate("/requestBox")}
                    style = {{ cursor: "pointer" }}
                    >
                    {secondary}
                    </span>
                </>
                )}
            </div>

            <button
                className = "appHeaderMenuButton"
                type = "button"
                onClick = {onMenuClick}
            >
                ☰
            </button>
        </header>
    );
}

export default Header;
