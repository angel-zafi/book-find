import React, { useEffect, useState } from "react";

// css
import "../css/requestbox.css"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { faCircleCheck } from "@fortawesome/free-solid-svg-icons";

// componetns
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";
import { useAuth } from "../auth/AuthContext";



function RequestBoxPage() {
    const { currentUser } = useAuth(); 
    const isLibrarian = currentUser?.role === "librarian";

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [titleInput, setTitleInput] = useState("");
    const [authorInput, setAuthorInput] = useState("");

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadErr, setLoadErr] = useState("");

    useEffect(() => {
        let alive = true;

        async function loadRequests() {
            try {
                setLoading(true);
                setLoadErr("");

                const res = await fetch("http://localhost:5050/requests");
                const data = await res.json();

                if (!res.ok) throw new Error(data.message || "Failed to load requests");
                if (alive) setRequests(data);
            } catch (e) {
                if (alive) setLoadErr(e.message || "Failed to load");
            } finally {
                if (alive) setLoading(false);
            }
        }

        loadRequests();
        return () => {
            alive = false;
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = titleInput.trim();
        const trimmedAuthor = authorInput.trim();
        if (!trimmedTitle || !trimmedAuthor) return;

        // block user if not logged in yet
        if (!currentUser) {
        alert("Please log in to submit a request.");
        return;
        }

        try {
            const res = await fetch("http://localhost:5050/requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                book_name: trimmedTitle,
                author_name: trimmedAuthor,
                createdBy: currentUser.user_id, 
                }),
            });

            const created = await res.json();
            if (!res.ok) throw new Error(created.message || "Failed to create request");

            setRequests((prev) => [created, ...prev]);
            setTitleInput("");
            setAuthorInput("");
        } catch (err) {
            console.error(err);
            alert(err.message || "Error creating request");
        }
    };

    const deleteRequest = async (request_id) => {
        if (!currentUser) return;

        try {
        const res = await fetch(`http://localhost:5050/requests/${request_id}`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: currentUser.user_id }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to delete request");

        setRequests((prev) => prev.filter((r) => r.request_id !== request_id));
        } catch (err) {
        console.error(err);
        alert(err.message || "Error deleting request");
        }
    };

    const setRequestCompleted = async (request_id, completed) => {
        if (!currentUser) return;

        try {
            const res = await fetch(`http://localhost:5050/requests/${request_id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                completed,
                userId: currentUser.user_id,
                role: currentUser.role,
            }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to update request");

            setRequests((prev) =>
            prev.map((r) => (r.request_id === request_id ? data : r))
            );
        } catch (err) {
            console.error(err);
            alert(err.message || "Error updating request");
        }
    };

    return (
        <div className = "requestBoxPage">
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

            <main className = "requestBoxContent">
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
                    .map((req, index) => (
                        <article
                        key = {req.request_id}
                        className = {
                            "requestCard" + (req.completed ? " requestCard--fulfilled" : "")
                        }
                        >

                        {(isLibrarian || req.completed) && (
                            <button
                                type = "button"
                                className = {`requestStatusTick ${
                                req.completed ? "isComplete" : "isIncomplete"
                                } ${isLibrarian ? "isClickable" : ""}`}
                                onClick = {
                                isLibrarian
                                    ? () => setRequestCompleted(req.request_id, !req.completed)
                                    : undefined
                                }
                                disabled = {!isLibrarian}
                                aria-label = {req.completed ? "Completed" : "Not completed"}
                                title  ={
                                isLibrarian
                                    ? req.completed
                                    ? "Mark incomplete"
                                    : "Mark complete"
                                    : req.completed
                                    ? "Completed"
                                    : ""
                                }
                            >
                                <FontAwesomeIcon icon={faCircleCheck} />
                            </button>
                        )}
                        
                        <header className = "requestCardHeader">
                            <span className = "requestId">
                            Req - {String(index + 1).padStart(2, "0")}
                            </span>

                            <div className = "requestActions">
                            {currentUser && (isLibrarian || req.createdBy === currentUser.user_id) && (
                                <button
                                    type = "button"
                                    className = "requestDeleteIcon"
                                    onClick = {() => deleteRequest(req.request_id)}
                                    aria-label = "Delete request"
                                    title = {isLibrarian ? "Delete request (librarian)" : "Delete your request"}
                                >
                                    <FontAwesomeIcon icon={faTrash} />
                                </button>
                            )}
                            </div>
                        </header>

                        <div className = "requestCardBody">
                            <h3 className = "requestTitle">{req.book_name}</h3>
                            <p className = "requestAuthor">{req.author_name}</p>
                        </div>
                        </article>
                    ))}
                </div>
                </section>
            </main>
        </div>
    );
}

export default RequestBoxPage;
