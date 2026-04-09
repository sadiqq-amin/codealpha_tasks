import { useEffect, useRef, useState } from "react";
import Peer from "simple-peer";
import { Howl } from "howler";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {
  FaMicrophone, FaMicrophoneSlash,
  FaVideo, FaVideoSlash,
  FaDesktop, FaCommentDots,
  FaPhoneSlash, FaBars, FaTimes,
  FaSearch, FaSignOutAlt, FaPhoneAlt,
  FaFile, FaPen,
} from "react-icons/fa";

import { useUser } from "../../context/UserContext";
import { getSocket, disconnectSocket } from "../../utils/socketClient";
import apiClient from "../../utils/apiClient";
import ChatPanel from "../../components/ChatPanel";
import Whiteboard from "../../components/Whiteboard";

// Ringtone for incoming calls - played via Howler
const ringtone = new Howl({ src: ["/ringtone.mp3", "/ringtone.wav"], loop: true, volume: 0.7 });

const Dashboard = () => {
  const { currentUser, saveUser } = useUser();
  const navigate = useNavigate();
  const socket = getSocket();

  // ── User & UI state ──────────────────────────────────────────
  const [allUsers, setAllUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activePanel, setActivePanel] = useState(null); // "chat" | "whiteboard"

  // ── Call state ───────────────────────────────────────────────
  const [mySocketId, setMySocketId] = useState("");
  const [mediaStream, setMediaStream] = useState(null);
  const [inCall, setInCall] = useState(false);
  const [callAccepted, setCallAccepted] = useState(false);
  const [isRinging, setIsRinging] = useState(false);    // we called, waiting for answer
  const [incomingCall, setIncomingCall] = useState(null); // someone is calling us
  const [callRejectedData, setCallRejectedData] = useState(null);
  const [callerName, setCallerName] = useState("");
  const [targetUser, setTargetUser] = useState(null);   // the user we are calling
  const [userModalData, setUserModalData] = useState(null); // shown before calling

  // ── Media controls ───────────────────────────────────────────
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [isSharingScreen, setIsSharingScreen] = useState(false);

  // ── In-call chat messages ────────────────────────────────────
  const [messages, setMessages] = useState([]);

  // Refs for video elements and WebRTC peer connection
  const myVideoRef    = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerRef        = useRef(null);
  const hasJoined      = useRef(false);
  const fileInputRef   = useRef(null);

  // ── Load all users from the API ──────────────────────────────
  const fetchUsers = async () => {
    try {
      const res = await apiClient.get("/user");
      if (res.data.success) setAllUsers(res.data.users);
    } catch (err) {
      console.error("Could not load users:", err.message);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  // ── Register with socket server + listen for events ──────────
  useEffect(() => {
    if (!currentUser || !socket || hasJoined.current) return;

    socket.emit("user-join", { id: currentUser._id, name: currentUser.username });
    hasJoined.current = true;

    socket.on("socket-id", (id) => setMySocketId(id));
    socket.on("online-users", (list) => setOnlineUsers(list));

    // Someone is calling us
    socket.on("incoming-call", (data) => {
      ringtone.play();
      setIncomingCall(data);
      setCallerName(data.callerName);
    });

    // The person we called picked up
    socket.on("call-accepted", (data) => {
      setIsRinging(false);
      setCallAccepted(true);
      if (peerRef.current) peerRef.current.signal(data.signal);
    });

    // The person we called rejected it
    socket.on("call-rejected", (data) => {
      ringtone.stop();
      setIsRinging(false);
      setCallRejectedData(data);
      cleanupCall();
    });

    // The other person ended the call
    socket.on("call-ended", () => {
      toast("Call ended");
      cleanupCall();
    });

    socket.on("user-unavailable", (d) => toast.error(d.message || "User is offline."));
    socket.on("user-busy", (d) => toast.error(d.message || "User is in another call."));

    // Incoming chat message
    socket.on("chat-message", (msg) => {
      setMessages((prev) => [...prev, { ...msg, mine: false }]);
    });

    // Incoming file - trigger a browser download automatically
    socket.on("file-share", (data) => {
      const link = document.createElement("a");
      link.href = data.fileData;
      link.download = data.fileName;
      link.click();
      toast.success(`📎 ${data.senderName} sent: ${data.fileName}`);
    });

    socket.on("screen-share-started", () => toast("Other user started screen sharing"));
    socket.on("screen-share-stopped", () => toast("Screen sharing ended"));

    return () => {
      socket.off("socket-id");
      socket.off("online-users");
      socket.off("incoming-call");
      socket.off("call-accepted");
      socket.off("call-rejected");
      socket.off("call-ended");
      socket.off("user-unavailable");
      socket.off("user-busy");
      socket.off("chat-message");
      socket.off("file-share");
      socket.off("screen-share-started");
      socket.off("screen-share-stopped");
    };
  }, [currentUser, socket]);

  // ── Start a call to the user shown in the modal ──────────────
  const startCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: { echoCancellation: true, noiseSuppression: true },
      });

      setMediaStream(stream);
      if (myVideoRef.current) {
        myVideoRef.current.srcObject = stream;
        myVideoRef.current.muted = true; // mute local preview to avoid echo
      }

      const peer = new Peer({ initiator: true, trickle: false, stream });

      peer.on("signal", (signalData) => {
        socket.emit("call-user", {
          targetUserId: userModalData._id,
          signalData,
          fromSocketId: mySocketId,
          callerName: currentUser.username,
          callerEmail: currentUser.email,
          callerPic: currentUser.profilePic,
        });
      });

      peer.on("stream", (remoteStream) => {
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
      });

      peer.on("error", (err) => {
        console.error("Peer error:", err);
        toast.error("Connection error. Please try again.");
        cleanupCall();
      });

      peerRef.current = peer;
      setTargetUser(userModalData);
      setCallerName(userModalData.username);
      setInCall(true);
      setIsRinging(true);
      setUserModalData(null);
      setIsSidebarOpen(false);
    } catch (err) {
      toast.error("Could not access camera or microphone. Please check permissions.");
      console.error(err);
    }
  };

  // ── Accept an incoming call ──────────────────────────────────
  const acceptCall = async () => {
    ringtone.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: { echoCancellation: true, noiseSuppression: true },
      });

      setMediaStream(stream);
      if (myVideoRef.current) {
        myVideoRef.current.srcObject = stream;
        myVideoRef.current.muted = true;
      }

      const peer = new Peer({ initiator: false, trickle: false, stream });

      peer.on("signal", (signalData) => {
        socket.emit("accept-call", {
          signal: signalData,
          toSocketId: incomingCall.fromSocketId,
          fromSocketId: mySocketId,
        });
      });

      peer.on("stream", (remoteStream) => {
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
      });

      peer.on("error", (err) => {
        console.error("Peer error:", err);
        toast.error("Connection error.");
        cleanupCall();
      });

      // Feed the signal we already received from the caller
      peer.signal(incomingCall.signal);

      peerRef.current = peer;
      setCallAccepted(true);
      setInCall(true);
      setIncomingCall(null);
      setIsSidebarOpen(false);
    } catch (err) {
      toast.error("Could not access camera or microphone.");
      console.error(err);
    }
  };

  // ── Reject an incoming call ──────────────────────────────────
  const rejectCall = () => {
    ringtone.stop();
    socket.emit("reject-call", {
      toSocketId: incomingCall.fromSocketId,
      rejectorName: currentUser.username,
      rejectorPic: currentUser.profilePic,
    });
    setIncomingCall(null);
  };

  // ── End the current call ─────────────────────────────────────
  const endCall = () => {
    // Figure out who to notify
    const targetSocketId =
      incomingCall?.fromSocketId ||
      onlineUsers.find((u) => u.userId === targetUser?._id)?.socketId;

    if (targetSocketId) socket.emit("end-call", { toSocketId: targetSocketId });
    cleanupCall();
  };

  // ── Stop all media and reset state ───────────────────────────
  const cleanupCall = () => {
    ringtone.stop();
    if (mediaStream) mediaStream.getTracks().forEach((t) => t.stop());
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    if (myVideoRef.current) myVideoRef.current.srcObject = null;
    peerRef.current?.destroy();
    peerRef.current = null;

    setMediaStream(null);
    setInCall(false);
    setCallAccepted(false);
    setIsRinging(false);
    setIncomingCall(null);
    setTargetUser(null);
    setIsSharingScreen(false);
    setActivePanel(null);
    setMessages([]);
    setMicOn(true);
    setCamOn(true);
  };

  // ── Toggle microphone ────────────────────────────────────────
  const toggleMic = () => {
    const track = mediaStream?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !micOn;
    setMicOn(!micOn);
  };

  // ── Toggle camera ────────────────────────────────────────────
  const toggleCam = () => {
    const track = mediaStream?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !camOn;
    setCamOn(!camOn);
  };

  // ── Start screen sharing ─────────────────────────────────────
  const startScreenShare = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];

      // Replace the camera track in the peer connection with the screen track
      const sender = peerRef.current?._pc
        ?.getSenders()
        .find((s) => s.track?.kind === "video");
      sender?.replaceTrack(screenTrack);

      if (myVideoRef.current) myVideoRef.current.srcObject = screenStream;
      setIsSharingScreen(true);

      const targetSocketId = onlineUsers.find((u) => u.userId === targetUser?._id)?.socketId;
      if (targetSocketId) socket.emit("screen-share-started", { toSocketId: targetSocketId });

      // When user stops sharing via browser UI, swap back to camera
      screenTrack.onended = () => stopScreenShare();
    } catch (err) {
      if (err.name !== "NotAllowedError") toast.error("Could not start screen share.");
    }
  };

  // ── Stop screen sharing, go back to camera ───────────────────
  const stopScreenShare = async () => {
    try {
      const camStream = await navigator.mediaDevices.getUserMedia({ video: true });
      const camTrack = camStream.getVideoTracks()[0];

      const sender = peerRef.current?._pc
        ?.getSenders()
        .find((s) => s.track?.kind === "video");
      sender?.replaceTrack(camTrack);

      if (myVideoRef.current) myVideoRef.current.srcObject = mediaStream;
      setIsSharingScreen(false);

      const targetSocketId = onlineUsers.find((u) => u.userId === targetUser?._id)?.socketId;
      if (targetSocketId) socket.emit("screen-share-stopped", { toSocketId: targetSocketId });
    } catch (err) {
      console.error("Error stopping screen share:", err);
    }
  };

  // ── Send a chat message ──────────────────────────────────────
  const sendMessage = (text) => {
    const targetSocketId =
      incomingCall?.fromSocketId ||
      onlineUsers.find((u) => u.userId === targetUser?._id)?.socketId;
    if (!targetSocketId) return;

    socket.emit("chat-message", {
      toSocketId: targetSocketId,
      text,
      senderName: currentUser.username,
    });
    setMessages((prev) => [
      ...prev,
      { text, senderName: "You", mine: true, timestamp: new Date().toISOString() },
    ]);
  };

  // ── Share a file ─────────────────────────────────────────────
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Warn if file is large (over 5MB socket messages can cause issues)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large. Please share files under 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const targetSocketId =
        incomingCall?.fromSocketId ||
        onlineUsers.find((u) => u.userId === targetUser?._id)?.socketId;

      if (!targetSocketId) { toast.error("Could not find recipient."); return; }

      socket.emit("file-share", {
        toSocketId: targetSocketId,
        fileName: file.name,
        fileData: reader.result,
        fileType: file.type,
        senderName: currentUser.username,
      });
      toast.success(`📎 Sent: ${file.name}`);
    };
    reader.readAsDataURL(file);

    // Reset input so the same file can be sent again
    e.target.value = "";
  };

  // ── Logout ───────────────────────────────────────────────────
  const handleLogout = async () => {
    if (inCall) { toast.error("Please end the call before logging out."); return; }
    try {
      await apiClient.post("/auth/logout");
      disconnectSocket();
      saveUser(null);
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err.message);
      // Log out locally even if the API call fails
      saveUser(null);
      navigate("/login");
    }
  };

  const isUserOnline = (userId) => onlineUsers.some((u) => u.userId === userId);

  const filteredUsers = allUsers.filter(
    (u) =>
      u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // The socket ID of whoever is on the other end of the call
  const remoteSocketId =
    incomingCall?.fromSocketId ||
    onlineUsers.find((u) => u.userId === targetUser?._id)?.socketId;

  return (
    <div className="flex h-screen bg-slate-900 text-white overflow-hidden">
      <Toaster position="top-center" toastOptions={{ style: { background: "#1e293b", color: "#fff", border: "1px solid #334155" } }} />

      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-10 bg-black/50 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ════════════════ SIDEBAR ════════════════ */}
      <aside
        className={`
          fixed md:relative z-20 w-72 h-full
          bg-slate-800 border-r border-slate-700
          flex flex-col transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* App title */}
        <div className="px-4 py-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
              <FaVideo className="text-white text-sm" />
            </div>
            <span className="font-bold text-lg tracking-tight">Connectify</span>
          </div>
          <button
            className="md:hidden text-slate-400 hover:text-white transition-colors"
            onClick={() => setIsSidebarOpen(false)}
          >
            <FaTimes />
          </button>
        </div>

        {/* Current user profile */}
        <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-3">
          <div className="relative">
            <img
              src={currentUser?.profilePic}
              alt="My profile"
              className="w-10 h-10 rounded-full border-2 border-purple-500"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-800" />
          </div>
          <div className="overflow-hidden">
            <p className="font-semibold text-sm truncate">{currentUser?.username}</p>
            <p className="text-xs text-slate-400 truncate">{currentUser?.email}</p>
          </div>
        </div>

        {/* Search box */}
        <div className="px-3 py-3 border-b border-slate-700">
          <div className="flex items-center gap-2 bg-slate-700/60 rounded-xl px-3 py-2 border border-slate-600/50 focus-within:border-purple-500 transition-colors">
            <FaSearch className="text-slate-400 text-xs flex-shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users..."
              className="bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none w-full"
            />
          </div>
        </div>

        {/* Users list */}
        <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
          {filteredUsers.length === 0 ? (
            <p className="text-center text-slate-500 text-xs py-8">No users found</p>
          ) : (
            filteredUsers.map((u) => (
              <button
                key={u._id}
                onClick={() => setUserModalData(u)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-700/70 transition-colors text-left group"
              >
                <div className="relative flex-shrink-0">
                  <img
                    src={u.profilePic}
                    alt={u.username}
                    className="w-9 h-9 rounded-full"
                  />
                  {isUserOnline(u._id) && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-slate-800" />
                  )}
                </div>
                <div className="overflow-hidden flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{u.username}</p>
                  <p className="text-xs text-slate-500 truncate">{u.email}</p>
                </div>
                {isUserOnline(u._id) ? (
                  <span className="text-xs text-emerald-400 font-medium flex-shrink-0">Online</span>
                ) : (
                  <span className="text-xs text-slate-600 flex-shrink-0">Offline</span>
                )}
              </button>
            ))
          )}
        </div>

        {/* Logout button at bottom */}
        <div className="p-3 border-t border-slate-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-sm font-medium"
          >
            <FaSignOutAlt />
            Sign out
          </button>
        </div>
      </aside>

      {/* ════════════════ MAIN CONTENT ════════════════ */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-slate-400 hover:text-white transition-colors"
              onClick={() => setIsSidebarOpen(true)}
            >
              <FaBars />
            </button>
            <div>
              <p className="text-sm font-medium text-slate-200">
                {inCall
                  ? `In call with ${callerName || targetUser?.username || "..."}`
                  : "Ready to connect"}
              </p>
              {inCall && (
                <p className="text-xs text-slate-500">
                  {callAccepted ? "Connected" : "Connecting..."}
                </p>
              )}
            </div>
          </div>

          {inCall && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-full px-3 py-1">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-xs text-red-400 font-semibold tracking-wide">LIVE</span>
            </div>
          )}
        </div>

        {inCall ? (
          /* ── IN CALL VIEW ── */
          <div className="flex-1 flex overflow-hidden">

            {/* Video area */}
            <div className="flex-1 relative bg-black overflow-hidden">

              {/* Waiting / ringing state */}
              {isRinging && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-slate-900">
                  <div className="relative">
                    <img
                      src={targetUser?.profilePic}
                      alt={targetUser?.username}
                      className="w-28 h-28 rounded-full border-4 border-purple-500"
                    />
                    {/* Animated rings */}
                    <span className="absolute inset-0 rounded-full border-4 border-purple-500/40 animate-ping" />
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-semibold">
                      Calling {targetUser?.username}...
                    </p>
                    <p className="text-slate-400 text-sm mt-1">
                      Waiting for them to answer
                    </p>
                  </div>
                  <button
                    onClick={endCall}
                    className="mt-2 bg-red-600 hover:bg-red-500 px-6 py-2.5 rounded-2xl flex items-center gap-2 text-sm font-medium transition-colors"
                  >
                    <FaPhoneSlash /> Cancel
                  </button>
                </div>
              )}

              {/* Remote video (full screen) */}
              {!isRinging && (
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              )}

              {/* Local PiP (picture-in-picture) video */}
              <div className="absolute bottom-20 right-3 w-36 h-28 md:w-52 md:h-40 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-slate-800">
                <video
                  ref={myVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!camOn && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-800">
                    <FaVideoSlash className="text-slate-500 text-2xl" />
                  </div>
                )}
                <div className="absolute bottom-1 left-2">
                  <span className="text-xs text-slate-300 bg-black/50 px-1.5 py-0.5 rounded">
                    You
                  </span>
                </div>
              </div>

              {/* Call controls bar */}
              <div className="absolute bottom-0 left-0 right-0 px-4 py-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <div className="flex items-center justify-center gap-2 flex-wrap">

                  <ControlBtn
                    active={micOn}
                    onClick={toggleMic}
                    icon={micOn ? <FaMicrophone /> : <FaMicrophoneSlash />}
                    label={micOn ? "Mute" : "Unmute"}
                  />

                  <ControlBtn
                    active={camOn}
                    onClick={toggleCam}
                    icon={camOn ? <FaVideo /> : <FaVideoSlash />}
                    label={camOn ? "Camera" : "Start Cam"}
                  />

                  <ControlBtn
                    active={!isSharingScreen}
                    onClick={isSharingScreen ? stopScreenShare : startScreenShare}
                    icon={<FaDesktop />}
                    label={isSharingScreen ? "Stop Share" : "Share Screen"}
                  />

                  <ControlBtn
                    active={activePanel === "chat"}
                    onClick={() => setActivePanel(activePanel === "chat" ? null : "chat")}
                    icon={<FaCommentDots />}
                    label="Chat"
                    badge={messages.filter((m) => !m.mine).length}
                  />

                  <ControlBtn
                    active={activePanel === "whiteboard"}
                    onClick={() => setActivePanel(activePanel === "whiteboard" ? null : "whiteboard")}
                    icon={<FaPen />}
                    label="Whiteboard"
                  />

                  {/* File share — hidden input triggered by button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 bg-slate-700 hover:bg-slate-600 px-3 py-2.5 rounded-xl text-sm transition-colors"
                    title="Share a file"
                  >
                    <FaFile />
                    <span className="hidden md:inline text-xs">File</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleFileSelect}
                  />

                  {/* End call */}
                  <button
                    onClick={endCall}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-500 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-red-500/20 ml-2"
                  >
                    <FaPhoneSlash />
                    <span className="hidden sm:inline">End Call</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Side panel - chat or whiteboard */}
            {activePanel && (
              <div className="w-80 flex-shrink-0 border-l border-slate-700 bg-slate-800 flex flex-col overflow-hidden">
                {/* Panel header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 flex-shrink-0">
                  <span className="font-semibold text-sm capitalize">{activePanel}</span>
                  <button
                    onClick={() => setActivePanel(null)}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    <FaTimes />
                  </button>
                </div>

                {/* Panel content */}
                <div className="flex-1 overflow-hidden">
                  {activePanel === "chat" && (
                    <ChatPanel messages={messages} onSend={sendMessage} />
                  )}
                  {activePanel === "whiteboard" && (
                    <Whiteboard roomId={remoteSocketId || "room"} socket={socket} />
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ── IDLE / WELCOME VIEW ── */
          <div className="flex-1 flex items-center justify-center p-6 overflow-y-auto">
            <div className="text-center max-w-lg w-full">
              {/* Avatar + greeting */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <img
                    src={currentUser?.profilePic}
                    alt="me"
                    className="w-24 h-24 rounded-full border-4 border-purple-500/50 shadow-xl"
                  />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-400 rounded-full border-3 border-slate-900" />
                </div>
              </div>

              <h2 className="text-3xl font-bold mb-2">
                Hey, <span className="text-purple-400">{currentUser?.username}</span>! 👋
              </h2>
              <p className="text-slate-400 text-base mb-10 leading-relaxed">
                Pick someone from the sidebar to start a video call.
                <br />
                Users with a green dot are online and ready.
              </p>

              {/* Feature cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  { icon: "🎥", label: "Video Calls" },
                  { icon: "💬", label: "In-Call Chat" },
                  { icon: "🖥️", label: "Screen Share" },
                  { icon: "✏️", label: "Whiteboard" },
                  { icon: "📎", label: "File Sharing" },
                  { icon: "🔒", label: "Encrypted" },
                  { icon: "🎤", label: "Mute / Unmute" },
                  { icon: "📱", label: "Mobile Friendly" },
                ].map((f) => (
                  <div
                    key={f.label}
                    className="bg-slate-800 border border-slate-700 rounded-2xl p-4 flex flex-col items-center gap-2 hover:border-slate-600 transition-colors"
                  >
                    <span className="text-2xl">{f.icon}</span>
                    <span className="text-xs text-slate-400 font-medium">{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ════════════════ MODALS ════════════════ */}

      {/* Call a user modal */}
      {userModalData && (
        <Modal onClose={() => setUserModalData(null)}>
          <img
            src={userModalData.profilePic}
            alt={userModalData.username}
            className="w-20 h-20 rounded-full border-4 border-purple-500 mx-auto mb-4"
          />
          <h3 className="text-lg font-bold">{userModalData.username}</h3>
          <p className="text-slate-400 text-sm mt-1">{userModalData.email}</p>

          <div className="flex items-center justify-center gap-2 mt-2">
            {isUserOnline(userModalData._id) ? (
              <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">● Online</span>
            ) : (
              <span className="text-xs text-slate-500 bg-slate-700 px-2 py-0.5 rounded-full">Offline</span>
            )}
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={startCall}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors"
            >
              <FaPhoneAlt /> Start Call
            </button>
            <button
              onClick={() => setUserModalData(null)}
              className="flex-1 bg-slate-700 hover:bg-slate-600 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </Modal>
      )}

      {/* Incoming call modal */}
      {incomingCall && (
        <Modal>
          {/* Pulsing ring animation */}
          <div className="relative w-24 h-24 mx-auto mb-4">
            <span className="absolute inset-0 rounded-full border-4 border-emerald-500/40 animate-ping" />
            <img
              src={incomingCall.callerPic}
              alt={incomingCall.callerName}
              className="w-24 h-24 rounded-full border-4 border-emerald-500"
            />
          </div>
          <p className="text-slate-400 text-sm">Incoming call from</p>
          <h3 className="text-xl font-bold mt-1">{incomingCall.callerName}</h3>
          <p className="text-slate-500 text-xs mt-0.5">{incomingCall.callerEmail}</p>

          <div className="flex gap-3 mt-6">
            <button
              onClick={acceptCall}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors shadow-lg shadow-emerald-500/20"
            >
              <FaPhoneAlt /> Accept
            </button>
            <button
              onClick={rejectCall}
              className="flex-1 bg-red-600 hover:bg-red-500 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors"
            >
              <FaPhoneSlash /> Decline
            </button>
          </div>
        </Modal>
      )}

      {/* Call rejected notification */}
      {callRejectedData && (
        <Modal onClose={() => setCallRejectedData(null)}>
          <div className="text-4xl mb-3">😔</div>
          <h3 className="text-lg font-bold text-red-400">Call Declined</h3>
          <p className="text-slate-400 text-sm mt-2">
            {callRejectedData.rejectorName} declined your call.
          </p>
          <button
            onClick={() => setCallRejectedData(null)}
            className="mt-5 w-full bg-slate-700 hover:bg-slate-600 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            OK
          </button>
        </Modal>
      )}
    </div>
  );
};

// ─── Reusable call control button ────────────────────────────────────────────
const ControlBtn = ({ active, onClick, icon, label, badge }) => (
  <button
    onClick={onClick}
    className={`relative flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
      active
        ? "bg-slate-700 hover:bg-slate-600 text-white"
        : "bg-red-600/80 hover:bg-red-500 text-white"
    }`}
    title={label}
  >
    {icon}
    {label && <span className="hidden md:inline text-xs">{label}</span>}
    {badge > 0 && (
      <span className="absolute -top-1 -right-1 w-4 h-4 bg-purple-500 rounded-full text-xs flex items-center justify-center font-bold">
        {badge}
      </span>
    )}
  </button>
);

// ─── Generic modal wrapper ────────────────────────────────────────────────────
const Modal = ({ children, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    onClick={onClose ? (e) => { if (e.target === e.currentTarget) onClose(); } : undefined}
  >
    <div className="bg-slate-800 border border-slate-700/80 rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center">
      {children}
    </div>
  </div>
);

export default Dashboard;
