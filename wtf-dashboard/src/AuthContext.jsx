import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  login as apiLogin,
  register as apiRegister,
  fetchMe,
  verifyOtp as apiVerifyOtp,
  resendOtp as apiResendOtp,
  forgotPassword as apiForgotPassword,
  resetPassword as apiResetPassword,
} from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("wtf_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user } = await fetchMe();
        setUser(user);
      } catch (err) {
        localStorage.removeItem("wtf_token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [token]);

  const login = useCallback(async (email, password) => {
    const { token, user } = await apiLogin(email, password);
    localStorage.setItem("wtf_token", token);
    setToken(token);
    setUser(user);
  }, []);

  const register = useCallback(async (name, email, password) => {
    return apiRegister(name, email, password);
  }, []);

  const verifyOtp = useCallback(async (email, code) => {
    const { token, user } = await apiVerifyOtp(email, code);
    localStorage.setItem("wtf_token", token);
    setToken(token);
    setUser(user);
  }, []);

  const resendOtp = useCallback(async (email, purpose) => apiResendOtp(email, purpose), []);
  const forgotPassword = useCallback(async (email) => apiForgotPassword(email), []);
  const resetPassword = useCallback(
    async (email, code, newPassword) => apiResetPassword(email, code, newPassword),
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem("wtf_token");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        verifyOtp,
        resendOtp,
        forgotPassword,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
