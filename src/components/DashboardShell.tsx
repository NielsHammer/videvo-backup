"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV = [
  { href: "/dashboard",          label: "Overview",   icon: "⬡" },
  { href: "/dashboard/videos",   label: "My Videos",  icon: "▶" },
  { href: "/dashboard/order",    label: "New Video",  icon: "+" },
  { href: "/dashboard/messages", label: "Messages",   icon: "✉" },
  { href: "/dashboard/settings", label: "Settings",   icon: "⚙" },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const [credits, setCredits] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      const { data: p } = await supabase.from("profiles").select("credits_remaining, first_name, role").eq("id", user.id).single();
      if (p) {
        setCredits(p.credits_remaining || 0);
        setName(p.first_name || "");
        setIsAdmin(p.role === "admin");
      }
    };
    load();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const sidebarContent = (
    <div style={{
      width: "220px", minHeight: "100vh",
      background: "#0A0A0F",
      borderRight: "1px solid rgba(124,58,237,0.12)",
      display: "flex", flexDirection: "column",
      padding: "0",
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* Logo */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(124,58,237,0.1)" }}>
        <Link href="/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "32px", height: "32px",
            background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
            borderRadius: "8px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 900, fontSize: "15px", color: "#fff",
            boxShadow: "0 0 16px rgba(124,58,237,0.3)",
          }}>V</div>
          <span style={{ fontSize: "15px", fontWeight: 700, color: "#fff", letterSpacing: "-0.2px" }}>Videvo</span>
        </Link>
      </div>

      {/* Credits badge */}
      {credits !== null && (
        <div style={{ padding: "16px 20px" }}>
          <div style={{
            background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)",
            borderRadius: "10px", padding: "12px 14px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div>
              <div style={{ fontSize: "10px", fontWeight: 600, color: "#7C3AED", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "2px" }}>Credits</div>
              <div style={{ fontSize: "22px", fontWeight: 800, color: "#fff", lineHeight: 1 }}>{credits}</div>
            </div>
            <Link href="/pricing" style={{
              fontSize: "11px", fontWeight: 700, color: "#F59E0B", textDecoration: "none",
              background: "rgba(245,158,11,0.15)", padding: "5px 10px", borderRadius: "6px",
              border: "1px solid rgba(245,158,11,0.3)",
            }}>+ Buy</Link>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: "4px 12px" }}>
        {NAV.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} style={{ textDecoration: "none" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: "10px",
                padding: "9px 10px", borderRadius: "8px", marginBottom: "2px",
                background: active ? "rgba(124,58,237,0.12)" : "transparent",
                border: active ? "1px solid rgba(124,58,237,0.2)" : "1px solid transparent",
                transition: "all 0.15s",
                cursor: "pointer",
              }}>
                <span style={{
                  fontSize: "14px", width: "18px", textAlign: "center",
                  color: active ? "#a78bfa" : "#475569",
                }}>{icon}</span>
                <span style={{
                  fontSize: "14px", fontWeight: active ? 600 : 500,
                  color: active ? "#e2e8f0" : "#64748b",
                  letterSpacing: "-0.1px",
                }}>{label}</span>
                {active && <div style={{ marginLeft: "auto", width: "4px", height: "4px", borderRadius: "50%", background: "#7C3AED" }} />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Admin button */}
      {isAdmin && (
        <div style={{ padding: "0 12px", marginBottom: "4px" }}>
          <a href="/admin" style={{ textDecoration: "none" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "9px 10px", borderRadius: "8px",
              background: "rgba(245,158,11,0.08)",
              border: "1px solid rgba(245,158,11,0.2)",
              cursor: "pointer",
            }}>
              <span style={{ fontSize: "14px", width: "18px", textAlign: "center", color: "#F59E0B" }}>⚡</span>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "#F59E0B", letterSpacing: "-0.1px" }}>Admin Panel</span>
            </div>
          </a>
        </div>
      )}

      {/* User section */}
      <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(124,58,237,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
          <div style={{
            width: "32px", height: "32px", borderRadius: "50%",
            background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "13px", fontWeight: 700, color: "#fff", flexShrink: 0,
          }}>{name ? name[0].toUpperCase() : "U"}</div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#cbd5e1", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name || "My Account"}</div>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          style={{
            width: "100%", padding: "7px 10px",
            background: "transparent", border: "1px solid rgba(124,58,237,0.15)",
            borderRadius: "7px", fontSize: "12px", fontWeight: 500, color: "#475569",
            cursor: "pointer", transition: "all 0.15s", textAlign: "center",
          }}
        >Sign out</button>
      </div>
    </div>
  );

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: "#0A0A0F",
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 40 }}
          onClick={() => setMobileOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", left: 0, top: 0, bottom: 0 }}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Sidebar — always visible on desktop */}
      <div style={{ width: "220px", flexShrink: 0, display: "flex" }} className="sidebar-wrapper">
        {sidebarContent}
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top bar */}
        <div style={{
          padding: "16px 32px",
          borderBottom: "1px solid rgba(124,58,237,0.1)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "rgba(10,10,15,0.95)",
          backdropFilter: "blur(10px)",
          position: "sticky", top: 0, zIndex: 20,
        }}>
          <div style={{ fontSize: "13px", color: "#475569" }}>
            {NAV.find(n => n.href === pathname || (n.href !== "/dashboard" && pathname.startsWith(n.href)))?.label || "Dashboard"}
          </div>
          <Link
            href="/dashboard/order"
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              padding: "8px 16px",
              background: "linear-gradient(135deg, #7C3AED, #4F46E5)",
              borderRadius: "8px", fontSize: "13px", fontWeight: 700, color: "#fff",
              textDecoration: "none",
              boxShadow: "0 2px 12px rgba(124,58,237,0.3)",
            }}
          >
            <span style={{ fontSize: "16px", lineHeight: 1 }}>+</span> New Video
          </Link>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, padding: "32px", maxWidth: "1100px", width: "100%" }}>
          {children}
        </div>
      </div>
    </div>
  );
}
