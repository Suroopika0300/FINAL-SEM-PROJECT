import { create } from "zustand";
import axios from "../lib/axios";
import toast from "react-hot-toast";

export const useUserStore = create((set, get) => ({
  user: null,
  loading: false,
  checkingAuth: true,

  setUser: (user) => set({ user }),

  signup: async ({ name, email, password, confirmPassword }) => {
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }

    try {
      set({ loading: true });

      const res = await axios.post("/auth/signup", {
        name,
        email,
        password,
        confirmPassword,
      });

      set({
        user: {
          _id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
          avatar: res.data.avatar ?? "/avatars/avatar1.png",
          mobile: res.data.mobile ?? "",
          address: res.data.address ?? null,
        },
        loading: false,
      });
      return true;
    } catch (error) {
      set({ loading: false });
      // log full error to help debugging network/backend issues
      // (safe to remove in production)
      // eslint-disable-next-line no-console
      console.error("Signup error:", error?.response ?? error);

      const serverMessage = error?.response?.data?.message || error?.response?.data || null;
      const clientMessage = error?.message || null;
      const status = error?.response?.status;

      const toastMessage = serverMessage
        ? `${serverMessage}${status ? ` (code ${status})` : ''}`
        : clientMessage || "Signup failed";

      toast.error(toastMessage);
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const payload = { email: (email || "").trim().toLowerCase(), password };
      const res = await axios.post("/auth/login", payload);
      set({
        user: {
          _id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
          avatar: res.data.avatar ?? "/avatars/avatar1.png",
          mobile: res.data.mobile ?? "",
          address: res.data.address ?? null,
        },
        loading: false,
      });
      return res.data;
    } catch (error) {
      set({ loading: false });
      const serverMessage = error?.response?.data?.message || "Login failed";
      const status = error?.response?.status;
      const err = new Error(serverMessage);
      err.status = status;
      throw err;
    }
  },

  logout: async () => {
    try {
      await axios.post("/auth/logout");
      set({ user: null });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Logout failed");
    }
  },

  checkAuth: async () => {
    set({ checkingAuth: true });
    try {
      const res = await axios.get("/auth/profile");
      set({
        user: {
          _id: res.data._id,
          name: res.data.name,
          email: res.data.email,
          role: res.data.role,
          avatar: res.data.avatar ?? "/avatars/avatar1.png",
          mobile: res.data.mobile ?? "",
          address: res.data.address ?? null,
        },
        checkingAuth: false,
      });
    } catch (error) {
      set({ checkingAuth: false, user: null });
    }
  },

  refreshToken: async () => {
    if (!get().checkingAuth) {
      set({ checkingAuth: true });
      try {
        const res = await axios.post("/auth/refresh-token");
        set({ checkingAuth: false });
        return res.data;
      } catch (error) {
        set({ user: null, checkingAuth: false });
        throw error;
      }
    }
  },
}));
