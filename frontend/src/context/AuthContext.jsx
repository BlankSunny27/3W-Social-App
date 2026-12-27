import React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("3w-user") || "null");
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("3w-token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => {
        setUser(data.user);
        localStorage.setItem("3w-user", JSON.stringify(data.user));
      })
      .catch(() => {
        localStorage.removeItem("3w-token");
        localStorage.removeItem("3w-user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const authenticate = (data) => {
    localStorage.setItem("3w-token", data.token);
    localStorage.setItem("3w-user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem("3w-token");
    localStorage.removeItem("3w-user");
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, loading, authenticate, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
