"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
  delivered:     { label: "Ready",      dot: "bg-emerald-500", badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" },
  completed:     { label: "Ready",      dot: "bg-emerald-500", badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-400" },
  processing:    { label: "Generating", dot: "bg-violet-500",  badge: "border-violet-500/20 bg-violet-500/10 text-violet-400" },
  queued:        { label: "Queued",     dot: "bg-zinc-500",    badge: "border-zinc-500/20 bg-zinc-500/10 text-zinc-400" },
  not_satisfied: { label: "Dispute",    dot: "bg-orange-500",  badge: "border-orange-500/20 bg-orange-500/10 text-orange-400" },
  failed:        { label: "Failed",     dot: "bg-red-500",     badge: "border-red-500/20 bg-red-500/10 text-red-400" },
};

const fallbackStatus = { label: "Unknown", dot: "bg-zinc-500", badge: "border-zinc-500/20 bg-zinc-500/10 text-zinc-400" };

export default function DashboardPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [credits, setCredits] = useState(0);
  const [name, setName] = useState("");
  const [tier, setTier] = useState("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("credits_remaining, first_name, subscription_tier")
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
        setTier(profile.subscription_tier || "");
      }
      if (data) setOrders(data);
      setLoading(false);
    };
    load();
  }, []);

  const completed = orders.filter((o: any) => ["completed", "delivered"].includes(o.status)).length;
  const inProgress = orders.filter((o: any) => ["queued", "processing"].includes(o.status)).length;
  const recentOrders = orders.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="text-zinc-300">
      {/* Header */}
      <div className="mb-8 ani">
        <h1 className="text-2xl font-extrabold text-zinc-50 tracking-tight">
          {name ? `Welcome back, ${name}` : "Dashboard"}
        </h1>
        <p className="text-sm text-zinc-500 mt-1">Overview of your video production</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-px bg-zinc-800/50 rounded-xl border border-zinc-800 overflow-hidden mb-8 ani-1">
        {[
          { value: credits, label: "Credits Available", link: credits <= 2 ? "/pricing" : undefined },
          { value: completed, label: "Videos Delivered" },
          { value: inProgress, label: "In Production" },
          { value: orders.length, label: "Total Orders" },
        ].map(({ value, label, link }) => (
          <div key={label} className="bg-[#09090b] px-5 py-5">
            <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-2">
              {label}
            </div>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-extrabold text-zinc-100 tracking-tight">{value}</span>
              {link && (
                <Link
                  href={link}
                  className="text-[11px] font-semibold text-amber-500 hover:text-amber-400 transition-colors"
                >
                  Top up
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="ani-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Recent Videos
          </h2>
          {orders.length > 5 && (
            <Link
              href="/dashboard/videos"
              className="text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors"
            >
              View all
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 py-16 text-center">
            <p className="text-sm font-semibold text-zinc-400 mb-1">No videos yet</p>
            <p className="text-sm text-zinc-600 mb-6">Generate your first AI-powered video</p>
            <Link
              href="/dashboard/order"
              className="inline-block px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors"
            >
              Generate your first video
            </Link>
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-800 overflow-hidden divide-y divide-zinc-800/80">
            {recentOrders.map((order: any) => {
              const s = statusConfig[order.status] || fallbackStatus;
              const isDelivered = ["delivered", "completed"].includes(order.status);
              const date = new Date(order.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              });

              return (
                <div
                  key={order.id}
                  className="flex items-center gap-4 px-5 py-3.5 bg-[#09090b] hover:bg-zinc-900/80 transition-colors"
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${s.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-200 truncate">
                      {order.topic}
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">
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
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors shrink-0"
                    >
                      Download
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
