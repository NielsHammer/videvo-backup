"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1.5" y="1.5" width="5" height="5" rx="1"/><rect x="9.5" y="1.5" width="5" height="5" rx="1"/><rect x="1.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>,
  },
  {
    href: "/dashboard/videos",
    label: "My Videos",
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="12" height="10" rx="2"/><path d="M6.5 6.5l3 1.5-3 1.5V6.5z" fill="currentColor" stroke="none"/></svg>,
  },
  {
    href: "/dashboard/order",
    label: "New Video",
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 5.5v5M5.5 8h5"/></svg>,
  },
  {
    href: "/dashboard/affiliate",
    label: "Affiliate",
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M6.5 9a3.5 3.5 0 005.28.38l2.1-2.1a3.5 3.5 0 00-4.95-4.95L7.88 3.38" /><path d="M9.5 7a3.5 3.5 0 00-5.28-.38l-2.1 2.1a3.5 3.5 0 004.95 4.95l1.05-1.05" /></svg>,
  },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const [videos, setVideos] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      const { data: p } = await supabase.from("profiles").select("credits_remaining, first_name, role").eq("id", user.id).single();
      if (p) { setVideos(p.credits_remaining ?? 0); setName(p.first_name || ""); setIsAdmin(p.role === "admin"); }
    };
    load();
  }, []);

  const handleSignOut = async () => { await supabase.auth.signOut(); router.push("/login"); };

  const isActive = (href: string) => pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

  const initials = name ? name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2) : "U";

  return (
    <div className="flex min-h-screen bg-[#0A0A0F] font-sans text-white">
      {/* ═══ ANIMATED BACKGROUND ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Primary drifting grid */}
        <div className="absolute" style={{ inset: "-80px", animation: "grid-drift 30s linear infinite", willChange: "transform" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(139,92,246,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,.05) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            animation: "pulse-grid 8s ease-in-out infinite",
          }} />
        </div>

        {/* Secondary finer grid — slightly offset, creates depth */}
        <div className="absolute" style={{ inset: "-40px", animation: "grid-drift 45s linear infinite reverse", willChange: "transform" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(79,70,229,.025) 1px, transparent 1px), linear-gradient(90deg, rgba(79,70,229,.025) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }} />
        </div>

        {/* Grid intersection dots — glow at grid crossings */}
        <div className="absolute" style={{ inset: "-80px", animation: "grid-drift 30s linear infinite", willChange: "transform" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: "radial-gradient(circle 1.5px, rgba(139,92,246,.12) 0%, transparent 100%)",
            backgroundSize: "64px 64px",
            animation: "pulse-grid 8s ease-in-out infinite",
          }} />
        </div>

        {/* Light sweep across grid */}
        <div className="absolute" style={{ width: 400, height: 800, top: -200, left: -200, background: "linear-gradient(135deg, transparent 30%, rgba(139,92,246,.04) 50%, transparent 70%)", animation: "light-sweep 16s linear infinite", willChange: "transform" }} />
        {/* Second sweep — amber, slower */}
        <div className="absolute" style={{ width: 300, height: 600, top: -100, left: -150, background: "linear-gradient(135deg, transparent 30%, rgba(245,158,11,.02) 50%, transparent 70%)", animation: "light-sweep 22s linear infinite 8s", willChange: "transform" }} />

        {/* Floating particles at grid intersections */}
        {[
          { top: "15%", left: "30%", size: 3, delay: 0, dur: 14, color: "139,92,246" },
          { top: "25%", left: "70%", size: 2, delay: 2, dur: 18, color: "139,92,246" },
          { top: "45%", left: "20%", size: 2.5, delay: 5, dur: 16, color: "79,70,229" },
          { top: "55%", left: "80%", size: 2, delay: 3, dur: 20, color: "139,92,246" },
          { top: "70%", left: "45%", size: 3, delay: 7, dur: 15, color: "79,70,229" },
          { top: "35%", left: "55%", size: 2, delay: 1, dur: 19, color: "245,158,11" },
          { top: "80%", left: "65%", size: 2.5, delay: 4, dur: 17, color: "139,92,246" },
          { top: "10%", left: "85%", size: 2, delay: 6, dur: 21, color: "79,70,229" },
          { top: "60%", left: "12%", size: 3, delay: 9, dur: 13, color: "245,158,11" },
          { top: "90%", left: "35%", size: 2, delay: 8, dur: 16, color: "139,92,246" },
        ].map((p, i) => (
          <div key={i} className="absolute rounded-full" style={{
            top: p.top, left: p.left,
            width: p.size, height: p.size,
            background: `rgba(${p.color},.5)`,
            boxShadow: `0 0 ${p.size * 3}px rgba(${p.color},.3)`,
            animation: `yt-float-${(i % 3) + 1} ${p.dur}s ease-in-out ${p.delay}s infinite`,
            willChange: "transform",
          }} />
        ))}

        {/* Subtle YouTube-themed ghost elements */}
        {/* Play button */}
        <svg style={{ position: "absolute", top: "18%", left: "72%", opacity: 0.03, animation: "yt-float-1 18s ease-in-out infinite", willChange: "transform" }} width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="2" y="7" width="36" height="26" rx="5" stroke={`rgba(139,92,246,1)`} strokeWidth="1" />
          <path d="M17 14l10 6-10 6V14z" fill="rgba(139,92,246,.5)" />
        </svg>

        {/* Trending up */}
        <svg style={{ position: "absolute", bottom: "22%", left: "25%", opacity: 0.025, animation: "yt-float-3 20s ease-in-out infinite", willChange: "transform" }} width="36" height="36" viewBox="0 0 36 36" fill="none">
          <polyline points="4,28 12,16 18,22 32,6" stroke="rgba(16,185,129,.6)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <polyline points="24,6 32,6 32,14" stroke="rgba(16,185,129,.6)" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>

        {/* Dollar */}
        <svg style={{ position: "absolute", top: "55%", left: "60%", opacity: 0.025, animation: "yt-float-2 22s ease-in-out infinite reverse", willChange: "transform" }} width="28" height="28" viewBox="0 0 28 28" fill="none">
          <circle cx="14" cy="14" r="12" stroke="rgba(245,158,11,.6)" strokeWidth="1" />
          <text x="14" y="19" textAnchor="middle" fill="rgba(245,158,11,.4)" fontSize="13" fontWeight="700">$</text>
        </svg>

        {/* Bell */}
        <svg style={{ position: "absolute", top: "40%", right: "15%", opacity: 0.025, animation: "yt-float-1 24s ease-in-out infinite", willChange: "transform" }} width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 3c-3 0-6 2.3-6 6v4.5L4.5 15v.75h15V15L18 13.5V9c0-3.7-3-6-6-6z" stroke="rgba(245,158,11,.6)" strokeWidth="1" />
          <circle cx="12" cy="21" r="1.5" fill="rgba(245,158,11,.35)" />
        </svg>

        {/* Revenue ticker */}
        <div style={{ position: "absolute", top: "48%", left: "8%", opacity: 0.035, animation: "revenue-tick 8s ease-in-out infinite", fontSize: "10px", fontWeight: 700, color: "rgba(16,185,129,.7)", fontFamily: "monospace", letterSpacing: "1px" }}>+$47.20</div>
        <div style={{ position: "absolute", bottom: "18%", right: "18%", opacity: 0.03, animation: "sub-count 6s ease-in-out infinite", fontSize: "9px", fontWeight: 700, color: "rgba(239,68,68,.5)", fontFamily: "monospace" }}>+1 subscriber</div>

        {/* Vignette */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, transparent 40%, rgba(10,10,15,0.9) 100%)" }} />
      </div>

      {/* ═══ SIDEBAR ═══ */}
      <aside className="relative z-20 flex w-[240px] shrink-0 flex-col" style={{ background: "rgba(10,10,15,.85)", borderRight: "1px solid rgba(139,92,246,.06)" }}>
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 px-5">
          <div className="flex h-[22px] w-[22px] items-center justify-center rounded-md text-[11px] font-bold text-white" style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", animation: "logo-glow 4s ease-in-out infinite" }}>V</div>
          <span className="text-[14px] font-semibold tracking-tight text-white/90">Videvo</span>
        </div>

        {/* Videos remaining */}
        {videos !== null && (
          <div className="mx-4 mb-4 rounded-lg px-3 py-2.5" style={{ background: "rgba(139,92,246,.06)", border: "1px solid rgba(139,92,246,.1)" }}>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[12px] font-medium text-white/55">Videos</span>
                <span className="text-[16px] font-bold tabular-nums text-white">{videos}</span>
              </div>
              <Link href="/pricing" className="text-[11px] font-semibold text-amber-400 hover:text-amber-300 transition-colors">Get more</Link>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 px-3">
          {NAV.map(({ href, label, icon }) => {
            const active = isActive(href);
            return (
              <Link key={href} href={href} className={`group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[8px] text-[13px] font-medium transition-all duration-200 ${active ? "text-white" : "text-white/50 hover:text-white/80"}`} style={active ? { background: "rgba(139,92,246,.1)", boxShadow: "0 0 20px -4px rgba(139,92,246,.12)" } : {}}>
                {!active && <span className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={{ background: "rgba(139,92,246,.04)" }} />}
                <span className={`relative shrink-0 ${active ? "text-violet-400" : ""}`}>{icon}</span>
                <span className="relative">{label}</span>
                {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2px] rounded-r-full" style={{ background: "linear-gradient(180deg, #8b5cf6, #6d28d9)" }} />}
              </Link>
            );
          })}
          {isAdmin && (
            <Link href="/admin" className="group relative mt-4 flex items-center gap-2.5 rounded-lg px-2.5 py-[8px] text-[13px] font-medium text-white/40 hover:text-white/65 transition-all duration-200">
              <span className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={{ background: "rgba(139,92,246,.04)" }} />
              <svg className="relative shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="2.5"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.1 3.1l1.4 1.4M11.5 11.5l1.4 1.4M3.1 12.9l1.4-1.4M11.5 4.5l1.4-1.4"/></svg>
              <span className="relative">Admin</span>
            </Link>
          )}
        </nav>

        {/* User */}
        <div className="px-4 py-3" style={{ borderTop: "1px solid rgba(139,92,246,.06)" }}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-violet-300" style={{ background: "rgba(139,92,246,.1)", border: "1px solid rgba(139,92,246,.12)" }}>{initials}</div>
            <div className="truncate text-[13px] font-medium text-white/65 flex-1 min-w-0">{name || "Account"}</div>
            <button onClick={handleSignOut} className="shrink-0 text-[11px] font-medium text-white/30 hover:text-white/50 transition-colors">Sign out</button>
          </div>
        </div>
      </aside>

      {/* ═══ MAIN ═══ */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between px-8" style={{ background: "rgba(10,10,15,.6)", borderBottom: "1px solid rgba(139,92,246,.05)" }}>
          <div />
          <Link href="/dashboard/order" className="group relative flex items-center gap-2 rounded-lg px-4 py-[7px] text-[13px] font-semibold text-white no-underline transition-all duration-300" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)", boxShadow: "0 0 20px -4px rgba(139,92,246,.25)" }}>
            <span className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "linear-gradient(135deg, #8b5cf6, #7C3AED)" }} />
            <svg className="relative" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 2v10M2 7h10"/></svg>
            <span className="relative">New Video</span>
          </Link>
        </header>
        <main className="flex-1 overflow-y-auto px-8 py-8">
          <div className="dash-enter mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
