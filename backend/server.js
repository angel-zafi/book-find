import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import path from "path";
import { fileURLToPath } from "url";

// image
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// imort routes
import usersRouter from "./routes/users.js";
import reservationsRouter from "./routes/reservations.js";
import booksRouter from "./routes/books.js";
import authorsRouter from "./routes/authors.js";
import bookCopiesRouter from "./routes/bookCopies.js";
import genresRouter from "./routes/genres.js";
import requestsRouter from "./routes/requests.js";

import eventsRouter from "./routes/events.js";
import recommendationsRouter from "./routes/recommendations.js";
import insightsRouter from "./routes/insights.js";

// swagger
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    allowedHeaders: ["Content-Type", "x-role"],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

console.log("OPENAI KEY EXISTS:", !!process.env.OPENAI_API_KEY);

// MongoDB
mongoose
  .connect(process.env.MONGO_URI, { dbName: "book_find_backend" })
  .then(() => {
    console.log("MongoDB Connected");
    console.log("Connected DB:", mongoose.connection.name);
  })
  .catch(console.error);

// test route
app.get("/", (req, res) => {
  res.send("<h1> Welcome to my API ! The server is running successfully </h1>");
});

// api routes
app.use("/users", usersRouter);
app.use("/reservations", reservationsRouter);
app.use("/books", booksRouter);
app.use("/authors", authorsRouter);
app.use("/bookCopies", bookCopiesRouter);
app.use("/genres", genresRouter);
app.use("/requests", requestsRouter);

app.use("/events", eventsRouter);
app.use("/recommendations", recommendationsRouter);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/insights", insightsRouter);

// swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "My API",
      version: "1.0.0",
      description: "API documentation for my project",
    },
  },
  apis: ["./routes/*.js", "./models/*.js"],
};
const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// start
const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
