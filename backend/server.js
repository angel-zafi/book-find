import express from "express";
import cors from "cors";

import dotenv from "dotenv";
import mongoose from "mongoose";

import path from "path";
import { fileURLToPath } from "url";

// import routes
import usersRouter from "./routes/users.js";
import reservationsRouter from "./routes/reservations.js";
import booksRouter from "./routes/books.js";
import authorsRouter from "./routes/authors.js";
import bookCopiesRouter from "./routes/bookCopies.js";
import genresRouter from "./routes/genres.js";
import requestsRouter from "./routes/requests.js";

// Import Swagger UI libraries
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";


const app = express();

// Enables CORS so your front-end can access your backend API without browser blocking it.
app.use(cors());


dotenv.config(); // Load environment variables from .env

// MongoDB Connection
// Access MongoDB URI from the environment variable
mongoose
  .connect(process.env.MONGO_URI, {
    dbName: "book_find_backend",
  })
  .then(() => {
    console.log("MongoDB Connected");
    console.log("Connected DB:", mongoose.connection.name);
  })
  .catch(console.error);

// Allows Express to parse JSON data from incoming requests
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Initial route to test if your backend server is running properly
app.get("/", async (req, res) => {
  res.send("<h1>Welcome to my API! The server is running successfully.</h1>");
});

// api routes
app.use("/users", usersRouter);
app.use("/reservations", reservationsRouter);
app.use("/books", booksRouter);
app.use("/authors", authorsRouter);
app.use("/bookCopies", bookCopiesRouter);
app.use("/genres", genresRouter);
app.use("/requests", requestsRouter);


// Set port
const PORT = process.env.PORT || 5050;

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// upload images
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// allow access to uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Define swagger options
const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "My API",
            version: "1.0.0",
            description: "API documentation for my project",
        },
    },
    apis: ["./routes/*.js", "./models/*.js"], // Path to your API route files
};

// Generate swagger documentation
const swaggerDocs = swaggerJsdoc(swaggerOptions);

// Use app.use() to mount the Swagger UI to /api-docs:
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

