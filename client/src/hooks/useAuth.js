import useAuthStore from "../store/authStore";

// Thin wrapper around the zustand store.
// Components import this hook — never import useAuthStore directly in pages.
// This keeps store implementation details out of UI code.
const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const login = useAuthStore((s) => s.login);
  const logout = useAuthStore((s) => s.logout);
  const setUser = useAuthStore((s) => s.setUser);

  return { user, token, isAuthenticated, isLoading, login, logout, setUser };
};

export default useAuth;
