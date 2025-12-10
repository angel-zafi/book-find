
// src/auth/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

function loadUsers() {
  const stored = localStorage.getItem("bookeasy_users");
  return stored ? JSON.parse(stored) : [];
}

function saveUsers(users) {
  localStorage.setItem("bookeasy_users", JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers);
  const [currentUser, setCurrentUser] = useState(null);

  // load current user on first render
  useEffect(() => {
    const stored = localStorage.getItem("bookeasy_current_user");
    if (stored) setCurrentUser(JSON.parse(stored));
  }, []);

  // keep current user in localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(
        "bookeasy_current_user",
        JSON.stringify(currentUser)
      );
    } else {
      localStorage.removeItem("bookeasy_current_user");
    }
  }, [currentUser]);

  function signup({ name, email, password }) {
    // check if email already used
    if (users.some((u) => u.email === email)) {
      throw new Error("Email is already registered");
    }

    // simple unique user id
    const user_id = `U${String(users.length + 1).padStart(4, "0")}`;

    const newUser = { user_id, name, email, password };
    const updated = [...users, newUser];
    setUsers(updated);
    saveUsers(updated);
    setCurrentUser(newUser);
    return newUser;
  }

  function login({ email, password }) {
    const existing = users.find(
      (u) => u.email === email && u.password === password
    );
    if (!existing) {
      throw new Error("Invalid email or password");
    }
    setCurrentUser(existing);
    return existing;
  }

  function logout() {
    setCurrentUser(null);
  }

  const value = { currentUser, users, signup, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
