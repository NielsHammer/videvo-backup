"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

const statusConfig: Record<string, { color: string; label: string; bg: string; dot: string }> = {
  delivered:     { color: "text-emerald-400", label: "Ready to Download", bg: "bg-emerald-500/10",  dot: "bg-emerald-400" },
  completed:     { color: "text-emerald-400", label: "Ready to Download", bg: "bg-emerald-500/10",  dot: "bg-emerald-400" },
  not_satisfied: { color: "text-orange-400",  label: "Dispute Submitted", bg: "bg-orange-500/10",   dot: "bg-orange-400" },
  processing:    { color: "text-violet-400",  label: "Generating Video",  bg: "bg-violet-500/10",   dot: "bg-violet-400" },
  queued:        { color: "text-zinc-300",    label: "Queued",            bg: "bg-zinc-500/10",     dot: "bg-zinc-400" },
  failed:        { color: "text-red-400",     label: "Contact Support",   bg: "bg-red-500/10",     dot: "bg-red-400" },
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
    <div className="flex items-center justify-center h-[50vh]">
      <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  const filters = [
    { value: "all" as const, label: "All" },
    { value: "delivered" as const, label: "Delivered" },
    { value: "processing" as const, label: "In Progress" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-7 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Videos</h1>
          <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,.5)" }}>
            {orders.length} video{orders.length !== 1 ? "s" : ""} total
          </p>
        </div>

        <div className="flex gap-0.5 bg-white/[0.03] border border-white/[0.06] rounded-lg p-1">
          {filters.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-3.5 py-1.5 rounded-md text-[13px] font-medium transition-colors cursor-pointer ${
                filter === value
                  ? "bg-violet-500/15 text-violet-400"
                  : "hover:text-white/70"
              }`}
              style={filter !== value ? { color: "rgba(255,255,255,.5)" } : {}}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white/[0.02] border border-white/[0.06] rounded-xl">
          <p className="text-lg font-semibold text-white mb-1">No videos here yet</p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,.5)" }}>Your generated videos will appear here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((order: any) => {
            const s = statusConfig[order.status] || {
              color: "text-zinc-300",
              label: order.status,
              bg: "bg-zinc-500/10",
              dot: "bg-zinc-400",
            };
            const isDelivered = ["delivered", "completed"].includes(order.status);
            const isExpanded = expandedOrder === order.id;
            const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
            const expiresAt = order.expires_at ? new Date(order.expires_at) : null;
            const daysLeft = expiresAt ? Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
            const expired = daysLeft !== null && daysLeft <= 0;

            return (
              <div
                key={order.id}
                className={`bg-white/[0.025] rounded-xl border transition-colors overflow-hidden ${
                  isExpanded ? "border-violet-500/20" : "border-white/[0.06]"
                }`}
              >
                {/* Row header */}
                <button
                  className="w-full px-5 py-4 flex items-center gap-4 cursor-pointer text-left"
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${s.dot}`}
                    style={{ boxShadow: `0 0 ${isDelivered ? "8px" : "4px"} currentColor` }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-semibold text-white/90 truncate">
                      {order.topic}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,.45)" }}>
                      {order.order_number} -- Ordered {date}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 border ${s.bg} ${s.color} border-current/20`}>
                    {s.label}
                  </span>
                  {daysLeft !== null && !expired && daysLeft <= 3 && (
                    <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold shrink-0 ${
                      daysLeft <= 1
                        ? "bg-red-500/10 border border-red-500/20 text-red-400"
                        : "bg-orange-500/10 border border-orange-500/20 text-orange-400"
                    }`}>
                      {daysLeft <= 0 ? "Expires today" : `${daysLeft}d left`}
                    </span>
                  )}
                  <span className={`text-xs shrink-0 transition-transform ${isExpanded ? "rotate-180" : ""}`} style={{ color: "rgba(255,255,255,.45)" }}>
                    &#9660;
                  </span>
                </button>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-4 border-t border-white/[0.06]">
                    {/* In progress state */}
                    {!isDelivered && order.status !== "not_satisfied" && order.status !== "failed" && (
                      <div className="p-4 bg-violet-500/[0.06] border border-violet-500/10 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-white/90">
                              {order.status === "queued" ? "Your video is in the queue" : "Generating your video now..."}
                            </p>
                            <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,.5)" }}>
                              {order.status === "queued" ? "We'll start generating it shortly." : "This typically takes 8-12 minutes."}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Delivered state */}
                    {isDelivered && !expired && (
                      <div>
                        {daysLeft !== null && daysLeft > 0 && (
                          <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-[13px] border ${
                            daysLeft <= 1
                              ? "bg-red-500/[0.06] border-red-500/15 text-red-400"
                              : daysLeft <= 3
                              ? "bg-orange-500/[0.06] border-orange-500/15 text-orange-400"
                              : "bg-white/[0.03] border-white/[0.06]"
                          }`} style={daysLeft > 3 ? { color: "rgba(255,255,255,.5)" } : {}}>
                            {daysLeft <= 0 ? "Files expire today -- download now" : daysLeft === 1 ? "Files expire tomorrow -- download now" : `Files available for ${daysLeft} more days`}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2.5 mb-5">
                          {order.video_url && (
                            <a
                              href={order.video_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[13px] font-semibold text-emerald-400 no-underline hover:bg-emerald-500/15 transition-colors"
                            >
                              Download Video (MP4)
                            </a>
                          )}
                          {order.thumbnail_url && (
                            <a
                              href={order.thumbnail_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-500/10 border border-violet-500/20 rounded-lg text-[13px] font-semibold text-violet-400 no-underline hover:bg-violet-500/15 transition-colors"
                            >
                              Thumbnail (PNG)
                            </a>
                          )}
                        </div>

                        {order.status !== "not_satisfied" && (
                          <div className="border-t border-white/[0.06] pt-4">
                            <button
                              onClick={() => setDisputeOrder(order)}
                              className="text-xs underline underline-offset-2 hover:text-white/60 transition-colors cursor-pointer bg-transparent border-none p-0"
                              style={{ color: "rgba(255,255,255,.45)" }}
                            >
                              Not satisfied with this video?
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Expired state */}
                    {isDelivered && expired && (
                      <div className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-lg">
                        <p className="text-[13px]" style={{ color: "rgba(255,255,255,.5)" }}>Files have expired -- your order history is preserved</p>
                      </div>
                    )}

                    {/* Dispute submitted */}
                    {order.status === "not_satisfied" && (
                      <div className="p-4 bg-orange-500/[0.06] border border-orange-500/15 rounded-lg">
                        <p className="text-sm font-semibold text-orange-400 mb-1">Dispute submitted</p>
                        <p className="text-[13px] leading-relaxed" style={{ color: "rgba(255,255,255,.6)" }}>
                          We are reviewing your feedback. We will respond within 24 hours. If approved, you will receive 1 video credit back.
                        </p>
                        {order.revision_notes && (
                          <p className="mt-2.5 text-xs italic" style={{ color: "rgba(255,255,255,.45)" }}>&quot;{order.revision_notes}&quot;</p>
                        )}
                      </div>
                    )}

                    {/* Failed state */}
                    {order.status === "failed" && (
                      <div className="p-4 bg-red-500/[0.06] border border-red-500/15 rounded-lg">
                        <p className="text-sm font-semibold text-red-400 mb-1">There was an issue with this order</p>
                        <p className="text-[13px]" style={{ color: "rgba(255,255,255,.6)" }}>
                          Please contact us at{" "}
                          <a href="mailto:support@videvo.io" className="text-violet-400 hover:text-violet-300 transition-colors">support@videvo.io</a>
                          {" "}and we will sort this out.
                        </p>
                      </div>
                    )}

                    {/* Team notes */}
                    {order.team_notes && (
                      <div className="mt-3 p-3.5 bg-violet-500/[0.06] border border-violet-500/10 rounded-lg">
                        <p className="text-[11px] font-bold text-violet-400 uppercase tracking-wider mb-1.5">Message from Videvo</p>
                        <p className="text-[13px] leading-relaxed" style={{ color: "rgba(255,255,255,.7)" }}>{order.team_notes}</p>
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <div className="bg-[#111118] border border-white/[0.08] rounded-2xl w-full max-w-md p-7">
            <h2 className="text-lg font-bold text-white mb-1 tracking-tight">Report an issue</h2>
            <p className="text-[13px] mb-5" style={{ color: "rgba(255,255,255,.5)" }}>{disputeOrder.order_number}</p>

            <p className="text-sm leading-relaxed mb-5" style={{ color: "rgba(255,255,255,.6)" }}>
              Tell us what went wrong and we will review your case within 24 hours. If the video does not meet quality standards, you will receive 1 credit back.
            </p>

            <div className="mb-5">
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-2" style={{ color: "rgba(255,255,255,.5)" }}>
                What is the issue? <span className="text-red-400">*</span>
              </label>
              <textarea
                value={disputeNotes}
                onChange={(e) => setDisputeNotes(e.target.value)}
                placeholder="e.g. The topic was wrong, the quality was poor, the voice didn't match..."
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-3.5 py-3 text-sm text-white/90 resize-none h-28 outline-none focus:border-violet-500/40 transition-colors"
                style={{ color: "rgba(255,255,255,.85)" }}
              />
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => { setDisputeOrder(null); setDisputeNotes(""); }}
                className="flex-1 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm font-semibold cursor-pointer hover:bg-white/[0.06] transition-colors"
                style={{ color: "rgba(255,255,255,.6)" }}
              >
                Cancel
              </button>
              <button
                onClick={() => submitDispute(disputeOrder)}
                disabled={submitting || !disputeNotes.trim()}
                className="flex-[2] py-2.5 rounded-lg text-sm font-bold text-white border-none cursor-pointer transition-colors disabled:cursor-not-allowed bg-orange-500 hover:bg-orange-600 disabled:opacity-40"
              >
                {submitting ? "Submitting..." : "Submit Dispute"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
