import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("jt_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem("jt_token") || null);
  const [loading, setLoading] = useState(() => {
    return !!(localStorage.getItem("jt_token") && localStorage.getItem("jt_user"));
  });

  const clearSession = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("jt_token");
    localStorage.removeItem("jt_user");
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem("jt_token");
    if (!savedToken) return;

    let cancelled = false;
    api
      .get("/auth/me")
      .then((res) => {
        if (!cancelled && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem("jt_user", JSON.stringify(res.data.user));
        }
      })
      .catch((err) => {
        console.warn("Session verification failed:", err.message);
        if (!cancelled) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const handleAuthSuccess = (data) => {
    const { token: receivedToken, user: receivedUser } = data;
    setToken(receivedToken);
    setUser(receivedUser);
    localStorage.setItem("jt_token", receivedToken);
    localStorage.setItem("jt_user", JSON.stringify(receivedUser));
  };

  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      handleAuthSuccess(res.data);
      const firstName = res.data.user.name?.split(" ")[0] || "there";
      toast.success(`Welcome back, ${firstName}`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.msg || "Login failed. Please check your credentials.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await api.post("/auth/register", { name, email, password });
      handleAuthSuccess(res.data);
      toast.success("Account created");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.msg || "Registration failed. Please try again.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      const res = await api.post("/auth/google", { credential });
      handleAuthSuccess(res.data);
      toast.success(`Signed in as ${res.data.user.name}`);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.msg || "Google sign-in failed.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const demoLogin = async () => {
    try {
      const res = await api.post("/auth/demo");
      handleAuthSuccess(res.data);
      toast.success("Signed in to demo workspace");
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.msg || "Failed to start demo session.";
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const logout = ({ silent = false } = {}) => {
    clearSession();
    if (!silent) {
      toast.success("Signed out");
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("jt_user", JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        loginWithGoogle,
        demoLogin,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
