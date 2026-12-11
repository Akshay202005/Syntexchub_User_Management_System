import { useState } from "react";
import api, { setAuth, clearAuth } from "./api";
import {
  AlertIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
  UsersIcon,
} from "./icons";

const field =
  "w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";
const leftIcon =
  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400";
const label = "mb-1.5 block text-sm font-medium text-slate-700";

export default function Login({ onSuccess }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = () => {
    setError("");
    setMode(isRegister ? "login" : "register");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) await api.post("/users", form);
      setAuth(form.email, form.password);
      await api.get("/users"); // verifies the credentials
      onSuccess({ email: form.email, password: form.password });
    } catch (err) {
      clearAuth();
      setError(
        err.response?.data?.message ||
          "Cannot reach the server. Is the backend running?"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#4f46e5,#7c3aed_55%,#a855f7)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30">
            <UsersIcon className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="mt-1 text-sm text-indigo-100">
            {isRegister
              ? "Create an account to get started"
              : "Sign in to manage your users"}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-7 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label htmlFor="name" className={label}>
                  Full name
                </label>
                <div className="relative">
                  <UserIcon className={leftIcon} />
                  <input
                    id="name"
                    name="name"
                    placeholder="Akshay"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className={`${field} pr-3`}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className={label}>
                Email
              </label>
              <div className="relative">
                <MailIcon className={leftIcon} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className={`${field} pr-3`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={label}>
                Password
              </label>
              <div className="relative">
                <LockIcon className={leftIcon} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  minLength={6}
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  className={`${field} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 transition hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              className="cursor-pointer font-semibold text-indigo-600 hover:text-indigo-700"
            >
              {isRegister ? "Sign in" : "Register"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}