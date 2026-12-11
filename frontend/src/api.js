import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// UTF-8 safe Base64 (btoa alone fails on characters like ₹)
const toBase64 = (s) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s)));

export const setAuth = (email, password) => {
  api.defaults.headers.common.Authorization =
    "Basic " + toBase64(`${email}:${password}`);
};

export const clearAuth = () => {
  delete api.defaults.headers.common.Authorization;
};

export default api;