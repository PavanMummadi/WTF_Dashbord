import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Lock, Mail, User, Eye, EyeOff, ShieldCheck, ArrowLeft } from "lucide-react";
import { useAuth } from "../AuthContext";

export default function AuthScreen() {
  const { login, register, verifyOtp, resendOtp, forgotPassword, resetPassword } = useAuth();

  const [step, setStep] = useState("auth"); // auth | verify | forgot-email | forgot-otp
  const [mode, setMode] = useState("login"); // login | register

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);
  const [devCode, setDevCode] = useState(null);
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  const resetMessages = () => {
    setError(null);
    setInfo(null);
    setDevCode(null);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        const result = await register(name, email, password);
        setInfo(result.message);
        setDevCode(result.devCode || null);
        setStep("verify");
      }
    } catch (err) {
      if (err.data?.needsVerification) {
        setEmail(err.data.email);
        setStep("verify");
        setError("Please verify your email to continue.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      await verifyOtp(email, otp);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (purpose) => {
    resetMessages();
    setLoading(true);
    try {
      const result = await resendOtp(email, purpose);
      setInfo(result.message);
      setDevCode(result.devCode || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotEmailSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const result = await forgotPassword(email);
      setInfo(result.message);
      setDevCode(result.devCode || null);
      setStep("forgot-otp");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      await resetPassword(email, otp, newPassword);
      setInfo("Password reset successful. You can now log in.");
      setOtp("");
      setNewPassword("");
      setPassword("");
      setStep("auth");
      setMode("login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const backToAuth = () => {
    resetMessages();
    setOtp("");
    setStep("auth");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#11161b] px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-[#171c23] border border-white/5 rounded-2xl p-8 shadow-2xl"
      >
        <div className="text-center mb-8">
          <div className="text-3xl font-extrabold tracking-tight">
            <span className="text-emerald-400">WTF</span>{" "}
            <span className="text-white">Dashboard</span>
          </div>
          <p className="text-gray-500 text-sm mt-1">We Track Funds</p>
        </div>

        {step === "auth" && (
          <>
            <div className="flex bg-white/5 rounded-xl p-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  resetMessages();
                }}
                className={`flex-1 text-sm font-medium py-2 rounded-lg transition-all ${
                  isLogin ? "bg-emerald-500 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  resetMessages();
                }}
                className={`flex-1 text-sm font-medium py-2 rounded-lg transition-all ${
                  !isLogin ? "bg-emerald-500 text-white" : "text-gray-400 hover:text-white"
                }`}
              >
                Register
              </button>
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: isLogin ? -10 : 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleAuthSubmit}
                className="flex flex-col gap-4"
              >
                {!isLogin && (
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      required
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="email"
                    required
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>

                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {isLogin && (
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setOtp("");
                      setStep("forgot-email");
                    }}
                    className="text-xs text-emerald-400 hover:text-emerald-300 text-right -mt-1"
                  >
                    Forgot password?
                  </button>
                )}

                {error && (
                  <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-3d btn-3d-primary w-full justify-center py-2.5 text-sm mt-1 disabled:opacity-70"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {isLogin ? "Log In" : "Create Account"}
                </button>
              </motion.form>
            </AnimatePresence>
          </>
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifySubmit} className="flex flex-col gap-4">
            <button
              type="button"
              onClick={backToAuth}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-white -mb-1"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
              <ShieldCheck size={18} />
              Verify your email
            </div>
            <p className="text-xs text-gray-500 -mt-1">
              Enter the 6-digit code we sent to <span className="text-gray-300">{email}</span>.
            </p>

            <input
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              placeholder="6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white text-center tracking-[0.3em] placeholder:text-gray-500 placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />

            {info && (
              <div className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                {info}
              </div>
            )}
            {devCode && (
              <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                Email isn't configured on this server — your dev code is{" "}
                <span className="font-semibold">{devCode}</span>.
              </div>
            )}
            {error && (
              <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-3d btn-3d-primary w-full justify-center py-2.5 text-sm disabled:opacity-70"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              Verify & Continue
            </button>
            <button
              type="button"
              onClick={() => handleResend("verify")}
              disabled={loading}
              className="text-xs text-gray-400 hover:text-white text-center"
            >
              Resend code
            </button>
          </form>
        )}

        {step === "forgot-email" && (
          <form onSubmit={handleForgotEmailSubmit} className="flex flex-col gap-4">
            <button
              type="button"
              onClick={backToAuth}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-white -mb-1"
            >
              <ArrowLeft size={14} /> Back to log in
            </button>
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
              <Lock size={18} />
              Reset your password
            </div>
            <p className="text-xs text-gray-500 -mt-1">
              Enter your account email and we'll send you a reset code.
            </p>

            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            {error && (
              <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-3d btn-3d-primary w-full justify-center py-2.5 text-sm disabled:opacity-70"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              Send Reset Code
            </button>
          </form>
        )}

        {step === "forgot-otp" && (
          <form onSubmit={handleResetSubmit} className="flex flex-col gap-4">
            <button
              type="button"
              onClick={backToAuth}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-white -mb-1"
            >
              <ArrowLeft size={14} /> Back to log in
            </button>
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
              <ShieldCheck size={18} />
              Enter reset code
            </div>
            <p className="text-xs text-gray-500 -mt-1">
              Enter the 6-digit code sent to <span className="text-gray-300">{email}</span> and choose a new password.
            </p>

            <input
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              placeholder="6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white text-center tracking-[0.3em] placeholder:text-gray-500 placeholder:tracking-normal focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />

            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {info && (
              <div className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                {info}
              </div>
            )}
            {devCode && (
              <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                Email isn't configured on this server — your dev code is{" "}
                <span className="font-semibold">{devCode}</span>.
              </div>
            )}
            {error && (
              <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-3d btn-3d-primary w-full justify-center py-2.5 text-sm disabled:opacity-70"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              Reset Password
            </button>
            <button
              type="button"
              onClick={() => handleResend("reset")}
              disabled={loading}
              className="text-xs text-gray-400 hover:text-white text-center"
            >
              Resend code
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
