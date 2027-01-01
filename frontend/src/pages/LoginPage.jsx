import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FaLock,
  FaUser,
  FaShieldAlt,
  FaArrowRight,
  FaCheckCircle,
  FaEye,
  FaEyeSlash,
  FaUserShield,
  FaBookReader,
  FaUserTag,
} from "react-icons/fa";
import BrandLogo from "../components/ui/BrandLogo";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const READ_ONLY_DEMOS = [
  {
    label: "Admin",
    badge: "Read-Only",
    username: "demo_admin",
    password: "DemoAdmin@123",
    desc: "Full console, analytics & audit logs",
    icon: FaUserShield,
    color: "text-blue-600 bg-blue-50 dark:bg-blue-500/15 dark:text-blue-400",
  },
  {
    label: "Librarian",
    badge: "Read-Only",
    username: "demo_librarian",
    password: "DemoLibrarian@123",
    desc: "Requests, circulation & digital hub",
    icon: FaBookReader,
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-400",
  },
  {
    label: "Member",
    badge: "Read-Only",
    username: "demo_member",
    password: "DemoMember@123",
    desc: "Public catalog, hub & reader view",
    icon: FaUserTag,
    color: "text-violet-600 bg-violet-50 dark:bg-violet-500/15 dark:text-violet-400",
  },
];

function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "", website: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { theme } = useTheme();

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const fillDemo = (demo) => {
    setFormData({ username: demo.username, password: demo.password, website: "" });
  };

  async function handleSubmit(event) {
    event.preventDefault();
    if (!formData.username.trim() || !formData.password) {
      toast.warning("Please enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      const data = await login(formData);
      if (data?.success) {
        toast.success(`Signed in as ${data.user.name}`);
        if (data.user.role_key === "member") navigate("/Services");
        else navigate("/AdmHome");
      } else {
        toast.error(data?.message || "Invalid username or password.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to reach authentication server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center py-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="lms-card grid w-full max-w-5xl overflow-hidden md:grid-cols-12"
      >
        {/* Left Architectural Panel */}
        <div className="relative flex flex-col justify-between border-r border-[#E2DFE9] bg-gradient-to-br from-[#F2EFF8] via-[#FFFFFF] to-[#EAF5F6] p-8 text-[#232129] dark:border-[#464646] dark:bg-[#232323] dark:bg-none dark:text-[#E4E4E4] md:col-span-5 transition-colors duration-200">
          <div
            className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(circle at 15% 15%, #A8DADC 0%, transparent 48%), radial-gradient(circle at 90% 90%, #FFC1CC 0%, transparent 45%), radial-gradient(circle at 50% 60%, #B39CD0 0%, transparent 50%)",
            }}
          />

          <div className="relative z-10">
            <BrandLogo dark={theme === "dark"} subtitle="Secure Access" />
          </div>

          <div className="relative z-10 my-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2F2F3] px-3 py-1 text-[11px] font-semibold text-[#1F6E75] dark:bg-white/10 dark:text-[#A8DADC]">
              <FaShieldAlt className="h-3 w-3" />
              Argon2id + RBAC Protected
            </span>
            <h2 className="mt-4 font-cardi text-3xl sm:text-4xl font-bold leading-snug text-[#232129] dark:text-[#E4E4E4]">
              Explore every role safely.
            </h2>
            <ul className="mt-5 space-y-2.5 text-xs text-[#4D4A59] dark:text-slate-300">
              {[
                "Server-enforced RBAC across admin, librarian & member",
                "Read-only demo profiles block all mutations with HTTP 403",
                "HttpOnly SameSite cookies + Helmet CSP + rate limiting",
                "Zod validation, SSRF checks & magic-byte upload guards",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <FaCheckCircle className="h-3.5 w-3.5 shrink-0 text-[#1F6E75] dark:text-[#A8DADC]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 text-[11px] text-[#5F5C6B] dark:text-slate-400">
            Pagestry Open Library • Showcase Edition
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center bg-white dark:bg-[#353535] p-8 sm:p-10 md:col-span-7 transition-colors duration-200">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Sign in to Pagestry
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Enter your credentials or pick a read-only demo role below to tour the app.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Honeypot field hidden from humans */}
            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label htmlFor="username" className="lms-label">
                Username
              </label>
              <div className="relative">
                <FaUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Enter username"
                  id="username"
                  name="username"
                  autoComplete="username"
                  className="lms-input pl-10"
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="lms-label">
                Password
              </label>
              <div className="relative">
                <FaLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  className="lms-input pl-10 pr-11"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPassword ? <FaEyeSlash className="h-4 w-4" /> : <FaEye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="lms-btn-dark w-full py-3 mt-1"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <>
                  Sign In
                  <FaArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Read-Only RBAC Demo Profiles */}
          <div className="mt-7 border-t border-slate-100 dark:border-slate-800 pt-5">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Try Read-Only RBAC Demo Profiles (click to fill)
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {READ_ONLY_DEMOS.map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.username}
                    type="button"
                    onClick={() => fillDemo(demo)}
                    className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-3 text-left transition hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-slate-800"
                  >
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${demo.color}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="rounded-full bg-amber-50 dark:bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        {demo.badge}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{demo.label}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      {demo.desc}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] text-slate-400 truncate">
                      {demo.username}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
}

export default LoginPage;
