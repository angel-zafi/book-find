import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

// css
import "../css/manage.css";

function ManageBooksPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [books, setBooks] = useState([]);

    useEffect(() => {
        setTimeout(() => {
        setBooks([
            {
            id: "BK1001",
            title: "Crime and Punishment",
            author: "Fyodor Dostoevsky",
            language: "English",
            status: "Available",
            },
            {
            id: "BK1002",
            title: "The Trial",
            author: "Franz Kafka",
            language: "English",
            status: "Reserved",
            },
        ]);
        setLoading(false);
        }, 500);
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
            <h1 className = "manageTitle"> Manage Books </h1>

            {loading && (
            <div className = "manageHint"> Loading books… </div>
            )}

            {!loading && books.length === 0 && (
            <div className = "manageHint"> No books found. </div>
            )}

            {!loading && books.length > 0 && (
            <table className = "manageTable">
                <thead>
                <tr>
                    <th> ID </th>
                    <th> Title </th>
                    <th> Author </th>
                    <th> Language </th>
                    <th> Status </th>
                    <th> Actions </th>
                </tr>
                </thead>

                <tbody>
                {books.map((b) => (
                    <tr key = {b.id}>
                    <td>{b.id}</td>
                    <td>{b.title}</td>
                    <td>{b.author}</td>
                    <td>{b.language}</td>
                    <td>{b.status}</td>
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

export default ManageBooksPage;
