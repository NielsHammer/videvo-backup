"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

export default function StrategyCallPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showReward, setShowReward] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (data) setProfile(data);
      setLoading(false);
    })();
  }, []);

  const alreadyAttended = profile?.implementation_call_attended;
  const alreadyBooked = profile?.implementation_call_booked;

  // Mark as booked when they interact with calendly
  const markBooked = async () => {
    if (!profile || alreadyBooked) return;
    await supabase.from("profiles").update({ implementation_call_booked: true }).eq("id", profile.id);
    setProfile({ ...profile, implementation_call_booked: true });
  };

  if (loading) return (
    <div className="flex items-center justify-center h-[50vh]">
      <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  // Already attended — show the reward state
  if (alreadyAttended) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md a0">
        <div className="mx-auto mb-6 w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(16,185,129,.15), rgba(16,185,129,.08))", border: "1px solid rgba(16,185,129,.2)" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Strategy call completed</h2>
        <p className="text-[14px] text-white/50 mb-2">Your 2 bonus videos have been added to your account.</p>
        <p className="text-[12px] text-white/30 mb-6">One strategy call per account. You can always purchase more videos or upgrade your plan.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/dashboard/order" className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white no-underline" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>Create a Video</Link>
          <Link href="/dashboard" className="px-5 py-2.5 rounded-lg text-sm font-medium text-white/60 no-underline border border-white/[0.08]">Dashboard</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8 a0">
        <div className="flex items-center gap-3 mb-4">
          <Link href="/dashboard" className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.05] transition-all no-underline">
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 4L6 9l6 5" /></svg>
          </Link>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Free Strategy Call</h1>
        </div>
      </div>

      {/* Benefits */}
      <div className="a1 grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl p-4" style={{ background: "#151024", border: "1px solid rgba(139,92,246,.2)" }}>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ background: "rgba(139,92,246,.15)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
          </div>
          <p className="text-[13px] font-bold text-white mb-1">1-on-1 Strategy</p>
          <p className="text-[11px] text-white/40">30 min call with our team to plan your YouTube channel and niche</p>
        </div>
        <div className="rounded-xl p-4" style={{ background: "#1a150d", border: "1px solid rgba(245,158,11,.2)" }}>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ background: "rgba(245,158,11,.15)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round">
              <path d="M20 12v10H4V12" /><path d="M2 7h20v5H2z" /><path d="M12 22V7" />
              <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
            </svg>
          </div>
          <p className="text-[13px] font-bold text-white mb-1">2 Free Videos</p>
          <p className="text-[11px] text-white/40">Show up to the call and receive 2 video credits instantly</p>
        </div>
        <div className="rounded-xl p-4" style={{ background: "#0d1a17", border: "1px solid rgba(16,185,129,.2)" }}>
          <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ background: "rgba(16,185,129,.15)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round"><path d="M12 20V10" /><path d="M18 20V4" /><path d="M6 20v-4" /></svg>
          </div>
          <p className="text-[13px] font-bold text-white mb-1">Growth Plan</p>
          <p className="text-[11px] text-white/40">Leave with a clear roadmap to passive income with YouTube</p>
        </div>
      </div>

      {/* Calendly embed area */}
      <div className="a2 rounded-xl overflow-hidden" style={{ background: "#111118", border: "1px solid rgba(255,255,255,.06)" }}>
        <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,.04)" }}>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" style={{ boxShadow: "0 0 6px rgba(16,185,129,.5)" }} />
            <span className="text-[12px] font-bold text-white/50 uppercase tracking-wider">Schedule your call</span>
          </div>
          <span className="text-[11px] text-white/25">30 minutes &middot; Free</span>
        </div>
        {/* Calendly will be embedded here once you have the link */}
        <div className="flex flex-col items-center justify-center py-20 px-6" onClick={markBooked}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.15)" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" /></svg>
          </div>
          <p className="text-[16px] font-bold text-white mb-1">Calendly will be embedded here</p>
          <p className="text-[13px] text-white/40 mb-4">Once you set up your Calendly, replace this with the embed code</p>
          <p className="text-[11px] text-white/20">Tip: Use Calendly&apos;s inline embed with <code className="text-violet-400/50">data-url=&quot;your-link&quot;</code></p>
        </div>
      </div>

      {/* Fine print */}
      <p className="text-[11px] text-white/20 text-center mt-4">One strategy call per account. 2 video credits are added automatically after you attend the call.</p>
    </div>
  );
}
