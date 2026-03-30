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
    setLoading(true); setError(""); setMessage("");
    if (isSignUp) {
      if (!firstName.trim()) { setError("Please enter your first name."); setLoading(false); return; }
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: {
          emailRedirectTo: "https://videvo.io/dashboard",
          data: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            full_name: [firstName.trim(), lastName.trim()].filter(Boolean).join(" "),
          },
        },
      });
      if (error) {
        setError(error.message);
      } else {
        if (data.user) {
          await supabase.from("profiles").update({
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            full_name: [firstName.trim(), lastName.trim()].filter(Boolean).join(" "),
          }).eq("id", data.user.id);
        }
        setMessage("Check your email for a confirmation link! Verify your email before logging in.");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message.includes("Email not confirmed")) {
          setError("Please check your email and click the confirmation link before logging in.");
        } else if (error.message.includes("Invalid login credentials")) {
          setError("Incorrect email or password. If you just signed up, check your email for a confirmation link.");
        } else {
          setError(error.message);
        }
      } else router.push("/dashboard");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0A0A0F",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      fontFamily: "'Inter', sans-serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Background glow effects */}
      <div style={{
        position: "absolute", top: "-10%", left: "50%", transform: "translateX(-50%)",
        width: "600px", height: "400px",
        background: "radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: "0", left: "10%",
        width: "400px", height: "300px",
        background: "radial-gradient(ellipse, rgba(245,158,11,0.06) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Grid pattern overlay */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `linear-gradient(rgba(255,255,255,0.012) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.012) 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        pointerEvents: "none",
      }} />

      <div style={{ width: "100%", maxWidth: "400px", position: "relative", zIndex: 10 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <Link href="/">
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "10px",
              marginBottom: "20px",
            }}>
              <div style={{
                width: "40px", height: "40px",
                background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
                borderRadius: "10px",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: 900, fontSize: "18px", color: "#fff",
                boxShadow: "0 0 20px rgba(124,58,237,0.4)",
              }}>V</div>
              <span style={{ fontSize: "20px", fontWeight: 700, color: "#fff", letterSpacing: "-0.3px" }}>
                Videvo
              </span>
            </div>
          </Link>
          <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#fff", margin: "0 0 6px", letterSpacing: "-0.4px" }}>
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>
          <p style={{ fontSize: "14px", color: "#64748b", margin: 0 }}>
            {isSignUp ? "Start generating AI-powered videos" : "Sign in to your dashboard"}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(124,58,237,0.15)",
          borderRadius: "16px",
          padding: "32px",
          backdropFilter: "blur(10px)",
        }}>
          {error && (
            <div style={{
              marginBottom: "20px", padding: "12px 16px",
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: "10px", fontSize: "13px", color: "#f87171", lineHeight: 1.5,
            }}>{error}</div>
          )}
          {message && (
            <div style={{
              marginBottom: "20px", padding: "12px 16px",
              background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)",
              borderRadius: "10px", fontSize: "13px", color: "#a78bfa", lineHeight: 1.5,
            }}>{message}</div>
          )}

          {isSignUp && (
            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              {[
                { label: "First Name", value: firstName, set: setFirstName, placeholder: "John" },
                { label: "Last Name", value: lastName, set: setLastName, placeholder: "Smith" },
              ].map(({ label, value, set, placeholder }) => (
                <div key={label} style={{ flex: 1 }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>{label}</label>
                  <input
                    type="text" value={value} placeholder={placeholder}
                    onChange={(e) => set(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    style={{
                      width: "100%", padding: "10px 12px", boxSizing: "border-box",
                      background: "rgba(255,255,255,0.04)", border: "1px solid rgba(124,58,237,0.15)",
                      borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none",
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>Email</label>
            <input
              type="email" value={email} placeholder="you@example.com"
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              style={{
                width: "100%", padding: "11px 14px", boxSizing: "border-box",
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(124,58,237,0.15)",
                borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none",
              }}
            />
          </div>

          <div style={{ marginBottom: isSignUp ? "24px" : "8px" }}>
            <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>Password</label>
            <input
              type="password" value={password} placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              style={{
                width: "100%", padding: "11px 14px", boxSizing: "border-box",
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(124,58,237,0.15)",
                borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none",
              }}
            />
          </div>

          {!isSignUp && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "24px" }}>
              <Link href="/auth/forgot-password" style={{ fontSize: "13px", color: "#7C3AED", textDecoration: "none" }}>
                Forgot password?
              </Link>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%", padding: "13px",
              background: loading ? "rgba(124,58,237,0.5)" : "linear-gradient(135deg, #7C3AED, #4F46E5)",
              border: "none", borderRadius: "10px",
              fontSize: "15px", fontWeight: 700, color: "#fff",
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : "0 4px 20px rgba(124,58,237,0.35)",
              transition: "all 0.2s",
              letterSpacing: "-0.2px",
            }}
          >
            {loading ? "Signing in..." : isSignUp ? "Create Account" : "Sign In"}
          </button>

          <p style={{ textAlign: "center", fontSize: "13px", color: "#475569", marginTop: "20px", marginBottom: 0 }}>
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <button
              onClick={() => { setIsSignUp(!isSignUp); setError(""); setMessage(""); }}
              style={{ color: "#7C3AED", background: "none", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: 600, padding: 0 }}
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
