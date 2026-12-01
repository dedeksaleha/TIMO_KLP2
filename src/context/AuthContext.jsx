
import { createContext, useContext, useEffect, useState } from "react";
import {
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Memeriksa session saat aplikasi pertama kali dibuka
  useEffect(() => {
    async function checkSession() {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  // Login pengguna
  async function login(email, password) {
    const result = await loginUser({ email, password });
    setUser(result.user);
    return result;
  }

  // Logout pengguna
  async function logout() {
    await logoutUser();
    setUser(null);
  }

  const value = {
    user,
    loading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook agar context mudah digunakan di komponen lain
export function useAuth() {
  return useContext(AuthContext);
}
