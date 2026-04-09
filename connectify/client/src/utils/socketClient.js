import { io } from "socket.io-client";

// We keep one socket instance for the whole app
let socket = null;

// Returns the existing socket or creates a new one
export const getSocket = () => {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
  }
  return socket;
};

// Call this on logout to cleanly close the connection
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
