import React, { useMemo, useState } from "react";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

// css
import "../css/info.css";
import mapImg from "../assets/library-map.png";

function InfoPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("location");

    const tabs = useMemo(() => {
        return [
            { key: "location", label: "Library Location" },
            { key: "ai", label: "AI Recommendations" }
        ];
    }, []);

    return (
        <div className="pageShell">
        <Header
            primary="BookEasy"
            secondary="Request Box"
            emphasize="primary"
            onMenuClick={() => setIsMenuOpen(true)}
        />

        <MenuSidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

        <main className="infoWrap">
            <nav className = "infoNav">
            <button
                className = {`infoNavItem ${activeTab === "location" ? "active" : ""}`}
                onClick = {() => setActiveTab("location")}
                type = "button"
            >
                Library Location
            </button>

            <button
                className = {`infoNavItem ${activeTab === "ai" ? "active" : ""}`}
                onClick = {() => setActiveTab("ai")}
                type = "button"
            >
                AI Recommendations
            </button>
            </nav>

            <section className="infoPanel">
            {activeTab === "location" && <LocationInfo />}
            {activeTab === "ai" && <AIInfo />}
            </section>
        </main>
        </div>
    );
}

function AIInfo() {
    return (
        <div className = "panelCard">
            <h2 className = "panelTitle">How AI Recommendations Work</h2>

            <p className = "panelText">
                BookEasy recommends books based on in-app activity like views,
                searches, bookmarks, and reservations.
            </p>

            <div className = "panelGrid">
                <div className = "miniCard signalsBox">
                    <h3>Signals</h3>
                    <ul className = "signalsList">
                        <li>Genres you view often</li>
                        <li>Authors you click</li>
                        <li>Keywords you search</li>
                    </ul>
                </div>

                <div className = "miniCard rankingBox">
                    <h3>Ranking</h3>
                    <p className = "rankingText">
                        Similarity scoring with a touch of randomness so
                        recommendations don’t feel repetitive.
                    </p>
                </div>
            </div>
        </div>
    );
}

function LocationInfo() {
    return (
        <div className="panelCard">
        <h2 className="panelTitle">Library Location</h2>
        <p className="panelText">
            If you don't yet know by now !
        </p>

        <div className="mapBox">
            <img
            className="mapImage"
            src={mapImg}
            alt="Map to the library"
            />
        </div>
        </div>
    );
}
export default InfoPage;
