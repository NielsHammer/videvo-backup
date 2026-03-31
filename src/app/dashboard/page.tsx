"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";
import { VideoCard, VideoDetail } from "./videos/page";

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
  delivered:     { label: "Ready",      dot: "bg-emerald-500", badge: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400" },
  completed:     { label: "Ready",      dot: "bg-emerald-500", badge: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400" },
  processing:    { label: "Generating", dot: "bg-violet-500",  badge: "border-violet-500/20 bg-violet-500/[0.08] text-violet-400" },
  queued:        { label: "Queued",     dot: "bg-zinc-400",    badge: "border-zinc-400/20 bg-zinc-400/[0.08] text-zinc-300" },
  not_satisfied: { label: "Dispute",    dot: "bg-orange-500",  badge: "border-orange-500/20 bg-orange-500/[0.08] text-orange-400" },
  failed:        { label: "Failed",     dot: "bg-red-500",     badge: "border-red-500/20 bg-red-500/[0.08] text-red-400" },
};

const fallbackStatus = { label: "Unknown", dot: "bg-zinc-400", badge: "border-zinc-400/20 bg-zinc-400/[0.08] text-zinc-300" };

function AnimatedCounter({ target }: { target: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    const duration = 1200;
    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return <span>{count}</span>;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [credits, setCredits] = useState(0);
  const [name, setName] = useState("");
  const [showCallBanner, setShowCallBanner] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("credits_remaining, first_name, subscription_tier, converted_to_high_ticket")
        .eq("id", user.id)
        .single();
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (profile) {
        setCredits(profile.credits_remaining || 0);
        setName(profile.first_name || "");
        setShowCallBanner(!profile.converted_to_high_ticket);
      }
      if (data) setOrders(data);
      setLoading(false);
    };
    load();
  }, []);

  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const completed = orders.filter((o: any) => ["completed", "delivered"].includes(o.status)).length;
  const inProgress = orders.filter((o: any) => ["queued", "processing"].includes(o.status)).length;
  const recentOrders = orders.slice(0, 6);
  const greeting = getGreeting();
  const hasCredits = credits > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  const stats = [
    {
      value: credits, label: "Videos Available", accent: "violet",
      link: credits <= 2 ? "/pricing" : undefined, linkText: "Get more",
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" fill="rgba(139,92,246,.4)" stroke="none" /></svg>,
    },
    {
      value: completed, label: "Completed", accent: "emerald",
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>,
    },
    {
      value: inProgress, label: "Generating", accent: "amber",
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>,
    },
    {
      value: orders.length, label: "Total Videos", accent: "slate",
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" /></svg>,
    },
  ];

  const accentMap: Record<string, { border: string; glow: string }> = {
    violet:  { border: "rgba(139,92,246,.25)", glow: "rgba(139,92,246,.12)" },
    emerald: { border: "rgba(16,185,129,.25)", glow: "rgba(16,185,129,.10)" },
    amber:   { border: "rgba(245,158,11,.25)", glow: "rgba(245,158,11,.10)" },
    slate:   { border: "rgba(148,163,184,.15)", glow: "rgba(148,163,184,.06)" },
  };

  return (
    <div>
      {/* Greeting */}
      <div className="mb-6 a0">
        <p className="text-[13px] font-medium text-violet-400/70 mb-1 tracking-wide">
          {greeting}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          {name ? `Welcome back, ${name}` : "Welcome back"}
        </h1>
        <p className="text-[14px] mt-1.5" style={{ color: "rgba(255,255,255,.5)" }}>Here&apos;s what&apos;s happening with your videos</p>
      </div>

      {/* ─── BIG CREATE VIDEO CARD ─── */}
      <div className="a0 mb-6">
        <Link
          href={hasCredits ? "/dashboard/order" : "/pricing"}
          className="group relative block overflow-hidden rounded-xl p-[1px] no-underline transition-all duration-300"
          style={{
            background: "linear-gradient(135deg, rgba(139,92,246,.4), rgba(109,40,217,.3), rgba(79,70,229,.4))",
            animation: "cta-pulse 4s ease-in-out infinite",
          }}
        >
          <div
            className="relative rounded-xl px-7 py-6 flex items-center gap-6 overflow-hidden"
            style={{ background: "rgba(14,14,20,.8)" }}
          >
            {/* Icon */}
            <div
              className="shrink-0 w-14 h-14 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
              style={{
                background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
                boxShadow: "0 0 30px -4px rgba(139,92,246,.4)",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white">
                <path d="M12 3l1.5 3.2 3.5.5-2.5 2.5.6 3.5L12 11l-3.1 1.7.6-3.5L7 6.7l3.5-.5L12 3z" fill="currentColor" opacity="0.9" />
                <path d="M5 14l.8 1.7 1.8.3-1.3 1.3.3 1.8L5 18l-1.6.9.3-1.8-1.3-1.3 1.8-.3L5 14z" fill="currentColor" opacity="0.5" />
                <path d="M19 14l.8 1.7 1.8.3-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.3 1.8-.3L19 14z" fill="currentColor" opacity="0.5" />
              </svg>
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <h2 className="text-[18px] font-bold text-white mb-1 tracking-tight">
                {hasCredits ? "Create a new video" : "Get videos to start creating"}
              </h2>
              <p className="text-[14px]" style={{ color: "rgba(255,255,255,.55)" }}>
                {hasCredits
                  ? "Enter a topic and let AI handle the script, voiceover, visuals, subtitles, and thumbnail"
                  : "Subscribe to get video credits and start generating publish-ready YouTube videos"}
              </p>
            </div>

            {/* Arrow */}
            <div
              className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:translate-x-1"
              style={{ background: "rgba(139,92,246,.1)", border: "1px solid rgba(139,92,246,.15)" }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9h10M10 5l4 4-4 4" />
              </svg>
            </div>

            {/* Background glow */}
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-30 pointer-events-none" style={{ background: "radial-gradient(circle, rgba(139,92,246,.3), transparent 60%)" }} />
          </div>
        </Link>
      </div>

      {/* ─── IMPLEMENTATION CALL BANNER ─── */}
      {showCallBanner && (
        <div
          className="a1 mb-6 relative overflow-hidden rounded-xl p-[1px]"
          style={{
            background: "linear-gradient(135deg, rgba(245,158,11,.5), rgba(251,191,36,.3), rgba(245,158,11,.4))",
            animation: "banner-glow 3s ease-in-out infinite",
          }}
        >
          <div
            className="relative rounded-xl px-6 py-5 overflow-hidden"
            style={{ background: "rgba(14,14,20,.85)" }}
          >
            <div className="flex items-center gap-5 group/banner">
              {/* Animated gift icon */}
              <div className="shrink-0 w-14 h-14 relative">
                {/* Sparkles — hidden by default, show on hover */}
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1.5 h-1.5 rounded-full opacity-0 group-hover/banner:opacity-100"
                    style={{
                      background: ["#FBBF24", "#F59E0B", "#a78bfa", "#34d399", "#fb923c", "#f472b6"][i],
                      left: `${20 + [0, 60, 10, 50, -5, 65][i]}%`,
                      top: `${[0, 5, 40, 35, 15, 20][i]}%`,
                      animation: `float-up-fade 1s ease-out ${i * 0.1}s infinite`,
                      animationPlayState: "paused",
                    }}
                  />
                ))}
                <style>{`.group\\/banner:hover .sparkle-play { animation-play-state: running !important; }`}</style>
                {/* Gift box base */}
                <div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-11 h-8 rounded-lg transition-all duration-300 group-hover/banner:scale-110"
                  style={{
                    background: "linear-gradient(135deg, rgba(245,158,11,.25), rgba(251,191,36,.2))",
                    border: "1px solid rgba(245,158,11,.3)",
                    boxShadow: "0 0 20px -4px rgba(245,158,11,.2)",
                  }}
                >
                  {/* Ribbon vertical */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[3px] rounded-full" style={{ background: "rgba(251,191,36,.5)" }} />
                </div>
                {/* Gift lid — lifts on hover */}
                <div
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 w-12 h-4 rounded-md transition-all duration-500 ease-out group-hover/banner:-translate-y-3 group-hover/banner:rotate-[-6deg]"
                  style={{
                    background: "linear-gradient(135deg, rgba(245,158,11,.35), rgba(251,191,36,.25))",
                    border: "1px solid rgba(245,158,11,.4)",
                  }}
                >
                  {/* Ribbon bow */}
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-5 h-3 rounded-full" style={{ background: "rgba(251,191,36,.4)", border: "1px solid rgba(251,191,36,.5)" }} />
                </div>
                {/* Stars that pop out on hover */}
                <div className="absolute top-0 left-1 opacity-0 group-hover/banner:opacity-100 transition-all duration-500 group-hover/banner:-translate-y-1 group-hover/banner:-translate-x-1">
                  <svg width="10" height="10" viewBox="0 0 10 10"><polygon points="5,0 6,3.5 10,4 7,6.5 8,10 5,8 2,10 3,6.5 0,4 4,3.5" fill="#FBBF24" /></svg>
                </div>
                <div className="absolute top-1 right-0 opacity-0 group-hover/banner:opacity-100 transition-all duration-500 delay-100 group-hover/banner:-translate-y-2 group-hover/banner:translate-x-1">
                  <svg width="8" height="8" viewBox="0 0 10 10"><polygon points="5,0 6,3.5 10,4 7,6.5 8,10 5,8 2,10 3,6.5 0,4 4,3.5" fill="#a78bfa" /></svg>
                </div>
                <div className="absolute top-3 right-1 opacity-0 group-hover/banner:opacity-100 transition-all duration-700 delay-200 group-hover/banner:-translate-y-1 group-hover/banner:translate-x-2">
                  <svg width="6" height="6" viewBox="0 0 10 10"><polygon points="5,0 6,3.5 10,4 7,6.5 8,10 5,8 2,10 3,6.5 0,4 4,3.5" fill="#34d399" /></svg>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1">
                  <p className="text-[15px] font-bold text-white">
                    Free Strategy Call + 2 Bonus Videos
                  </p>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      background: "rgba(245,158,11,.15)",
                      color: "#FBBF24",
                      border: "1px solid rgba(245,158,11,.2)",
                    }}
                  >
                    $297 value
                  </span>
                </div>
                <p className="text-[13px] mb-2" style={{ color: "rgba(255,255,255,.6)" }}>
                  Book a free 30-min session where we map out your <span className="font-semibold text-amber-400">YouTube passive income strategy</span>. Show up and receive <span className="font-semibold text-amber-400">2 free videos</span> as a thank you.
                </p>
                <p className="text-[12px] flex items-center gap-1.5" style={{ color: "rgba(255,255,255,.4)" }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" /><path d="M4 6l1.5 1.5L8 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  One call per account &middot; 2 free videos credited after attending
                </p>
              </div>

              {/* CTA Button */}
              <Link
                href="/dashboard/call"
                className="shrink-0 px-5 py-2.5 rounded-lg text-[13px] font-bold text-black no-underline transition-all duration-200 hover:brightness-110"
                style={{
                  background: "linear-gradient(135deg, #F59E0B, #FBBF24)",
                  boxShadow: "0 0 20px -4px rgba(245,158,11,.4), 0 0 0 1px rgba(245,158,11,.3)",
                }}
              >
                Book free call
              </Link>
            </div>

            {/* Badge */}
            <div
              className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-semibold"
              style={{ background: "rgba(245,158,11,.1)", color: "rgba(251,191,36,.7)", border: "1px solid rgba(245,158,11,.12)" }}
            >
              2 free videos
            </div>

            {/* Decorative glows */}
            <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full opacity-15 pointer-events-none" style={{ background: "radial-gradient(circle, #f59e0b, transparent 60%)" }} />
            <div className="absolute -bottom-8 right-20 w-32 h-32 rounded-full opacity-10 pointer-events-none" style={{ background: "radial-gradient(circle, #fbbf24, transparent 60%)" }} />
          </div>
        </div>
      )}

      {/* ─── STATS GRID ─── */}
      <div className="a1 grid grid-cols-4 gap-3 mb-8">
        {stats.map(({ value, label, accent, link, linkText, icon }) => {
          const a = accentMap[accent];
          return (
            <div
              key={label}
              className="group relative rounded-xl p-[1px] transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${a.border}, rgba(255,255,255,.05))`,
              }}
            >
              <div
                className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ boxShadow: `0 0 30px -4px ${a.glow}` }}
              />
              <div
                className="relative rounded-xl px-5 py-5 h-full"
                style={{ background: "rgba(14,14,20,.75)" }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${a.glow}` }}>
                    {icon}
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,.8)" }}>
                    {label}
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-3xl font-extrabold tracking-tight text-white tabular-nums">
                    <AnimatedCounter target={value} />
                  </span>
                  {link && (
                    <Link
                      href={link}
                      className="text-[11px] font-semibold text-amber-400 transition-colors hover:text-amber-300"
                    >
                      {linkText}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── RECENT VIDEOS (card grid) ─── */}
      <div className="a2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,.7)" }}>
            Recent Videos
          </h2>
          {orders.length > 6 && (
            <Link href="/dashboard/videos" className="text-[12px] font-medium text-violet-400 hover:text-violet-300 transition-colors">
              View all →
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16 px-6 rounded-2xl" style={{ background: "rgba(14,14,20,.5)", border: "1px solid rgba(255,255,255,.04)" }}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto mb-4 text-white/10">
              <rect x="4" y="8" width="32" height="24" rx="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M17 14l8 6-8 6V14z" fill="currentColor" />
            </svg>
            <h3 className="text-[16px] font-bold text-white mb-1">No videos yet</h3>
            <p className="text-[13px] text-white/40 mb-5">Create your first video and it will appear here</p>
            <Link href="/dashboard/order" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-semibold text-white no-underline" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>
              Create Video
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {recentOrders.map((order: any, i: number) => (
              <VideoCard key={order.id} order={order} onClick={() => setSelectedOrder(order)} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* Video detail overlay */}
      {selectedOrder && (
        <VideoDetail
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={(updated) => {
            setOrders(prev => prev.map(o => o.id === updated.id ? updated : o));
            setSelectedOrder(updated);
          }}
        />
      )}
    </div>
  );
}
