import bcrypt from "bcryptjs";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// Sign up a new user
export const signup = async (req, res) => {
  try {
    const { fullname, username, email, password, gender } = req.body;

    // Check if username is already taken
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ success: false, message: "Username already taken." });
    }

    // Check if email is already registered
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: "Email already registered." });
    }

    // Hash password before saving
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Pick a profile picture based on gender
    const avatarUrl =
      gender === "male"
        ? `https://avatar.iran.liara.run/public/boy?username=${username}`
        : `https://avatar.iran.liara.run/public/girl?username=${username}`;

    const newUser = new User({
      fullname,
      username,
      email,
      password: hashedPassword,
      gender,
      profilePic: avatarUrl,
    });

    await newUser.save();

    return res.status(201).json({
      success: true,
      message: "Account created successfully! Please log in.",
    });
  } catch (err) {
    console.error("Signup error:", err.message);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

// Log in an existing user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "No account found with that email." });
    }

    const passwordMatch = bcrypt.compareSync(password, user.password || "");
    if (!passwordMatch) {
      return res.status(400).json({ success: false, message: "Incorrect password." });
    }

    const token = generateToken(user._id, res);

    res.status(200).json({
      success: true,
      message: "Logged in successfully!",
      token,
      _id: user._id,
      fullname: user.fullname,
      username: user.username,
      email: user.email,
      profilePic: user.profilePic,
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
};

// Log out - clear the JWT cookie
export const logout = async (req, res) => {
  try {
    res.clearCookie("jwt", {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    res.status(200).json({ success: true, message: "Logged out successfully." });
  } catch (err) {
    console.error("Logout error:", err.message);
    res.status(500).json({ success: false, message: "Server error." });
  }
};
