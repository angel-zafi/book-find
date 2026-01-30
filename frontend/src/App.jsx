import React, { useEffect } from "react";
import "./App.css";

import { Routes, Route } from "react-router-dom";

// pages
import HomePage from "./pages/HomePage";
import BookDetails from "./pages/BookDetails";
import RequestBoxPage from "./pages/RequestBox";
import ReservationForm from "./pages/ReservationForm";
import ReservationsPage from "./pages/ReservationsPage";
import InfoPage from "./pages/InfoPage";

import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";

import AddBook from "./pages/AddBook";
import EditBook from "./pages/EditBook";

import ManageUsersPage from "./pages/ManageUsersPage";
import ManageBooksPage from "./pages/ManageBooksPage";
import ManageGenresPage from "./pages/ManageGenresPage";
import ManageReservationsPage from "./pages/ManageReservationsPage";
import Insights from "./pages/Insights";


import { AuthProvider } from "./auth/AuthContext";

function ensureSessionId() {
  let id = localStorage.getItem("session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("session_id", id);
  }
  return id;
}

const App = () => {
  useEffect(() => {
    ensureSessionId();
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/requestBox" element={<RequestBoxPage />} />
        <Route path="/books/:bookId" element={<BookDetails />} />
        <Route path="/reservationForm/:bookId" element={<ReservationForm />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/info" element={<InfoPage />} />

        {/* user stuff */}
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/profile" element={<ProfilePage />} />

        {/* librarian */}
        <Route path="/addBook" element={<AddBook />} />
        <Route path="/editBook/:bookId" element={<EditBook />} />

        <Route path="/manage-users" element={<ManageUsersPage />} />
        <Route path="/manage-books" element={<ManageBooksPage />} />
        <Route path="/manage-genres" element={<ManageGenresPage />} />
        <Route path="/manage-reservations" element={<ManageReservationsPage />} />
        <Route path="/insights" element={<Insights />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
