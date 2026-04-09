import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import process from "process";
import { UserProvider } from "./context/UserContext.jsx";

// These polyfills are needed for simple-peer (WebRTC library) to work in the browser
window.process = process;
window.global = window;

createRoot(document.getElementById("root")).render(
  <UserProvider>
    <App />
  </UserProvider>
);
