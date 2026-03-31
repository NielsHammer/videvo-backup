"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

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

  const completed = orders.filter((o: any) => ["completed", "delivered"].includes(o.status)).length;
  const inProgress = orders.filter((o: any) => ["queued", "processing"].includes(o.status)).length;
  const recentOrders = orders.slice(0, 5);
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
    { value: credits, label: "Videos Available", accent: "violet", link: credits <= 2 ? "/pricing" : undefined, linkText: "Get more" },
    { value: completed, label: "Completed", accent: "emerald" },
    { value: inProgress, label: "Generating", accent: "amber" },
    { value: orders.length, label: "Total Videos", accent: "slate" },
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
            <div className="flex items-center gap-5">
              {/* Icon */}
              <div
                className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, rgba(245,158,11,.2), rgba(251,191,36,.15))",
                  border: "1px solid rgba(245,158,11,.25)",
                  boxShadow: "0 0 20px -4px rgba(245,158,11,.2)",
                }}
              >
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path d="M11 2l2.1 4.3 4.7.7-3.4 3.3.8 4.7L11 12.8 6.8 15l.8-4.7L4.2 7l4.7-.7L11 2z" fill="#F59E0B" opacity="0.9" />
                </svg>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 mb-1">
                  <p className="text-[15px] font-bold text-white">
                    Free 1-on-1 Strategy Call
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
                  Learn how to build <span className="font-semibold text-amber-400">$5,000/month passive income</span> with YouTube automation. We&apos;ll map out your exact strategy, niche, and content plan.
                </p>
                <p className="text-[12px] flex items-center gap-1.5" style={{ color: "rgba(255,255,255,.4)" }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" /><path d="M4 6l1.5 1.5L8 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Join 1,000+ creators who&apos;ve started earning with automated YouTube channels
                </p>
              </div>

              {/* CTA Button */}
              <a
                href="https://calendly.com/videvo/strategy"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 px-5 py-2.5 rounded-lg text-[13px] font-bold text-black no-underline transition-all duration-200 hover:brightness-110"
                style={{
                  background: "linear-gradient(135deg, #F59E0B, #FBBF24)",
                  boxShadow: "0 0 20px -4px rgba(245,158,11,.4), 0 0 0 1px rgba(245,158,11,.3)",
                }}
              >
                Book free call
              </a>
            </div>

            {/* Limited spots badge */}
            <div
              className="absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-semibold"
              style={{ background: "rgba(245,158,11,.1)", color: "rgba(251,191,36,.7)", border: "1px solid rgba(245,158,11,.12)" }}
            >
              Limited spots
            </div>

            {/* Decorative glows */}
            <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full opacity-15 pointer-events-none" style={{ background: "radial-gradient(circle, #f59e0b, transparent 60%)" }} />
            <div className="absolute -bottom-8 right-20 w-32 h-32 rounded-full opacity-10 pointer-events-none" style={{ background: "radial-gradient(circle, #fbbf24, transparent 60%)" }} />
          </div>
        </div>
      )}

      {/* ─── STATS GRID ─── */}
      <div className="a1 grid grid-cols-4 gap-3 mb-8">
        {stats.map(({ value, label, accent, link, linkText }) => {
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
                <div className="text-[11px] font-semibold uppercase tracking-wider mb-3" style={{ color: "rgba(255,255,255,.8)" }}>
                  {label}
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

      {/* ─── RECENT ORDERS ─── */}
      <div className="a2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,.7)" }}>
            Recent Videos
          </h2>
          {orders.length > 5 && (
            <Link
              href="/dashboard/videos"
              className="text-[12px] font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              View all
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div
            className="relative overflow-hidden rounded-xl p-[1px]"
            style={{ background: "linear-gradient(135deg, rgba(139,92,246,.2), rgba(79,70,229,.1), rgba(139,92,246,.15))" }}
          >
            <div
              className="relative rounded-xl py-20 px-6 text-center overflow-hidden"
              style={{ background: "rgba(14,14,20,.8)" }}
            >
              {/* Animated illustration */}
              <div className="relative mx-auto mb-8 w-24 h-24">
                <div
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background: "linear-gradient(135deg, rgba(139,92,246,.2), rgba(79,70,229,.15))",
                    border: "1px solid rgba(139,92,246,.15)",
                    animation: "float-y 4s ease-in-out infinite",
                  }}
                />
                <div
                  className="absolute inset-2 rounded-xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, rgba(139,92,246,.12), rgba(79,70,229,.08))" }}
                >
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-violet-400">
                    <rect x="4" y="6" width="24" height="20" rx="3" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M13 12l7 4-7 4V12z" fill="currentColor" opacity="0.6" />
                  </svg>
                </div>
                <div
                  className="absolute w-2 h-2 rounded-full"
                  style={{
                    background: "linear-gradient(135deg, #8b5cf6, #f59e0b)",
                    top: "-4px",
                    left: "50%",
                    animation: "orbit 6s linear infinite",
                    transformOrigin: "0 56px",
                  }}
                />
                <div className="absolute -inset-8 rounded-full" style={{ background: "radial-gradient(circle, rgba(139,92,246,.12), transparent 60%)" }} />
              </div>

              <h3 className="text-xl font-bold text-white mb-2 tracking-tight">
                No videos yet
              </h3>
              <p className="text-[14px] max-w-sm mx-auto mb-8 leading-relaxed" style={{ color: "rgba(255,255,255,.5)" }}>
                Your generated videos will show up here. Use the Create button above to get started!
              </p>

              <Link
                href="/dashboard/order"
                className="group relative inline-flex items-center gap-2 px-7 py-3 rounded-xl text-[14px] font-semibold text-white no-underline transition-all duration-300"
                style={{
                  background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
                  boxShadow: "0 0 30px -4px rgba(139,92,246,.4), 0 0 0 1px rgba(139,92,246,.3)",
                  animation: "cta-pulse 3s ease-in-out infinite",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M8 3v10M3 8h10" />
                </svg>
                Generate your first video
              </Link>

              <div className="absolute top-8 left-[20%] w-1 h-1 rounded-full bg-violet-500/30" style={{ animation: "float-y 5s ease-in-out infinite" }} />
              <div className="absolute top-16 right-[25%] w-1.5 h-1.5 rounded-full bg-indigo-500/20" style={{ animation: "float-y 7s ease-in-out infinite reverse" }} />
              <div className="absolute bottom-12 left-[35%] w-1 h-1 rounded-full bg-amber-500/20" style={{ animation: "float-y 6s ease-in-out infinite" }} />
            </div>
          </div>
        ) : (
          <div
            className="rounded-xl overflow-hidden p-[1px]"
            style={{ background: "linear-gradient(180deg, rgba(139,92,246,.1), rgba(255,255,255,.03))" }}
          >
            <div className="rounded-xl overflow-hidden">
              {recentOrders.map((order: any, i: number) => {
                const s = statusConfig[order.status] || fallbackStatus;
                const isDelivered = ["delivered", "completed"].includes(order.status);
                const date = new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                const thumbMatch = order.thumbnail_url?.match(/\/output\/(.+)$/);
                const thumb = thumbMatch ? `/api/files?path=output/${thumbMatch[1]}` : null;

                return (
                  <Link
                    key={order.id}
                    href="/dashboard/videos"
                    className="flex items-center gap-4 px-5 py-3 transition-all duration-200 hover:bg-white/[0.02] no-underline"
                    style={{
                      background: "rgba(14,14,20,.7)",
                      borderBottom: i < recentOrders.length - 1 ? "1px solid rgba(255,255,255,.04)" : "none",
                    }}
                  >
                    {/* Mini thumbnail */}
                    <div className="shrink-0 w-16 h-9 rounded-md overflow-hidden" style={{ background: "rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.04)" }}>
                      {isDelivered && thumb ? (
                        <img src={thumb} alt="" className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          {["queued","processing"].includes(order.status) ? (
                            <div className="w-4 h-4 border border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
                          ) : (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9l5 3-5 3V9z" fill="rgba(255,255,255,.08)" /></svg>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-white/90 truncate">{order.topic}</p>
                      <p className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,.35)" }}>{order.order_number} · {date}</p>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${s.badge}`}>{s.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
