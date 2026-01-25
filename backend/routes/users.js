import express from "express";
import bcrypt from "bcrypt";
const router = express.Router();

// Import task model
import User from "../models/User.js";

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

router.get("/", async (req, res) => {
    try {
        // Fetch all users from the database
        const users = await User.find({}, { passwordHash: 0 });

        // Return users as JSON
        res.status(200).json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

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

router.put("/:id", async (req, res) => {
    try {
        const userId = req.params.id;

        const updatedData = req.body;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updatedData,
            { new: true, runValidators: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(updatedUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        // Get user ID from request parameters
        const userId = req.params.id;

        // Remove the user from the database
        const deletedUser = await User.findByIdAndDelete(userId);

        // If user not found, return 404
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Return success message
        res.json({
            message: "User deleted successfully",
            user: deletedUser,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
})


export default router;
