"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

const statusConfig: Record<string, { color: string; label: string; bg: string; dot: string }> = {
  delivered:     { color: "#10b981", label: "Ready to Download", bg: "rgba(16,185,129,0.08)",  dot: "#10b981" },
  completed:     { color: "#10b981", label: "Ready to Download", bg: "rgba(16,185,129,0.08)",  dot: "#10b981" },
  processing:    { color: "#7C3AED", label: "Generating Video",  bg: "rgba(124,58,237,0.08)",  dot: "#7C3AED" },
  queued:        { color: "#475569", label: "Queued",            bg: "rgba(71,85,105,0.08)",   dot: "#475569" },
  not_satisfied: { color: "#f97316", label: "Dispute Open",      bg: "rgba(249,115,22,0.08)",  dot: "#f97316" },
  failed:        { color: "#ef4444", label: "Contact Support",   bg: "rgba(239,68,68,0.08)",   dot: "#ef4444" },
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [credits, setCredits] = useState(0);
  const [name, setName] = useState("");
  const [tier, setTier] = useState("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const f = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("profiles").select("credits_remaining, first_name, subscription_tier").eq("id", user.id).single();
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (profile) {
        setCredits(profile.credits_remaining || 0);
        setName(profile.first_name || "");
        setTier(profile.subscription_tier || "");
      }
      if (data) setOrders(data);
      setLoading(false);
    };
    f();
  }, []);

  const completed = orders.filter((o: any) => ["completed", "delivered"].includes(o.status)).length;
  const inProgress = orders.filter((o: any) => ["queued", "processing"].includes(o.status)).length;
  const recentOrders = orders.slice(0, 5);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "50vh" }}>
      <div style={{ width: "32px", height: "32px", border: "2px solid rgba(124,58,237,0.3)", borderTopColor: "#7C3AED", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  return (
    <div style={{ color: "#e2e8f0" }}>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1 style={{ fontSize: "26px", fontWeight: 800, color: "#f8fafc", margin: "0 0 4px", letterSpacing: "-0.5px" }}>
          {name ? `Welcome back, ${name}` : "Dashboard"}
        </h1>
        <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>Here's an overview of your video production</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "32px" }}>
        {[
          { value: credits, label: "Credits Available", color: "#7C3AED", icon: "◈", link: "/pricing" },
          { value: completed, label: "Videos Delivered", color: "#10b981", icon: "✓" },
          { value: inProgress, label: "In Production", color: "#F59E0B", icon: "⟳" },
          { value: orders.length, label: "Total Orders", color: "#a78bfa", icon: "≡" },
        ].map(({ value, label, color, icon, link }) => (
          <div key={label} style={{
            background: "rgba(255,255,255,0.025)",
            border: "1px solid rgba(124,58,237,0.12)",
            borderRadius: "14px", padding: "20px 22px",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", top: "-10px", right: "-10px",
              width: "60px", height: "60px", borderRadius: "50%",
              background: `${color}10`,
            }} />
            <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>
              {icon} {label}
            </div>
            <div style={{ fontSize: "32px", fontWeight: 800, color, lineHeight: 1, letterSpacing: "-1px" }}>{value}</div>
            {link && credits <= 2 && (
              <Link href={link} style={{ position: "absolute", top: "16px", right: "16px", fontSize: "11px", fontWeight: 700, color: "#F59E0B", textDecoration: "none", background: "rgba(245,158,11,0.15)", padding: "3px 8px", borderRadius: "5px" }}>
                Buy More
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* CTA if no credits */}
      {credits === 0 && (
        <Link href="/pricing" style={{ textDecoration: "none", display: "block", marginBottom: "24px" }}>
          <div style={{
            padding: "20px 24px",
            background: "linear-gradient(135deg, rgba(124,58,237,0.1), rgba(245,158,11,0.06))",
            border: "1px solid rgba(124,58,237,0.2)",
            borderRadius: "14px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#fff", marginBottom: "3px" }}>Ready to generate your next video?</div>
              <div style={{ fontSize: "13px", color: "#64748b" }}>Subscribe or top up credits to get started</div>
            </div>
            <div style={{
              padding: "9px 20px",
              background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
              borderRadius: "8px", fontSize: "13px", fontWeight: 700, color: "#fff",
              boxShadow: "0 2px 12px rgba(124,58,237,0.3)",
              whiteSpace: "nowrap",
            }}>View Plans →</div>
          </div>
        </Link>
      )}

      {/* Recent orders */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>
            Recent Videos
          </h2>
          {orders.length > 5 && (
            <Link href="/dashboard/videos" style={{ fontSize: "13px", color: "#7C3AED", textDecoration: "none", fontWeight: 600 }}>
              View all →
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "60px 24px",
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(124,58,237,0.12)",
            borderRadius: "16px",
          }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎬</div>
            <div style={{ fontSize: "18px", fontWeight: 700, color: "#cbd5e1", marginBottom: "8px" }}>No videos yet</div>
            <div style={{ fontSize: "14px", color: "#475569", marginBottom: "24px" }}>Generate your first AI-powered video</div>
            <Link href="/dashboard/order" style={{
              display: "inline-block", padding: "11px 24px",
              background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
              borderRadius: "10px", fontSize: "14px", fontWeight: 700, color: "#fff",
              textDecoration: "none", boxShadow: "0 4px 16px rgba(124,58,237,0.3)",
            }}>Generate Your First Video</Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {recentOrders.map((order: any) => {
              const s = statusConfig[order.status] || { color: "#475569", label: order.status, bg: "rgba(71,85,105,0.08)", dot: "#475569" };
              const isDelivered = ["delivered", "completed"].includes(order.status);
              const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

              return (
                <div key={order.id} style={{
                  background: "rgba(255,255,255,0.025)",
                  border: "1px solid rgba(124,58,237,0.1)",
                  borderRadius: "12px", padding: "16px 20px",
                  display: "flex", alignItems: "center", gap: "16px",
                }}>
                  <div style={{
                    width: "8px", height: "8px", borderRadius: "50%",
                    background: s.dot, flexShrink: 0,
                    boxShadow: `0 0 6px ${s.dot}`,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#cbd5e1", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {order.topic}
                    </div>
                    <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                      {order.order_number} · {date}
                    </div>
                  </div>
                  <div style={{
                    padding: "4px 12px", borderRadius: "20px",
                    background: s.bg, border: `1px solid ${s.color}30`,
                    fontSize: "12px", fontWeight: 600, color: s.color,
                    whiteSpace: "nowrap", flexShrink: 0,
                  }}>{s.label}</div>
                  {isDelivered ? (
                    <Link href="/dashboard/videos" style={{
                      padding: "6px 14px", background: "rgba(16,185,129,0.1)",
                      border: "1px solid rgba(16,185,129,0.2)",
                      borderRadius: "7px", fontSize: "12px", fontWeight: 700,
                      color: "#10b981", textDecoration: "none", whiteSpace: "nowrap",
                    }}>Download →</Link>
                  ) : (
                    <div style={{ width: "80px" }} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
