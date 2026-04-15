"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

export function proxyUrl(rawUrl: string | null): string | null {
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

export function VideoCard({ order, onClick, index = 0 }: { order: any; onClick: () => void; index?: number }) {
  const expiresAt = order.expires_at ? new Date(order.expires_at) : null;
  const expired = expiresAt ? expiresAt.getTime() <= Date.now() : false;
  const st = expired
    ? { label: "Expired", color: "#71717a", glow: "113,113,122" }
    : STATUS[order.status] || { label: order.status, color: "#a1a1aa", glow: "161,161,170" };
  const isReady = ["delivered", "completed"].includes(order.status) && !expired;
  const isProcessing = ["queued", "processing"].includes(order.status);
  const thumb = proxyUrl(order.thumbnail_url);
  const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <button
      onClick={onClick}
      className="group relative rounded-2xl overflow-hidden text-left cursor-pointer"
      style={{ animation: `up .5s cubic-bezier(.16,1,.3,1) ${index * 0.06}s both`, background: "rgba(14,14,20,.8)", border: "1px solid rgba(255,255,255,.05)" }}
    >
      <div className="relative aspect-video w-full overflow-hidden" style={{ background: "#0a0a0f" }}>
        {expired && thumb ? (
          <>
            <img src={thumb} alt="" className="w-full h-full object-cover opacity-30 grayscale" loading="lazy" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
            </div>
          </>
        ) : isReady && thumb ? (
          <img src={thumb} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
        ) : isProcessing ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-2 border-violet-500/20" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
            </div>
            <span className="text-[11px] font-bold text-violet-400 uppercase tracking-wider">{order.status === "queued" ? "In Queue" : "Generating"}</span>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="1.5"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9l5 3-5 3V9z" fill="rgba(255,255,255,.06)" /></svg>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 pointer-events-none" style={{ background: "linear-gradient(transparent, rgba(14,14,20,.95))" }} />
        {isReady && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "rgba(139,92,246,.85)", boxShadow: "0 0 30px rgba(139,92,246,.4)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><polygon points="8 5 20 12 8 19" /></svg>
            </div>
          </div>
        )}
        <div className="absolute top-2.5 left-2.5 z-10">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider" style={{ background: "rgba(0,0,0,.6)", color: st.color }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: st.color, boxShadow: `0 0 6px ${st.color}` }} />
            {st.label}
          </span>
        </div>
      </div>
      <div className="px-3.5 pt-0 pb-3 -mt-3 relative z-10">
        <p className="text-[13px] font-bold text-white leading-snug line-clamp-2">{order.topic}</p>
        <p className="text-[10px] mt-1 text-white/25 font-medium">{date}</p>
      </div>
      <div className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ boxShadow: `inset 0 0 0 1px rgba(${st.glow},.25), 0 0 25px -5px rgba(${st.glow},.12)` }} />
    </button>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="shrink-0 px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all"
      style={{ background: copied ? "rgba(52,211,153,.15)" : "rgba(139,92,246,.1)", border: `1px solid ${copied ? "rgba(52,211,153,.2)" : "rgba(139,92,246,.15)"}`, color: copied ? "#34d399" : "#a78bfa" }}
    >
      {copied ? "Copied!" : label}
    </button>
  );
}

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (key: string, text: string) => { navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(null), 2000); };
  return { copied, copy };
}

export function VideoDetail({ order, onClose, onUpdate }: { order: any; onClose: () => void; onUpdate?: (o: any) => void }) {
  const [disputeMode, setDisputeMode] = useState(false);
  const [disputeNotes, setDisputeNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [guide, setGuide] = useState<{ title: string; description: string; tags: string[] } | null>(null);
  const { copied, copy } = useCopy();
  const supabase = createClient();

  const isReady = ["delivered", "completed"].includes(order.status);
  const isProcessing = ["queued", "processing"].includes(order.status);
  const expiresAt = order.expires_at ? new Date(order.expires_at) : null;
  const daysLeft = expiresAt ? Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
  const expired = daysLeft !== null && daysLeft <= 0;

  const videoUrl = proxyUrl(order.video_url);
  const thumbUrl = proxyUrl(order.thumbnail_url);
  const orderDir = order.video_url?.match(/order-[^/]+/)?.[0];
  const guideUrl = orderDir ? `/api/files?path=output/${orderDir}/upload-guide.html` : null;

  // Fetch and parse guide HTML into structured data
  useEffect(() => {
    if (!guideUrl) return;
    fetch(guideUrl).then(r => r.text()).then(html => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const title = doc.getElementById("title-text")?.textContent?.trim() || "";
      const description = doc.getElementById("desc-text")?.textContent?.trim() || "";
      const tags = Array.from(doc.querySelectorAll(".tag")).map(el => el.textContent?.trim() || "").filter(Boolean);
      if (title || description || tags.length) setGuide({ title, description, tags });
    }).catch(() => {});
  }, [guideUrl]);

  const submitDispute = async () => {
    if (!disputeNotes.trim()) return;
    setSubmitting(true);
    await supabase.from("orders").update({ status: "not_satisfied", revision_notes: disputeNotes.trim() }).eq("id", order.id);
    const updated = { ...order, status: "not_satisfied", revision_notes: disputeNotes.trim() };
    onUpdate?.(updated);
    setDisputeMode(false); setDisputeNotes(""); setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: "rgba(5,5,10,.94)" }} />
      <div className="relative z-10 flex flex-col w-full h-full" onClick={(e) => e.stopPropagation()}>
        {/* Top bar */}
        <div className="shrink-0 flex items-center justify-between px-6 py-3" style={{ background: "rgba(10,10,15,.98)", borderBottom: "1px solid rgba(255,255,255,.04)" }}>
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={onClose} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer bg-transparent border-none">
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 4L6 9l6 5" /></svg>
            </button>
            <h1 className="text-[14px] font-bold text-white truncate">{order.topic}</h1>
          </div>
          <div className="flex items-center gap-3">
            {isReady && !expired && daysLeft !== null && (
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${daysLeft <= 1 ? "text-red-400 bg-red-500/10" : daysLeft <= 3 ? "text-orange-400 bg-orange-500/10" : "text-white/40 bg-white/[0.03]"}`}>
                {daysLeft}d left
              </span>
            )}
            <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer bg-transparent border-none">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
            </button>
          </div>
        </div>

        {/* Content — fills remaining space */}
        <div className="flex-1 min-h-0 flex flex-col">
          {/* PROCESSING */}
          {isProcessing && (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
              <div className="relative w-20 h-20 mb-8">
                <div className="absolute inset-0 rounded-full border-2 border-violet-500/15" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-violet-500 animate-spin" />
                <div className="absolute inset-3 rounded-full border-2 border-transparent border-b-indigo-500 animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">{order.status === "queued" ? "In the queue" : "Creating your video..."}</h2>
              <p className="text-[14px] text-white/40 max-w-sm">This typically takes 8-15 minutes.</p>
            </div>
          )}

          {/* DELIVERED — video top, guide bottom */}
          {isReady && !expired && (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Video player — takes ~60% height */}
              <div className="flex-1 min-h-0 px-4 pt-3 pb-2">
                {videoUrl ? (
                  <div className="h-full rounded-xl overflow-hidden" style={{ background: "#000", border: "1px solid rgba(255,255,255,.04)" }}>
                    <video controls preload="metadata" poster={thumbUrl || undefined} className="w-full h-full object-contain" style={{ background: "#000" }}>
                      <source src={videoUrl} type="video/mp4" />
                    </video>
                  </div>
                ) : (
                  <div className="h-full rounded-xl flex items-center justify-center" style={{ background: "rgba(0,0,0,.3)" }}>
                    <p className="text-white/30 text-sm">Video unavailable</p>
                  </div>
                )}
              </div>

              {/* Bottom strip — downloads + guide in 3 columns */}
              <div className="shrink-0 px-4 pb-3">
                {/* Downloads + dispute row */}
                <div className="flex items-center gap-3 mb-2.5">
                  {videoUrl && (
                    <a href={videoUrl} download className="group flex items-center gap-2 px-4 py-2 rounded-lg no-underline transition-all" style={{ background: "rgba(16,185,129,.06)", border: "1px solid rgba(16,185,129,.12)" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                      <span className="text-[12px] font-bold text-emerald-400">Download Video</span>
                    </a>
                  )}
                  {thumbUrl && (
                    <a href={thumbUrl} download className="group flex items-center gap-2 px-4 py-2 rounded-lg no-underline transition-all" style={{ background: "rgba(139,92,246,.06)", border: "1px solid rgba(139,92,246,.12)" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
                      <span className="text-[12px] font-bold text-violet-400">Download Thumbnail</span>
                    </a>
                  )}
                  <div className="flex-1" />
                  {order.status !== "not_satisfied" && (
                    <button onClick={() => setDisputeMode(true)} className="text-[10px] text-white/15 hover:text-white/30 transition-colors cursor-pointer bg-transparent border-none">Not satisfied?</button>
                  )}
                  {order.status === "not_satisfied" && (
                    <p className="text-[10px] text-orange-400/70">Dispute submitted — we&apos;ll respond within 24h</p>
                  )}
                </div>

                {/* Guide — 3 bold clickable columns */}
                {guide && (
                  <div className="grid grid-cols-3 gap-3">
                    {/* Title */}
                    <button
                      onClick={() => copy("title", guide.title)}
                      className="group rounded-xl p-4 text-left cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                      style={{ background: copied === "title" ? "#0f2922" : "#151024", border: `1px solid ${copied === "title" ? "rgba(52,211,153,.3)" : "rgba(139,92,246,.25)"}` }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: copied === "title" ? "rgba(52,211,153,.25)" : "rgba(139,92,246,.2)" }}>
                          {copied === "title"
                            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"><path d="M4 7V4h16v3" /><path d="M9 20h6" /><path d="M12 4v16" /></svg>
                          }
                        </div>
                        <span className={`text-[14px] font-bold ${copied === "title" ? "text-emerald-300" : "text-violet-300"}`}>{copied === "title" ? "Copied!" : "Title"}</span>
                      </div>
                      <p className="text-[14px] font-semibold text-white leading-snug line-clamp-2">{guide.title}</p>
                      <p className={`text-[12px] mt-2.5 font-bold transition-colors ${copied === "title" ? "text-emerald-400" : "text-violet-400/60 group-hover:text-violet-400"}`}>{copied === "title" ? "Now paste in YouTube title field" : "Click to copy title"}</p>
                    </button>

                    {/* Description */}
                    <button
                      onClick={() => copy("desc", guide.description)}
                      className="group rounded-xl p-4 text-left cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                      style={{ background: copied === "desc" ? "#0f2922" : "#0d1a17", border: `1px solid ${copied === "desc" ? "rgba(52,211,153,.3)" : "rgba(16,185,129,.25)"}` }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: copied === "desc" ? "rgba(52,211,153,.25)" : "rgba(16,185,129,.2)" }}>
                          {copied === "desc"
                            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round"><path d="M17 6H3" /><path d="M21 12H3" /><path d="M15.5 18H3" /></svg>
                          }
                        </div>
                        <span className={`text-[14px] font-bold ${copied === "desc" ? "text-emerald-300" : "text-emerald-300"}`}>{copied === "desc" ? "Copied!" : "Description"}</span>
                      </div>
                      <p className="text-[12px] text-white/70 leading-relaxed line-clamp-3">{guide.description}</p>
                      <p className={`text-[12px] mt-2.5 font-bold transition-colors ${copied === "desc" ? "text-emerald-400" : "text-emerald-400/60 group-hover:text-emerald-400"}`}>{copied === "desc" ? "Now paste in YouTube description" : "Click to copy description"}</p>
                    </button>

                    {/* Tags */}
                    <button
                      onClick={() => copy("tags", guide.tags.join(", "))}
                      className="group rounded-xl p-4 text-left cursor-pointer transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                      style={{ background: copied === "tags" ? "#0f2922" : "#1a150d", border: `1px solid ${copied === "tags" ? "rgba(52,211,153,.3)" : "rgba(245,158,11,.25)"}` }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: copied === "tags" ? "rgba(52,211,153,.25)" : "rgba(245,158,11,.2)" }}>
                          {copied === "tags"
                            ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12" /></svg>
                            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" /><circle cx="7" cy="7" r="1" fill="#fbbf24" /></svg>
                          }
                        </div>
                        <span className={`text-[14px] font-bold ${copied === "tags" ? "text-emerald-300" : "text-amber-300"}`}>{copied === "tags" ? "Copied!" : "Tags"}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {guide.tags.slice(0, 6).map((tag, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-full text-[10px] font-semibold text-amber-200/80" style={{ background: "rgba(245,158,11,.15)" }}>{tag}</span>
                        ))}
                        {guide.tags.length > 6 && <span className="px-2.5 py-1 text-[10px] text-white/35 font-medium">+{guide.tags.length - 6} more</span>}
                      </div>
                      <p className={`text-[12px] mt-2.5 font-bold transition-colors ${copied === "tags" ? "text-emerald-400" : "text-amber-400/60 group-hover:text-amber-400"}`}>{copied === "tags" ? "Now paste in YouTube tags field" : "Click to copy all tags"}</p>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* EXPIRED */}
          {isReady && expired && (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="2" strokeLinecap="round" className="mb-4"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
              <h2 className="text-lg font-bold text-white mb-1">Files expired</h2>
              <p className="text-[14px] text-white/35">Order history is preserved but files are no longer available.</p>
            </div>
          )}

          {/* FAILED */}
          {order.status === "failed" && (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" className="mb-4"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
              <h2 className="text-lg font-bold text-white mb-1">Something went wrong</h2>
              <p className="text-[14px] text-white/35">Contact <a href="mailto:support@videvo.io" className="text-violet-400">support@videvo.io</a></p>
            </div>
          )}
        </div>

        {/* Dispute modal */}
        {disputeMode && (
          <div className="absolute inset-0 z-30 flex items-center justify-center" style={{ background: "rgba(0,0,0,.6)" }}>
            <div className="w-full max-w-sm mx-4 p-5 rounded-xl" style={{ background: "rgba(17,17,24,.98)", border: "1px solid rgba(255,255,255,.08)" }}>
              <h3 className="text-[14px] font-bold text-white mb-3">Report an issue</h3>
              <textarea value={disputeNotes} onChange={(e) => setDisputeNotes(e.target.value)} placeholder="Tell us what went wrong..." className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 placeholder-white/20 resize-none h-24 outline-none mb-3" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} />
              <div className="flex gap-2">
                <button onClick={() => { setDisputeMode(false); setDisputeNotes(""); }} className="flex-1 py-2 rounded-lg text-[12px] font-medium text-white/40 cursor-pointer bg-transparent" style={{ border: "1px solid rgba(255,255,255,.06)" }}>Cancel</button>
                <button onClick={submitDispute} disabled={submitting || !disputeNotes.trim()} className="flex-1 py-2 rounded-lg text-[12px] font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-40 cursor-pointer border-none">{submitting ? "Submitting..." : "Submit"}</button>
              </div>
            </div>
          </div>
        )}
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
            <button key={value} onClick={() => setFilter(value)} className={`px-4 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer ${filter === value ? "text-white" : "text-white/35 hover:text-white/55"}`} style={filter === value ? { background: "rgba(139,92,246,.12)" } : {}}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24 px-6 rounded-2xl" style={{ background: "rgba(14,14,20,.5)", border: "1px solid rgba(255,255,255,.04)" }}>
          <div className="relative mx-auto w-20 h-20 mb-6">
            <div className="absolute inset-0 rounded-2xl" style={{ background: "rgba(139,92,246,.06)", border: "1px solid rgba(139,92,246,.1)", animation: "float-y 4s ease-in-out infinite" }} />
            <div className="absolute inset-3 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,.04)" }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-violet-400/50"><rect x="3" y="5" width="22" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" /><path d="M11 10l7 4-7 4V10z" fill="currentColor" opacity="0.5" /></svg>
            </div>
          </div>
          <h3 className="text-lg font-bold text-white mb-1.5">No videos yet</h3>
          <p className="text-[14px] text-white/40 mb-6">Create a video and it will appear here.</p>
          <Link href="/dashboard/order" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-bold text-white no-underline" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>Create Video</Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5">
          {filtered.map((order, i) => (
            <VideoCard key={order.id} order={order} onClick={() => setSelectedOrder(order)} index={i} />
          ))}
        </div>
      )}

      {selectedOrder && <VideoDetail order={selectedOrder} onClose={() => setSelectedOrder(null)} onUpdate={updateOrder} />}
    </div>
  );
}
