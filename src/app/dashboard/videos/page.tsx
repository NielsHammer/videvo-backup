"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

const statusConfig: Record<string, { label: string; color: string; dot: string }> = {
  delivered:     { label: "Ready",      color: "text-emerald-400", dot: "bg-emerald-400" },
  completed:     { label: "Ready",      color: "text-emerald-400", dot: "bg-emerald-400" },
  processing:    { label: "Generating", color: "text-violet-400",  dot: "bg-violet-400"  },
  queued:        { label: "Queued",     color: "text-zinc-300",    dot: "bg-zinc-400"    },
  not_satisfied: { label: "In Review",  color: "text-orange-400",  dot: "bg-orange-400"  },
  failed:        { label: "Failed",     color: "text-red-400",     dot: "bg-red-400"     },
};

function VideoCard({ order, onClick }: { order: any; onClick: () => void }) {
  const s = statusConfig[order.status] || { label: order.status, color: "text-zinc-300", dot: "bg-zinc-400" };
  const isReady = ["delivered", "completed"].includes(order.status);
  const isProcessing = ["queued", "processing"].includes(order.status);
  const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <button
      onClick={onClick}
      className="group relative rounded-xl overflow-hidden text-left transition-all duration-200 cursor-pointer"
      style={{
        background: "rgba(14,14,20,.75)",
        border: "1px solid rgba(255,255,255,.06)",
      }}
    >
      {/* Thumbnail / preview area */}
      <div className="relative aspect-video w-full overflow-hidden" style={{ background: "rgba(0,0,0,.3)" }}>
        {isReady && order.thumbnail_url ? (
          <img
            src={order.thumbnail_url}
            alt={order.topic}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : isProcessing ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="w-10 h-10 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
            <span className="text-[12px] font-semibold text-violet-400">{order.status === "queued" ? "In Queue" : "Generating..."}</span>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="text-white/10">
              <rect x="4" y="8" width="32" height="24" rx="4" stroke="currentColor" strokeWidth="1.5" />
              <path d="M17 14l8 6-8 6V14z" fill="currentColor" />
            </svg>
          </div>
        )}

        {/* Play overlay for delivered */}
        {isReady && order.video_url && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200" style={{ background: "rgba(0,0,0,.4)" }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "rgba(139,92,246,.9)", boxShadow: "0 0 20px rgba(139,92,246,.4)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="8 5 20 12 8 19 8 5" /></svg>
            </div>
          </div>
        )}

        {/* Status badge */}
        <div className="absolute top-2.5 left-2.5">
          <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${s.color}`} style={{ background: "rgba(0,0,0,.6)", backdropFilter: "blur(4px)" }}>
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {s.label}
          </span>
        </div>
      </div>

      {/* Info */}
      <div className="px-4 py-3">
        <p className="text-[14px] font-semibold text-white/90 truncate leading-tight">{order.topic}</p>
        <p className="text-[11px] mt-1 text-white/35">{date} · {order.order_number || "—"}</p>
      </div>

      {/* Hover glow */}
      <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ boxShadow: "inset 0 0 0 1px rgba(139,92,246,.2), 0 0 20px -4px rgba(139,92,246,.1)" }} />
    </button>
  );
}

function VideoDetail({ order, onClose }: { order: any; onClose: () => void }) {
  const [showGuide, setShowGuide] = useState(false);
  const [disputeMode, setDisputeMode] = useState(false);
  const [disputeNotes, setDisputeNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();

  const isReady = ["delivered", "completed"].includes(order.status);
  const isProcessing = ["queued", "processing"].includes(order.status);
  const expiresAt = order.expires_at ? new Date(order.expires_at) : null;
  const daysLeft = expiresAt ? Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
  const expired = daysLeft !== null && daysLeft <= 0;
  const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  // Build the upload guide URL from video_url base
  const baseUrl = order.video_url ? order.video_url.replace("/final.mp4", "") : null;
  const guideUrl = baseUrl ? `${baseUrl}/upload-guide.html` : null;
  const subtitlesUrl = baseUrl ? `${baseUrl}/subtitles.ass` : null;

  const submitDispute = async () => {
    if (!disputeNotes.trim()) return;
    setSubmitting(true);
    await supabase.from("orders").update({ status: "not_satisfied", revision_notes: disputeNotes.trim() }).eq("id", order.id);
    order.status = "not_satisfied";
    order.revision_notes = disputeNotes.trim();
    setDisputeMode(false);
    setDisputeNotes("");
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,.85)", backdropFilter: "blur(8px)" }} />

      {/* Content */}
      <div className="relative z-10 flex flex-col w-full h-full overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4" style={{ background: "rgba(10,10,15,.9)", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={onClose} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white/80 hover:bg-white/[0.05] transition-all cursor-pointer bg-transparent border-none">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 4L6 9l6 5" /></svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-[16px] font-bold text-white truncate">{order.topic}</h1>
              <p className="text-[11px] text-white/40">{order.order_number} · {date}</p>
            </div>
          </div>
          {isReady && !expired && daysLeft !== null && (
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${daysLeft <= 1 ? "text-red-400 bg-red-500/10 border border-red-500/15" : daysLeft <= 3 ? "text-orange-400 bg-orange-500/10 border border-orange-500/15" : "text-white/50 bg-white/[0.03] border border-white/[0.06]"}`}>
              {daysLeft <= 0 ? "Expires today" : `${daysLeft} day${daysLeft !== 1 ? "s" : ""} left`}
            </span>
          )}
        </div>

        <div className="flex-1 max-w-[1100px] mx-auto w-full px-6 py-8">
          {/* ═══ PROCESSING STATE ═══ */}
          {isProcessing && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mb-6" />
              <h2 className="text-xl font-bold text-white mb-2">{order.status === "queued" ? "Your video is in the queue" : "Generating your video..."}</h2>
              <p className="text-[14px] text-white/50 max-w-md">{order.status === "queued" ? "We'll start generating it shortly. This page updates automatically." : "This typically takes 8-15 minutes. You can close this and come back."}</p>
            </div>
          )}

          {/* ═══ DELIVERED STATE ═══ */}
          {isReady && !expired && (
            <>
              {/* Video Player */}
              {order.video_url && (
                <div className="rounded-xl overflow-hidden mb-6" style={{ background: "rgba(0,0,0,.5)", border: "1px solid rgba(255,255,255,.06)" }}>
                  <video
                    controls
                    preload="metadata"
                    poster={order.thumbnail_url || undefined}
                    className="w-full aspect-video"
                    style={{ background: "#000" }}
                  >
                    <source src={order.video_url} type="video/mp4" />
                  </video>
                </div>
              )}

              {/* Action cards grid */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {/* Download Video */}
                {order.video_url && (
                  <a
                    href={order.video_url}
                    download
                    className="group glass-card p-5 flex flex-col items-center gap-3 text-center no-underline transition-all duration-200 hover:border-emerald-500/20"
                    style={{ borderColor: "rgba(255,255,255,.06)" }}
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(16,185,129,.1)", border: "1px solid rgba(16,185,129,.15)" }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-emerald-400">Download Video</p>
                      <p className="text-[11px] text-white/35 mt-0.5">MP4 · 1080p</p>
                    </div>
                  </a>
                )}

                {/* Download Thumbnail */}
                {order.thumbnail_url && (
                  <a
                    href={order.thumbnail_url}
                    download
                    className="group glass-card p-5 flex flex-col items-center gap-3 text-center no-underline transition-all duration-200 hover:border-violet-500/20"
                    style={{ borderColor: "rgba(255,255,255,.06)" }}
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,.1)", border: "1px solid rgba(139,92,246,.15)" }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-violet-400">Thumbnail</p>
                      <p className="text-[11px] text-white/35 mt-0.5">PNG · YouTube Ready</p>
                    </div>
                  </a>
                )}

                {/* Upload Guide */}
                {guideUrl && (
                  <button
                    onClick={() => setShowGuide(!showGuide)}
                    className="group glass-card p-5 flex flex-col items-center gap-3 text-center cursor-pointer transition-all duration-200 hover:border-amber-500/20"
                    style={{ borderColor: showGuide ? "rgba(245,158,11,.2)" : "rgba(255,255,255,.06)", background: showGuide ? "rgba(245,158,11,.03)" : undefined }}
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(245,158,11,.1)", border: "1px solid rgba(245,158,11,.15)" }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-amber-400">Upload Guide</p>
                      <p className="text-[11px] text-white/35 mt-0.5">Title · Description · Tags</p>
                    </div>
                  </button>
                )}
              </div>

              {/* Upload Guide Embed */}
              {showGuide && guideUrl && (
                <div className="mb-6 rounded-xl overflow-hidden" style={{ border: "1px solid rgba(245,158,11,.15)" }}>
                  <div className="flex items-center justify-between px-4 py-2.5" style={{ background: "rgba(245,158,11,.06)", borderBottom: "1px solid rgba(245,158,11,.1)" }}>
                    <span className="text-[12px] font-bold text-amber-400 uppercase tracking-wider">Upload Guide</span>
                    <a href={guideUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] font-medium text-white/40 hover:text-white/60 transition-colors no-underline">Open in new tab ↗</a>
                  </div>
                  <iframe
                    src={guideUrl}
                    className="w-full border-none"
                    style={{ height: "500px", background: "white" }}
                    title="Upload Guide"
                  />
                </div>
              )}

              {/* Thumbnail preview */}
              {order.thumbnail_url && (
                <div className="mb-6">
                  <h3 className="text-[12px] font-bold text-white/50 uppercase tracking-wider mb-3">Thumbnail Preview</h3>
                  <div className="rounded-xl overflow-hidden inline-block" style={{ border: "1px solid rgba(255,255,255,.06)", maxWidth: "480px" }}>
                    <img src={order.thumbnail_url} alt="Thumbnail" className="w-full" />
                  </div>
                </div>
              )}

              {/* Extra downloads */}
              {subtitlesUrl && (
                <div className="mb-6">
                  <h3 className="text-[12px] font-bold text-white/50 uppercase tracking-wider mb-3">Additional Files</h3>
                  <a href={subtitlesUrl} download className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12px] font-medium text-white/60 no-underline transition-all hover:text-white/80" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                    Subtitles (ASS)
                  </a>
                </div>
              )}

              {/* Dispute section */}
              {order.status === "not_satisfied" ? (
                <div className="p-4 rounded-lg" style={{ background: "rgba(249,115,22,.04)", border: "1px solid rgba(249,115,22,.12)" }}>
                  <p className="text-[13px] font-semibold text-orange-400 mb-1">Dispute submitted</p>
                  <p className="text-[13px] text-white/55">We&apos;re reviewing your feedback. We&apos;ll respond within 24 hours.</p>
                  {order.revision_notes && <p className="mt-2 text-[12px] text-white/40 italic">&quot;{order.revision_notes}&quot;</p>}
                </div>
              ) : !disputeMode ? (
                <button onClick={() => setDisputeMode(true)} className="text-[12px] text-white/30 hover:text-white/50 transition-colors cursor-pointer bg-transparent border-none underline underline-offset-2">Not satisfied with this video?</button>
              ) : (
                <div className="p-5 rounded-xl" style={{ background: "rgba(14,14,20,.8)", border: "1px solid rgba(255,255,255,.06)" }}>
                  <h3 className="text-[14px] font-bold text-white mb-3">Report an issue</h3>
                  <textarea
                    value={disputeNotes}
                    onChange={(e) => setDisputeNotes(e.target.value)}
                    placeholder="Tell us what went wrong..."
                    className="w-full px-3.5 py-3 rounded-lg text-[13px] text-white/90 placeholder-white/25 resize-none h-24 outline-none transition-all mb-3"
                    style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }}
                  />
                  <div className="flex gap-2.5">
                    <button onClick={() => setDisputeMode(false)} className="px-4 py-2 rounded-lg text-[13px] font-medium text-white/50 cursor-pointer transition-colors hover:text-white/70 bg-transparent" style={{ border: "1px solid rgba(255,255,255,.06)" }}>Cancel</button>
                    <button onClick={submitDispute} disabled={submitting || !disputeNotes.trim()} className="px-5 py-2 rounded-lg text-[13px] font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-40 cursor-pointer transition-colors border-none disabled:cursor-not-allowed">{submitting ? "Submitting..." : "Submit"}</button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ═══ EXPIRED ═══ */}
          {isReady && expired && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Files have expired</h2>
              <p className="text-[14px] text-white/45">Your order history is preserved but the files are no longer available for download.</p>
            </div>
          )}

          {/* ═══ FAILED ═══ */}
          {order.status === "failed" && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: "rgba(239,68,68,.06)", border: "1px solid rgba(239,68,68,.12)" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
              <p className="text-[14px] text-white/45 mb-4">Contact us at <a href="mailto:support@videvo.io" className="text-violet-400 hover:text-violet-300 transition-colors">support@videvo.io</a> and we&apos;ll sort this out.</p>
            </div>
          )}

          {/* Team notes */}
          {order.team_notes && (
            <div className="mt-6 p-4 rounded-lg" style={{ background: "rgba(139,92,246,.04)", border: "1px solid rgba(139,92,246,.1)" }}>
              <p className="text-[11px] font-bold text-violet-400 uppercase tracking-wider mb-1.5">Message from Videvo</p>
              <p className="text-[13px] text-white/65 leading-relaxed">{order.team_notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VideosPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [filter, setFilter] = useState<"all" | "delivered" | "processing">("all");
  const supabase = createClient();

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      if (data) setOrders(data);
      setLoading(false);
    })();
  }, []);

  const filtered = orders.filter(o => {
    if (filter === "delivered") return ["delivered", "completed", "not_satisfied"].includes(o.status);
    if (filter === "processing") return ["queued", "processing"].includes(o.status);
    return true;
  });

  if (loading) return (
    <div className="flex items-center justify-center h-[50vh]">
      <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  const filters = [
    { value: "all" as const, label: "All Videos" },
    { value: "delivered" as const, label: "Ready" },
    { value: "processing" as const, label: "In Progress" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between mb-7 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">My Videos</h1>
          <p className="text-[13px] mt-0.5 text-white/45">{orders.length} video{orders.length !== 1 ? "s" : ""} generated</p>
        </div>
        <div className="flex gap-0.5 rounded-lg p-1" style={{ background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.06)" }}>
          {filters.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-3.5 py-1.5 rounded-md text-[13px] font-medium transition-all cursor-pointer ${filter === value ? "bg-violet-500/15 text-violet-400" : "text-white/45 hover:text-white/65"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of video cards */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 px-6 rounded-xl" style={{ background: "rgba(255,255,255,.015)", border: "1px solid rgba(255,255,255,.05)" }}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto mb-4 text-white/10">
            <rect x="6" y="10" width="36" height="28" rx="5" stroke="currentColor" strokeWidth="2" />
            <path d="M20 18l10 6-10 6V18z" fill="currentColor" />
          </svg>
          <p className="text-[16px] font-semibold text-white mb-1">No videos here yet</p>
          <p className="text-[13px] text-white/40 mb-5">Create a video and it will show up here.</p>
          <Link href="/dashboard/order" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-semibold text-white no-underline transition-all" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)", boxShadow: "0 0 15px -4px rgba(139,92,246,.3)" }}>
            Create Video
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((order: any) => (
            <VideoCard
              key={order.id}
              order={order}
              onClick={() => setSelectedOrder(order)}
            />
          ))}
        </div>
      )}

      {/* Detail overlay */}
      {selectedOrder && (
        <VideoDetail
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
