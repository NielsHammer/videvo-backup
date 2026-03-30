"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
  delivered:     { label: "Ready",      dot: "bg-emerald-500", badge: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400" },
  completed:     { label: "Ready",      dot: "bg-emerald-500", badge: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-400" },
  processing:    { label: "Generating", dot: "bg-violet-500",  badge: "border-violet-500/20 bg-violet-500/[0.08] text-violet-400" },
  queued:        { label: "Queued",     dot: "bg-zinc-500",    badge: "border-zinc-500/20 bg-zinc-500/[0.08] text-zinc-400" },
  not_satisfied: { label: "Dispute",    dot: "bg-orange-500",  badge: "border-orange-500/20 bg-orange-500/[0.08] text-orange-400" },
  failed:        { label: "Failed",     dot: "bg-red-500",     badge: "border-red-500/20 bg-red-500/[0.08] text-red-400" },
};

const fallbackStatus = { label: "Unknown", dot: "bg-zinc-500", badge: "border-zinc-500/20 bg-zinc-500/[0.08] text-zinc-400" };

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * target);
      setCount(start);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return <span ref={ref}>{count}{suffix}</span>;
}

function getGreeting(name: string) {
  const hour = new Date().getHours();
  if (hour < 12) return { time: "Good morning", emoji: "" };
  if (hour < 17) return { time: "Good afternoon", emoji: "" };
  return { time: "Good evening", emoji: "" };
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
  const greeting = getGreeting(name);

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

  const accentMap: Record<string, { border: string; glow: string; text: string }> = {
    violet:  { border: "rgba(139,92,246,.2)", glow: "rgba(139,92,246,.08)", text: "text-violet-400" },
    emerald: { border: "rgba(16,185,129,.2)", glow: "rgba(16,185,129,.06)", text: "text-emerald-400" },
    amber:   { border: "rgba(245,158,11,.2)", glow: "rgba(245,158,11,.06)", text: "text-amber-400" },
    slate:   { border: "rgba(148,163,184,.12)", glow: "rgba(148,163,184,.03)", text: "text-slate-400" },
  };

  return (
    <div className="text-zinc-300">
      {/* Greeting */}
      <div className="mb-8 a0">
        <p className="text-[13px] font-medium text-violet-400/60 mb-1 tracking-wide">
          {greeting.time}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight">
          <span className="text-white">{name ? `Welcome back, ${name}` : "Welcome back"}</span>
        </h1>
        <p className="text-[14px] text-zinc-500 mt-1.5">Here&apos;s what&apos;s happening with your videos</p>
      </div>

      {/* Implementation call banner */}
      {showCallBanner && (
        <div
          className="a1 mb-8 relative overflow-hidden rounded-xl p-[1px]"
          style={{
            background: "linear-gradient(135deg, rgba(139,92,246,.3), rgba(245,158,11,.2), rgba(139,92,246,.1))",
          }}
        >
          <div
            className="relative rounded-xl px-6 py-4 flex items-center justify-between gap-4"
            style={{
              background: "rgba(10,10,15,.85)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center gap-4 min-w-0">
              <div
                className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, rgba(245,158,11,.15), rgba(139,92,246,.15))",
                  border: "1px solid rgba(245,158,11,.15)",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="14" height="12" rx="2" />
                  <path d="M3 8h14M7 4v-1M13 4v-1" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-white">
                  Book your free strategy session
                  <span className="ml-2 text-[12px] font-medium text-amber-400/70">$297 value</span>
                </p>
                <p className="text-[13px] text-zinc-500 mt-0.5 truncate">
                  Get a personalized video strategy from our team — maximize your results
                </p>
              </div>
            </div>
            <a
              href="https://calendly.com/videvo/strategy"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 px-4 py-2 rounded-lg text-[13px] font-semibold text-amber-400 no-underline transition-all duration-200 hover:text-amber-300"
              style={{
                background: "rgba(245,158,11,.1)",
                border: "1px solid rgba(245,158,11,.15)",
              }}
            >
              Book now
            </a>
            {/* Decorative glow */}
            <div className="absolute top-0 right-20 w-40 h-20 rounded-full opacity-20" style={{ background: "radial-gradient(circle, #f59e0b, transparent 70%)", filter: "blur(30px)" }} />
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="a1 grid grid-cols-4 gap-3 mb-8">
        {stats.map(({ value, label, accent, link, linkText }) => {
          const a = accentMap[accent];
          return (
            <div
              key={label}
              className="group relative rounded-xl p-[1px] transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${a.border}, rgba(255,255,255,.04))`,
              }}
            >
              {/* Glow on hover */}
              <div
                className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ boxShadow: `0 0 30px -4px ${a.glow.replace(")", "").replace("rgba", "rgba").replace(a.glow.split(",")[3], ".2)")}` }}
              />
              <div
                className="relative rounded-xl px-5 py-5 h-full"
                style={{
                  background: "rgba(10,10,15,.7)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-3">
                  {label}
                </div>
                <div className="flex items-end justify-between">
                  <span className={`text-3xl font-extrabold tracking-tight text-white tabular-nums`}>
                    <AnimatedCounter target={value} />
                  </span>
                  {link && (
                    <Link
                      href={link}
                      className={`text-[11px] font-semibold text-amber-400/70 transition-colors hover:text-amber-300`}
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

      {/* Recent orders */}
      <div className="a2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[12px] font-semibold text-zinc-500 uppercase tracking-wider">
            Recent Videos
          </h2>
          {orders.length > 5 && (
            <Link
              href="/dashboard/videos"
              className="text-[12px] font-medium text-violet-400/70 hover:text-violet-300 transition-colors"
            >
              View all
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          /* Empty state — exciting and inviting */
          <div
            className="relative overflow-hidden rounded-xl p-[1px]"
            style={{ background: "linear-gradient(135deg, rgba(139,92,246,.2), rgba(79,70,229,.1), rgba(139,92,246,.15))" }}
          >
            <div
              className="relative rounded-xl py-20 px-6 text-center overflow-hidden"
              style={{ background: "rgba(10,10,15,.8)" }}
            >
              {/* Animated gradient illustration */}
              <div className="relative mx-auto mb-8 w-24 h-24">
                <div
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background: "linear-gradient(135deg, rgba(139,92,246,.2), rgba(79,70,229,.15))",
                    border: "1px solid rgba(139,92,246,.15)",
                    animation: "float-y 4s ease-in-out infinite",
                    transformOrigin: "center",
                  }}
                />
                <div
                  className="absolute inset-2 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, rgba(139,92,246,.12), rgba(79,70,229,.08))",
                  }}
                >
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-violet-400">
                    <rect x="4" y="6" width="24" height="20" rx="3" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M13 12l7 4-7 4V12z" fill="currentColor" opacity="0.6" />
                  </svg>
                </div>
                {/* Orbiting dot */}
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
                {/* Glow */}
                <div className="absolute -inset-8 rounded-full" style={{ background: "radial-gradient(circle, rgba(139,92,246,.12), transparent 60%)" }} />
              </div>

              <h3 className="text-xl font-bold text-white mb-2 tracking-tight">
                Create your first video
              </h3>
              <p className="text-[14px] text-zinc-500 max-w-sm mx-auto mb-8 leading-relaxed">
                Type a topic and Videvo handles everything — script, voiceover, visuals, subtitles, and thumbnail. Ready to upload.
              </p>

              {/* Pulsing CTA button */}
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

              {/* Subtle particles */}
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
                const date = new Date(order.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });

                return (
                  <div
                    key={order.id}
                    className="flex items-center gap-4 px-5 py-3.5 transition-all duration-200 hover:bg-white/[0.02]"
                    style={{
                      background: "rgba(10,10,15,.7)",
                      borderBottom: i < recentOrders.length - 1 ? "1px solid rgba(255,255,255,.04)" : "none",
                      animationDelay: `${i * 0.05}s`,
                    }}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${s.dot}`}
                      style={{ boxShadow: `0 0 8px currentColor` }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-zinc-200 truncate">
                        {order.topic}
                      </p>
                      <p className="text-[12px] text-zinc-600 mt-0.5">
                        {order.order_number} -- {date}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border shrink-0 ${s.badge}`}
                    >
                      {s.label}
                    </span>
                    {isDelivered && (
                      <Link
                        href="/dashboard/videos"
                        className="text-[12px] font-semibold text-emerald-400/80 hover:text-emerald-300 transition-colors shrink-0"
                      >
                        Download
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
