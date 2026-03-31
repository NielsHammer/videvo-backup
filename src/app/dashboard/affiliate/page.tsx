"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent: string }) {
  const glow: Record<string, string> = {
    violet: "rgba(139,92,246,.12)", emerald: "rgba(16,185,129,.10)", amber: "rgba(245,158,11,.10)", slate: "rgba(148,163,184,.06)",
  };
  const border: Record<string, string> = {
    violet: "rgba(139,92,246,.25)", emerald: "rgba(16,185,129,.25)", amber: "rgba(245,158,11,.25)", slate: "rgba(148,163,184,.15)",
  };
  return (
    <div className="rounded-xl p-[1px]" style={{ background: `linear-gradient(135deg, ${border[accent]}, rgba(255,255,255,.05))` }}>
      <div className="rounded-xl px-5 py-5" style={{ background: "rgba(14,14,20,.75)" }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: glow[accent] }}>{icon}</div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">{label}</span>
        </div>
        <span className="text-3xl font-extrabold tracking-tight text-white tabular-nums">{value}</span>
      </div>
    </div>
  );
}

export default function AffiliatePage() {
  const [affiliate, setAffiliate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("affiliates").select("*").eq("user_id", user.id).single();
      if (data) setAffiliate(data);
      setLoading(false);
    })();
  }, []);

  const apply = async () => {
    setApplying(true);
    const { data: { session } } = await supabase.auth.getSession();
    const res = await fetch("/api/affiliate-apply", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ note }),
    });
    if (res.ok) {
      const data = await res.json();
      setAffiliate(data);
    }
    setApplying(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(`https://videvo.io/ref/${affiliate.referral_code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-[50vh]">
      <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
    </div>
  );

  // Not applied yet
  if (!affiliate) return (
    <div className="max-w-lg mx-auto">
      <div className="a0 mb-8">
        <h1 className="text-2xl font-extrabold text-white tracking-tight mb-1">Affiliate Program</h1>
        <p className="text-[14px] text-white/40">Earn 20% recurring commission on every customer you refer.</p>
      </div>

      <div className="a1 rounded-xl p-6" style={{ background: "rgba(14,14,20,.8)", border: "1px solid rgba(139,92,246,.15)" }}>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,.12)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M20 8v6M23 11h-6" /></svg>
          </div>
          <div>
            <p className="text-[15px] font-bold text-white">Apply to become an affiliate</p>
            <p className="text-[12px] text-white/40">Get a unique referral link and start earning</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="rounded-lg p-3" style={{ background: "rgba(139,92,246,.06)" }}>
            <p className="text-[20px] font-extrabold text-violet-400">20%</p>
            <p className="text-[10px] text-white/40 font-medium">Recurring commission</p>
          </div>
          <div className="rounded-lg p-3" style={{ background: "rgba(16,185,129,.06)" }}>
            <p className="text-[20px] font-extrabold text-emerald-400">30d</p>
            <p className="text-[10px] text-white/40 font-medium">Cookie duration</p>
          </div>
          <div className="rounded-lg p-3" style={{ background: "rgba(245,158,11,.06)" }}>
            <p className="text-[20px] font-extrabold text-amber-400">$0</p>
            <p className="text-[10px] text-white/40 font-medium">Minimum payout</p>
          </div>
        </div>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Tell us how you plan to promote Videvo (optional)..."
          className="w-full px-4 py-3 rounded-lg text-[13px] text-white/90 placeholder-white/20 resize-none h-20 outline-none mb-4"
          style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }}
        />

        <button
          onClick={apply}
          disabled={applying}
          className="w-full py-3 rounded-xl text-[14px] font-bold text-white cursor-pointer transition-all"
          style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)", boxShadow: "0 0 20px -4px rgba(139,92,246,.3)" }}
        >
          {applying ? "Submitting..." : "Apply Now"}
        </button>
      </div>
    </div>
  );

  // Pending
  if (affiliate.status === "pending") return (
    <div className="max-w-lg mx-auto">
      <div className="a0 mb-8">
        <h1 className="text-2xl font-extrabold text-white tracking-tight mb-1">Affiliate Program</h1>
        <p className="text-[14px] text-white/40">Earn 20% recurring commission on every customer you refer.</p>
      </div>
      <div className="a1 rounded-xl p-8 text-center" style={{ background: "rgba(14,14,20,.8)", border: "1px solid rgba(245,158,11,.15)" }}>
        <div className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(245,158,11,.1)" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
        </div>
        <h2 className="text-lg font-bold text-white mb-2">Application under review</h2>
        <p className="text-[14px] text-white/45">We&apos;ll review your application and get back to you shortly. You&apos;ll see your affiliate dashboard here once approved.</p>
      </div>
    </div>
  );

  // Denied
  if (affiliate.status === "denied") return (
    <div className="max-w-lg mx-auto">
      <div className="a0 mb-8">
        <h1 className="text-2xl font-extrabold text-white tracking-tight mb-1">Affiliate Program</h1>
        <p className="text-[14px] text-white/40">Earn 20% recurring commission on every customer you refer.</p>
      </div>
      <div className="a1 rounded-xl p-8 text-center" style={{ background: "rgba(14,14,20,.8)", border: "1px solid rgba(239,68,68,.15)" }}>
        <div className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(239,68,68,.1)" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
        </div>
        <h2 className="text-lg font-bold text-white mb-2">Application not approved</h2>
        <p className="text-[14px] text-white/45 mb-4">Your affiliate application wasn&apos;t approved at this time. Feel free to reach out to <a href="mailto:support@videvo.io" className="text-violet-400">support@videvo.io</a> for details.</p>
      </div>
    </div>
  );

  // Approved — full dashboard
  return (
    <div>
      <div className="a0 mb-6">
        <h1 className="text-2xl font-extrabold text-white tracking-tight mb-1">Affiliate Dashboard</h1>
        <p className="text-[14px] text-white/40">Track your referrals and earnings.</p>
      </div>

      {/* Referral link */}
      <div className="a1 rounded-xl p-5 mb-6 flex items-center gap-4" style={{ background: "rgba(14,14,20,.8)", border: "1px solid rgba(139,92,246,.15)" }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(139,92,246,.12)" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" /></svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-white/40 uppercase tracking-wider mb-1">Your Referral Link</p>
          <p className="text-[15px] font-mono font-bold text-violet-300 truncate">videvo.io/ref/{affiliate.referral_code}</p>
        </div>
        <button
          onClick={copyLink}
          className="shrink-0 px-5 py-2.5 rounded-lg text-[13px] font-bold cursor-pointer transition-all"
          style={{
            background: copied ? "rgba(52,211,153,.15)" : "linear-gradient(135deg, #7C3AED, #6D28D9)",
            color: copied ? "#34d399" : "white",
            border: copied ? "1px solid rgba(52,211,153,.25)" : "none",
            boxShadow: copied ? "none" : "0 0 15px -4px rgba(139,92,246,.3)",
          }}
        >
          {copied ? "Copied!" : "Copy Link"}
        </button>
      </div>

      {/* Stats */}
      <div className="a2 grid grid-cols-4 gap-3 mb-8">
        <StatCard
          accent="violet"
          label="Total Clicks"
          value={affiliate.total_clicks || 0}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round"><path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5" /></svg>}
        />
        <StatCard
          accent="emerald"
          label="Signups"
          value={affiliate.total_signups || 0}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M20 8v6M23 11h-6" /></svg>}
        />
        <StatCard
          accent="amber"
          label="Revenue"
          value={`$${(affiliate.total_revenue || 0).toLocaleString()}`}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></svg>}
        />
        <StatCard
          accent="slate"
          label="Commission"
          value={`$${(affiliate.total_commission || 0).toLocaleString()}`}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" /><path d="M12 12v.01" /></svg>}
        />
      </div>

      {/* How it works */}
      <div className="a3 rounded-xl p-5" style={{ background: "rgba(14,14,20,.5)", border: "1px solid rgba(255,255,255,.04)" }}>
        <p className="text-[10px] font-bold text-white/30 uppercase tracking-wider mb-3">How it works</p>
        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold text-violet-400" style={{ background: "rgba(139,92,246,.1)" }}>1</div>
            <p className="text-[12px] text-white/50">Share your unique referral link with your audience</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold text-violet-400" style={{ background: "rgba(139,92,246,.1)" }}>2</div>
            <p className="text-[12px] text-white/50">They sign up and subscribe to any Videvo plan</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold text-violet-400" style={{ background: "rgba(139,92,246,.1)" }}>3</div>
            <p className="text-[12px] text-white/50">You earn 20% recurring commission every month</p>
          </div>
        </div>
      </div>
    </div>
  );
}
