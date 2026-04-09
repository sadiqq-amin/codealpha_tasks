# Connectify — Real-Time Video Communication App

A full-stack real-time communication app built with React, Node.js, WebRTC, and Socket.io.

## Features

- 🎥 **Video Calling** — peer-to-peer video calls using WebRTC
- 🎤 **Mute / Unmute** — toggle your microphone during a call
- 📷 **Camera On/Off** — toggle your camera during a call
- 🖥️ **Screen Sharing** — share your screen with the other person
- 💬 **In-Call Chat** — send text messages during a video call
- ✏️ **Collaborative Whiteboard** — draw together in real time
- 📎 **File Sharing** — send files (under 5MB) to the other person
- 🔒 **User Authentication** — secure signup/login with JWT
- 🟢 **Online Presence** — see who is currently online

## Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS, Socket.io-client, simple-peer (WebRTC), Howler.js

**Backend:** Node.js, Express, Socket.io, MongoDB (Mongoose), JWT, bcryptjs

---

## Getting Started

### Prerequisites

- Node.js v18 or higher
- MongoDB (local install or free Atlas cluster at mongodb.com/atlas)

---

### 1. Set up the Server

```bash
cd server
cp .env.example .env
```

Open `.env` and fill in:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string (e.g. `mysupersecretkey123`)

```bash
npm install
npm run dev
```

Server will start at `http://localhost:5000`

---

### 2. Set up the Client (open a new terminal)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

App will open at `http://localhost:5173`

---

### 3. Test it

1. Open the app in two browser windows (or use incognito for the second)
2. Create two different accounts
3. Log in with each account in separate windows
4. Click a user in the sidebar to call them
5. Accept the call in the second window

---

## Project Structure

```
connectify/
├── client/               React frontend
│   └── src/
│       ├── components/   ChatPanel, Whiteboard
│       ├── context/      UserContext (global auth state)
│       ├── pages/        Auth, Dashboard
│       └── utils/        apiClient, socketClient
└── server/               Node.js backend
    ├── config/           Database connection
    ├── controllers/      Auth + User logic
    ├── middleware/        JWT auth check
    ├── models/           User schema
    ├── routes/           API route definitions
    ├── socket/           All Socket.io event handlers
    └── utils/            Token generation
```
