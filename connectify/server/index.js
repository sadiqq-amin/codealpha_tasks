import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server } from "socket.io";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import connectDB from "./config/database.js";
import { initSocket } from "./socket/socketHandler.js";

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

// Allow the React frontend to talk to this server
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

app.use(express.json());
app.use(cookieParser());

// Register API route handlers
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);

// Simple health check endpoint
app.get("/health", (req, res) => res.json({ status: "ok", message: "Server is running" }));

// Set up Socket.io for real-time communication
const io = new Server(httpServer, {
  pingTimeout: 60000,
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// Hand off all socket logic to its own file
initSocket(io);

// Connect to database, then start listening
(async () => {
  await connectDB();
  httpServer.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
})();
