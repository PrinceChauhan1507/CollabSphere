import { createContext, useContext, useEffect, useRef, useState } from "react";

import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const initialized = useRef(false);

  // Restore the user's session when the application starts.
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    async function initializeAuth() {
      try {
        const response = await authService.getMe();
        setUser(response.data?.data?.user ?? response.data?.user ?? null);
      } catch (error) {
        if (error.response?.status === 401) {
          try {
            await authService.refresh();

            const response = await authService.getMe();
            setUser(response.data?.data?.user ?? response.data?.user ?? null);
          } catch {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } finally {
        setIsLoading(false);
      }
    }

    initializeAuth();
  }, []);

  // Log in and update global user state.
  const login = async (credentials) => {
    const response = await authService.login(credentials);
    setUser(response.data?.data?.user ?? response.data?.user ?? null);
    return response;
  };

  // Register a new account.
  const register = async (userData) => {
    return await authService.register(userData);
  };

  // Log out and clear global user state.
  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook for accessing authentication state.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
