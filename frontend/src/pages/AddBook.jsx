import React, { useState } from "react";
import { useNavigate } from "react-router";

import "../css/addbook.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBackward } from "@fortawesome/free-solid-svg-icons";

function AddBook() {
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [summary, setSummary] = useState("");
    const [cover, setCover] = useState(null);

    const navigate = useNavigate();

    function handleSubmit(e) {
        e.preventDefault();

        // placeholder – you’ll wire this to backend later
        console.log({ title, author, summary, cover });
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