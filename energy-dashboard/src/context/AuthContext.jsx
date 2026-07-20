// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI, userAPI } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch the latest profile from the backend and sync state + localStorage
  const refreshUser = useCallback(async () => {
    try {
      const data = await userAPI.getProfile();
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } catch (err) {
      // Token invalid/expired → clear session
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      throw err;
    }
  }, []);

  // On mount: verify token and load the FRESH profile (not the stale cached one)
  useEffect(() => {
    const verify = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        await refreshUser();
      } catch {
        // already cleared inside refreshUser
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [refreshUser]);

  const login = async (email, password) => {
    const data = await authAPI.login(email, password);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
    // Immediately refresh to ensure we have the absolute latest role/info
    refreshUser().catch(() => {});
    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);