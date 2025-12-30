
import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const API_BASE = "http://localhost:5050"; // change if needed

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  // load current user on first render
  useEffect(() => {
    const stored = localStorage.getItem("bookeasy_current_user");
    if (stored) setCurrentUser(JSON.parse(stored));
  }, []);

  // keep current user in localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("bookeasy_current_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("bookeasy_current_user");
    }
  }, [currentUser]);

  async function signup({ name, email, password }) {
    const res = await fetch(`${API_BASE}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Signup failed");

    // depending on your backend response, adjust:
    // if backend returns savedUser directly:
    // setCurrentUser(data);
    // if backend returns { user: ... }:
    const user = data.user ?? data;

    setCurrentUser(user);
    return user;
  }

  async function login({ email, password }) {
    const res = await fetch(`${API_BASE}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login failed");

    const user = data.user ?? data;

    setCurrentUser(user);
    return user;
  }

  function logout() {
    setCurrentUser(null);
  }

  const value = { currentUser, signup, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
