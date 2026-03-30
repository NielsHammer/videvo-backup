"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

function Pill({ children, color }: { children: React.ReactNode; color: string }) {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
    green:  { bg: "rgba(16,185,129,0.1)",  text: "#10b981", border: "rgba(16,185,129,0.25)" },
    amber:  { bg: "rgba(245,158,11,0.1)",  text: "#f59e0b", border: "rgba(245,158,11,0.25)" },
    red:    { bg: "rgba(239,68,68,0.1)",   text: "#ef4444", border: "rgba(239,68,68,0.25)" },
    blue:   { bg: "rgba(99,102,241,0.1)",  text: "#818cf8", border: "rgba(99,102,241,0.25)" },
    orange: { bg: "rgba(249,115,22,0.1)",  text: "#f97316", border: "rgba(249,115,22,0.25)" },
    slate:  { bg: "rgba(71,85,105,0.1)",   text: "#64748b", border: "rgba(71,85,105,0.2)" },
  };
  const c = colors[color] || colors.slate;
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: "20px",
      background: c.bg, border: `1px solid ${c.border}`,
      fontSize: "11px", fontWeight: 700, color: c.text, whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

const ORDER_STATUS_COLOR: Record<string, string> = {
  delivered: "green", completed: "green",
  review: "amber", approved: "blue",
  processing: "blue", queued: "slate",
  failed: "red", not_satisfied: "orange",
};

export default function AdminPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [tab, setTab] = useState<"overview" | "review" | "disputes" | "orders" | "users" | "logs">("overview");
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  // Credit modal
  const [creditModal, setCreditModal] = useState<any>(null);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditNote, setCreditNote] = useState("");

  // Review modal
  const [reviewOrder, setReviewOrder] = useState<any>(null);
  const [rejectNotes, setRejectNotes] = useState("");

  // Dispute modal
  const [disputeModal, setDisputeModal] = useState<any>(null);
  const [teamNote, setTeamNote] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");

  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (profile?.role !== "admin") { router.push("/dashboard"); return; }
      setAuthorized(true);
      await loadData();
      setLoading(false);
    };
    init();
  }, []);

  const loadData = async () => {
    const { data: o } = await supabase.from("orders").select("*, profiles!orders_user_id_fkey(email, full_name)").order("created_at", { ascending: false });
    const { data: u } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    const { data: l } = await supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(100);
    if (o) setOrders(o);
    if (u) setUsers(u);
    if (l) setLogs(l);
  };

  const logAction = async (action: string, details: string, targetId?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("admin_logs").insert({ admin_id: user.id, admin_email: user.email, action, details, target_user_id: targetId || null });
  };

  const flash = (msg: string) => { setActionMsg(msg); setTimeout(() => setActionMsg(""), 3000); };

  const approveOrder = async (order: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from("orders").update({
      status: "delivered",
      reviewed_by: user?.id,
      reviewed_at: new Date().toISOString(),
      expires_at: expiresAt,
    }).eq("id", order.id);
    await logAction("approve_order", "Order " + order.id.slice(0,8) + " approved → delivered to client");
    setReviewOrder(null);
    flash("✓ Approved — client can now download the video");
    await loadData();
  };

  const rejectOrder = async (order: any) => {
    await supabase.from("orders").update({
      status: "queued", admin_notes: rejectNotes || "Rejected — regenerating",
      video_url: null, thumbnail_url: null,
    }).eq("id", order.id);
    await logAction("reject_order", "Order " + order.id.slice(0,8) + " rejected: " + (rejectNotes || "no notes"));
    setReviewOrder(null);
    setRejectNotes("");
    flash("↺ Rejected & re-queued for regeneration");
    await loadData();
  };

  const giveCredit = async () => {
    if (!creditModal || !creditAmount) return;
    const amount = parseInt(creditAmount);
    if (isNaN(amount) || amount <= 0) return;
    const { data: p } = await supabase.from("profiles").select("bonus_credits").eq("id", creditModal.id).single();
    if (!p) return;
    const newCredits = (p.bonus_credits || 0) + amount;
    await supabase.from("profiles").update({ bonus_credits: newCredits }).eq("id", creditModal.id);
    await supabase.from("credit_logs").insert({
      user_id: creditModal.id, amount, note: creditNote || "Admin credit adjustment", type: "bonus",
    });
    await logAction("add_credits", `Added ${amount} credit(s) to ${creditModal.email}. Note: ${creditNote || "none"}`, creditModal.id);
    setCreditModal(null); setCreditAmount(""); setCreditNote("");
    flash(`✓ Added ${amount} credit(s) to ${creditModal.email}`);
    await loadData();
  };

  const giveRefundCredit = async (order: any) => {
    const { data: profile } = await supabase.from("profiles").select("bonus_credits").eq("id", order.user_id).single();
    if (!profile) return;
    await supabase.from("profiles").update({ bonus_credits: (profile.bonus_credits || 0) + 1 }).eq("id", order.user_id);
    await supabase.from("credit_logs").insert({ user_id: order.user_id, amount: 1, note: "Dispute refund — team approved", type: "refund" });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from("orders").update({
      status: "delivered",
      team_notes: teamNote.trim() || "We reviewed your feedback and agreed to provide a refund credit. You now have 1 extra credit to re-order. Thank you for your patience.",
      expires_at: expiresAt,
    }).eq("id", order.id);
    await logAction("dispute_refund", "Dispute refund given for order " + order.id.slice(0,8));
    setDisputeModal(null); setTeamNote("");
    flash("✓ 1 credit refunded to client");
    await loadData();
  };

  const denyDispute = async (order: any) => {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const note = teamNote.trim() || "Thank you for your feedback. After reviewing your case, our team determined that this video meets our quality standards and the scope of what was ordered.";
    await supabase.from("orders").update({ status: "delivered", team_notes: note, expires_at: expiresAt }).eq("id", order.id);
    await logAction("dispute_denied", "Dispute denied for order " + order.id.slice(0,8));
    setDisputeModal(null); setTeamNote("");
    flash("Dispute closed — no credit given");
    await loadData();
  };

  if (loading || !authorized) return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "32px", height: "32px", border: "2px solid rgba(99,102,241,0.3)", borderTopColor: "#7C3AED", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  const reviewQueue = orders.filter(o => o.status === "review");
  const disputeQueue = orders.filter(o => o.status === "not_satisfied");
  const filteredOrders = orders.filter(o => statusFilter === "all" || o.status === statusFilter);
  const filteredUsers = users.filter(u => !userSearch || u.email?.toLowerCase().includes(userSearch.toLowerCase()) || u.full_name?.toLowerCase().includes(userSearch.toLowerCase()));

  const totalRevenue = orders.filter(o => !["queued","processing","failed"].includes(o.status)).length * 150;
  const totalCredits = users.reduce((s, u) => s + (u.video_credits || 0) + (u.bonus_credits || 0), 0);

  const TABS = [
    { id: "overview",  label: "Overview" },
    { id: "review",    label: "Review Queue", badge: reviewQueue.length },
    { id: "disputes",  label: "Disputes",     badge: disputeQueue.length },
    { id: "orders",    label: "All Orders" },
    { id: "users",     label: "Users" },
    { id: "logs",      label: "Activity Log" },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: "#0A0A0F",
      fontFamily: "'Inter', 'Inter', sans-serif", color: "#e2e8f0",
    }}>
      {/* Top bar */}
      <div style={{
        padding: "16px 32px",
        background: "rgba(7,11,23,0.95)", backdropFilter: "blur(10px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 30,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "32px", height: "32px",
            background: "linear-gradient(135deg, #7C3AED, #10b981)",
            borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 900, fontSize: "15px", color: "#fff",
          }}>T</div>
          <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff", letterSpacing: "-0.2px" }}>Videvo</span>
          <span style={{
            padding: "2px 8px", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: "5px", fontSize: "10px", fontWeight: 800, color: "#f87171", letterSpacing: "0.08em",
          }}>ADMIN</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {actionMsg && (
            <div style={{
              padding: "8px 16px", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)",
              borderRadius: "8px", fontSize: "13px", fontWeight: 600, color: "#10b981",
            }}>{actionMsg}</div>
          )}
          <a href="/dashboard" style={{
            padding: "7px 14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "7px", fontSize: "12px", fontWeight: 600, color: "#64748b", cursor: "pointer",
            textDecoration: "none",
          }}>← Client View</a>
          <button onClick={loadData} style={{
            padding: "7px 14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "7px", fontSize: "12px", fontWeight: 600, color: "#64748b", cursor: "pointer",
          }}>↻ Refresh</button>
        </div>
      </div>

      <div style={{ padding: "32px", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "32px", borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: "0" }}>
          {TABS.map(({ id, label, badge }) => (
            <button
              key={id}
              onClick={() => setTab(id as any)}
              style={{
                padding: "10px 18px", border: "none",
                background: "transparent",
                borderBottom: tab === id ? "2px solid #7C3AED" : "2px solid transparent",
                color: tab === id ? "#818cf8" : "#475569",
                fontSize: "13px", fontWeight: tab === id ? 700 : 500,
                cursor: "pointer", transition: "all 0.15s",
                display: "flex", alignItems: "center", gap: "6px",
                marginBottom: "-1px",
              }}
            >
              {label}
              {badge ? (
                <span style={{
                  padding: "1px 6px", background: badge > 0 ? "rgba(239,68,68,0.2)" : "rgba(255,255,255,0.06)",
                  border: `1px solid ${badge > 0 ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.08)"}`,
                  borderRadius: "10px", fontSize: "10px", fontWeight: 800,
                  color: badge > 0 ? "#f87171" : "#64748b",
                }}>{badge}</span>
              ) : null}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "32px" }}>
              {[
                { label: "Total Orders",     value: orders.length,   color: "#818cf8", sub: "all time" },
                { label: "Revenue",          value: `$${totalRevenue.toLocaleString()}`, color: "#10b981", sub: "@ $150/video" },
                { label: "Active Users",     value: users.length,    color: "#f59e0b", sub: "registered" },
                { label: "Credits in Pool",  value: totalCredits,    color: "#7C3AED", sub: "remaining" },
              ].map(({ label, value, color, sub }) => (
                <div key={label} style={{
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "14px", padding: "22px 24px",
                }}>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "10px" }}>{label}</div>
                  <div style={{ fontSize: "30px", fontWeight: 800, color, lineHeight: 1, letterSpacing: "-0.5px" }}>{value}</div>
                  <div style={{ fontSize: "12px", color: "#334155", marginTop: "4px" }}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Status breakdown */}
            <div style={{
              background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "14px", padding: "24px",
            }}>
              <div style={{ fontSize: "13px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "20px" }}>Orders by Status</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                {Object.entries(
                  orders.reduce((acc: any, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {})
                ).sort((a, b) => (b[1] as number) - (a[1] as number)).map(([status, count]) => (
                  <div key={status} style={{
                    padding: "10px 16px", background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)", borderRadius: "10px",
                    display: "flex", alignItems: "center", gap: "10px",
                  }}>
                    <Pill color={ORDER_STATUS_COLOR[status] || "slate"}>{status}</Pill>
                    <span style={{ fontSize: "20px", fontWeight: 800, color: "#e2e8f0" }}>{count as number}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alerts */}
            {(reviewQueue.length > 0 || disputeQueue.length > 0) && (
              <div style={{ marginTop: "24px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
                {reviewQueue.length > 0 && (
                  <button onClick={() => setTab("review")} style={{
                    flex: 1, minWidth: "200px", padding: "16px 20px",
                    background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.25)",
                    borderRadius: "12px", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: "12px",
                    textAlign: "left",
                  }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(245,158,11,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>👁</div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 700, color: "#fbbf24" }}>{reviewQueue.length} video{reviewQueue.length > 1 ? "s" : ""} need review</div>
                      <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>Watch and approve before delivery</div>
                    </div>
                  </button>
                )}
                {disputeQueue.length > 0 && (
                  <button onClick={() => setTab("disputes")} style={{
                    flex: 1, minWidth: "200px", padding: "16px 20px",
                    background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.25)",
                    borderRadius: "12px", cursor: "pointer",
                    display: "flex", alignItems: "center", gap: "12px",
                    textAlign: "left",
                  }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(249,115,22,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>⚠</div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 700, color: "#fb923c" }}>{disputeQueue.length} dispute{disputeQueue.length > 1 ? "s" : ""} open</div>
                      <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>Review client feedback</div>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── REVIEW QUEUE ── */}
        {tab === "review" && (
          <div>
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#f8fafc", margin: "0 0 4px", letterSpacing: "-0.3px" }}>Review Queue</h2>
              <p style={{ fontSize: "13px", color: "#475569", margin: 0 }}>Watch each video and approve or reject before the client can download.</p>
            </div>
            {reviewQueue.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px" }}>
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>✓</div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: "#64748b" }}>Queue is clear</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {reviewQueue.map(order => (
                  <div key={order.id} style={{
                    background: "rgba(255,255,255,0.025)", border: "1px solid rgba(245,158,11,0.15)",
                    borderRadius: "14px", padding: "20px 24px",
                    display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap",
                  }}>
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <div style={{ fontSize: "15px", fontWeight: 700, color: "#e2e8f0", marginBottom: "4px" }}>{order.topic}</div>
                      <div style={{ fontSize: "12px", color: "#475569" }}>
                        {order.profiles?.email} · {order.order_number} · {new Date(order.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {order.video_url && (
                        <button onClick={() => setPreviewUrl(order.video_url)} style={{
                          padding: "7px 14px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                          borderRadius: "8px", fontSize: "12px", fontWeight: 700, color: "#818cf8", cursor: "pointer",
                        }}>▶ Watch Video</button>
                      )}
                      {order.thumbnail_url && (
                        <a href={order.thumbnail_url} target="_blank" rel="noopener noreferrer" style={{
                          padding: "7px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: "8px", fontSize: "12px", fontWeight: 600, color: "#94a3b8", textDecoration: "none",
                        }}>🖼 Thumbnail</a>
                      )}
                      <button onClick={() => setReviewOrder(order)} style={{
                        padding: "7px 18px", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)",
                        borderRadius: "8px", fontSize: "12px", fontWeight: 700, color: "#10b981", cursor: "pointer",
                      }}>✓ Approve</button>
                      <button onClick={() => { setReviewOrder(order); }} style={{
                        padding: "7px 14px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
                        borderRadius: "8px", fontSize: "12px", fontWeight: 700, color: "#f87171", cursor: "pointer",
                      }}>✗ Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── DISPUTES ── */}
        {tab === "disputes" && (
          <div>
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#f8fafc", margin: "0 0 4px", letterSpacing: "-0.3px" }}>Disputes</h2>
              <p style={{ fontSize: "13px", color: "#475569", margin: 0 }}>Clients who marked their video as unsatisfactory. Give a 1 credit refund or deny.</p>
            </div>
            {disputeQueue.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px" }}>
                <div style={{ fontSize: "32px", marginBottom: "10px" }}>✓</div>
                <div style={{ fontSize: "16px", fontWeight: 700, color: "#64748b" }}>No open disputes</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {disputeQueue.map(order => (
                  <div key={order.id} style={{
                    background: "rgba(255,255,255,0.025)", border: "1px solid rgba(249,115,22,0.15)",
                    borderRadius: "14px", padding: "20px 24px",
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", marginBottom: "14px" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "15px", fontWeight: 700, color: "#e2e8f0", marginBottom: "4px" }}>{order.topic}</div>
                        <div style={{ fontSize: "12px", color: "#475569" }}>{order.profiles?.email} · {order.order_number}</div>
                      </div>
                      <Pill color="orange">Dispute Open</Pill>
                    </div>
                    {order.revision_notes && (
                      <div style={{
                        padding: "12px 16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
                        borderRadius: "8px", fontSize: "13px", color: "#94a3b8", fontStyle: "italic", marginBottom: "14px",
                      }}>"{order.revision_notes}"</div>
                    )}
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {order.video_url && (
                        <button onClick={() => setPreviewUrl(order.video_url)} style={{
                          padding: "7px 14px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                          borderRadius: "8px", fontSize: "12px", fontWeight: 700, color: "#818cf8", cursor: "pointer",
                        }}>▶ Watch Video</button>
                      )}
                      <button onClick={() => { setDisputeModal(order); setTeamNote(""); }} style={{
                        padding: "7px 18px", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)",
                        borderRadius: "8px", fontSize: "12px", fontWeight: 700, color: "#10b981", cursor: "pointer",
                      }}>+ Give 1 Credit Refund</button>
                      <button onClick={() => { setDisputeModal({ ...order, deny: true }); setTeamNote(""); }} style={{
                        padding: "7px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "8px", fontSize: "12px", fontWeight: 600, color: "#64748b", cursor: "pointer",
                      }}>Deny Dispute</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── ALL ORDERS ── */}
        {tab === "orders" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#f8fafc", margin: 0, letterSpacing: "-0.3px" }}>All Orders</h2>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  padding: "8px 12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px", color: "#94a3b8", fontSize: "13px", outline: "none",
                }}
              >
                <option value="all">All statuses</option>
                {["queued","processing","review","delivered","completed","not_satisfied","failed"].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {filteredOrders.map(order => (
                <div key={order.id} style={{
                  background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
                  borderRadius: "10px", padding: "14px 18px",
                  display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
                }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: ["delivered","completed"].includes(order.status) ? "#10b981" : order.status === "review" ? "#f59e0b" : order.status === "failed" ? "#ef4444" : "#475569", flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: "200px" }}>
                    <div style={{ fontSize: "14px", fontWeight: 600, color: "#cbd5e1" }}>{order.topic}</div>
                    <div style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}>{order.profiles?.email} · {order.order_number} · {new Date(order.created_at).toLocaleDateString()}</div>
                  </div>
                  <Pill color={ORDER_STATUS_COLOR[order.status] || "slate"}>{order.status}</Pill>
                  {order.video_url && (
                    <a href={order.video_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: "11px", color: "#7C3AED", textDecoration: "none", fontWeight: 600 }}>Watch ↗</a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── USERS ── */}
        {tab === "users" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#f8fafc", margin: 0, letterSpacing: "-0.3px" }}>Users</h2>
              <input
                placeholder="Search by email or name..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                style={{
                  padding: "8px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px", color: "#e2e8f0", fontSize: "13px", outline: "none", width: "240px",
                }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {filteredUsers.map(user => {
                const userOrders = orders.filter(o => o.user_id === user.id);
                const totalCredits = (user.video_credits || 0) + (user.bonus_credits || 0);
                return (
                  <div key={user.id} style={{
                    background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "10px", padding: "14px 18px",
                    display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
                  }}>
                    <div style={{
                      width: "36px", height: "36px", borderRadius: "50%",
                      background: user.role === "admin" ? "rgba(239,68,68,0.15)" : "rgba(99,102,241,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "14px", fontWeight: 700,
                      color: user.role === "admin" ? "#f87171" : "#818cf8", flexShrink: 0,
                    }}>{(user.full_name || user.email || "?")[0].toUpperCase()}</div>
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <div style={{ fontSize: "14px", fontWeight: 600, color: "#cbd5e1" }}>{user.full_name || "—"}</div>
                      <div style={{ fontSize: "12px", color: "#475569" }}>{user.email} · {userOrders.length} orders</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      {user.role === "admin" && <Pill color="red">admin</Pill>}
                      <div style={{
                        padding: "4px 12px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                        borderRadius: "6px", fontSize: "13px", fontWeight: 700, color: "#818cf8",
                      }}>{totalCredits} credit{totalCredits !== 1 ? "s" : ""}</div>
                      <button onClick={() => setCreditModal(user)} style={{
                        padding: "5px 12px", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)",
                        borderRadius: "6px", fontSize: "11px", fontWeight: 700, color: "#10b981", cursor: "pointer",
                      }}>+ Credits</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── LOGS ── */}
        {tab === "logs" && (
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#f8fafc", margin: "0 0 20px", letterSpacing: "-0.3px" }}>Activity Log</h2>
            <div style={{
              background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "12px", overflow: "hidden",
            }}>
              {logs.slice(0, 50).map((log, i) => (
                <div key={log.id} style={{
                  padding: "12px 20px", borderBottom: i < logs.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                  display: "flex", alignItems: "center", gap: "16px",
                }}>
                  <div style={{ fontSize: "11px", color: "#334155", whiteSpace: "nowrap", flexShrink: 0 }}>
                    {new Date(log.created_at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div style={{
                    padding: "2px 8px", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)",
                    borderRadius: "4px", fontSize: "10px", fontWeight: 700, color: "#7C3AED",
                    fontFamily: "monospace", whiteSpace: "nowrap", flexShrink: 0,
                  }}>{log.action}</div>
                  <div style={{ fontSize: "13px", color: "#64748b", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.details}</div>
                  <div style={{ fontSize: "11px", color: "#334155", flexShrink: 0 }}>{log.admin_email}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── VIDEO PREVIEW MODAL ── */}
      {previewUrl && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.95)", backdropFilter: "blur(8px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 60, padding: "24px" }}
          onClick={() => setPreviewUrl(null)}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: "960px", position: "relative" }}>
            <button
              onClick={() => setPreviewUrl(null)}
              style={{ position: "absolute", top: "-44px", right: 0, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "8px", padding: "6px 14px", color: "#94a3b8", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
            >✕ Close</button>
            <video
              src={previewUrl}
              controls
              autoPlay
              style={{ width: "100%", borderRadius: "12px", background: "#000", maxHeight: "75vh", outline: "none" }}
            />
          </div>
        </div>
      )}

      {/* ── REVIEW MODAL ── */}
      {reviewOrder && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: "24px" }}>
          <div style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "18px", width: "100%", maxWidth: "520px", padding: "28px" }}>
            <div style={{ fontSize: "18px", fontWeight: 800, color: "#f8fafc", marginBottom: "4px" }}>Review Video</div>
            <div style={{ fontSize: "14px", color: "#475569", marginBottom: "20px" }}>{reviewOrder.topic}</div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
              {reviewOrder.video_url && (
                <button onClick={() => setPreviewUrl(reviewOrder.video_url)} style={{ padding: "8px 16px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "8px", fontSize: "13px", fontWeight: 700, color: "#818cf8", cursor: "pointer" }}>▶ Watch Video</button>
              )}
              {reviewOrder.thumbnail_url && (
                <a href={reviewOrder.thumbnail_url} target="_blank" rel="noopener noreferrer" style={{ padding: "8px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", fontSize: "13px", fontWeight: 600, color: "#94a3b8", textDecoration: "none" }}>🖼 Thumbnail</a>
              )}
            </div>
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>Rejection notes (optional)</label>
              <textarea value={rejectNotes} onChange={(e) => setRejectNotes(e.target.value)} placeholder="What needs to be fixed for the regeneration?" style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", fontSize: "13px", color: "#e2e8f0", resize: "none", height: "80px", outline: "none" }} />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => { setReviewOrder(null); setRejectNotes(""); }} style={{ flex: 1, padding: "10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", fontSize: "13px", fontWeight: 600, color: "#64748b", cursor: "pointer" }}>Cancel</button>
              <button onClick={() => rejectOrder(reviewOrder)} style={{ flex: 1, padding: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "10px", fontSize: "13px", fontWeight: 700, color: "#f87171", cursor: "pointer" }}>✗ Reject & Re-queue</button>
              <button onClick={() => approveOrder(reviewOrder)} style={{ flex: 1.5, padding: "10px", background: "linear-gradient(135deg, #10b981, #059669)", border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: 700, color: "#fff", cursor: "pointer", boxShadow: "0 2px 12px rgba(16,185,129,0.3)" }}>✓ Approve & Deliver</button>
            </div>
          </div>
        </div>
      )}

      {/* ── DISPUTE MODAL ── */}
      {disputeModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: "24px" }}>
          <div style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "18px", width: "100%", maxWidth: "480px", padding: "28px" }}>
            <div style={{ fontSize: "18px", fontWeight: 800, color: "#f8fafc", marginBottom: "4px" }}>
              {disputeModal.deny ? "Deny Dispute" : "Give Credit Refund"}
            </div>
            <div style={{ fontSize: "13px", color: "#475569", marginBottom: "16px" }}>{disputeModal.topic}</div>
            {disputeModal.revision_notes && (
              <div style={{ padding: "12px 16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "8px", fontSize: "13px", color: "#94a3b8", fontStyle: "italic", marginBottom: "16px" }}>Client said: "{disputeModal.revision_notes}"</div>
            )}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>Message to client (optional)</label>
              <textarea value={teamNote} onChange={(e) => setTeamNote(e.target.value)} placeholder="Leave a note explaining the decision..." style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", padding: "10px 12px", fontSize: "13px", color: "#e2e8f0", resize: "none", height: "80px", outline: "none" }} />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => { setDisputeModal(null); setTeamNote(""); }} style={{ flex: 1, padding: "10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", fontSize: "13px", fontWeight: 600, color: "#64748b", cursor: "pointer" }}>Cancel</button>
              {disputeModal.deny ? (
                <button onClick={() => denyDispute(disputeModal)} style={{ flex: 2, padding: "10px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px", fontSize: "13px", fontWeight: 700, color: "#94a3b8", cursor: "pointer" }}>Close Dispute — No Refund</button>
              ) : (
                <button onClick={() => giveRefundCredit(disputeModal)} style={{ flex: 2, padding: "10px", background: "linear-gradient(135deg, #10b981, #059669)", border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: 700, color: "#fff", cursor: "pointer", boxShadow: "0 2px 12px rgba(16,185,129,0.3)" }}>+ Give 1 Credit Refund</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── ADD CREDITS MODAL ── */}
      {creditModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: "24px" }}>
          <div style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "18px", width: "100%", maxWidth: "400px", padding: "28px" }}>
            <div style={{ fontSize: "18px", fontWeight: 800, color: "#f8fafc", marginBottom: "4px" }}>Add Credits</div>
            <div style={{ fontSize: "13px", color: "#475569", marginBottom: "20px" }}>{creditModal.email}</div>
            <div style={{ marginBottom: "14px" }}>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>Amount</label>
              <input type="number" min="1" value={creditAmount} onChange={(e) => setCreditAmount(e.target.value)} placeholder="e.g. 3" style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#e2e8f0", fontSize: "15px", fontWeight: 700, outline: "none" }} />
            </div>
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>Note (logged)</label>
              <input type="text" value={creditNote} onChange={(e) => setCreditNote(e.target.value)} placeholder="e.g. Promo, refund, correction..." style={{ width: "100%", boxSizing: "border-box", padding: "10px 12px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#e2e8f0", fontSize: "14px", outline: "none" }} />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => { setCreditModal(null); setCreditAmount(""); setCreditNote(""); }} style={{ flex: 1, padding: "10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", fontSize: "13px", fontWeight: 600, color: "#64748b", cursor: "pointer" }}>Cancel</button>
              <button onClick={giveCredit} disabled={!creditAmount} style={{ flex: 2, padding: "10px", background: !creditAmount ? "rgba(99,102,241,0.3)" : "linear-gradient(135deg, #7C3AED, #4F46E5)", border: "none", borderRadius: "10px", fontSize: "13px", fontWeight: 700, color: "#fff", cursor: creditAmount ? "pointer" : "not-allowed", boxShadow: creditAmount ? "0 2px 12px rgba(99,102,241,0.3)" : "none" }}>Add Credits</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        button:hover { opacity: 0.9; }
        a:hover { opacity: 0.85; }
      `}</style>
    </div>
  );
}
