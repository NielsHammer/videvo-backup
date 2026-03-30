"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const supabase = createClient();

  const handleSubmit = async () => {
    if (!email.trim()) { setError("Please enter your email address."); return; }
    setLoading(true);
    setError("");

    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: "https://videvo.io/auth/set-password",
    });

    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#09090b]">
      <div className="w-full max-w-[380px]">
        <div className="text-center mb-8">
          <Link href="/">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 inline-flex items-center justify-center text-xl font-black text-white mb-4">
              V
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-white tracking-tight">Reset your password</h1>
          <p className="text-slate-500 text-sm mt-1">Enter your email and we will send you a reset link</p>
        </div>

        {sent ? (
          <div>
            <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/15 text-center mb-6">
              <p className="text-violet-400 font-semibold text-sm mb-1">Check your email</p>
              <p className="text-slate-400 text-[13px]">
                If an account exists for <span className="text-slate-200">{email}</span>, you will receive a password reset link shortly.
              </p>
            </div>
            <p className="text-center text-[13px] text-slate-500">
              Did not receive it?{" "}
              <button
                onClick={() => { setSent(false); setEmail(""); }}
                className="text-violet-400 hover:text-violet-300 cursor-pointer transition-colors bg-transparent border-none p-0 underline underline-offset-2"
              >
                Try again
              </button>
            </p>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/15 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="mb-6">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">
                Email address
              </label>
              <input
                className="w-full px-3.5 py-3 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-200 text-sm outline-none focus:border-violet-500/40 transition-colors placeholder:text-slate-600"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                autoFocus
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3 rounded-lg text-[15px] font-bold bg-violet-500 hover:bg-violet-600 text-white disabled:opacity-50 cursor-pointer transition-colors"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <p className="text-center text-sm text-slate-500 mt-4">
              Remember your password?{" "}
              <Link href="/login" className="text-violet-400 hover:text-violet-300 transition-colors">
                Back to login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
