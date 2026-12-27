import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api`
    .replace(/\/+$/, "")
    .replace(/\/api\/api$/, "/api"),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("3w-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
