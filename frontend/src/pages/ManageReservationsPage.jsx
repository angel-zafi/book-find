import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

// css
import "../css/manage.css";

function ManageReservationsPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [reservations, setReservations] = useState([]);

    useEffect(() => {
            async function load() {
                try {
                    const res = await fetch("http://localhost:5050/reservations", {
                        headers: {
                            "x-role": "librarian", // TEMP until real auth
                        },
                    });
    
                    if (!res.ok) throw new Error("Failed to load reservations");
    
                    const data = await res.json();
                    setReservations(data);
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
            <h1 className = "manageTitle"> Manage Reservations </h1>

            {loading && (
            <div className = "manageHint"> Loading reservations… </div>
            )}

            {!loading && reservations.length === 0 && (
            <div className = "manageHint"> No reservations found. </div>
            )}

            {!loading && reservations.length > 0 && (
            <table className = "manageTable">
                <thead>
                <tr>
                    <th> ID </th>
                    <th> Book </th>
                    <th> User </th>
                    <th> Date </th>
                    <th> Status </th>
                    <th> Actions </th>
                </tr>
                </thead>

                <tbody>
                {reservations.map((r) => (
                    <tr key = {r._id}>
                    <td>{r._id}</td>
                    <td>{r.book_id}</td>
                    <td>{r.user_id}</td>
                    <td>{r.date}</td>
                    <td>{r.status}</td>

                    <td className = "manageActions">
                        <button
                        className = "manageActionBtn"
                        onClick = {() => startEdit(r)}
                        >
                        Edit
                        </button>

                        <button
                        className = "manageActionBtn danger"
                        onClick = {() => deleteReservation(r._id)}
                        >
                        Delete
                        </button>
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

export default ManageReservationsPage;
