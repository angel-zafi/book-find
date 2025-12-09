
import React from "react";
import "./App.css";

import { Routes, Route } from "react-router";

// pagess
import HomePage from "./pages/HomePage";
import BookDetails from "./pages/BookDetails";
import RequestBoxPage from "./pages/RequestBox";
import ReservationForm from "./pages/ReservationForm";
import ReservationsPage from "./pages/ReservationsPage"

const App = () => {
  return (
    <>
      <Routes>
        {/* <Route path="*" element={<NotFound />} /> */}
        <Route path="/" element={<HomePage />} />
        <Route path="/requestBox" element={<RequestBoxPage />} />
        <Route path="/books/:bookId" element={<BookDetails />} />
        <Route path="/reservationForm" element={<ReservationForm />} /> 
        <Route path="/reservations" element={<ReservationsPage />} />

      </Routes>
    </>
  );
};

export default App;
