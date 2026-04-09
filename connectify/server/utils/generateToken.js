import jwt from "jsonwebtoken";

// Creates a JWT token and sets it as a secure cookie
const generateToken = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

  // Set token in an HTTP-only cookie so client JS can't access it directly
  res.cookie("jwt", token, {
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in ms
    httpOnly: true,
    sameSite: "None",
    secure: true,
    path: "/",
  });

  return token;
};

export default generateToken;
