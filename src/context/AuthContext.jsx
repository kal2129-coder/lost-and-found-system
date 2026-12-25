import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser");

    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("currentUser");
      }
    }
  }, []);

  function register(userData) {
    const users = JSON.parse(localStorage.getItem("users")  "[]");

    if (users.some(user => user.username === userData.username)) {
      return { success: false, message: "Username already exists." };
    }

    const newUser = {
      id: Date.now(),
      ...userData
    };

    localStorage.setItem("users", JSON.stringify([...users, newUser]));

    return { success: true, message: "Registration successful." };
  }

  function login(username, password) {
    const users = JSON.parse(localStorage.getItem("users")  "[]");

    const user = users.find(
      item => item.username === username && item.password === password
    );

    if (!user) {
      return { success: false, message: "Invalid username or password." };
    }

    localStorage.setItem("currentUser", JSON.stringify(user));
    setCurrentUser(user);

    return { success: true, user };
  }

  function logout() {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
  }

  function updateUser(updatedData) {
    const updatedUser = { ...currentUser, ...updatedData };

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const updatedUsers = users.map(user =>
      user.id === currentUser.id ? updatedUser : user
    );

    localStorage.setItem("users", JSON.stringify(updatedUsers));
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
  }

  return (
    <AuthContext.Provider
      value={{ currentUser, register, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
