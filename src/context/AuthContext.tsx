import React, { createContext, useContext, useState, useEffect } from "react";
import API from "../api/axios";
import { socket } from "../socket";
import type { User } from "../types";

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signup: (data: {
    username: string;
    email: string;
    password: string;
    fullName: string;
  }) => Promise<void>;
  login: (data: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await API.get("/auth/me");
        const currentUser = response.data.user || response.data;
        setUser(currentUser);
        if (currentUser?._id) {
          socket.connect();
          socket.emit("join", currentUser._id);
        }
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const signup = async (data: {
    username: string;
    email: string;
    password: string;
    fullName: string;
  }): Promise<void> => {
    const response = await API.post("/auth/signup", data);
    const currentUser = response.data.user || response.data;
    const token = response.data.token;
    if (token) {
      localStorage.setItem("token", token);
    }
    setUser(currentUser);
    if (currentUser?._id) {
      socket.connect();
      socket.emit("join", currentUser._id);
    }
  };

  const login = async (data: {
    email: string;
    password: string;
  }): Promise<void> => {
    const response = await API.post("/auth/login", data);
    const currentUser = response.data.user || response.data;
    const token = response.data.token;
    if (token) {
      localStorage.setItem("token", token);
    }
    setUser(currentUser);
    if (currentUser?._id) {
      socket.connect();
      socket.emit("join", currentUser._id);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.error("Logout API call failed:", err);
    } finally {
      localStorage.removeItem("token");
      socket.disconnect();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
