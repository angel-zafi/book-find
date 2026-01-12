
import React from "react";
import "./App.css";

import { Routes, Route } from "react-router-dom";


// pagess
import HomePage from "./pages/HomePage";
import BookDetails from "./pages/BookDetails";
import RequestBoxPage from "./pages/RequestBox";
import ReservationForm from "./pages/ReservationForm";
import ReservationsPage from "./pages/ReservationsPage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";

import { AuthProvider } from "./auth/AuthContext";
import ProfilePage from "./pages/ProfilePage";
import AddBook from "./pages/AddBook";
import EditBook from "./pages/EditBook";

const App = () => {
  return (
    <>
      <AuthProvider>
        <Routes>
          {/* <Route path="*" element={<NotFound />} /> */}
          <Route path = "/" element = {<HomePage />} />
          <Route path = "/requestBox" element = {<RequestBoxPage />} />
          <Route path = "/books/:bookId" element = {<BookDetails />} />
          <Route path="/reservationForm/:bookId" element={<ReservationForm />} />
          <Route path = "/reservations" element = {<ReservationsPage />} />

          { /* user stuff */ }
          <Route path = "/signup" element = {<SignUpPage />} />
          <Route path = "/login" element = {<LoginPage />} />
          <Route path = "/profile" element = {<ProfilePage />} />

          { /* libruan */ }
          <Route path = "/addBook" element = {<AddBook />} />
          <Route path="/editBook/:bookId" element = {<EditBook />} />
        </Routes>
      </AuthProvider>
    </>
  );
};

export default App;
