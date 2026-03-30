"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1.5" y="1.5" width="5" height="5" rx="1" />
        <rect x="9.5" y="1.5" width="5" height="5" rx="1" />
        <rect x="1.5" y="9.5" width="5" height="5" rx="1" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      </svg>
    ),
  },
  {
    href: "/dashboard/videos",
    label: "My Videos",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="12" height="10" rx="2" />
        <path d="M6.5 6.5l3 1.5-3 1.5V6.5z" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    href: "/dashboard/order",
    label: "New Video",
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 5.5v5M5.5 8h5" />
      </svg>
    ),
  },
];

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [videos, setVideos] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { data: p } = await supabase
        .from("profiles")
        .select("credits_remaining, first_name, role")
        .eq("id", user.id)
        .single();
      if (p) {
        setVideos(p.credits_remaining ?? 0);
        setName(p.first_name || "");
        setIsAdmin(p.role === "admin");
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const isActive = (href: string) =>
    pathname === href ||
    (href !== "/dashboard" && pathname.startsWith(href));

  const initials = name
    ? name
        .split(" ")
        .map((w: string) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="flex min-h-screen bg-[#0A0A0F] font-sans text-white">
      {/* Animated background — shared with landing page */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute" style={{ inset: "-80px", animation: "grid-drift 28s linear infinite" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(139,92,246,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,.04) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            animation: "pulse-grid 6s ease-in-out infinite",
          }} />
        </div>
        <div className="absolute" style={{ top: "-15%", left: "50%", width: 900, height: 900, borderRadius: "50%", opacity: 0.06, background: "radial-gradient(circle, #7c3aed, transparent 60%)", animation: "orb-a 26s ease-in-out infinite" }} />
        <div className="absolute" style={{ bottom: "-10%", right: "-5%", width: 700, height: 700, borderRadius: "50%", opacity: 0.04, background: "radial-gradient(circle, #4f46e5, transparent 60%)", animation: "orb-b 32s ease-in-out infinite" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(10,10,15,0.85) 100%)" }} />
      </div>

      {/* Sidebar — glassmorphism */}
      <aside
        className="relative z-20 flex w-[240px] shrink-0 flex-col"
        style={{
          background: "rgba(10,10,15,.6)",
          backdropFilter: "blur(24px) saturate(1.4)",
          borderRight: "1px solid rgba(139,92,246,.08)",
        }}
      >
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 px-5">
          <div
            className="flex h-[22px] w-[22px] items-center justify-center rounded-md text-[11px] font-bold leading-none text-white"
            style={{
              background: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
              animation: "logo-glow 4s ease-in-out infinite",
            }}
          >
            V
          </div>
          <span className="text-[14px] font-semibold tracking-tight text-white/90">
            Videvo
          </span>
        </div>

        {/* Videos remaining */}
        {videos !== null && (
          <div
            className="mx-4 mb-4 rounded-lg px-3 py-2.5"
            style={{
              background: "rgba(139,92,246,.06)",
              border: "1px solid rgba(139,92,246,.12)",
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[12px] font-medium text-violet-300/60">
                  Videos
                </span>
                <span className="text-[16px] font-bold tabular-nums text-white">
                  {videos}
                </span>
              </div>
              <Link
                href="/pricing"
                className="text-[11px] font-semibold text-amber-400/80 transition-colors hover:text-amber-300"
              >
                Get more
              </Link>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 px-3">
          {NAV.map(({ href, label, icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[8px] text-[13px] font-medium transition-all duration-200 ${
                  active
                    ? "text-white"
                    : "text-white/35 hover:text-white/70"
                }`}
                style={active ? {
                  background: "rgba(139,92,246,.1)",
                  boxShadow: "0 0 20px -4px rgba(139,92,246,.15)",
                } : {}}
              >
                {/* Hover glow */}
                {!active && (
                  <span
                    className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{ background: "rgba(139,92,246,.04)" }}
                  />
                )}
                <span className={`relative shrink-0 ${active ? "text-violet-400" : ""}`}>
                  {icon}
                </span>
                <span className="relative">{label}</span>
                {active && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[2px] rounded-r-full"
                    style={{ background: "linear-gradient(180deg, #8b5cf6, #6d28d9)" }}
                  />
                )}
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              className="group relative mt-4 flex items-center gap-2.5 rounded-lg px-2.5 py-[8px] text-[13px] font-medium text-white/25 transition-all duration-200 hover:text-white/50"
            >
              <span className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={{ background: "rgba(139,92,246,.04)" }} />
              <svg className="relative shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8" cy="8" r="2.5" />
                <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.1 3.1l1.4 1.4M11.5 11.5l1.4 1.4M3.1 12.9l1.4-1.4M11.5 4.5l1.4-1.4" />
              </svg>
              <span className="relative">Admin</span>
            </Link>
          )}
        </nav>

        {/* User */}
        <div className="px-4 py-3" style={{ borderTop: "1px solid rgba(139,92,246,.06)" }}>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-violet-300"
              style={{
                background: "rgba(139,92,246,.12)",
                border: "1px solid rgba(139,92,246,.15)",
              }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium text-white/60">
                {name || "Account"}
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="shrink-0 rounded-md px-2 py-1 text-[11px] font-medium text-white/20 transition-all duration-200 hover:bg-white/[0.04] hover:text-white/40"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Top bar — glassmorphism */}
        <header
          className="flex h-14 shrink-0 items-center justify-between px-8"
          style={{
            background: "rgba(10,10,15,.4)",
            backdropFilter: "blur(16px) saturate(1.3)",
            borderBottom: "1px solid rgba(139,92,246,.06)",
          }}
        >
          <div /> {/* spacer */}
          <Link
            href="/dashboard/order"
            className="group relative flex items-center gap-2 rounded-lg px-4 py-[7px] text-[13px] font-semibold text-white no-underline transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, #7C3AED, #6D28D9)",
              boxShadow: "0 0 20px -4px rgba(139,92,246,.3), 0 0 0 1px rgba(139,92,246,.3)",
            }}
          >
            <span className="absolute inset-0 rounded-lg opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "linear-gradient(135deg, #8b5cf6, #7C3AED)" }} />
            <svg className="relative" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M7 2v10M2 7h10" />
            </svg>
            <span className="relative">New Video</span>
          </Link>
        </header>

        {/* Content with page transition */}
        <main className="flex-1 overflow-y-auto px-8 py-8">
          <div className="dash-enter mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
