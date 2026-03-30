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

  const ic = "w-full px-3.5 py-3 rounded-lg border border-violet-500/15 bg-[#111118] text-slate-200 text-sm outline-none focus:border-violet-500/50";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative" style={{ background: "#0A0A0F" }}>
      <div className="absolute rounded-full blur-[100px] opacity-15 w-[400px] h-[400px] bg-violet-600 top-[10%] left-[20%]" />
      <div className="w-full max-w-[380px] relative z-10">
        <div className="text-center mb-8">
          <Link href="/"><div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 inline-flex items-center justify-center text-xl font-black text-white mb-4 shadow-lg shadow-violet-500/20">V</div></Link>
          <h2 className="text-2xl font-bold text-slate-100">Reset your password</h2>
          <p className="text-slate-500 text-sm mt-1">Enter your email and we'll send you a reset link</p>
        </div>

        {sent ? (
          <div>
            <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/20 text-center mb-6">
              <div className="text-violet-400 font-semibold text-sm mb-1">Check your email</div>
              <div className="text-slate-400 text-[13px]">
                If an account exists for <span className="text-slate-200">{email}</span>, you'll receive a password reset link shortly.
              </div>
            </div>
            <p className="text-center text-[13px] text-slate-500">
              Didn't receive it?{" "}
              <button
                onClick={() => { setSent(false); setEmail(""); }}
                className="text-violet-400 hover:text-violet-300 cursor-pointer transition-colors"
              >
                Try again
              </button>
            </p>
          </div>
        ) : (
          <>
            {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

            <div className="mb-6">
              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Email address</label>
              <input
                className={ic}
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
              className="w-full py-3.5 rounded-lg text-[15px] font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white disabled:opacity-50 cursor-pointer hover:shadow-lg transition-all"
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
