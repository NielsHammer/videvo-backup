"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/videos", label: "My Videos" },
  { href: "/dashboard/order", label: "New Video" },
  { href: "/dashboard/messages", label: "Messages" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [credits, setCredits] = useState<number | null>(null);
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
        setCredits(p.credits_remaining ?? 0);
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

  const currentPage =
    NAV.find((n) => isActive(n.href))?.label || "Dashboard";

  const initials = name
    ? name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="flex min-h-screen bg-[#09090b] font-sans text-white">
      {/* Sidebar */}
      <aside className="flex w-[240px] shrink-0 flex-col border-r border-white/[0.06] bg-[#09090b]">
        {/* Logo */}
        <div className="flex h-14 items-center gap-2.5 px-5">
          <div className="flex h-[22px] w-[22px] items-center justify-center rounded-md bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-[11px] font-bold leading-none text-white">
            V
          </div>
          <span className="text-[14px] font-semibold tracking-tight text-white/90">
            Videvo
          </span>
        </div>

        {/* Credits */}
        {credits !== null && (
          <div className="mx-4 mb-4 flex items-center justify-between rounded-md border border-white/[0.06] bg-white/[0.03] px-3 py-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[13px] font-medium text-white/50">
                Credits
              </span>
              <span className="text-[15px] font-semibold tabular-nums text-white">
                {credits}
              </span>
            </div>
            <Link
              href="/pricing"
              className="text-[12px] font-medium text-[#F59E0B] transition-colors hover:text-[#FBBF24]"
            >
              Top up
            </Link>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-0.5 px-3">
          {NAV.map(({ href, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] font-medium transition-colors ${
                  active
                    ? "text-white"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                {active && (
                  <span className="h-[5px] w-[5px] shrink-0 rounded-full bg-[#7C3AED]" />
                )}
                <span className={active ? "" : "ml-[15px]"}>{label}</span>
              </Link>
            );
          })}

          {isAdmin && (
            <Link
              href="/admin"
              className="mt-4 flex items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] font-medium text-white/30 transition-colors hover:text-white/60"
            >
              <span className="ml-[15px]">Admin</span>
            </Link>
          )}
        </nav>

        {/* User */}
        <div className="border-t border-white/[0.06] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[11px] font-semibold text-white/70">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium text-white/70">
                {name || "Account"}
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="shrink-0 text-[12px] font-medium text-white/25 transition-colors hover:text-white/50"
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.06] px-8">
          <h1 className="text-[14px] font-medium text-white/50">
            {currentPage}
          </h1>
          <Link
            href="/dashboard/order"
            className="flex items-center gap-1.5 rounded-md bg-[#7C3AED] px-3.5 py-[6px] text-[13px] font-semibold text-white transition-colors hover:bg-[#6D28D9]"
          >
            New Video
          </Link>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-8 py-8">
          <div className="mx-auto w-full max-w-[1100px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
