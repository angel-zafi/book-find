
import React, { useState } from "react";
import { useNavigate } from "react-router";
import "../css/auth.css";

import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import { useAuth } from "../auth/AuthContext";

function LoginPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        try {
            await login({ email, password });
            navigate("/");
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className = "authPage">
            <Header
            primary = "BookEasy"
            secondary = "Log In"
            emphasize = "secondary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />

            <MenuSidebar
            isOpen = {isMenuOpen}
            onClose = {() => setIsMenuOpen(false)}
            />

            <main className = "authContent">
                <section className = "authCard">
                    <h1 className = "authTitle"> Log in </h1>

                    <form className = "authForm" onSubmit = {handleSubmit}>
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

                        {error && <p className = "authError">{error}</p>}

                        <div className = "authDivider" />

                        <button type = "submit" className = "authSubmitButton">
                            Log In
                        </button>
                        
                        <div className = "authAlt">
                            Don’t have an account ?{" "}
                            <button type = "button" onClick = {() => navigate("/signup")}>
                                Sign up !
                            </button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default LoginPage;