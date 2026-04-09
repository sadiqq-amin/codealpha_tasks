import express from "express";
import { getAllUsers, searchUser, getUserById } from "../controllers/userController.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

// Get all users (must be logged in)
router.get("/", requireAuth, getAllUsers);

// Search user by username or email
router.get("/search", searchUser);

// Get specific user by ID
router.get("/:id", getUserById);

export default router;
