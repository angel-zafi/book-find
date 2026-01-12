import React, { useState } from "react";
import { useNavigate } from "react-router";

import "../css/addbook.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBackward } from "@fortawesome/free-solid-svg-icons";

function AddBook() {
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [summary, setSummary] = useState("");
    const [genres, setGenres] = useState("");
    const [copiesCount, setCopiesCount] = useState(1);
    const [cover, setCover] = useState(null);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        const fd = new FormData();

        fd.append("book_id", `BK${Date.now()}`);
        fd.append("title", title);
        fd.append("description", summary);
        fd.append("author_name", author);
        fd.append("copies_count", String(copiesCount));
        fd.append("language", "English");

        // required by backend (until you add inputs)
        fd.append("location", JSON.stringify({ level: 6, shelf: "FIC-2" }));

        // optional
        if (genres.trim()) fd.append("genres", genres);
        if (cover) fd.append("cover", cover);

        const res = await fetch("http://localhost:5050/books", {
            method: "POST",
            body: fd,
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || "Failed to add book");
            return;
        }

        alert("Book added!");
        navigate("/");
    }

    return (
        <div className = "addBookPage">
            <form className = "addBookCard" onSubmit={handleSubmit}>
                <button
                type = "button"
                className = "bookDetailsBackButton"
                onClick = {() => navigate(-1)}
                >
                    <FontAwesomeIcon icon = {faBackward} />
                </button>

                <h2 className = "addBookTitle"> Add Book </h2>

                <label className = "addBookLabel">
                Title
                <input
                    type = "text"
                    value = {title}
                    onChange = {(e) => setTitle(e.target.value)}
                    required
                />
                </label>

                <label className = "addBookLabel">
                Author
                <input
                    type = "text"
                    value = {author}
                    onChange = {(e) => setAuthor(e.target.value)}
                    required
                />
                </label>

                <label className = "addBookLabel">
                Short Summary
                <textarea
                    rows = "4"
                    value = {summary}
                    onChange = {(e) => setSummary(e.target.value)}
                />
                </label>

                <label className="addBookLabel">
                Number of Copies
                <input
                    type = "number"
                    min = "1"
                    max = "10"
                    value = {copiesCount}
                    onChange = {(e) => setCopiesCount(Number(e.target.value))}
                    required
                />
                </label>

                <label className = "addBookLabel">
                Cover Photo
                <div className = "coverUpload">
                    <input
                    type = "file"
                    accept = "image/*"
                    onChange = {(e) => setCover(e.target.files[0])}
                    />
                    <span className = "coverHint"> Click to upload image </span>
                </div>
                </label>

                <button className = "addBookSubmit" type = "submit">
                Add Book
                </button>
            </form>
        </div>
    );
}

export default AddBook;