let onlineUsers = []; 
const activeCalls = new Map(); // tracks ongoing calls

export const initSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("New socket connection:", socket.id);

    // Send the connected client their own socket ID
    socket.emit("socket-id", socket.id);

    // ── User joins ──────────────────────────────────────────────
    socket.on("user-join", (userData) => {
      if (!userData?.id) return;

      // Update socket ID if user reconnects, otherwise add them fresh
      const existing = onlineUsers.find((u) => u.userId === userData.id);
      if (existing) {
        existing.socketId = socket.id;
      } else {
        onlineUsers.push({
          userId: userData.id,
          name: userData.name,
          socketId: socket.id,
        });
      }

      // Broadcast the updated list to everyone
      io.emit("online-users", onlineUsers);
    });

    // ── Outgoing call ───────────────────────────────────────────
    socket.on("call-user", (data) => {
      const target = onlineUsers.find((u) => u.userId === data.targetUserId);

      if (!target) {
        socket.emit("user-unavailable", { message: "That user is offline right now." });
        return;
      }

      if (activeCalls.has(data.targetUserId)) {
        socket.emit("user-busy", { message: "That user is already in a call." });
        return;
      }

      // Forward call details to the target user
      io.to(target.socketId).emit("incoming-call", {
        signal: data.signalData,
        fromSocketId: data.fromSocketId,
        callerName: data.callerName,
        callerEmail: data.callerEmail,
        callerPic: data.callerPic,
      });
    });

    // ── Call accepted ───────────────────────────────────────────
    socket.on("accept-call", (data) => {
      io.to(data.toSocketId).emit("call-accepted", {
        signal: data.signal,
        fromSocketId: data.fromSocketId,
      });

      // Mark both users as being in an active call
      activeCalls.set(data.fromSocketId, { with: data.toSocketId });
      activeCalls.set(data.toSocketId, { with: data.fromSocketId });
    });

    // ── Call rejected ───────────────────────────────────────────
    socket.on("reject-call", (data) => {
      io.to(data.toSocketId).emit("call-rejected", {
        rejectorName: data.rejectorName,
        rejectorPic: data.rejectorPic,
      });
    });

    // ── Call ended ──────────────────────────────────────────────
    socket.on("end-call", (data) => {
      io.to(data.toSocketId).emit("call-ended");
      activeCalls.delete(data.toSocketId);
      activeCalls.delete(socket.id);
    });

    // ── In-call chat message ────────────────────────────────────
    socket.on("chat-message", (data) => {
      io.to(data.toSocketId).emit("chat-message", {
        text: data.text,
        senderName: data.senderName,
        timestamp: new Date().toISOString(),
      });
    });

    // ── Whiteboard drawing data ─────────────────────────────────
    socket.on("whiteboard-draw", (data) => {
      // Send drawing strokes to the other person in the call
      socket.to(data.roomId).emit("whiteboard-draw", data);
    });

    socket.on("whiteboard-clear", (data) => {
      socket.to(data.roomId).emit("whiteboard-clear");
    });

    // ── Screen sharing ──────────────────────────────────────────
    socket.on("screen-share-started", (data) => {
      io.to(data.toSocketId).emit("screen-share-started");
    });

    socket.on("screen-share-stopped", (data) => {
      io.to(data.toSocketId).emit("screen-share-stopped");
    });

    // ── File sharing ────────────────────────────────────────────
    socket.on("file-share", (data) => {
      io.to(data.toSocketId).emit("file-share", {
        fileName: data.fileName,
        fileData: data.fileData,
        fileType: data.fileType,
        senderName: data.senderName,
      });
    });

    // ── Disconnect ──────────────────────────────────────────────
    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);

      // Clean up active calls for this user
      activeCalls.delete(socket.id);
      for (const [key, val] of activeCalls.entries()) {
        if (val.with === socket.id) activeCalls.delete(key);
      }

      // Remove from online list and notify everyone
      onlineUsers = onlineUsers.filter((u) => u.socketId !== socket.id);
      io.emit("online-users", onlineUsers);
    });
  });
};
