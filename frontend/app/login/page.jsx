"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthContext";
import { formatApiErrorDetail } from "@/lib/utils-app";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, login, register } = useAuth();

  // Mode: "login" (default) or "register"
  const [mode, setMode] = useState(params.get("mode") === "register" ? "register" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      router.replace("/dashboard");
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail) || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const isRegister = mode === "register";

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left: Form ------------------------------------------------- */}
      <div className="flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-3 mb-12 w-fit">
            <div className="w-10 h-10 bg-zinc-950 flex items-center justify-center">
              <span className="text-white text-lg font-bold">₹</span>
            </div>
            <div>
              <div className="text-lg font-semibold tracking-tight">Ledgerly</div>
              <div className="overline">Invoice &amp; Payment Tracker</div>
            </div>
          </Link>

          {/* Tabs ---------------------------------------------- */}
          <div
            className="flex border border-zinc-200 mb-8 w-fit"
            data-testid="auth-mode-tabs"
          >
            <button
              type="button"
              onClick={() => { setMode("login"); setError(""); }}
              data-testid="tab-login"
              className={`px-6 py-2 text-sm font-medium border-r border-zinc-200 transition-colors ${
                !isRegister ? "bg-zinc-950 text-white" : "bg-white hover:bg-zinc-50"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(""); }}
              data-testid="tab-register"
              className={`px-6 py-2 text-sm font-medium transition-colors ${
                isRegister ? "bg-zinc-950 text-white" : "bg-white hover:bg-zinc-50"
              }`}
            >
              Create account
            </button>
          </div>

          <h1 className="text-4xl sm:text-5xl font-medium tracking-tight mb-3">
            {isRegister ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-zinc-600 mb-8">
            {isRegister
              ? "Start tracking invoices & payments in your own private workspace."
              : "Sign in to your Ledgerly workspace."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5" data-testid="auth-form">
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-zinc-700 mb-1.5">Full name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-testid="register-name-input"
                  className="input"
                  placeholder="Jane Doe"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="login-email-input"
                className="input"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={isRegister ? 6 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="login-password-input"
                className="input"
                placeholder={isRegister ? "At least 6 characters" : ""}
              />
            </div>

            {error && (
              <div
                className="border border-red-200 bg-red-50 text-red-800 text-sm px-3 py-2"
                data-testid="auth-error"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-testid={isRegister ? "register-submit-button" : "login-submit-button"}
              className="w-full bg-zinc-950 text-white px-6 py-3 text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 size={14} className="animate-spin" />}
              {isRegister ? "Create account" : "Sign in"}
            </button>

            <div className="text-xs text-zinc-500 pt-4 border-t border-zinc-200">
              {isRegister ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => { setMode("login"); setError(""); }}
                    className="font-semibold text-zinc-900 underline underline-offset-2"
                    data-testid="switch-to-login"
                  >
                    Sign in
                  </button>
                </>
              ) : (
                <>
                  New to Ledgerly?{" "}
                  <button
                    type="button"
                    onClick={() => { setMode("register"); setError(""); }}
                    className="font-semibold text-zinc-900 underline underline-offset-2"
                    data-testid="switch-to-register"
                  >
                    Create an account
                  </button>
                </>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Right: Visual --------------------------------------------- */}
      <div className="hidden lg:block bg-zinc-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="relative h-full flex flex-col justify-between p-16">
          <div className="overline text-zinc-400">Private workspace · v1.0</div>
          <div>
            <div className="text-5xl font-medium tracking-tight leading-[1.1] mb-6">
              Track invoices.
              <br /> Chase payments.
              <br /> <span className="text-zinc-400">Automate reminders.</span>
            </div>
            <div className="grid grid-cols-3 gap-0 border border-zinc-800 mt-12">
              <div className="p-6 border-r border-zinc-800">
                <div className="overline text-zinc-500">GST</div>
                <div className="text-2xl font-medium mt-2 mono">Auto</div>
              </div>
              <div className="p-6 border-r border-zinc-800">
                <div className="overline text-zinc-500">TDS</div>
                <div className="text-2xl font-medium mt-2 mono">Auto</div>
              </div>
              <div className="p-6">
                <div className="overline text-zinc-500">Reminders</div>
                <div className="text-2xl font-medium mt-2 mono">Daily</div>
              </div>
            </div>
          </div>
          <div className="overline text-zinc-500">© Ledgerly · Your data stays yours</div>
        </div>
      </div>
    </div>
  );
}
