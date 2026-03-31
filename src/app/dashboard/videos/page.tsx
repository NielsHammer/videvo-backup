"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

/** Convert http://IP:3001/output/order-xxx/file.mp4 → /api/files?path=output/order-xxx/file.mp4 */
function proxyUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  const match = rawUrl.match(/\/output\/(.+)$/);
  return match ? `/api/files?path=output/${match[1]}` : rawUrl;
}

const STATUS: Record<string, { label: string; color: string; glow: string }> = {
  delivered:     { label: "Ready",      color: "#34d399", glow: "16,185,129" },
  completed:     { label: "Ready",      color: "#34d399", glow: "16,185,129" },
  processing:    { label: "Generating", color: "#8b5cf6", glow: "139,92,246" },
  queued:        { label: "Queued",     color: "#a1a1aa", glow: "161,161,170" },
  not_satisfied: { label: "In Review",  color: "#fb923c", glow: "251,146,60" },
  failed:        { label: "Failed",     color: "#f87171", glow: "248,113,113" },
};

function VideoCard({ order, onClick, index }: { order: any; onClick: () => void; index: number }) {
  const st = STATUS[order.status] || { label: order.status, color: "#a1a1aa", glow: "161,161,170" };
  const isReady = ["delivered", "completed"].includes(order.status);
  const isProcessing = ["queued", "processing"].includes(order.status);
  const thumb = proxyUrl(order.thumbnail_url);
  const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <button
      onClick={onClick}
      className="group relative rounded-2xl overflow-hidden text-left cursor-pointer"
      style={{
        animation: `up .5s cubic-bezier(.16,1,.3,1) ${index * 0.06}s both`,
        background: "rgba(14,14,20,.8)",
        border: "1px solid rgba(255,255,255,.05)",
      }}
    >
      {/* Thumbnail area */}
      <div className="relative aspect-video w-full overflow-hidden" style={{ background: "#0a0a0f" }}>
        {isReady && thumb ? (
          <img
            src={thumb}
            alt=""
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : isProcessing ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
              <div className="absolute inset-2 rounded-full" style={{ background: "rgba(139,92,246,.08)" }} />
            </div>
            <span className="text-[11px] font-bold text-violet-400 uppercase tracking-wider">{order.status === "queued" ? "In Queue" : "Generating"}</span>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.04)" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9l5 3-5 3V9z" fill="rgba(255,255,255,.08)" /></svg>
            </div>
          </div>
        )}

        {/* Gradient overlay at bottom for text readability */}
        <div className="absolute inset-x-0 bottom-0 h-20 pointer-events-none" style={{ background: "linear-gradient(transparent, rgba(14,14,20,.95))" }} />

        {/* Play button on hover */}
        {isReady && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="w-14 h-14 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110" style={{ background: "rgba(139,92,246,.85)", boxShadow: "0 0 30px rgba(139,92,246,.4), 0 0 60px rgba(139,92,246,.15)" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><polygon points="8 5 20 12 8 19" /></svg>
            </div>
          </div>
        )}

        {/* Status pill */}
        <div className="absolute top-3 left-3 z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider" style={{ background: "rgba(0,0,0,.65)", color: st.color, boxShadow: `0 0 12px rgba(${st.glow},.15)` }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: st.color, boxShadow: `0 0 6px ${st.color}` }} />
            {st.label}
          </span>
        </div>
      </div>

      {/* Title — overlapping the gradient */}
      <div className="px-4 pt-0 pb-4 -mt-4 relative z-10">
        <p className="text-[14px] font-bold text-white leading-snug line-clamp-2">{order.topic}</p>
        <p className="text-[11px] mt-1.5 text-white/30 font-medium">{date}{order.order_number ? ` · ${order.order_number}` : ""}</p>
      </div>

      {/* Hover border glow */}
      <div className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ boxShadow: `inset 0 0 0 1px rgba(${st.glow},.25), 0 0 25px -5px rgba(${st.glow},.12)` }} />
    </button>
  );
}

function VideoDetail({ order, onClose, onUpdate }: { order: any; onClose: () => void; onUpdate: (o: any) => void }) {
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
  const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const videoUrl = proxyUrl(order.video_url);
  const thumbUrl = proxyUrl(order.thumbnail_url);
  const baseUrl = order.video_url ? order.video_url.replace("/final.mp4", "") : null;
  const guideUrl = baseUrl ? `/api/files?path=output/${baseUrl.match(/order-[^/]+/)?.[0]}/upload-guide.html` : null;
  const subtitlesUrl = baseUrl ? `/api/files?path=output/${baseUrl.match(/order-[^/]+/)?.[0]}/subtitles.ass` : null;

  const submitDispute = async () => {
    if (!disputeNotes.trim()) return;
    setSubmitting(true);
    await supabase.from("orders").update({ status: "not_satisfied", revision_notes: disputeNotes.trim() }).eq("id", order.id);
    const updated = { ...order, status: "not_satisfied", revision_notes: disputeNotes.trim() };
    onUpdate(updated);
    setDisputeMode(false);
    setDisputeNotes("");
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: "rgba(5,5,10,.92)" }} />

      <div className="relative z-10 flex flex-col w-full h-full overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5" style={{ background: "rgba(10,10,15,.95)", borderBottom: "1px solid rgba(255,255,255,.05)" }}>
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={onClose} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer bg-transparent border-none">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 4L6 9l6 5" /></svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-[15px] font-bold text-white truncate">{order.topic}</h1>
              <p className="text-[11px] text-white/35">{order.order_number} · {date}</p>
            </div>
          </div>
          {isReady && !expired && daysLeft !== null && (
            <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${daysLeft <= 1 ? "text-red-400 bg-red-500/10" : daysLeft <= 3 ? "text-orange-400 bg-orange-500/10" : "text-white/45 bg-white/[0.03]"}`}>
              {daysLeft <= 0 ? "Expires today" : `${daysLeft}d left`}
            </span>
          )}
        </div>

        <div className="flex-1 max-w-[960px] mx-auto w-full px-6 py-8">
          {/* PROCESSING */}
          {isProcessing && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="relative w-20 h-20 mb-8">
                <div className="absolute inset-0 rounded-full border-2 border-violet-500/15" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
                <div className="absolute inset-3 rounded-full border-2 border-transparent border-b-indigo-500 animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
                <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle, rgba(139,92,246,.08), transparent 60%)" }} />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">{order.status === "queued" ? "In the queue" : "Creating your video..."}</h2>
              <p className="text-[14px] text-white/45 max-w-sm">{order.status === "queued" ? "We'll start generating shortly." : "This typically takes 8-15 minutes. You can close this and come back."}</p>
            </div>
          )}

          {/* DELIVERED */}
          {isReady && !expired && (
            <>
              {/* Video Player */}
              {videoUrl && (
                <div className="rounded-2xl overflow-hidden mb-6" style={{ background: "#000", border: "1px solid rgba(255,255,255,.06)", boxShadow: "0 20px 60px -15px rgba(0,0,0,.5)" }}>
                  <video
                    controls
                    preload="metadata"
                    poster={thumbUrl || undefined}
                    className="w-full aspect-video"
                    style={{ background: "#000" }}
                  >
                    <source src={videoUrl} type="video/mp4" />
                  </video>
                </div>
              )}

              {/* Action buttons row */}
              <div className="grid grid-cols-4 gap-3 mb-8">
                {/* Download Video */}
                {videoUrl && (
                  <a href={videoUrl} download className="group flex flex-col items-center gap-2.5 py-5 rounded-xl no-underline transition-all duration-200" style={{ background: "rgba(16,185,129,.04)", border: "1px solid rgba(16,185,129,.1)" }}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110" style={{ background: "rgba(16,185,129,.1)" }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                    </div>
                    <div className="text-center">
                      <p className="text-[12px] font-bold text-emerald-400">Video</p>
                      <p className="text-[10px] text-white/25 mt-0.5">MP4 · 1080p</p>
                    </div>
                  </a>
                )}

                {/* Thumbnail */}
                {thumbUrl && (
                  <a href={thumbUrl} download className="group flex flex-col items-center gap-2.5 py-5 rounded-xl no-underline transition-all duration-200" style={{ background: "rgba(139,92,246,.04)", border: "1px solid rgba(139,92,246,.1)" }}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110" style={{ background: "rgba(139,92,246,.1)" }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                    </div>
                    <div className="text-center">
                      <p className="text-[12px] font-bold text-violet-400">Thumbnail</p>
                      <p className="text-[10px] text-white/25 mt-0.5">PNG</p>
                    </div>
                  </a>
                )}

                {/* Upload Guide */}
                {guideUrl && (
                  <button onClick={() => setShowGuide(!showGuide)} className="group flex flex-col items-center gap-2.5 py-5 rounded-xl cursor-pointer transition-all duration-200" style={{ background: showGuide ? "rgba(245,158,11,.08)" : "rgba(245,158,11,.04)", border: `1px solid rgba(245,158,11,${showGuide ? ".2" : ".1"})` }}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110" style={{ background: "rgba(245,158,11,.1)" }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
                    </div>
                    <div className="text-center">
                      <p className="text-[12px] font-bold text-amber-400">Upload Guide</p>
                      <p className="text-[10px] text-white/25 mt-0.5">Title · Tags</p>
                    </div>
                  </button>
                )}

                {/* Subtitles */}
                {subtitlesUrl && (
                  <a href={subtitlesUrl} download className="group flex flex-col items-center gap-2.5 py-5 rounded-xl no-underline transition-all duration-200" style={{ background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.05)" }}>
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110" style={{ background: "rgba(255,255,255,.04)" }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /><path d="M6 15h4M14 15h4" /></svg>
                    </div>
                    <div className="text-center">
                      <p className="text-[12px] font-bold text-white/60">Subtitles</p>
                      <p className="text-[10px] text-white/25 mt-0.5">ASS</p>
                    </div>
                  </a>
                )}
              </div>

              {/* Upload Guide Embed */}
              {showGuide && guideUrl && (
                <div className="mb-8 rounded-xl overflow-hidden" style={{ border: "1px solid rgba(245,158,11,.12)" }}>
                  <div className="flex items-center justify-between px-4 py-2.5" style={{ background: "rgba(245,158,11,.05)", borderBottom: "1px solid rgba(245,158,11,.08)" }}>
                    <span className="text-[11px] font-bold text-amber-400/80 uppercase tracking-wider">Upload Guide — Copy title, description &amp; tags for YouTube</span>
                    <a href={guideUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] text-white/30 hover:text-white/50 transition-colors no-underline">Open ↗</a>
                  </div>
                  <iframe src={guideUrl} className="w-full border-none" style={{ height: 480, background: "#f5f5f7" }} title="Upload Guide" />
                </div>
              )}

              {/* Thumbnail preview */}
              {thumbUrl && (
                <div className="mb-8">
                  <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-wider mb-3">Thumbnail Preview</h3>
                  <div className="rounded-xl overflow-hidden inline-block" style={{ border: "1px solid rgba(255,255,255,.05)", maxWidth: 440, boxShadow: "0 10px 40px -10px rgba(0,0,0,.3)" }}>
                    <img src={thumbUrl} alt="Thumbnail" className="w-full block" />
                  </div>
                </div>
              )}

              {/* Dispute */}
              <div className="pt-4" style={{ borderTop: "1px solid rgba(255,255,255,.04)" }}>
                {order.status === "not_satisfied" ? (
                  <div className="p-4 rounded-xl" style={{ background: "rgba(249,115,22,.04)", border: "1px solid rgba(249,115,22,.1)" }}>
                    <p className="text-[13px] font-semibold text-orange-400 mb-1">Dispute submitted</p>
                    <p className="text-[13px] text-white/50">We&apos;re reviewing your feedback and will respond within 24 hours.</p>
                    {order.revision_notes && <p className="mt-2 text-[12px] text-white/35 italic">&quot;{order.revision_notes}&quot;</p>}
                  </div>
                ) : !disputeMode ? (
                  <button onClick={() => setDisputeMode(true)} className="text-[12px] text-white/25 hover:text-white/45 transition-colors cursor-pointer bg-transparent border-none underline underline-offset-2">Not satisfied?</button>
                ) : (
                  <div className="p-5 rounded-xl" style={{ background: "rgba(14,14,20,.8)", border: "1px solid rgba(255,255,255,.05)" }}>
                    <h3 className="text-[14px] font-bold text-white mb-3">Report an issue</h3>
                    <textarea value={disputeNotes} onChange={(e) => setDisputeNotes(e.target.value)} placeholder="Tell us what went wrong..." className="w-full px-3.5 py-3 rounded-lg text-[13px] text-white/90 placeholder-white/20 resize-none h-24 outline-none transition-all mb-3" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} />
                    <div className="flex gap-2.5">
                      <button onClick={() => setDisputeMode(false)} className="px-4 py-2 rounded-lg text-[13px] font-medium text-white/45 cursor-pointer bg-transparent hover:text-white/65 transition-colors" style={{ border: "1px solid rgba(255,255,255,.06)" }}>Cancel</button>
                      <button onClick={submitDispute} disabled={submitting || !disputeNotes.trim()} className="px-5 py-2 rounded-lg text-[13px] font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-40 cursor-pointer transition-colors border-none disabled:cursor-not-allowed">{submitting ? "Submitting..." : "Submit"}</button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* EXPIRED */}
          {isReady && expired && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.04)" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
              </div>
              <h2 className="text-lg font-bold text-white mb-2">Files expired</h2>
              <p className="text-[14px] text-white/40">Your order history is preserved but files are no longer available.</p>
            </div>
          )}

          {/* FAILED */}
          {order.status === "failed" && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: "rgba(239,68,68,.05)", border: "1px solid rgba(239,68,68,.1)" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
              </div>
              <h2 className="text-lg font-bold text-white mb-2">Something went wrong</h2>
              <p className="text-[14px] text-white/40">Contact <a href="mailto:support@videvo.io" className="text-violet-400 hover:text-violet-300 transition-colors">support@videvo.io</a></p>
            </div>
          )}

          {order.team_notes && (
            <div className="mt-6 p-4 rounded-xl" style={{ background: "rgba(139,92,246,.03)", border: "1px solid rgba(139,92,246,.08)" }}>
              <p className="text-[11px] font-bold text-violet-400/70 uppercase tracking-wider mb-1.5">Message from Videvo</p>
              <p className="text-[13px] text-white/60 leading-relaxed">{order.team_notes}</p>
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

  const updateOrder = (updated: any) => {
    setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
    setSelectedOrder(updated);
  };

  const filtered = orders.filter(o => {
    if (filter === "delivered") return ["delivered", "completed", "not_satisfied"].includes(o.status);
    if (filter === "processing") return ["queued", "processing"].includes(o.status);
    return true;
  });

  if (loading) return (
    <div className="flex items-center justify-center h-[50vh]">
      <div className="relative w-10 h-10">
        <div className="absolute inset-0 rounded-full border-2 border-violet-500/15" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">My Videos</h1>
          <p className="text-[13px] mt-1 text-white/40">{orders.length} video{orders.length !== 1 ? "s" : ""} generated</p>
        </div>
        <div className="flex gap-1 rounded-xl p-1" style={{ background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.05)" }}>
          {[
            { value: "all" as const, label: "All" },
            { value: "delivered" as const, label: "Ready" },
            { value: "processing" as const, label: "In Progress" },
          ].map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`px-4 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer ${filter === value ? "text-white" : "text-white/35 hover:text-white/55"}`}
              style={filter === value ? { background: "rgba(139,92,246,.12)", boxShadow: "0 0 10px rgba(139,92,246,.08)" } : {}}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-24 px-6 rounded-2xl" style={{ background: "rgba(14,14,20,.5)", border: "1px solid rgba(255,255,255,.04)" }}>
          <div className="relative mx-auto w-20 h-20 mb-6">
            <div className="absolute inset-0 rounded-2xl" style={{ background: "rgba(139,92,246,.06)", border: "1px solid rgba(139,92,246,.1)", animation: "float-y 4s ease-in-out infinite" }} />
            <div className="absolute inset-3 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,.04)" }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-violet-400/50"><rect x="3" y="5" width="22" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" /><path d="M11 10l7 4-7 4V10z" fill="currentColor" opacity="0.5" /></svg>
            </div>
          </div>
          <h3 className="text-lg font-bold text-white mb-1.5">No videos yet</h3>
          <p className="text-[14px] text-white/40 mb-6 max-w-sm mx-auto">Your generated videos will appear here as cards you can click to watch, download, and share.</p>
          <Link href="/dashboard/order" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-bold text-white no-underline" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)", boxShadow: "0 0 20px -4px rgba(139,92,246,.3)" }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 3v10M3 8h10" /></svg>
            Create Your First Video
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5">
          {filtered.map((order, i) => (
            <VideoCard key={order.id} order={order} onClick={() => setSelectedOrder(order)} index={i} />
          ))}
        </div>
      )}

      {/* Detail overlay */}
      {selectedOrder && (
        <VideoDetail order={selectedOrder} onClose={() => setSelectedOrder(null)} onUpdate={updateOrder} />
      )}
    </div>
  );
}
