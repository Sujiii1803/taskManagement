import React, { createContext, useContext, useState, useEffect } from "react";
import apiServices from "../services/apiServices";
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("auth_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiServices.login({ email, password });
      const { user } = res.data.data;
      const { token } = res.data;
      
      // Update ID to match backend _id
      user.id = user.id || user._id;

      setCurrentUser(user);
      localStorage.setItem("auth_user", JSON.stringify(user));
      localStorage.setItem("auth_token", token);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiServices.register({ name, email, password });
      const { user } = res.data.data;
      const { token } = res.data;

      user.id = user.id || user._id;

      setCurrentUser(user);
      localStorage.setItem("auth_user", JSON.stringify(user));
      localStorage.setItem("auth_token", token);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await apiServices.logout();
    } catch (err) {
      console.error("Logout error", err);
    }
    setCurrentUser(null);
    localStorage.removeItem("auth_user");
    localStorage.removeItem("auth_token");
  };

  const updateProfile = async (updatedData) => {
    setLoading(true);
    try {
      const res = await apiServices.updateProfile(updatedData);
      const { user } = res.data.data;
      user.id = user.id || user._id;
      setCurrentUser(user);
      localStorage.setItem("auth_user", JSON.stringify(user));
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email) => {
    setLoading(true);
    try {
      await new Promise((res) => setTimeout(res, 400));
      // Simulated response
      return true;
    } catch (err) {
      setError("Reset request failed");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        forgotPassword,
        isAuthenticated: !!currentUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
