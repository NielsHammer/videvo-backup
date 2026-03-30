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
      {/* ═══ ANIMATED BACKGROUND — YouTube money-making vibes ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Drifting grid */}
        <div className="absolute" style={{ inset: "-80px", animation: "grid-drift 30s linear infinite", willChange: "transform" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(139,92,246,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,.04) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            animation: "pulse-grid 8s ease-in-out infinite",
          }} />
        </div>

        {/* Light sweep */}
        <div className="absolute" style={{ width: 300, height: 600, top: -100, left: -150, background: "linear-gradient(135deg, transparent, rgba(139,92,246,.035), transparent)", animation: "light-sweep 14s linear infinite", willChange: "transform" }} />

        {/* Soft color orbs */}
        <div className="absolute" style={{ top: "-8%", left: "25%", width: 700, height: 700, borderRadius: "50%", opacity: 0.06, background: "radial-gradient(circle, #7c3aed, transparent 55%)", animation: "orb-float-1 22s ease-in-out infinite", willChange: "transform" }} />
        <div className="absolute" style={{ top: "50%", right: "-3%", width: 500, height: 500, borderRadius: "50%", opacity: 0.04, background: "radial-gradient(circle, #4f46e5, transparent 55%)", animation: "orb-float-2 28s ease-in-out infinite", willChange: "transform" }} />
        <div className="absolute" style={{ bottom: "10%", left: "5%", width: 350, height: 350, borderRadius: "50%", opacity: 0.025, background: "radial-gradient(circle, #f59e0b, transparent 55%)", animation: "orb-float-3 20s ease-in-out infinite", willChange: "transform" }} />

        {/* ── Floating YouTube-themed icons (very subtle) ── */}

        {/* Play button */}
        <svg style={{ position: "absolute", top: "12%", left: "65%", opacity: 0.04, animation: "yt-float-1 16s ease-in-out infinite", willChange: "transform" }} width="48" height="48" viewBox="0 0 48 48" fill="none">
          <rect x="2" y="8" width="44" height="32" rx="6" stroke="rgba(139,92,246,1)" strokeWidth="1.5" />
          <path d="M20 16l12 8-12 8V16z" fill="rgba(139,92,246,.6)" />
        </svg>

        {/* Subscriber bell */}
        <svg style={{ position: "absolute", top: "35%", right: "12%", opacity: 0.035, animation: "yt-float-2 20s ease-in-out infinite", willChange: "transform" }} width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M16 4c-4 0-8 3-8 8v6l-2 2v1h20v-1l-2-2v-6c0-5-4-8-8-8z" stroke="rgba(245,158,11,1)" strokeWidth="1.2" />
          <circle cx="16" cy="28" r="2" fill="rgba(245,158,11,.5)" />
        </svg>

        {/* Trending arrow */}
        <svg style={{ position: "absolute", bottom: "25%", left: "18%", opacity: 0.035, animation: "yt-float-3 18s ease-in-out infinite", willChange: "transform" }} width="44" height="44" viewBox="0 0 44 44" fill="none">
          <polyline points="4,34 14,20 22,26 40,8" stroke="rgba(16,185,129,.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <polyline points="30,8 40,8 40,18" stroke="rgba(16,185,129,.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>

        {/* Dollar / revenue */}
        <svg style={{ position: "absolute", top: "60%", left: "55%", opacity: 0.03, animation: "yt-float-1 24s ease-in-out infinite reverse", willChange: "transform" }} width="36" height="36" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="18" r="15" stroke="rgba(245,158,11,.7)" strokeWidth="1.2" />
          <text x="18" y="23" textAnchor="middle" fill="rgba(245,158,11,.5)" fontSize="16" fontWeight="700">$</text>
        </svg>

        {/* Views counter */}
        <svg style={{ position: "absolute", top: "18%", left: "35%", opacity: 0.03, animation: "yt-float-2 22s ease-in-out infinite", willChange: "transform" }} width="40" height="24" viewBox="0 0 40 24" fill="none">
          <rect x="1" y="1" width="38" height="22" rx="4" stroke="rgba(139,92,246,.6)" strokeWidth="1" />
          <text x="20" y="16" textAnchor="middle" fill="rgba(139,92,246,.35)" fontSize="10" fontWeight="600">124K</text>
        </svg>

        {/* Thumbs up */}
        <svg style={{ position: "absolute", bottom: "35%", right: "22%", opacity: 0.03, animation: "yt-float-3 17s ease-in-out infinite reverse", willChange: "transform" }} width="30" height="30" viewBox="0 0 24 24" fill="none">
          <path d="M7 22V11M2 13v7a2 2 0 002 2h10.5a2.5 2.5 0 002.4-1.8l1.5-6A2.5 2.5 0 0016 11h-4V5a3 3 0 00-3-3l-1 5H7" stroke="rgba(139,92,246,.6)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        {/* Small play triangles scattered */}
        <svg style={{ position: "absolute", top: "75%", left: "42%", opacity: 0.025, animation: "yt-float-1 19s ease-in-out infinite", willChange: "transform" }} width="20" height="20" viewBox="0 0 20 20" fill="rgba(139,92,246,.4)">
          <polygon points="4,2 18,10 4,18" />
        </svg>
        <svg style={{ position: "absolute", top: "8%", right: "30%", opacity: 0.02, animation: "yt-float-2 25s ease-in-out infinite reverse", willChange: "transform" }} width="16" height="16" viewBox="0 0 20 20" fill="rgba(245,158,11,.3)">
          <polygon points="4,2 18,10 4,18" />
        </svg>

        {/* Revenue ticker text */}
        <div style={{ position: "absolute", top: "45%", left: "8%", opacity: 0.04, animation: "revenue-tick 8s ease-in-out infinite", willChange: "opacity", fontSize: "11px", fontWeight: 700, color: "rgba(16,185,129,.8)", fontFamily: "monospace", letterSpacing: "1px" }}>
          +$47.20
        </div>
        <div style={{ position: "absolute", bottom: "15%", right: "15%", opacity: 0.035, animation: "sub-count 6s ease-in-out infinite", willChange: "opacity", fontSize: "10px", fontWeight: 700, color: "rgba(239,68,68,.6)", fontFamily: "monospace" }}>
          +1 subscriber
        </div>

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
