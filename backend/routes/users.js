import express from "express";
import bcrypt from "bcrypt";
const router = express.Router();

// Import task model
import User from "../models/User.js";
/**
 * @swagger
 * tags:
 *   name: Users
 */

// POST /users
/**
 * @swagger
 * /users:
 *   post:
 *     summary: register a new user
 *     description: create a new user account
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 example: john_d0e@what.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Missing fields
 *       409:
 *         description: Email already registered
 */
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
            role: "user",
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
/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Login a user
 *     description: Authenticates a user using email and password
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: john_d0e@what.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Missing fields
 *       401:
 *         description: Invalid credentials
 */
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


// GET ALL /users
/**
 * @swagger
 * /users:
 *   get:
 *     summary: Retrieve all users
 *     description: Returns a list of all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: A list of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                   user_id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   email:
 *                     type: string
 *                   role:
 *                     type: string
 */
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


// GET ID /users:id
/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Retrieve a user by MongoDB _id
 *     description: Returns a single user document
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB _id of the user
 *     responses:
 *       200:
 *         description: User found
 *       404:
 *         description: User not found
 */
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


// PUT /users/:id
/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update a user
 *     description: Updates a user's details by MongoDB _id
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated
 *       404:
 *         description: User not found
 */
router.put("/:id", async (req, res) => {
    try {
        // Get user ID from req.params.id
        const userId = req.params.id;

        // Get updated data from req.body
        const updatedData = req.body;

        // Update the user in the database
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updatedData,
            { new: true, runValidators: true }
        );

        // If user not found, return 404
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Return the updated user
        res.json(updatedUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


// DELETE /users/:id
/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete a user
 *     description: Deletes a user by MongoDB _id
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 */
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
