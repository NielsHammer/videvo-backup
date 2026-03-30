"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [tokenError, setTokenError] = useState("");
  const [success, setSuccess] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const hash = window.location.hash;
    const searchParams = new URLSearchParams(window.location.search);

    if (hash && hash.includes("access_token")) {
      const params = new URLSearchParams(hash.replace("#", ""));
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");

      if (!accessToken || !refreshToken) {
        setTokenError("Invalid or expired link. Please request a new one.");
        return;
      }

      supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
        .then(({ error }) => {
          if (error) {
            setTokenError("This link has expired. Please request a new password reset.");
          } else {
            setReady(true);
          }
        });
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setReady(true);
        return;
      }

      const tokenHash = searchParams.get("token_hash");
      const type = searchParams.get("type");

      if (tokenHash && type === "recovery") {
        supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" })
          .then(({ error }) => {
            if (error) {
              setTokenError("This link has expired. Please request a new password reset.");
            } else {
              setReady(true);
            }
          });
        return;
      }

      setTokenError("Invalid or expired link. Please request a new one.");
    });
  }, []);

  async function handleSubmit() {
    setError("");
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    setSuccess(true);
    setTimeout(() => router.push("/dashboard"), 1500);
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">
      <div className="bg-[#111118] border border-white/[0.08] rounded-2xl px-9 py-10 w-full max-w-[420px]">
        <div className="text-center mb-7">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 inline-flex items-center justify-center text-xl font-black text-white mb-4">
            V
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mb-1">
            Set Your Password
          </h1>
          <p className="text-slate-400 text-sm">
            Welcome to Videvo. Choose a password to access your account.
          </p>
        </div>

        {tokenError && (
          <div>
            <div className="bg-red-500/[0.06] border border-red-500/15 rounded-xl p-4 mb-5 text-center">
              <p className="text-red-400 text-sm font-semibold mb-1">{tokenError}</p>
              <p className="text-slate-400 text-[13px]">Password reset links expire after 24 hours.</p>
            </div>
            <Link
              href="/auth/forgot-password"
              className="block w-full py-3 bg-violet-500 hover:bg-violet-600 text-white text-center rounded-lg text-[15px] font-bold no-underline transition-colors"
            >
              Request a New Reset Link
            </Link>
            <p className="text-center mt-4 text-[13px] text-slate-500">
              Or{" "}
              <Link href="/login" className="text-violet-400 hover:text-violet-300 transition-colors">
                back to login
              </Link>
            </p>
          </div>
        )}

        {!ready && !tokenError && (
          <div className="text-center py-5">
            <p className="text-slate-500 text-sm">Verifying your link...</p>
          </div>
        )}

        {success && (
          <div className="text-center py-3">
            <p className="text-emerald-400 text-base font-bold mb-1">Password set successfully</p>
            <p className="text-slate-400 text-[13px]">Redirecting you to the dashboard...</p>
          </div>
        )}

        {ready && !success && (
          <>
            <div className="mb-4">
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="At least 8 characters"
                className="w-full px-3.5 py-3 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-200 text-sm outline-none focus:border-violet-500/40 transition-colors placeholder:text-slate-600"
                autoFocus
              />
            </div>

            <div className="mb-6">
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="Repeat your password"
                className="w-full px-3.5 py-3 rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-200 text-sm outline-none focus:border-violet-500/40 transition-colors placeholder:text-slate-600"
              />
            </div>

            {error && (
              <div className="bg-red-500/[0.06] border border-red-500/15 rounded-lg px-3.5 py-2.5 text-red-400 text-[13px] mb-4">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-3 bg-violet-500 hover:bg-violet-600 disabled:bg-white/[0.06] text-white rounded-lg text-[15px] font-bold cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Setting password..." : "Set Password"}
            </button>

            <p className="text-center mt-4 text-[13px] text-slate-500">
              Having trouble?{" "}
              <Link href="/auth/forgot-password" className="text-violet-400 hover:text-violet-300 transition-colors">
                Request a new link
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
