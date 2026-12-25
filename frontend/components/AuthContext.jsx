"use client";
// Client-side auth context. Wraps the whole app (injected at the root layout).
import React, { createContext, useContext, useEffect, useState } from "react";
import authService from "@/lib/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = checking, false = guest, object = logged in
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if token exists and validate with backend
    const token = authService.getToken();
    if (!token) {
      setUser(false);
      setLoading(false);
      return;
    }

    // Validate token with backend
    authService.getCurrentUser()
      .then((res) => {
        if (res.success) {
          setUser(res.data);
          authService.setUser(res.data);
        } else {
          setUser(false);
          authService.clearAuth();
        }
      })
      .catch(() => {
        setUser(false);
        authService.clearAuth();
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    if (res.success) {
      authService.setToken(res.data.token);
      authService.setUser(res.data.user);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.message);
  };

  const register = async (email, password, name) => {
    const res = await authService.register(email, password, name);
    if (res.success) {
      authService.setToken(res.data.token);
      authService.setUser(res.data.user);
      setUser(res.data.user);
      return res.data.user;
    }
    throw new Error(res.message);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (_) { /* ignore */ }
    authService.clearAuth();
    setUser(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
