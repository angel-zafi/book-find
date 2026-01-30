import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";


import "../css/manage.css";

function ManageInsightsPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [insights, setInsights] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch("http://localhost:5050/insights", {
                    headers: { "x-role": "librarian" },
                });

                const data = await res.json();
                if (!res.ok) throw new Error(data.message);

                setInsights(data);
            } catch (e) {
                console.error(e);
                setInsights(null);
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    return (
        <div className = "managePage">
            <Header
                primary = "BookEasy"
                secondary = "Request Box"
                emphasize = "primary"
                onMenuClick = {() => setIsMenuOpen(true)}
            />

            <MenuSidebar
                isOpen = {isMenuOpen}
                onClose = {() => setIsMenuOpen(false)}
            />

            <LibrarianSubNav />

            <main className = "manageContent">
                <h1 className = "manageTitle"> Insights </h1>

                {loading && <div className = "manageHint">Loading insights…</div>}

                {!loading && insights && (
                    <div className = "insightsGrid">
                        <InsightCard
                        title = "Most Read Book"
                        value = {insights.topBook?.title}
                        meta = {`${insights.topBook?.count} reservations`}
                        />

                        <InsightCard
                        title = "Most Read Author"
                        value = {insights.topAuthor?.name}
                        meta = {`${insights.topAuthor?.count} reservations`}
                        />

                        <InsightCard
                        title = "Most Read Genre"
                        value = {insights.topGenre?.name}
                        meta = {`${insights.topGenre?.count} reservations`}
                        />
                    </div>
                )}
            </main>
        </div>
    );
}

function InsightCard({ title, value, meta }) {
    return (
        <div className = "insightCard">
            <div className = "insightTitle">{title}</div>
            <div className = "insightValue">{value || "—"}</div>
            <div className = "insightMeta">{meta}</div>
        </div>
    );
}

export default ManageInsightsPage;
