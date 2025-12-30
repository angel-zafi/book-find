
import React, { useState } from "react";
import { useNavigate } from "react-router";
import "../css/auth.css";

import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import { useAuth } from "../auth/AuthContext";

function SignUpPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const { signup } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        try {
        await signup({ name, email, password });
        // go to homepage after signup
        navigate("/");
        } catch (err) {
        setError(err.message);
        }
    }

    return (
        <div className="authPage">
            <Header
            primary = "BookEasy"
            secondary = "Sign Up"
            emphasize = "secondary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />

            <MenuSidebar
            isOpen = {isMenuOpen}
            onClose = {() => setIsMenuOpen(false)}
            />

            <main className = "authContent">
                <section className = "authCard">
                    <h1 className = "authTitle"> Create an account ! </h1>

                    <form className = "authForm" onSubmit={handleSubmit}>
                        <label>
                            Name
                            <input
                            type = "text"
                            value = {name}
                            onChange = {(e) => setName(e.target.value)}
                            required
                            />
                        </label>

                        <label>
                            Email
                            <input
                            type = "email"
                            value = {email}
                            onChange = {(e) => setEmail(e.target.value)}
                            required
                            />
                        </label>

                        <label>
                            Password
                            <input
                            type = "password"
                            value = {password}
                            onChange = {(e) => setPassword(e.target.value)}
                            required
                            />
                        </label>

                        {error && <p className="authError">{error}</p>}

                        <div className = "authDivider" />

                        <button type = "submit" className = "authSubmitButton">
                            Sign Up
                        </button>

                        <div className = "authAlt">
                            Already have an account ?{" "}
                            <button type = "button" onClick = {() => navigate("/login")}>
                                Log in !
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default SignUpPage;
