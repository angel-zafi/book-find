
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

// components
import Header from "../components/Header";
import MenuSidebar from "../components/MenuSideBar";


// css
import "../css/profile.css";

function ProfilePage() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // pulls from what you were already using before:
  // localStorage key: "bookeasy_current_user"
  const currentUser = useMemo(() => {
    const raw = localStorage.getItem("bookeasy_current_user");
    return raw ? JSON.parse(raw) : null;
  }, []);

  const createdAtText = useMemo(() => {
    // if you store createdAt in the user object, we’ll format it
    // supports: ISO string, number timestamp, or already-formatted string
    if (!currentUser?.createdAt) return "12:34 pm";

    const v = currentUser.createdAt;
    if (typeof v === "string" && isNaN(Date.parse(v))) return v;

    const d = typeof v === "number" ? new Date(v) : new Date(v);
    if (isNaN(d.getTime())) return "12:34 pm";

    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "pm" : "am";
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${m} ${ampm}`;
  }, [currentUser]);

  function handleLogout() {
    localStorage.removeItem("bookeasy_current_user");
    navigate("/");
  }

  const username =
    currentUser?.username || currentUser?.name || "Username";
  const email =
    currentUser?.email || "Email_address@gmail.com";

  return (
    <div className = "profilePage">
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

      <main className = "profileContent">
        <section className = "profileCard">

        {currentUser?.role && (
          <span className = {`profileRoleBadge ${currentUser.role}`}>
            {currentUser.role}
          </span>
        )}

          <div className = "profileInfo">
            <div className = "profileLine profileName">{username}</div>
            <div className = "profileLine profileEmail">{email}</div>

            <div className = "profileSpacer" />

            <div className = "profileLine profileCreated">
              Created At : {createdAtText}
            </div>
          </div>

          <div className = "profileDivider" />

          {currentUser ? (
            <button className = "profileLogoutBtn" onClick = {handleLogout}>
              Log Out
            </button>
          ) : (
            <button
              className = "profileLogoutBtn"
              onClick = {() => navigate("/login")}
            >
              Log In
            </button>
          )}
          
          {!currentUser && (
            <div className = "profileHint">
              You’re not signed in yet !
            </div>
          )}
        </section>

        {currentUser?.role === "librarian" && (
          <section className = "profileMenuSection">

            <button
              className = "profileMenuItem"
              onClick = {() => navigate("/manage-users")}
            >
              Manage Users
            </button>

             <div className = "profileMenuDivider" />

            <button
              className = "profileMenuItem"
              onClick = {() => navigate("/manage-books")}
            >
              Manage All Books
            </button>

            <div className = "profileMenuDivider" />

            <button
              className = "profileMenuItem"
              onClick = {() => navigate("/manage-genres")}
            >
              Manage Genres
            </button>

            <div className = "profileMenuDivider" />

            <button
              className = "profileMenuItem"
              onClick = {() => navigate("/manage-reservations")}
            >
              Manage All Reservations
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default ProfilePage;
