// import { jwtDecode } from "jwt-decode";
import { create } from "zustand";
import { getMe } from "../api/auth.api";

const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: (token, user) => {
    localStorage.setItem("token", token);
    set({ token, user, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ token: null, user: null, isAuthenticated: false, isLoading: false });
  },

  setUser: (user) => set({ user }),

  initAuth: async () => {
    set({ user: null, token: null, isAuthenticated: false, isLoading: true });
    const token = localStorage.getItem("token");

    if (!token) {
      set({ isLoading: false });
      return;
    }
    try {
      const res = await getMe();
      // /auth/me returns { user: { _id, ... } } — normalize _id to id
      const raw = res.data.user;
      const user = { ...raw, id: raw._id ?? raw.id };
      set({ token, user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem("token");
      set({
        token: null,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  // initAuth: () => {
  //   const token = localStorage.getItem("token");

  //   if (!token) {
  //     set({ isLoading: false });
  //     return;
  //   }

  //   try {
  //     const decoded = jwtDecode(token);
  //     // decoded = { id, role, iat, exp }
  //     set({
  //       token,
  //       user: { id: decoded.id, role: decoded.role },
  //       isAuthenticated: true,
  //       isLoading: false,
  //     });
  //   } catch (err) {
  //     console.error("Invalid token:", err);
  //     localStorage.removeItem("token");
  //     set({
  //       token: null,
  //       user: null,
  //       isAuthenticated: false,
  //       isLoading: false,
  //     });
  //   }
  // },
}));

export default useAuthStore;
