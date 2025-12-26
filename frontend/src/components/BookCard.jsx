/* reusable book car */

import React from "react";
import { Link } from "react-router";
import "../../public/css/bookcard.css"

function BookCard({ book }) {
  const isBorrowed = book.status === "borrowed";

  return (
    <Link to = {`/books/${book.book_id}`} className = "bookCardLink">
      <div className={`bookCard ${book.availableCopies === 0 ? "noCopies" : ""}`}>
        <div className = "bookCardCover" />

        <h3 className = "bookCardTitle"> {book.title} </h3>
        <p className = "bookCardAuthor"> {book.author} </p>
        <p className = "bookCardDescription"> {book.description} </p>

        <p className="bookCardCopies">
          {book.totalCopies === 0
            ? "No copies in library"
            : `${book.availableCopies} of ${book.totalCopies} copies available`}
        </p>
      </div>
    </Link>
  );
}

export default BookCard;

