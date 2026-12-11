import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});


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