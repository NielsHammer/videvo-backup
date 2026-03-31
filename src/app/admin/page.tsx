"use client";
import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

/* ── Pill component ── */
function Pill({ children, color }: { children: React.ReactNode; color: string }) {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
    green:  { bg: "rgba(16,185,129,0.1)",  text: "#10b981", border: "rgba(16,185,129,0.25)" },
    amber:  { bg: "rgba(245,158,11,0.1)",  text: "#f59e0b", border: "rgba(245,158,11,0.25)" },
    red:    { bg: "rgba(239,68,68,0.1)",   text: "#ef4444", border: "rgba(239,68,68,0.25)" },
    blue:   { bg: "rgba(99,102,241,0.1)",  text: "#818cf8", border: "rgba(99,102,241,0.25)" },
    violet: { bg: "rgba(124,58,237,0.1)",  text: "#a78bfa", border: "rgba(124,58,237,0.25)" },
    orange: { bg: "rgba(249,115,22,0.1)",  text: "#f97316", border: "rgba(249,115,22,0.25)" },
    slate:  { bg: "rgba(71,85,105,0.1)",   text: "#94a3b8", border: "rgba(71,85,105,0.2)" },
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
  delivered: "green",
  processing: "blue",
  queued: "slate",
  failed: "red",
  not_satisfied: "orange",
};

const TIER_COLOR: Record<string, string> = {
  starter: "slate",
  creator: "blue",
  growth: "violet",
  studio: "amber",
};

const TIER_PRICE: Record<string, number> = {
  starter: 97,
  creator: 197,
  growth: 347,
  studio: 597,
};

/* ── Glass card style helper ── */
const glassCard = (extra?: React.CSSProperties): React.CSSProperties => ({
  background: "rgba(10,10,15,0.7)",
  backdropFilter: "blur(8px)",
  WebkitBackdropFilter: "blur(8px)",
  border: "1px solid rgba(139,92,246,0.1)",
  borderRadius: "14px",
  ...extra,
});

type TabId = "overview" | "users" | "orders" | "affiliates" | "calls";

export default function AdminPage() {
  const [tab, setTab] = useState<TabId>("overview");
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  // Data
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [affiliates, setAffiliates] = useState<any[]>([]);
  const [creditLogs, setCreditLogs] = useState<any[]>([]);

  // Filters
  const [userSearch, setUserSearch] = useState("");
  const [userFilter, setUserFilter] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");

  // Expanded rows
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [userCredits, setUserCredits] = useState<any[]>([]);

  // Credit modal
  const [creditModal, setCreditModal] = useState<any>(null);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditNote, setCreditNote] = useState("");
  const [creditAction, setCreditAction] = useState<"add" | "remove">("add");

  // Role modal
  const [roleModal, setRoleModal] = useState<any>(null);
  const [newRole, setNewRole] = useState("");

  const supabase = createClient();
  const router = useRouter();

  const flash = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(""), 3500);
  };

  const logAction = async (action: string, details: string, targetId?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("admin_logs").insert({
      admin_id: user.id,
      admin_email: user.email,
      action,
      details,
      target_user_id: targetId || null,
    });
  };

  const loadData = useCallback(async () => {
    const [ordersRes, usersRes, affiliatesRes] = await Promise.all([
      supabase.from("orders").select("*, profiles!orders_user_id_fkey(email, full_name)").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("affiliates").select("*, profiles(email, full_name)").order("created_at", { ascending: false }),
    ]);
    if (ordersRes.data) setOrders(ordersRes.data);
    if (usersRes.data) setUsers(usersRes.data);
    if (affiliatesRes.data) setAffiliates(affiliatesRes.data);
  }, []);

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

  /* ── User expand: load orders + credit logs ── */
  const toggleUserExpand = async (userId: string) => {
    if (expandedUser === userId) {
      setExpandedUser(null);
      return;
    }
    setExpandedUser(userId);
    const [uOrders, uCredits] = await Promise.all([
      supabase.from("orders").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("credit_logs").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
    ]);
    setUserOrders(uOrders.data || []);
    setUserCredits(uCredits.data || []);
  };

  /* ── Give / Remove credits ── */
  const handleCreditChange = async () => {
    if (!creditModal || !creditAmount) return;
    const amount = parseInt(creditAmount);
    if (isNaN(amount) || amount <= 0) return;

    const { data: profile } = await supabase.from("profiles").select("credits_remaining").eq("id", creditModal.id).single();
    if (!profile) return;

    const current = profile.credits_remaining || 0;
    const delta = creditAction === "add" ? amount : -amount;
    const newCredits = Math.max(0, current + delta);

    await supabase.from("profiles").update({ credits_remaining: newCredits }).eq("id", creditModal.id);
    await supabase.from("credit_logs").insert({
      user_id: creditModal.id,
      amount: delta,
      type: creditAction === "add" ? "admin_add" : "admin_remove",
      description: creditNote || `Admin ${creditAction === "add" ? "added" : "removed"} ${amount} credit(s)`,
    });
    await logAction(
      creditAction === "add" ? "add_credits" : "remove_credits",
      `${creditAction === "add" ? "Added" : "Removed"} ${amount} credit(s) ${creditAction === "add" ? "to" : "from"} ${creditModal.email}. Note: ${creditNote || "none"}`,
      creditModal.id
    );

    setCreditModal(null);
    setCreditAmount("");
    setCreditNote("");
    flash(`${creditAction === "add" ? "+" : "-"}${amount} credit(s) for ${creditModal.email}`);
    await loadData();
  };

  /* ── Change role ── */
  const handleRoleChange = async () => {
    if (!roleModal || !newRole) return;
    await supabase.from("profiles").update({ role: newRole }).eq("id", roleModal.id);
    await logAction("change_role", `Changed role of ${roleModal.email} to ${newRole}`, roleModal.id);
    setRoleModal(null);
    setNewRole("");
    flash(`Role updated for ${roleModal.email}`);
    await loadData();
  };

  /* ── Requeue failed order ── */
  const requeueOrder = async (order: any) => {
    await supabase.from("orders").update({
      status: "queued",
      video_url: null,
      thumbnail_url: null,
      admin_notes: "Requeued by admin",
    }).eq("id", order.id);
    await logAction("requeue_order", `Requeued order ${order.order_number || order.id.slice(0, 8)}`);
    flash(`Order ${order.order_number || order.id.slice(0, 8)} requeued`);
    await loadData();
  };

  /* ── Update call status ── */
  const updateCallStatus = async (userId: string, field: string, value: boolean) => {
    await supabase.from("profiles").update({ [field]: value }).eq("id", userId);
    // Auto-grant 2 credits when marking as attended
    if (field === "implementation_call_attended" && value === true) {
      const { data: p } = await supabase.from("profiles").select("credits_remaining, implementation_call_attended").eq("id", userId).single();
      if (p && !p.implementation_call_attended) {
        // Credit was just set above, now add 2 videos
        await supabase.from("profiles").update({ credits_remaining: (p.credits_remaining || 0) + 2 }).eq("id", userId);
        await supabase.from("credit_logs").insert({ user_id: userId, amount: 2, type: "strategy_call_bonus", description: "2 free videos for attending strategy call" });
        flash(`Marked attended + granted 2 free videos`);
        await logAction("grant_call_credits", `Granted 2 free videos for attending strategy call`, userId);
        await loadData();
        return;
      }
    }
    await logAction("update_call_status", `Set ${field} = ${value} for user ${userId}`, userId);
    flash(`Updated ${field.replace(/_/g, " ")}`);
    await loadData();
  };

  /* ── Loading / unauthorized ── */
  if (loading || !authorized) return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{
        width: "32px", height: "32px",
        border: "2px solid rgba(124,58,237,0.3)",
        borderTopColor: "#7C3AED",
        borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  /* ── Computed data ── */
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const weekStart = new Date(now.getTime() - 7 * 86400000).toISOString();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const deliveredOrders = orders.filter(o => o.status === "delivered");
  const videosToday = deliveredOrders.filter(o => o.delivered_at && o.delivered_at >= todayStart).length;
  const videosWeek = deliveredOrders.filter(o => o.delivered_at && o.delivered_at >= weekStart).length;
  const videosMonth = deliveredOrders.filter(o => o.delivered_at && o.delivered_at >= monthStart).length;
  const videosAllTime = deliveredOrders.length;
  const failedCount = orders.filter(o => o.status === "failed").length;

  const activeSubscribers = users.filter(u => u.subscription_status === "active");
  const estimatedRevenue = activeSubscribers.reduce((sum, u) => sum + (TIER_PRICE[u.subscription_tier] || 0), 0);

  // Filtered users
  const filteredUsers = users.filter(u => {
    const matchSearch = !userSearch ||
      (u.email || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.full_name || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.first_name || "").toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.last_name || "").toLowerCase().includes(userSearch.toLowerCase());
    if (!matchSearch) return false;
    if (userFilter === "subscribed") return u.subscription_tier && u.subscription_status === "active";
    if (userFilter === "call_booked") return u.implementation_call_booked;
    if (userFilter === "call_attended") return u.implementation_call_attended;
    if (userFilter === "high_ticket") return u.converted_to_high_ticket;
    return true;
  });

  // Filtered orders
  const filteredOrders = orders.filter(o => {
    const matchStatus = orderStatusFilter === "all" || o.status === orderStatusFilter;
    const matchSearch = !orderSearch ||
      (o.topic || "").toLowerCase().includes(orderSearch.toLowerCase()) ||
      (o.order_number || "").toLowerCase().includes(orderSearch.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Calls data
  const notBooked = users.filter(u => !u.implementation_call_booked);
  const bookedNotAttended = users.filter(u => u.implementation_call_booked && !u.implementation_call_attended);
  const attendedNotConverted = users.filter(u => u.implementation_call_attended && !u.converted_to_high_ticket);

  const TABS: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Users" },
    { id: "orders", label: "Orders" },
    { id: "affiliates", label: "Affiliates" },
    { id: "calls", label: "Calls" },
  ];

  /* ── Shared styles ── */
  const inputStyle: React.CSSProperties = {
    padding: "10px 14px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(139,92,246,0.15)",
    borderRadius: "8px",
    color: "#e2e8f0",
    fontSize: "13px",
    outline: "none",
    width: "100%",
    transition: "border-color 0.2s",
  };

  const btnPrimary: React.CSSProperties = {
    padding: "9px 20px",
    background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
    border: "1px solid rgba(139,92,246,0.3)",
    borderRadius: "8px",
    color: "#fff",
    fontSize: "13px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s",
  };

  const btnGhost: React.CSSProperties = {
    padding: "7px 14px",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "7px",
    fontSize: "12px",
    fontWeight: 600,
    color: "rgba(255,255,255,0.5)",
    cursor: "pointer",
    transition: "all 0.2s",
  };

  const tableHeaderStyle: React.CSSProperties = {
    padding: "12px 16px",
    fontSize: "11px",
    fontWeight: 700,
    color: "rgba(255,255,255,0.4)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    textAlign: "left",
    borderBottom: "1px solid rgba(139,92,246,0.08)",
  };

  const tableCellStyle: React.CSSProperties = {
    padding: "14px 16px",
    fontSize: "13px",
    color: "rgba(255,255,255,0.8)",
    borderBottom: "1px solid rgba(255,255,255,0.04)",
  };

  const sectionTitle: React.CSSProperties = {
    fontSize: "13px",
    fontWeight: 700,
    color: "rgba(255,255,255,0.4)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: "16px",
  };

  /* ── Overlay modal ── */
  const renderModal = (title: string, onClose: () => void, content: React.ReactNode) => (
    <div style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        ...glassCard({ padding: "28px", minWidth: "400px", maxWidth: "500px" }),
        background: "rgba(17,17,24,0.95)",
        border: "1px solid rgba(139,92,246,0.2)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 800, color: "#f8fafc" }}>{title}</h3>
          <button onClick={onClose} style={{ ...btnGhost, padding: "4px 10px", fontSize: "16px" }}>x</button>
        </div>
        {content}
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: "100vh", background: "#0A0A0F",
      fontFamily: "'Inter', sans-serif", color: "#e2e8f0",
    }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
        input:focus { border-color: rgba(124,58,237,0.4) !important; }
        button:hover { opacity: 0.85; }
        tr:hover { background: rgba(139,92,246,0.03) !important; }
      `}</style>

      {/* ── Top Bar ── */}
      <div style={{
        padding: "14px 32px",
        background: "rgba(7,11,23,0.95)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(139,92,246,0.08)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "32px", height: "32px",
            background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
            borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 900, fontSize: "14px", color: "#fff",
          }}>V</div>
          <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff", letterSpacing: "-0.3px" }}>Videvo</span>
          <span style={{
            padding: "2px 8px", background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.3)",
            borderRadius: "5px", fontSize: "10px", fontWeight: 800, color: "#a78bfa", letterSpacing: "0.08em",
          }}>ADMIN</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {actionMsg && (
            <div style={{
              padding: "8px 16px",
              background: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.25)",
              borderRadius: "8px", fontSize: "13px", fontWeight: 600, color: "#10b981",
              animation: "fadeIn 0.2s ease",
            }}>{actionMsg}</div>
          )}
          <a href="/dashboard" style={{ ...btnGhost, textDecoration: "none" }}>Client View</a>
          <button onClick={loadData} style={btnGhost}>Refresh</button>
        </div>
      </div>

      <div style={{ padding: "28px 32px", maxWidth: "1440px", margin: "0 auto" }}>
        {/* ── Tabs ── */}
        <div style={{
          display: "flex", gap: "2px", marginBottom: "28px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}>
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                padding: "10px 20px", border: "none", background: "transparent",
                borderBottom: tab === id ? "2px solid #7C3AED" : "2px solid transparent",
                color: tab === id ? "#a78bfa" : "rgba(255,255,255,0.35)",
                fontSize: "13px", fontWeight: tab === id ? 700 : 500,
                cursor: "pointer", transition: "all 0.2s",
                marginBottom: "-1px",
              }}
            >{label}</button>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════
            OVERVIEW TAB
        ══════════════════════════════════════════════════ */}
        {tab === "overview" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            {/* Stat cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "28px" }}>
              {[
                { label: "Total Users", value: users.length, color: "#818cf8", sub: "registered accounts" },
                { label: "Active Subscribers", value: activeSubscribers.length, color: "#10b981", sub: `${activeSubscribers.filter(u => u.subscription_tier === "studio").length} studio, ${activeSubscribers.filter(u => u.subscription_tier === "growth").length} growth` },
                { label: "Est. Monthly Revenue", value: `$${estimatedRevenue.toLocaleString()}`, color: "#f59e0b", sub: "from active subs" },
                { label: "Failed Orders", value: failedCount, color: failedCount > 0 ? "#ef4444" : "#64748b", sub: failedCount > 0 ? "need attention" : "all clear" },
              ].map(({ label, value, color, sub }) => (
                <div key={label} style={glassCard({ padding: "22px 24px" })}>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "10px" }}>{label}</div>
                  <div style={{ fontSize: "30px", fontWeight: 800, color, lineHeight: 1, letterSpacing: "-0.5px" }}>{value}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginTop: "6px" }}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Videos generated breakdown */}
            <div style={glassCard({ padding: "24px", marginBottom: "28px" })}>
              <div style={sectionTitle}>Videos Generated</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
                {[
                  { label: "Today", value: videosToday },
                  { label: "This Week", value: videosWeek },
                  { label: "This Month", value: videosMonth },
                  { label: "All Time", value: videosAllTime },
                ].map(({ label, value }) => (
                  <div key={label} style={{
                    padding: "16px",
                    background: "rgba(124,58,237,0.04)",
                    border: "1px solid rgba(124,58,237,0.08)",
                    borderRadius: "10px", textAlign: "center",
                  }}>
                    <div style={{ fontSize: "24px", fontWeight: 800, color: "#a78bfa" }}>{value}</div>
                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "4px" }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Orders by status */}
            <div style={glassCard({ padding: "24px", marginBottom: "28px" })}>
              <div style={sectionTitle}>Orders by Status</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                {Object.entries(
                  orders.reduce((acc: Record<string, number>, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {})
                ).sort((a, b) => b[1] - a[1]).map(([status, count]) => (
                  <div key={status} style={{
                    padding: "10px 18px",
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "10px",
                    display: "flex", alignItems: "center", gap: "10px",
                  }}>
                    <Pill color={ORDER_STATUS_COLOR[status] || "slate"}>{status}</Pill>
                    <span style={{ fontSize: "20px", fontWeight: 800, color: "#e2e8f0" }}>{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => setTab("users")} style={{
                ...btnGhost,
                padding: "14px 24px",
                display: "flex", alignItems: "center", gap: "8px",
              }}>
                <span style={{ fontSize: "14px" }}>Manage Users</span>
              </button>
              <button onClick={() => setTab("orders")} style={{
                ...btnGhost,
                padding: "14px 24px",
                display: "flex", alignItems: "center", gap: "8px",
              }}>
                <span style={{ fontSize: "14px" }}>View Orders</span>
              </button>
              {failedCount > 0 && (
                <button onClick={() => { setTab("orders"); setOrderStatusFilter("failed"); }} style={{
                  padding: "14px 24px",
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: "7px", fontSize: "14px", fontWeight: 600,
                  color: "#f87171", cursor: "pointer",
                }}>
                  {failedCount} Failed Orders
                </button>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════
            USERS TAB
        ══════════════════════════════════════════════════ */}
        {tab === "users" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            {/* Search + filter */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ flex: 1, minWidth: "250px" }}>
                <input
                  placeholder="Search by name or email..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {[
                  { id: "all", label: "All" },
                  { id: "subscribed", label: "Has Subscription" },
                  { id: "call_booked", label: "Call Booked" },
                  { id: "call_attended", label: "Call Attended" },
                  { id: "high_ticket", label: "High Ticket" },
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setUserFilter(f.id)}
                    style={{
                      padding: "7px 14px",
                      background: userFilter === f.id ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${userFilter === f.id ? "rgba(124,58,237,0.3)" : "rgba(255,255,255,0.06)"}`,
                      borderRadius: "20px",
                      fontSize: "12px", fontWeight: 600,
                      color: userFilter === f.id ? "#a78bfa" : "rgba(255,255,255,0.5)",
                      cursor: "pointer", transition: "all 0.2s",
                    }}
                  >{f.label}</button>
                ))}
              </div>
            </div>

            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginBottom: "12px" }}>
              {filteredUsers.length} user{filteredUsers.length !== 1 ? "s" : ""}
            </div>

            {/* Users table */}
            <div style={glassCard({ overflow: "hidden" })}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={tableHeaderStyle}>Name</th>
                    <th style={tableHeaderStyle}>Email</th>
                    <th style={tableHeaderStyle}>Tier</th>
                    <th style={tableHeaderStyle}>Credits</th>
                    <th style={tableHeaderStyle}>Status</th>
                    <th style={tableHeaderStyle}>Signed Up</th>
                    <th style={tableHeaderStyle}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <>
                      <tr
                        key={u.id}
                        onClick={() => toggleUserExpand(u.id)}
                        style={{ cursor: "pointer", transition: "background 0.15s" }}
                      >
                        <td style={tableCellStyle}>
                          <span style={{ fontWeight: 600, color: "#f8fafc" }}>
                            {u.full_name || `${u.first_name || ""} ${u.last_name || ""}`.trim() || "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>{u.email || "—"}</td>
                        <td style={tableCellStyle}>
                          {u.subscription_tier ? (
                            <Pill color={TIER_COLOR[u.subscription_tier] || "slate"}>{u.subscription_tier}</Pill>
                          ) : <span style={{ color: "rgba(255,255,255,0.3)" }}>none</span>}
                        </td>
                        <td style={tableCellStyle}>
                          <span style={{ fontWeight: 700, color: (u.credits_remaining || 0) > 0 ? "#a78bfa" : "rgba(255,255,255,0.3)" }}>
                            {u.credits_remaining || 0}
                          </span>
                        </td>
                        <td style={tableCellStyle}>
                          <Pill color={u.subscription_status === "active" ? "green" : u.subscription_status === "cancelled" ? "red" : "slate"}>
                            {u.subscription_status || "none"}
                          </Pill>
                        </td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle} onClick={e => e.stopPropagation()}>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              onClick={() => { setCreditModal(u); setCreditAction("add"); }}
                              style={{ ...btnGhost, fontSize: "11px", padding: "4px 10px", color: "#10b981" }}
                            >+Credit</button>
                            <button
                              onClick={() => { setCreditModal(u); setCreditAction("remove"); }}
                              style={{ ...btnGhost, fontSize: "11px", padding: "4px 10px", color: "#f87171" }}
                            >-Credit</button>
                            <button
                              onClick={() => { setRoleModal(u); setNewRole(u.role || "user"); }}
                              style={{ ...btnGhost, fontSize: "11px", padding: "4px 10px" }}
                            >Role</button>
                          </div>
                        </td>
                      </tr>
                      {/* Expanded row */}
                      {expandedUser === u.id && (
                        <tr key={`${u.id}-expanded`}>
                          <td colSpan={7} style={{ padding: "0 16px 16px", borderBottom: "1px solid rgba(139,92,246,0.1)" }}>
                            <div style={{
                              background: "rgba(124,58,237,0.03)",
                              border: "1px solid rgba(124,58,237,0.08)",
                              borderRadius: "10px", padding: "20px", marginTop: "4px",
                              animation: "fadeIn 0.2s ease",
                            }}>
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                                {/* Orders */}
                                <div>
                                  <div style={{ ...sectionTitle, fontSize: "11px", marginBottom: "10px" }}>Orders ({userOrders.length})</div>
                                  {userOrders.length === 0 ? (
                                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)" }}>No orders yet</div>
                                  ) : (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "200px", overflowY: "auto" }}>
                                      {userOrders.map(o => (
                                        <div key={o.id} style={{
                                          padding: "8px 12px", background: "rgba(255,255,255,0.02)",
                                          borderRadius: "6px", fontSize: "12px",
                                          display: "flex", justifyContent: "space-between", alignItems: "center",
                                        }}>
                                          <span style={{ color: "rgba(255,255,255,0.7)" }}>{(o.topic || "").slice(0, 40)}{(o.topic || "").length > 40 ? "..." : ""}</span>
                                          <Pill color={ORDER_STATUS_COLOR[o.status] || "slate"}>{o.status}</Pill>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                {/* Credit history */}
                                <div>
                                  <div style={{ ...sectionTitle, fontSize: "11px", marginBottom: "10px" }}>Credit History ({userCredits.length})</div>
                                  {userCredits.length === 0 ? (
                                    <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)" }}>No credit logs</div>
                                  ) : (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "200px", overflowY: "auto" }}>
                                      {userCredits.map(cl => (
                                        <div key={cl.id} style={{
                                          padding: "8px 12px", background: "rgba(255,255,255,0.02)",
                                          borderRadius: "6px", fontSize: "12px",
                                          display: "flex", justifyContent: "space-between", alignItems: "center",
                                        }}>
                                          <span style={{ color: "rgba(255,255,255,0.5)" }}>
                                            {cl.description || cl.type} — {new Date(cl.created_at).toLocaleDateString()}
                                          </span>
                                          <span style={{ fontWeight: 700, color: cl.amount > 0 ? "#10b981" : "#ef4444" }}>
                                            {cl.amount > 0 ? "+" : ""}{cl.amount}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>
                  No users found
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════
            ORDERS TAB
        ══════════════════════════════════════════════════ */}
        {tab === "orders" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            {/* Search + filter */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ flex: 1, minWidth: "250px" }}>
                <input
                  placeholder="Search by topic or order number..."
                  value={orderSearch}
                  onChange={e => setOrderSearch(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {["all", "queued", "processing", "delivered", "failed"].map(s => (
                  <button
                    key={s}
                    onClick={() => setOrderStatusFilter(s)}
                    style={{
                      padding: "7px 14px",
                      background: orderStatusFilter === s ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${orderStatusFilter === s ? "rgba(124,58,237,0.3)" : "rgba(255,255,255,0.06)"}`,
                      borderRadius: "20px",
                      fontSize: "12px", fontWeight: 600,
                      color: orderStatusFilter === s ? "#a78bfa" : "rgba(255,255,255,0.5)",
                      cursor: "pointer", transition: "all 0.2s",
                    }}
                  >{s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}</button>
                ))}
              </div>
            </div>

            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginBottom: "12px" }}>
              {filteredOrders.length} order{filteredOrders.length !== 1 ? "s" : ""}
            </div>

            {/* Orders table */}
            <div style={glassCard({ overflow: "hidden" })}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={tableHeaderStyle}>Order #</th>
                    <th style={tableHeaderStyle}>Topic</th>
                    <th style={tableHeaderStyle}>User</th>
                    <th style={tableHeaderStyle}>Status</th>
                    <th style={tableHeaderStyle}>Created</th>
                    <th style={tableHeaderStyle}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(o => (
                    <>
                      <tr
                        key={o.id}
                        onClick={() => setExpandedOrder(expandedOrder === o.id ? null : o.id)}
                        style={{ cursor: "pointer", transition: "background 0.15s" }}
                      >
                        <td style={tableCellStyle}>
                          <span style={{ fontWeight: 600, color: "#a78bfa", fontFamily: "monospace", fontSize: "12px" }}>
                            {o.order_number || o.id.slice(0, 8)}
                          </span>
                        </td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "#f8fafc" }}>
                            {(o.topic || "—").slice(0, 50)}{(o.topic || "").length > 50 ? "..." : ""}
                          </span>
                        </td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px" }}>
                            {o.profiles?.email || "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>
                          <Pill color={ORDER_STATUS_COLOR[o.status] || "slate"}>{o.status}</Pill>
                        </td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
                            {new Date(o.created_at).toLocaleDateString()}
                          </span>
                        </td>
                        <td style={tableCellStyle} onClick={e => e.stopPropagation()}>
                          {o.status === "failed" && (
                            <button onClick={() => requeueOrder(o)} style={{
                              ...btnGhost, fontSize: "11px", padding: "4px 12px", color: "#f59e0b",
                              border: "1px solid rgba(245,158,11,0.2)",
                            }}>Requeue</button>
                          )}
                        </td>
                      </tr>
                      {/* Expanded order details */}
                      {expandedOrder === o.id && (
                        <tr key={`${o.id}-expanded`}>
                          <td colSpan={6} style={{ padding: "0 16px 16px", borderBottom: "1px solid rgba(139,92,246,0.1)" }}>
                            <div style={{
                              background: "rgba(124,58,237,0.03)",
                              border: "1px solid rgba(124,58,237,0.08)",
                              borderRadius: "10px", padding: "20px", marginTop: "4px",
                              animation: "fadeIn 0.2s ease",
                            }}>
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", fontSize: "13px" }}>
                                <div>
                                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>FULL TOPIC</div>
                                  <div style={{ color: "#f8fafc", marginBottom: "12px" }}>{o.topic || "—"}</div>

                                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>NICHE / TONE</div>
                                  <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{o.niche || "—"} / {o.tone || "—"}</div>

                                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>VOICE</div>
                                  <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{o.voice_name || o.voice || "—"}</div>

                                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>VIDEO LENGTH</div>
                                  <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{o.video_length || "—"}</div>

                                  {o.key_points && (
                                    <>
                                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>KEY POINTS</div>
                                      <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{o.key_points}</div>
                                    </>
                                  )}

                                  {o.cta && (
                                    <>
                                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>CTA</div>
                                      <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{o.cta}</div>
                                    </>
                                  )}
                                </div>
                                <div>
                                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>ORDER ID</div>
                                  <div style={{ color: "rgba(255,255,255,0.5)", fontFamily: "monospace", fontSize: "11px", marginBottom: "12px" }}>{o.id}</div>

                                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>USER</div>
                                  <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{o.profiles?.full_name || "—"} ({o.profiles?.email || "—"})</div>

                                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>CREATED</div>
                                  <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{new Date(o.created_at).toLocaleString()}</div>

                                  {o.delivered_at && (
                                    <>
                                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>DELIVERED</div>
                                      <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{new Date(o.delivered_at).toLocaleString()}</div>
                                    </>
                                  )}

                                  {o.expires_at && (
                                    <>
                                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>EXPIRES</div>
                                      <div style={{ color: "rgba(255,255,255,0.7)", marginBottom: "12px" }}>{new Date(o.expires_at).toLocaleString()}</div>
                                    </>
                                  )}

                                  {o.video_url && (
                                    <>
                                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>VIDEO</div>
                                      <a href={o.video_url} target="_blank" rel="noopener noreferrer" style={{
                                        color: "#818cf8", fontSize: "12px", wordBreak: "break-all",
                                      }}>{o.video_url}</a>
                                      <div style={{ marginTop: "4px", marginBottom: "12px" }} />
                                    </>
                                  )}

                                  {o.thumbnail_url && (
                                    <>
                                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>THUMBNAIL</div>
                                      <a href={o.thumbnail_url} target="_blank" rel="noopener noreferrer" style={{
                                        color: "#818cf8", fontSize: "12px", wordBreak: "break-all",
                                      }}>{o.thumbnail_url}</a>
                                      <div style={{ marginTop: "4px", marginBottom: "12px" }} />
                                    </>
                                  )}

                                  {o.admin_notes && (
                                    <>
                                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "11px", fontWeight: 600, marginBottom: "4px" }}>ADMIN NOTES</div>
                                      <div style={{ color: "#f59e0b", fontSize: "12px", marginBottom: "12px" }}>{o.admin_notes}</div>
                                    </>
                                  )}

                                  {o.status === "failed" && (
                                    <button onClick={() => requeueOrder(o)} style={{
                                      ...btnPrimary,
                                      background: "linear-gradient(135deg, #f59e0b, #d97706)",
                                      border: "1px solid rgba(245,158,11,0.3)",
                                      marginTop: "8px",
                                    }}>Requeue This Order</button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
              {filteredOrders.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>
                  No orders found
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════
            AFFILIATES TAB
        ══════════════════════════════════════════════════ */}
        {tab === "affiliates" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ marginBottom: "20px" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#f8fafc", margin: "0 0 4px", letterSpacing: "-0.3px" }}>Affiliates</h2>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", margin: 0 }}>Manage affiliate applications and performance.</p>
            </div>

            <div style={glassCard({ overflow: "hidden" })}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={tableHeaderStyle}>User</th>
                    <th style={tableHeaderStyle}>Status</th>
                    <th style={tableHeaderStyle}>Code</th>
                    <th style={tableHeaderStyle}>Clicks</th>
                    <th style={tableHeaderStyle}>Signups</th>
                    <th style={tableHeaderStyle}>Revenue</th>
                    <th style={tableHeaderStyle}>Commission</th>
                    <th style={tableHeaderStyle}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {affiliates.map(a => {
                    const statusColor = a.status === "approved" ? "green" : a.status === "pending" ? "amber" : "red";
                    return (
                      <tr key={a.id}>
                        <td style={tableCellStyle}>
                          <div>
                            <span style={{ fontWeight: 600, color: "#f8fafc", display: "block" }}>
                              {a.profiles?.full_name || "—"}
                            </span>
                            <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{a.profiles?.email}</span>
                            {a.application_note && (
                              <span style={{ display: "block", fontSize: "11px", color: "rgba(255,255,255,0.25)", marginTop: "2px", fontStyle: "italic" }}>
                                &ldquo;{a.application_note.slice(0, 80)}{a.application_note.length > 80 ? "..." : ""}&rdquo;
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={tableCellStyle}><Pill color={statusColor}>{a.status}</Pill></td>
                        <td style={tableCellStyle}>
                          <span style={{ fontFamily: "monospace", color: "#a78bfa", fontSize: "12px" }}>{a.referral_code}</span>
                        </td>
                        <td style={tableCellStyle}>{a.total_clicks || 0}</td>
                        <td style={tableCellStyle}>{a.total_signups || 0}</td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "#10b981", fontWeight: 700 }}>${(a.total_revenue || 0).toLocaleString()}</span>
                        </td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "#f59e0b", fontWeight: 700 }}>${(a.total_commission || 0).toLocaleString()}</span>
                        </td>
                        <td style={tableCellStyle}>
                          <div style={{ display: "flex", gap: "6px" }}>
                            {a.status !== "approved" && (
                              <button
                                onClick={async () => { await supabase.from("affiliates").update({ status: "approved" }).eq("id", a.id); flash(`Approved ${a.profiles?.full_name || a.referral_code}`); await loadData(); }}
                                style={{ padding: "4px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: 700, color: "#10b981", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", cursor: "pointer" }}
                              >
                                Approve
                              </button>
                            )}
                            {a.status !== "denied" && (
                              <button
                                onClick={async () => { await supabase.from("affiliates").update({ status: "denied" }).eq("id", a.id); flash(`Denied ${a.profiles?.full_name || a.referral_code}`); await loadData(); }}
                                style={{ padding: "4px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: 700, color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", cursor: "pointer" }}
                              >
                                Deny
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {affiliates.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px", color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>
                  No affiliate applications yet
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════
            CALLS TAB
        ══════════════════════════════════════════════════ */}
        {tab === "calls" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ marginBottom: "24px" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 800, color: "#f8fafc", margin: "0 0 4px", letterSpacing: "-0.3px" }}>Implementation Calls</h2>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", margin: 0 }}>Track call funnel: booking, attendance, conversion to high ticket.</p>
            </div>

            {/* Not booked */}
            <div style={{ marginBottom: "28px" }}>
              <div style={sectionTitle}>Not Booked ({notBooked.length})</div>
              <div style={glassCard({ overflow: "hidden" })}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={tableHeaderStyle}>Name</th>
                      <th style={tableHeaderStyle}>Email</th>
                      <th style={tableHeaderStyle}>Signed Up</th>
                      <th style={tableHeaderStyle}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notBooked.slice(0, 30).map(u => (
                      <tr key={u.id}>
                        <td style={tableCellStyle}>
                          <span style={{ fontWeight: 600, color: "#f8fafc" }}>
                            {u.full_name || `${u.first_name || ""} ${u.last_name || ""}`.trim() || "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>{u.email || "—"}</td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>
                          <button
                            onClick={() => updateCallStatus(u.id, "implementation_call_booked", true)}
                            style={{ ...btnGhost, fontSize: "11px", padding: "4px 12px", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.2)" }}
                          >Mark Booked</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {notBooked.length === 0 && (
                  <div style={{ textAlign: "center", padding: "30px", color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>All users have booked</div>
                )}
                {notBooked.length > 30 && (
                  <div style={{ textAlign: "center", padding: "12px", color: "rgba(255,255,255,0.3)", fontSize: "12px" }}>
                    Showing 30 of {notBooked.length} — use Users tab to search
                  </div>
                )}
              </div>
            </div>

            {/* Booked, not attended */}
            <div style={{ marginBottom: "28px" }}>
              <div style={sectionTitle}>Booked but Not Attended ({bookedNotAttended.length})</div>
              <div style={glassCard({ overflow: "hidden" })}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={tableHeaderStyle}>Name</th>
                      <th style={tableHeaderStyle}>Email</th>
                      <th style={tableHeaderStyle}>Signed Up</th>
                      <th style={tableHeaderStyle}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookedNotAttended.map(u => (
                      <tr key={u.id}>
                        <td style={tableCellStyle}>
                          <span style={{ fontWeight: 600, color: "#f8fafc" }}>
                            {u.full_name || `${u.first_name || ""} ${u.last_name || ""}`.trim() || "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>{u.email || "—"}</td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              onClick={() => updateCallStatus(u.id, "implementation_call_attended", true)}
                              style={{ ...btnGhost, fontSize: "11px", padding: "4px 12px", color: "#10b981", border: "1px solid rgba(16,185,129,0.2)" }}
                            >Mark Attended</button>
                            <button
                              onClick={() => updateCallStatus(u.id, "implementation_call_booked", false)}
                              style={{ ...btnGhost, fontSize: "11px", padding: "4px 10px", color: "rgba(255,255,255,0.3)" }}
                            >Undo Booked</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {bookedNotAttended.length === 0 && (
                  <div style={{ textAlign: "center", padding: "30px", color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>No users in this stage</div>
                )}
              </div>
            </div>

            {/* Attended, not converted */}
            <div style={{ marginBottom: "28px" }}>
              <div style={sectionTitle}>Attended but Not Converted ({attendedNotConverted.length})</div>
              <div style={glassCard({ overflow: "hidden" })}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={tableHeaderStyle}>Name</th>
                      <th style={tableHeaderStyle}>Email</th>
                      <th style={tableHeaderStyle}>Signed Up</th>
                      <th style={tableHeaderStyle}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendedNotConverted.map(u => (
                      <tr key={u.id}>
                        <td style={tableCellStyle}>
                          <span style={{ fontWeight: 600, color: "#f8fafc" }}>
                            {u.full_name || `${u.first_name || ""} ${u.last_name || ""}`.trim() || "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>{u.email || "—"}</td>
                        <td style={tableCellStyle}>
                          <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>
                            {u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}
                          </span>
                        </td>
                        <td style={tableCellStyle}>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              onClick={() => updateCallStatus(u.id, "converted_to_high_ticket", true)}
                              style={{ ...btnGhost, fontSize: "11px", padding: "4px 12px", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.2)" }}
                            >Mark Converted</button>
                            <button
                              onClick={() => updateCallStatus(u.id, "implementation_call_attended", false)}
                              style={{ ...btnGhost, fontSize: "11px", padding: "4px 10px", color: "rgba(255,255,255,0.3)" }}
                            >Undo Attended</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {attendedNotConverted.length === 0 && (
                  <div style={{ textAlign: "center", padding: "30px", color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>No users in this stage</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════
          CREDIT MODAL
      ══════════════════════════════════════════════════ */}
      {creditModal && renderModal(
        `${creditAction === "add" ? "Add" : "Remove"} Credits — ${creditModal.email}`,
        () => { setCreditModal(null); setCreditAmount(""); setCreditNote(""); },
        <div>
          <div style={{ marginBottom: "16px" }}>
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>
              Current credits: <strong style={{ color: "#a78bfa" }}>{creditModal.credits_remaining || 0}</strong>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
            <button
              onClick={() => setCreditAction("add")}
              style={{
                flex: 1, padding: "8px",
                background: creditAction === "add" ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${creditAction === "add" ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.06)"}`,
                borderRadius: "8px", color: creditAction === "add" ? "#10b981" : "rgba(255,255,255,0.5)",
                fontSize: "13px", fontWeight: 600, cursor: "pointer",
              }}
            >Add</button>
            <button
              onClick={() => setCreditAction("remove")}
              style={{
                flex: 1, padding: "8px",
                background: creditAction === "remove" ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.03)",
                border: `1px solid ${creditAction === "remove" ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.06)"}`,
                borderRadius: "8px", color: creditAction === "remove" ? "#ef4444" : "rgba(255,255,255,0.5)",
                fontSize: "13px", fontWeight: 600, cursor: "pointer",
              }}
            >Remove</button>
          </div>
          <div style={{ marginBottom: "12px" }}>
            <label style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", marginBottom: "4px", display: "block" }}>Amount</label>
            <input
              type="number"
              min="1"
              value={creditAmount}
              onChange={e => setCreditAmount(e.target.value)}
              placeholder="Number of credits"
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", marginBottom: "4px", display: "block" }}>Note (optional)</label>
            <input
              value={creditNote}
              onChange={e => setCreditNote(e.target.value)}
              placeholder="Reason for adjustment"
              style={inputStyle}
            />
          </div>
          <button onClick={handleCreditChange} style={{
            ...btnPrimary,
            width: "100%",
            background: creditAction === "add"
              ? "linear-gradient(135deg, #10b981, #059669)"
              : "linear-gradient(135deg, #ef4444, #dc2626)",
            border: creditAction === "add"
              ? "1px solid rgba(16,185,129,0.3)"
              : "1px solid rgba(239,68,68,0.3)",
          }}>
            {creditAction === "add" ? "Add" : "Remove"} Credits
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════
          ROLE MODAL
      ══════════════════════════════════════════════════ */}
      {roleModal && renderModal(
        `Change Role — ${roleModal.email}`,
        () => { setRoleModal(null); setNewRole(""); },
        <div>
          <div style={{ marginBottom: "16px" }}>
            <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", marginBottom: "8px" }}>
              Current role: <strong style={{ color: "#a78bfa" }}>{roleModal.role || "user"}</strong>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              {["user", "admin"].map(r => (
                <button
                  key={r}
                  onClick={() => setNewRole(r)}
                  style={{
                    flex: 1, padding: "10px",
                    background: newRole === r ? "rgba(124,58,237,0.15)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${newRole === r ? "rgba(124,58,237,0.3)" : "rgba(255,255,255,0.06)"}`,
                    borderRadius: "8px",
                    color: newRole === r ? "#a78bfa" : "rgba(255,255,255,0.5)",
                    fontSize: "13px", fontWeight: 600, cursor: "pointer",
                  }}
                >{r.charAt(0).toUpperCase() + r.slice(1)}</button>
              ))}
            </div>
          </div>
          <button onClick={handleRoleChange} style={{ ...btnPrimary, width: "100%" }}>
            Update Role
          </button>
        </div>
      )}
    </div>
  );
}
