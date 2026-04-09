import User from "../models/User.js";

// Get all registered users (excluding the currently logged-in user)
export const getAllUsers = async (req, res) => {
  try {
    const currentUserId = req.user?._id;
    if (!currentUserId) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }

    const users = await User.find(
      { _id: { $ne: currentUserId } },
      "profilePic email username fullname"
    );

    res.status(200).json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Search for a user by username or email
export const searchUser = async (req, res) => {
  const { query } = req.query;
  if (!query) {
    return res.status(400).json({ success: false, message: "Search query is required." });
  }

  try {
    const user = await User.findOne(
      { $or: [{ username: query }, { email: query }] },
      "fullname email username profilePic"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get a single user by their ID
export const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id, "fullname email username gender profilePic");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: "Invalid user ID." });
  }
};
