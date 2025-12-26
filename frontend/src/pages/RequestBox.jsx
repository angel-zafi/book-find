import React, { useState } from "react";
import "../../public/css/requestbox.css"

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";

// data ?? yeah data folder
import { REQUESTS } from "../data/requests";

function RequestBoxPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [titleInput, setTitleInput] = useState("");
    const [authorInput, setAuthorInput] = useState("");

    const [requests, setRequests] = useState(REQUESTS);

    const handleSubmit = (e) => {
        e.preventDefault();

        const trimmedTitle = titleInput.trim();
        const trimmedAuthor = authorInput.trim();
        if (!trimmedTitle || !trimmedAuthor) return;

        const nextNumber = requests.length + 1;
        const request_id = `RQ${String(nextNumber).padStart(4, "0")}`;

        const newRequest = {
            request_id,
            book_name: trimmedTitle,
            author_name: trimmedAuthor,
            completed: false,
        };

        setRequests((prev) => [...prev, newRequest]);
        setTitleInput("");
        setAuthorInput("");
    };

    const toggleCompleted = (request_id) => {
        setRequests((prev) =>
            prev.map((r) =>
                r.request_id === request_id
                    ? { ...r, completed: !r.completed }
                    : r
            )
        );
    };

    return (
        <div className="requestBoxPage">
            {/* top */}
            <Header
            primary = "BookEasy"
            secondary = "Request Box"
            emphasize = "secondary"
            onMenuClick = {() => setIsMenuOpen(true)}
            />

            {/* menu */}
            <MenuSidebar
            isOpen = {isMenuOpen}
            onClose = {() => setIsMenuOpen(false)}
            />

            <main className="requestBoxContent">
                {/* form */}
                <section className = "requestFormSection">
                    <h2 className = "sectionTitle"> Request Form </h2>

                    <form className = "requestForm" onSubmit = {handleSubmit}>
                        <div className = "formRow">
                            <label htmlFor="requestTitle"> Title of Book </label>
                            <input
                                id = "requestTitle"
                                type = "text"
                                value = {titleInput}
                                onChange = {(e) => setTitleInput(e.target.value)}
                                placeholder = "Title"
                            />
                        </div>

                        <div className = "formRow">
                            <label htmlFor = "requestAuthor"> Author </label>
                            <input
                                id = "requestAuthor"
                                type = "text"
                                value = {authorInput}
                                onChange = {(e) =>
                                    setAuthorInput(e.target.value)
                                }
                                placeholder = "Author"
                            />
                        </div>

                        <button type = "submit" className = "sendButton">
                            Send
                        </button>
                    </form>
                </section>

                {/* other reqs */}
                <section className = "otherRequestsSection">
                    <h2 className = "sectionTitle"> Other Requests </h2>

                    <div className = "requestCardsRow">
                        {[...requests]
                        .slice()
                        // .reverse()
                        .map((req, index) => (
                            <article
                                key = {req.request_id}
                                className = {
                                    "requestCard" +
                                    (req.completed ? " requestCard--fulfilled" : "")
                                }
                            >
                                <header className = "requestCardHeader">
                                    {/* id */}
                                    <span className = "requestId">
                                        Req - {String(index + 1).padStart(2, "0")}
                                    </span>
                                </header>

                                <div className = "requestCardBody">
                                    <h3 className = "requestTitle">
                                        {req.book_name}
                                    </h3>
                                    <p className = "requestAuthor">
                                        {req.author_name}
                                    </p>
                                </div>

                                {req.completed && (
                                    <div className = "requestStatus">
                                        <span
                                            className = "tickIcon"
                                            aria-label = "Fulfilled"
                                        >
                                            ✓
                                        </span>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default RequestBoxPage;
