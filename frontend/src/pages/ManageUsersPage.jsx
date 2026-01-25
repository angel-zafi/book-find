import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import LibrarianSubNav from "../components/LibrarianSubNav";

// css
import "../css/manage.css";

function ManageUsersPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);

    useEffect(() => {
            async function load() {
                try {
                    const res = await fetch("http://localhost:5050/users", {
                        headers: {
                            "x-role": "librarian", // TEMP until real auth
                        },
                    });

                    if (!res.ok) throw new Error("Failed to load users");

                    const data = await res.json();
                    setUsers(data);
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
            <h1 className = "manageTitle"> Manage Users </h1>

            {loading && (
            <div className = "manageHint"> Loading users… </div>
            )}

            {!loading && users.length === 0 && (
            <div className = "manageHint"> No users found. </div>
            )}

            {!loading && users.length > 0 && (
            <table className = "manageTable">
                <thead>
                <tr>
                    <th> ID </th>
                    <th> Name </th>
                    <th> Email </th>
                    <th> Role </th>
                    <th> Actions </th>
                </tr>
                </thead>

                <tbody>
                {users.map((u) => (
                    <tr key = {u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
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

export default ManageUsersPage;
