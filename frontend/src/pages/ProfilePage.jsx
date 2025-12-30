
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
    // adjust these keys if you use more later
    localStorage.removeItem("bookeasy_current_user");
    // if you want to fully wipe registered users too, uncomment:
    // localStorage.removeItem("bookeasy_users");
    navigate("/");
  }

  const username =
    currentUser?.username || currentUser?.name || "Username";
  const email =
    currentUser?.email || "Email_address@gmail.com";

  return (
    <div className="profilePage">
      <Header
        primary="BookEasy"
        secondary="Profile"
        emphasize="primary"
        onMenuClick={() => setIsMenuOpen(true)}
      />

      <MenuSidebar
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />

      <main className="profileContent">
        <section className="profileCard">
          <div className="profileInfo">
            <div className="profileLine profileName">{username}</div>
            <div className="profileLine profileEmail">{email}</div>

            <div className="profileSpacer" />

            <div className="profileLine profileCreated">
              Created At : {createdAtText}
            </div>
          </div>

          <div className="profileDivider" />

          {currentUser ? (
            <button className="profileLogoutBtn" onClick={handleLogout}>
              Log Out
            </button>
          ) : (
            <button
              className="profileLogoutBtn"
              onClick={() => navigate("/login")}
            >
              Log In
            </button>
          )}

          {/* optional: if no user, you can show a gentle hint */}
          {!currentUser && (
            <div className="profileHint">
              You’re not signed in yet !
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default ProfilePage;
