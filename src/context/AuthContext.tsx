/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState } from "react";
import { User } from "../types";
import * as api from "../services/api";
import axios from "axios";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User | null>;
  register: (
    email: string,
    password: string,
    name: string,
    role?: "CUSTOMER" | "ADMIN",
    phone: number,
    address: string,
    idNumber: number
  ) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<User | null> => {
    try {
      const response = await axios.post(
        `http://localhost:8080/api/auth/login?email=${encodeURIComponent(
          email
        )}&password=${encodeURIComponent(password)}`
      );
      const user = response.data;
      console.log("Received user:", user); // Add this line to verify it includes role
      setUser(user);
      return user;
    } catch (error) {
      console.error("Login failed", error);
      return null;
    }
  };




  // For registration, your api.ts doesn't handle password param,
  // so either extend the api or just mock here as example:
  const register = async (
    email: string,
    password: string,
    name: string,
    role: "CUSTOMER" | "ADMIN" = "CUSTOMER",
    phone: number,
    address: string,
    idNumber: number
  ): Promise<boolean> => {
    try {
      const newUser = await api.register({
        email,
        name,
        role,
        password,
        phone,
        address,
        idNumber,
      });
      setUser(newUser);
      localStorage.setItem("user", JSON.stringify(newUser));
      return true;
    } catch (error) {
      console.error("Registration failed:", error);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, updateUser, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
};
