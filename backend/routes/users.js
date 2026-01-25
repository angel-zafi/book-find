import express from "express";
import bcrypt from "bcrypt";
const router = express.Router();

// Import task model
import User from "../models/User.js";
import { requireLibrarian } from "../middleware/requireLibrarian.js";

// POST /users/signup
router.post("/", async (req, res) => {
    try {
        // Get USER data from request body
        const { name, email, password } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email, and password are required",
        });
        }

        // CHECKS IF EMAIL EXISTS
        const existingUser = await User.findOne({
        email: email.toLowerCase().trim(),
        });

        if (existingUser) {
        return res.status(409).json({
            message: "Email is already registered",
        });
        }

        const count = await User.countDocuments();
        const user_id = `U${String(count + 1).padStart(4, "0")}`;

        // HASH THE PASSWORD
        const passwordHash = await bcrypt.hash(password, 10);

        // Create a new USER instance
        const newUser = new User({
            user_id,
            name: name.trim(),
            email: email.toLowerCase().trim(),
            passwordHash,
            role: "librarian",
        });

        // Save the new USER to the database
        const savedUser = await newUser.save();

        // Return success response
        res.status(201).json({
            _id: savedUser._id,
            user_id: savedUser.user_id,
            name: savedUser.name,
            email: savedUser.email,
            role: savedUser.role,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

// POST /users/login
router.post("/login", async (req, res) => {
    try {
        // Get login data from request body
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required",
            });
        }

        // Find user by email
        const user = await User.findOne({
            email: email.toLowerCase().trim(),
        });

        // If user not found, return 401
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        // Compare password with stored hash
        const ok = await bcrypt.compare(password, user.passwordHash);

        // If password incorrect, return 401
        if (!ok) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        // Return success response (don’t return passwordHash)
        return res.status(200).json({
            message: "Login successful",
            user: {
                _id: user._id,
                user_id: user.user_id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
});

// GET /users/:id
router.get("/:id", async (req, res) => {
    try {
        // Get user ID from req.params.id
        const userId = req.params.id;

        // Fetch the specific user from the database
        const user = await User.findById(userId, { passwordHash: 0 });

        // If user not found, return 404
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Return the user
        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});




//
// USER MANAGEMENT ROUTES (for librarians only)
//

// GET /users  (all users)
router.get("/", requireLibrarian, async (req, res) => {
    try {
        const users = await User.find().sort({ user_id: 1 }).lean();

        // if you store passwords, avoid sending them
        const safe = users.map((u) => {
            const { password, ...rest } = u;
            return rest;
        });

        return res.json(safe);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// GET /users/:user_id
router.get("/:user_id", requireLibrarian, async (req, res) => {
    try {
        const { user_id } = req.params;

        const user = await User.findOne({ user_id }).lean();
        if (!user) return res.status(404).json({ message: "User not found" });

        const { password, ...safe } = user;
        return res.json(safe);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// POST /users  (create user)
router.post("/", requireLibrarian, async (req, res) => {
    try {
        const { user_id, name, username, email, role } = req.body;

        if (!user_id || !email) {
            return res.status(400).json({ message: "user_id and email are required" });
        }

        const exists = await User.findOne({ $or: [{ user_id }, { email }] }).lean();
        if (exists) return res.status(409).json({ message: "User already exists" });

        const created = await User.create({
            user_id: String(user_id).trim(),
            name: name ? String(name).trim() : "",
            username: username ? String(username).trim() : "",
            email: String(email).trim(),
            role: role ? String(role).trim() : "user",
        });

        const createdObj = created.toObject ? created.toObject() : created;
        const { password, ...safe } = createdObj;

        return res.status(201).json(safe);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: err.message || "Server error" });
    }
});

// PUT /users/:user_id  (update)
router.put("/:user_id", requireLibrarian, async (req, res) => {
    try {
        const { user_id } = req.params;

        const updates = {};
        if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
        if (req.body.username !== undefined) updates.username = String(req.body.username).trim();
        if (req.body.email !== undefined) updates.email = String(req.body.email).trim();
        if (req.body.role !== undefined) updates.role = String(req.body.role).trim();

        const updated = await User.findOneAndUpdate(
            { user_id },
            { $set: updates },
            { new: true }
        ).lean();

        if (!updated) return res.status(404).json({ message: "User not found" });

        const { password, ...safe } = updated;
        return res.json(safe);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

// DELETE /users/:user_id
router.delete("/:user_id", requireLibrarian, async (req, res) => {
    try {
        const { user_id } = req.params;

        const deleted = await User.findOneAndDelete({ user_id }).lean();
        if (!deleted) return res.status(404).json({ message: "User not found" });

        return res.json({ message: "User deleted successfully", user_id });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

export default router;