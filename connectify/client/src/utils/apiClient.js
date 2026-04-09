import axios from "axios";

// All API calls use this instance so the base URL is set in one place
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  withCredentials: true, // send cookies with every request (needed for JWT auth)
});

export default apiClient;
