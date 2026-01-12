import React from "react";
import "../css/addbook.css";
import { useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";

export default function AddBookButton() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const isLibrarian = currentUser?.role === "librarian";
    if (!isLibrarian) return null;

    return (
        <button
        className = "addBookBtn"
        type = "button"
        onClick = {() => navigate("/addBook")}
        title = "Add a new book"
        >
            Add Book
        </button>
    );
}