"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

const statusConfig: Record<string, { color: string; label: string; bg: string; dot: string }> = {
  delivered:     { color: "#10b981", label: "Ready to Download", bg: "rgba(16,185,129,0.08)",  dot: "#10b981" },
  completed:     { color: "#10b981", label: "Ready to Download", bg: "rgba(16,185,129,0.08)",  dot: "#10b981" },
  not_satisfied: { color: "#f97316", label: "Dispute Submitted", bg: "rgba(249,115,22,0.08)",  dot: "#f97316" },
  processing:    { color: "#7C3AED", label: "Generating Video",  bg: "rgba(124,58,237,0.08)",  dot: "#7C3AED" },
  queued:        { color: "#475569", label: "Queued",            bg: "rgba(71,85,105,0.08)",   dot: "#475569" },
  failed:        { color: "#ef4444", label: "Contact Support",   bg: "rgba(239,68,68,0.08)",   dot: "#ef4444" },
};

export default function VideosPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [disputeOrder, setDisputeOrder] = useState<any>(null);
  const [disputeNotes, setDisputeNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState<"all" | "delivered" | "processing">("all");
  const supabase = createClient();

  useEffect(() => {
    const f = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (data) setOrders(data);
      setLoading(false);
    };
    f();
  }, []);

  const submitDispute = async (order: any) => {
    if (!disputeNotes.trim()) return;
    setSubmitting(true);
    await supabase.from("orders").update({
      status: "not_satisfied",
      revision_notes: disputeNotes.trim(),
    }).eq("id", order.id);
    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: "not_satisfied", revision_notes: disputeNotes.trim() } : o));
    setDisputeOrder(null);
    setDisputeNotes("");
    setSubmitting(false);
  };

  const filtered = orders.filter(o => {
    if (filter === "delivered") return ["delivered","completed","not_satisfied"].includes(o.status);
    if (filter === "processing") return ["queued","processing"].includes(o.status);
    return true;
  });

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "50vh" }}>
      <div style={{ width: "32px", height: "32px", border: "2px solid rgba(124,58,237,0.3)", borderTopColor: "#7C3AED", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );

  return (
    <div style={{ color: "#e2e8f0" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "28px", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ fontSize: "26px", fontWeight: 800, color: "#f8fafc", margin: "0 0 4px", letterSpacing: "-0.5px" }}>My Videos</h1>
          <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>{orders.length} video{orders.length !== 1 ? "s" : ""} total</p>
        </div>

        <div style={{ display: "flex", gap: "4px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(124,58,237,0.12)", borderRadius: "10px", padding: "4px" }}>
          {([["all", "All"], ["delivered", "Delivered"], ["processing", "In Progress"]] as const).map(([val, lbl]) => (
            <button key={val} onClick={() => setFilter(val)} style={{
              padding: "6px 14px", borderRadius: "7px", border: "none",
              background: filter === val ? "rgba(124,58,237,0.2)" : "transparent",
              color: filter === val ? "#a78bfa" : "#64748b",
              fontSize: "13px", fontWeight: filter === val ? 700 : 500,
              cursor: "pointer", transition: "all 0.15s",
            }}>{lbl}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "60px 24px",
          background: "rgba(255,255,255,0.02)", border: "1px solid rgba(124,58,237,0.1)",
          borderRadius: "16px",
        }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>🎬</div>
          <div style={{ fontSize: "18px", fontWeight: 700, color: "#cbd5e1", marginBottom: "8px" }}>No videos here yet</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {filtered.map((order: any) => {
            const s = statusConfig[order.status] || { color: "#475569", label: order.status, bg: "rgba(71,85,105,0.08)", dot: "#475569" };
            const isDelivered = ["delivered", "completed"].includes(order.status);
            const isExpanded = expandedOrder === order.id;
            const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
            const expiresAt = order.expires_at ? new Date(order.expires_at) : null;
            const daysLeft = expiresAt ? Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
            const expired = daysLeft !== null && daysLeft <= 0;

            return (
              <div key={order.id} style={{
                background: "rgba(255,255,255,0.025)",
                border: isExpanded ? "1px solid rgba(124,58,237,0.2)" : "1px solid rgba(124,58,237,0.08)",
                borderRadius: "14px", overflow: "hidden",
                transition: "border-color 0.2s",
              }}>
                <div
                  style={{
                    padding: "18px 22px", display: "flex", alignItems: "center", gap: "16px",
                    cursor: "pointer",
                  }}
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                >
                  <div style={{
                    width: "8px", height: "8px", borderRadius: "50%",
                    background: s.dot, flexShrink: 0,
                    boxShadow: `0 0 ${isDelivered ? "8px" : "4px"} ${s.dot}`,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: "15px", fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {order.topic}
                    </div>
                    <div style={{ fontSize: "12px", color: "#475569", marginTop: "2px" }}>
                      {order.order_number} · Ordered {date}
                    </div>
                  </div>
                  <div style={{
                    padding: "5px 13px", borderRadius: "20px",
                    background: s.bg, border: `1px solid ${s.color}30`,
                    fontSize: "12px", fontWeight: 600, color: s.color,
                    whiteSpace: "nowrap", flexShrink: 0,
                  }}>{s.label}</div>
                  {daysLeft !== null && !expired && daysLeft <= 3 && (
                    <div style={{
                      padding: "4px 10px", borderRadius: "6px",
                      background: daysLeft <= 1 ? "rgba(239,68,68,0.1)" : "rgba(249,115,22,0.1)",
                      border: `1px solid ${daysLeft <= 1 ? "rgba(239,68,68,0.25)" : "rgba(249,115,22,0.25)"}`,
                      fontSize: "11px", fontWeight: 600,
                      color: daysLeft <= 1 ? "#f87171" : "#fb923c",
                      whiteSpace: "nowrap", flexShrink: 0,
                    }}>{daysLeft <= 0 ? "Expires today!" : `${daysLeft}d left`}</div>
                  )}
                  <div style={{
                    fontSize: "12px", color: "#475569",
                    transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s", flexShrink: 0,
                  }}>▼</div>
                </div>

                {isExpanded && (
                  <div style={{
                    padding: "0 22px 22px",
                    borderTop: "1px solid rgba(124,58,237,0.08)",
                    paddingTop: "20px",
                  }}>
                    {!isDelivered && order.status !== "not_satisfied" && order.status !== "failed" && (
                      <div style={{
                        padding: "16px 20px",
                        background: "rgba(124,58,237,0.06)",
                        border: "1px solid rgba(124,58,237,0.12)",
                        borderRadius: "12px",
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <div style={{
                            width: "20px", height: "20px", border: "2px solid rgba(124,58,237,0.3)",
                            borderTopColor: "#7C3AED", borderRadius: "50%",
                            animation: "spin 0.8s linear infinite", flexShrink: 0,
                          }} />
                          <div>
                            <div style={{ fontSize: "14px", fontWeight: 600, color: "#e2e8f0" }}>
                              {order.status === "queued" ? "Your video is in the queue" : "Generating your video now..."}
                            </div>
                            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
                              {order.status === "queued" ? "We'll start generating it shortly." : "This typically takes 8-12 minutes."}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {isDelivered && !expired && (
                      <div>
                        {daysLeft !== null && daysLeft > 0 && (
                          <div style={{
                            marginBottom: "16px", padding: "10px 14px",
                            background: daysLeft <= 1 ? "rgba(239,68,68,0.08)" : daysLeft <= 3 ? "rgba(249,115,22,0.08)" : "rgba(255,255,255,0.04)",
                            border: `1px solid ${daysLeft <= 1 ? "rgba(239,68,68,0.2)" : daysLeft <= 3 ? "rgba(249,115,22,0.2)" : "rgba(255,255,255,0.06)"}`,
                            borderRadius: "8px", fontSize: "13px",
                            color: daysLeft <= 1 ? "#f87171" : daysLeft <= 3 ? "#fb923c" : "#64748b",
                          }}>
                            {daysLeft <= 0 ? "Files expire today — download now!" : daysLeft === 1 ? "Files expire tomorrow — download now!" : `Files available for ${daysLeft} more days`}
                          </div>
                        )}

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "20px" }}>
                          {order.video_url && (
                            <a href={order.video_url} target="_blank" rel="noopener noreferrer" style={{
                              display: "flex", alignItems: "center", gap: "8px",
                              padding: "10px 18px",
                              background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)",
                              borderRadius: "10px", fontSize: "13px", fontWeight: 700,
                              color: "#10b981", textDecoration: "none",
                              boxShadow: "0 2px 8px rgba(16,185,129,0.15)",
                            }}>
                              Download Video (MP4)
                            </a>
                          )}
                          {order.thumbnail_url && (
                            <a href={order.thumbnail_url} target="_blank" rel="noopener noreferrer" style={{
                              display: "flex", alignItems: "center", gap: "8px",
                              padding: "10px 18px",
                              background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.25)",
                              borderRadius: "10px", fontSize: "13px", fontWeight: 700,
                              color: "#a78bfa", textDecoration: "none",
                            }}>
                              Thumbnail (PNG)
                            </a>
                          )}
                        </div>

                        {order.status !== "not_satisfied" && (
                          <div style={{ borderTop: "1px solid rgba(124,58,237,0.08)", paddingTop: "16px" }}>
                            <button
                              onClick={() => setDisputeOrder(order)}
                              style={{
                                background: "none", border: "none", padding: 0,
                                fontSize: "12px", color: "#475569", cursor: "pointer",
                                textDecoration: "underline", textUnderlineOffset: "3px",
                              }}
                            >
                              Not satisfied with this video?
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isDelivered && expired && (
                      <div style={{
                        padding: "16px", background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.07)", borderRadius: "10px",
                        display: "flex", alignItems: "center", gap: "10px",
                      }}>
                        <span style={{ fontSize: "13px", color: "#64748b" }}>Files have expired — your order history is preserved</span>
                      </div>
                    )}

                    {order.status === "not_satisfied" && (
                      <div style={{
                        padding: "16px 20px",
                        background: "rgba(249,115,22,0.07)",
                        border: "1px solid rgba(249,115,22,0.2)",
                        borderRadius: "12px",
                      }}>
                        <div style={{ fontSize: "14px", fontWeight: 700, color: "#fb923c", marginBottom: "6px" }}>Dispute submitted</div>
                        <div style={{ fontSize: "13px", color: "#94a3b8", lineHeight: 1.6 }}>
                          We're reviewing your feedback. We'll respond within 24 hours. If approved, you'll receive 1 credit back.
                        </div>
                        {order.revision_notes && (
                          <div style={{ marginTop: "10px", fontSize: "12px", color: "#64748b", fontStyle: "italic" }}>"{order.revision_notes}"</div>
                        )}
                      </div>
                    )}

                    {order.status === "failed" && (
                      <div style={{
                        padding: "16px 20px",
                        background: "rgba(239,68,68,0.07)",
                        border: "1px solid rgba(239,68,68,0.2)",
                        borderRadius: "12px",
                      }}>
                        <div style={{ fontSize: "14px", fontWeight: 700, color: "#f87171", marginBottom: "6px" }}>There was an issue with this order</div>
                        <div style={{ fontSize: "13px", color: "#94a3b8" }}>
                          Please contact us at{" "}
                          <a href="mailto:support@videvo.io" style={{ color: "#7C3AED" }}>support@videvo.io</a>
                          {" "}and we'll sort this out.
                        </div>
                      </div>
                    )}

                    {order.team_notes && (
                      <div style={{
                        marginTop: "12px", padding: "14px 16px",
                        background: "rgba(124,58,237,0.07)",
                        border: "1px solid rgba(124,58,237,0.15)",
                        borderRadius: "10px",
                      }}>
                        <div style={{ fontSize: "11px", fontWeight: 700, color: "#a78bfa", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>Message from Videvo</div>
                        <div style={{ fontSize: "13px", color: "#cbd5e1", lineHeight: 1.6 }}>{order.team_notes}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Dispute modal */}
      {disputeOrder && (
        <div style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 50, padding: "24px",
        }}>
          <div style={{
            background: "#111118", border: "1px solid rgba(124,58,237,0.15)",
            borderRadius: "18px", width: "100%", maxWidth: "480px", padding: "28px",
          }}>
            <div style={{ fontSize: "18px", fontWeight: 800, color: "#f8fafc", marginBottom: "4px", letterSpacing: "-0.3px" }}>
              Report an issue
            </div>
            <div style={{ fontSize: "13px", color: "#475569", marginBottom: "20px" }}>{disputeOrder.order_number}</div>

            <div style={{ fontSize: "14px", color: "#94a3b8", lineHeight: 1.7, marginBottom: "20px" }}>
              Tell us what went wrong and we'll review your case within 24 hours. If the video doesn't meet quality standards, you'll receive 1 credit back.
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "8px" }}>
                What's the issue? <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <textarea
                value={disputeNotes}
                onChange={(e) => setDisputeNotes(e.target.value)}
                placeholder="e.g. The topic was wrong, the quality was poor, the voice didn't match..."
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(124,58,237,0.15)",
                  borderRadius: "10px", padding: "12px 14px",
                  fontSize: "14px", color: "#e2e8f0", resize: "none", height: "110px",
                  outline: "none", lineHeight: 1.6,
                }}
              />
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => { setDisputeOrder(null); setDisputeNotes(""); }}
                style={{
                  flex: 1, padding: "11px",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(124,58,237,0.15)",
                  borderRadius: "10px", fontSize: "14px", fontWeight: 600, color: "#94a3b8",
                  cursor: "pointer",
                }}
              >Cancel</button>
              <button
                onClick={() => submitDispute(disputeOrder)}
                disabled={submitting || !disputeNotes.trim()}
                style={{
                  flex: 2, padding: "11px",
                  background: submitting || !disputeNotes.trim() ? "rgba(249,115,22,0.3)" : "rgba(249,115,22,0.85)",
                  border: "none", borderRadius: "10px",
                  fontSize: "14px", fontWeight: 700, color: "#fff",
                  cursor: submitting || !disputeNotes.trim() ? "not-allowed" : "pointer",
                }}
              >
                {submitting ? "Submitting..." : "Submit Dispute"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
