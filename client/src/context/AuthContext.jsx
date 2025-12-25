import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem("auth");
    const adminToken = localStorage.getItem("adminToken");

    if (adminToken) {
      return {
        isAuthenticated: true,
        token: adminToken,
        role: "admin",
        user: { userName: "Admin" },
      };
    }

    return stored
      ? JSON.parse(stored)
      : {
          isAuthenticated: false,
          token: null,
          role: null,
          user: null,
        };
  });

  // Hydrate user/admin on load or token change
  useEffect(() => {
    const hydrate = async () => {
      const token = auth.token;
      if (!token) return;

      try {
        const url =
          auth.role === "admin"
            ? `${import.meta.env.VITE_BACKEND_URL}/api/auth/admin/profile`
            : `${import.meta.env.VITE_BACKEND_URL}/api/auth/profile`;

        const { data } = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setAuth(prev => ({
          ...prev,
          isAuthenticated: true,
          user: data.user || data.admin || { userName: "Admin" },
          role: data.user?.role || prev.role,
        }));
      } catch (err) {
        console.error("Failed to hydrate user/admin:", err);
      }
    };

    hydrate();
  }, [auth.token, auth.role]);

  // Persist auth state
  useEffect(() => {
    if (auth.role === "admin") {
      localStorage.setItem("adminToken", auth.token || "");
    } else {
      localStorage.setItem("auth", JSON.stringify(auth));
    }
  }, [auth]);


  const login = (payload) => {
    setAuth((prev) => {
      const base =
        typeof payload === "function" ? payload(prev) : payload;

      // Always keep previous auth fields unless explicitly overridden
      const newAuth = {
        ...prev,
        ...base,
        // Mark as authenticated on any successful login call
        isAuthenticated: true,
      };

      // Persist token/auth state
      if (newAuth.role === "admin") {
        localStorage.setItem("adminToken", newAuth.token || "");
      } else {
        localStorage.setItem("auth", JSON.stringify(newAuth));
      }

      return newAuth;
    });
  };

  const logout = () => {
    setAuth({ isAuthenticated: false, token: null, role: null, user: null });
    localStorage.removeItem("auth");
    localStorage.removeItem("adminToken");
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
