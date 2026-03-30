"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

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

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    background: "#111118",
    border: "1px solid rgba(124,58,237,0.15)",
    borderRadius: 8,
    color: "#e2e8f0",
    fontSize: 14,
    boxSizing: "border-box" as const,
    outline: "none",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0A0A0F",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "sans-serif",
      padding: "16px",
    }}>
      <div style={{
        background: "#111118",
        border: "1px solid rgba(124,58,237,0.15)",
        borderRadius: 16,
        padding: "40px 36px",
        width: "100%",
        maxWidth: 420,
      }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, fontWeight: 900, color: "#fff", marginBottom: 16,
          }}>V</div>
          <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, marginBottom: 6 }}>
            Set Your Password
          </h1>
          <p style={{ color: "#94a3b8", fontSize: 14, margin: 0 }}>
            Welcome to Videvo! Choose a password to access your account.
          </p>
        </div>

        {tokenError && (
          <div>
            <div style={{
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 10,
              padding: "16px",
              marginBottom: 20,
              textAlign: "center",
            }}>
              <div style={{ color: "#f87171", fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
                {tokenError}
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13 }}>
                Password reset links expire after 24 hours.
              </div>
            </div>
            <a
              href="/auth/forgot-password"
              style={{
                display: "block",
                width: "100%",
                padding: "12px",
                background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 700,
                cursor: "pointer",
                textAlign: "center",
                textDecoration: "none",
                boxSizing: "border-box" as const,
              }}
            >
              Request a New Reset Link
            </a>
            <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#64748b" }}>
              Or{" "}
              <a href="/login" style={{ color: "#a78bfa", textDecoration: "none" }}>
                back to login
              </a>
            </p>
          </div>
        )}

        {!ready && !tokenError && (
          <div style={{ textAlign: "center", padding: "20px 0" }}>
            <div style={{ color: "#64748b", fontSize: 14 }}>
              Verifying your link...
            </div>
          </div>
        )}

        {success && (
          <div style={{ textAlign: "center", padding: "12px 0" }}>
            <div style={{ color: "#4ade80", fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
              Password set successfully!
            </div>
            <div style={{ color: "#94a3b8", fontSize: 13 }}>
              Redirecting you to the dashboard...
            </div>
          </div>
        )}

        {ready && !success && (
          <>
            <div style={{ marginBottom: 16 }}>
              <label style={{ color: "#94a3b8", fontSize: 13, display: "block", marginBottom: 6 }}>
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="At least 8 characters"
                style={inputStyle}
                autoFocus
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ color: "#94a3b8", fontSize: 13, display: "block", marginBottom: 6 }}>
                Confirm Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="Repeat your password"
                style={inputStyle}
              />
            </div>

            {error && (
              <div style={{
                background: "rgba(239,68,68,0.08)",
                border: "1px solid rgba(239,68,68,0.2)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "#f87171",
                fontSize: 13,
                marginBottom: 16,
              }}>
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                width: "100%",
                padding: "12px",
                background: loading ? "#1e1e2e" : "linear-gradient(135deg, #7C3AED, #4F46E5)",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "Setting password..." : "Set Password & Go to Dashboard"}
            </button>

            <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "#64748b" }}>
              Having trouble?{" "}
              <a href="/auth/forgot-password" style={{ color: "#a78bfa", textDecoration: "none" }}>
                Request a new link
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
