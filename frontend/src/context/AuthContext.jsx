import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const verifySession = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const res = await api.get("/auth/me");
      if (res.data?.success && res.data.user) {
        setUser(res.data.user);
        return res.data.user;
      }
      localStorage.removeItem("token");
      setUser(null);
      return null;
    } catch {
      localStorage.removeItem("token");
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  const login = async (credentials) => {
    const res = await api.post("/auth/login", credentials);
    if (res.data?.success && res.data.token) {
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // still clear client state
    }
    localStorage.removeItem("token");
    setUser(null);
  };

  const isReadOnly = user ? user.access_mode !== "read_write" : true;
  const canWrite = Boolean(user && user.access_mode === "read_write");
  const hasRole = (...roles) => Boolean(user && roles.includes(user.role_key));

  return (
    <AuthContext.Provider
      value={{ user, loading, isReadOnly, canWrite, hasRole, login, logout, verifySession }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
