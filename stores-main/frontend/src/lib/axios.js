import axios from "axios";

const baseURL = import.meta.env?.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
});

// Graceful network error messaging
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (!error.response) {
      // network / CORS / server down
      error.message = error.message || "Network Error: could not reach API";
    }
    return Promise.reject(error);
  }
);

export default api;
