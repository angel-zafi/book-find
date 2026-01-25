import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

// css
import "../css/manage.css";

function ManageGenresPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [genres, setGenres] = useState([]);

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch("http://localhost:5050/genres", {
                    headers: {
                        "x-role": "librarian", // TEMP until real auth
                    },
                });

                if (!res.ok) throw new Error("Failed to load genres");

                const data = await res.json();
                setGenres(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    function isActive(path) {
        return location.pathname === path;
    }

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
            <h1 className = "manageTitle"> Manage Genres </h1>

            {loading && (
            <div className = "manageHint"> Loading genres… </div>
            )}

            {!loading && genres.length === 0 && (
            <div className = "manageHint"> No genres found. </div>
            )}

            {!loading && genres.length > 0 && (
            <table className = "manageTable">
                <thead>
                <tr>
                    <th> ID </th>
                    <th> Name </th>
                    <th> Actions </th>
                </tr>
                </thead>

                <tbody>
                {genres.map((g) => (
                    <tr key = {g.id}>
                    <td>{g.id}</td>
                    <td>{g.name}</td>
                    <td className = "manageActions">
                        <button className = "manageActionBtn"> Edit </button>
                        <button className = "manageActionBtn danger"> Delete </button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            )}
        </main>
        </div>
    );
}

export default ManageGenresPage;
