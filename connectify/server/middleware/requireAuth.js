import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Middleware to check if the user is logged in before accessing protected routes
const requireAuth = async (req, res, next) => {
  try {
    // Try to get token from cookie or Authorization header
    let token = req.cookies.jwt;

    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: "Not authenticated. Please log in." });
    }

    // Verify the token is valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) {
      return res.status(401).json({ success: false, message: "Invalid token." });
    }

    // Attach the user info to the request object
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found." });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth middleware error:", err.message);
    res.status(401).json({ success: false, message: "Authentication failed." });
  }
};

export default requireAuth;
