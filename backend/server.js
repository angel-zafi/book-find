import express from "express";
import cors from "cors";

const app = express();

// Enables CORS so your front-end can access your backend API without browser blocking it.
app.use(cors());

// Allows Express to parse JSON data from incoming requests
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Initial route to test if your backend server is running properly
app.get("/", async (req, res) => {
    res.send("<h1>Welcome to my API! The server is running successfully.</h1>");
});

// Set port
const PORT = process.env.PORT || 5050;

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
