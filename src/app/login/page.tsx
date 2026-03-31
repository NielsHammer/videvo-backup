"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    if (isSignUp) {
      if (!firstName.trim()) {
        setError("Please enter your first name.");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: "https://videvo.io/dashboard",
          data: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            full_name: [firstName.trim(), lastName.trim()]
              .filter(Boolean)
              .join(" "),
          },
        },
      });
      if (error) {
        setError(error.message);
      } else if (data.user) {
        // Create profile row (upsert in case trigger exists)
        const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
        await supabase.from("profiles").upsert({
          id: data.user.id,
          email,
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          full_name: fullName,
          credits_remaining: 0,
          role: "customer",
        }, { onConflict: "id" });

        // Attribute referral if cookie exists
        const refMatch = document.cookie.match(/(?:^|;\s*)ref=([^;]+)/);
        if (refMatch) {
          fetch("/api/affiliate-signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ referral_code: refMatch[1], user_id: data.user.id }),
          }).catch(() => {});
          document.cookie = "ref=; path=/; max-age=0"; // clear
        }

        // If email confirmation is disabled, user is already authenticated — go to dashboard
        if (data.session) {
          router.push("/dashboard");
        } else {
          // Email confirmation is enabled — tell user to check email
          setMessage("Check your email for a confirmation link, then log in.");
        }
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        if (error.message.includes("Email not confirmed")) {
          setError(
            "Please check your email and click the confirmation link before logging in."
          );
        } else if (error.message.includes("Invalid login credentials")) {
          setError(
            "Incorrect email or password. If you just signed up, check your email for a confirmation link."
          );
        } else {
          setError(error.message);
        }
      } else {
        router.push("/dashboard");
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4 font-[Inter,system-ui,sans-serif]">
      <div className="w-full max-w-[380px]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <Link href="/" className="flex flex-col items-center gap-3 no-underline">
            <div className="w-10 h-10 bg-violet-600 rounded-lg flex items-center justify-center text-white font-bold text-lg select-none">
              V
            </div>
            <span className="text-white text-[17px] font-semibold tracking-tight">
              Videvo
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-[#111113] border border-white/[0.06] rounded-xl p-6">
          {/* Toggle tabs */}
          <div className="flex mb-6 bg-[#09090b] rounded-lg p-0.5">
            <button
              onClick={() => {
                setIsSignUp(false);
                setError("");
                setMessage("");
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                !isSignUp
                  ? "bg-[#1c1c1f] text-white"
                  : "text-zinc-500 hover:text-zinc-400"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsSignUp(true);
                setError("");
                setMessage("");
              }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                isSignUp
                  ? "bg-[#1c1c1f] text-white"
                  : "text-zinc-500 hover:text-zinc-400"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 px-3 py-2.5 bg-red-500/[0.07] border border-red-500/[0.12] rounded-lg text-[13px] text-red-400 leading-relaxed">
              {error}
            </div>
          )}

          {/* Success message */}
          {message && (
            <div className="mb-4 px-3 py-2.5 bg-violet-500/[0.07] border border-violet-500/[0.12] rounded-lg text-[13px] text-violet-400 leading-relaxed">
              {message}
            </div>
          )}

          {/* Name fields (sign up only) */}
          {isSignUp && (
            <div className="flex gap-3 mb-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  First name
                </label>
                <input
                  type="text"
                  value={firstName}
                  placeholder="Jane"
                  onChange={(e) => setFirstName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  className="w-full px-3 py-2 bg-[#09090b] border border-white/[0.06] rounded-lg text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-colors"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Last name
                </label>
                <input
                  type="text"
                  value={lastName}
                  placeholder="Smith"
                  onChange={(e) => setLastName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  className="w-full px-3 py-2 bg-[#09090b] border border-white/[0.06] rounded-lg text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-colors"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="mb-3">
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              placeholder="you@example.com"
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="w-full px-3 py-2 bg-[#09090b] border border-white/[0.06] rounded-lg text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-colors"
            />
          </div>

          {/* Password */}
          <div className={isSignUp ? "mb-5" : "mb-1.5"}>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="w-full px-3 py-2 bg-[#09090b] border border-white/[0.06] rounded-lg text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-violet-500/40 focus:ring-1 focus:ring-violet-500/20 transition-colors"
            />
          </div>

          {/* Forgot password */}
          {!isSignUp && (
            <div className="flex justify-end mb-5">
              <Link
                href="/auth/forgot-password"
                className="text-[13px] text-zinc-500 hover:text-zinc-300 no-underline transition-colors"
              >
                Forgot password?
              </Link>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-2.5 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-600/50 disabled:cursor-not-allowed rounded-lg text-sm font-medium text-white transition-colors"
          >
            {loading
              ? isSignUp
                ? "Creating account..."
                : "Signing in..."
              : isSignUp
              ? "Create Account"
              : "Sign In"}
          </button>

          {/* Toggle link */}
          <p className="text-center text-[13px] text-zinc-500 mt-5 mb-0">
            {isSignUp
              ? "Already have an account? "
              : "Don\u2019t have an account? "}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
                setMessage("");
              }}
              className="text-violet-400 hover:text-violet-300 bg-transparent border-none cursor-pointer text-[13px] font-medium p-0 transition-colors"
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
