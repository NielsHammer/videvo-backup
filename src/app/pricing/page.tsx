"use client";
import { useState } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-16">
      <Link href="/dashboard" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-10 no-underline">
        Back to Dashboard
      </Link>

      <h1 className="text-3xl font-extrabold text-zinc-50 tracking-tight mb-2 a0">Choose Your Plan</h1>
      <p className="text-sm text-zinc-400 mb-8 a1">Monthly videos. Cancel anytime. Videos stack while subscribed.</p>

      {/* Toggle */}
      <div className="flex items-center justify-center mb-10 a2">
        <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }}>
          <span className={`text-sm font-medium transition-colors ${!annual ? "text-zinc-100" : "text-zinc-500"}`}>Monthly</span>
          <button onClick={() => setAnnual(!annual)} className="relative w-11 h-6 rounded-full shrink-0 transition-all cursor-pointer" style={{ background: annual ? "#8b5cf6" : "rgba(255,255,255,.08)" }}>
            <div className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300" style={{ left: annual ? 24 : 4 }} />
          </button>
          <span className={`text-sm font-medium transition-colors ${annual ? "text-zinc-100" : "text-zinc-500"}`}>Annual</span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${annual ? "opacity-100 text-emerald-400" : "opacity-0"}`} style={annual ? { background: "rgba(16,185,129,.1)", border: "1px solid rgba(16,185,129,.2)" } : {}}>Save ~17%</span>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-[1000px] w-full mb-10 a3">
        {SUBSCRIPTION_TIERS.map((t) => {
          const pop = t.id === "creator";
          const price = annual ? t.annualPrice : t.price;
          return (
            <div key={t.id} className="relative rounded-2xl transition-all duration-300" style={pop ? { animation: "glow-border 4s ease-in-out infinite" } : {}}>
              <div className="relative rounded-2xl p-6 h-full" style={{
                border: pop ? "1px solid rgba(139,92,246,.3)" : "1px solid rgba(255,255,255,.06)",
                background: pop ? "rgba(15,10,30,.9)" : "rgba(8,8,12,.9)",
              }}>
                {pop && (
                  <div className="absolute -top-3 left-1/2" style={{ animation: "float-y 3s ease-in-out infinite" }}>
                    <div className="px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider" style={{ background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", boxShadow: "0 4px 20px rgba(139,92,246,.35)" }}>Most popular</div>
                  </div>
                )}

                <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-4 mt-1">{t.name}</div>

                <div className="mb-1">
                  {annual && <span className="text-sm text-zinc-600 line-through mr-2">${t.price}</span>}
                  <span className="text-3xl font-extrabold text-zinc-100">${price}</span>
                  <span className="text-xs text-zinc-600 ml-1">/mo</span>
                </div>
                <div className="text-sm text-zinc-400 mb-5">{t.videos} videos per month</div>

                {/* First month deal */}
                <div className="relative rounded-xl overflow-hidden mb-5" style={{ border: "1px solid rgba(245,158,11,.25)" }}>
                  <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(245,158,11,.1), rgba(245,158,11,.04))" }} />
                  <div className="absolute inset-0 overflow-hidden rounded-xl">
                    <div className="absolute top-0 h-full" style={{ width: "30%", background: "linear-gradient(to right, transparent, rgba(245,158,11,.08), transparent)", animation: "sweep 4s ease-in-out infinite" }} />
                  </div>
                  <div className="relative px-3 py-3">
                    <div className="text-[10px] font-bold text-amber-400/70 uppercase tracking-widest mb-1.5">First month</div>
                    <div className="flex items-baseline gap-1.5 mb-1">
                      <span className="text-zinc-500 text-[13px] line-through">${t.price}</span>
                      <span className="text-amber-400 text-[26px] font-black tracking-tight" style={{ lineHeight: 1 }}>${t.firstMonthPrice}</span>
                    </div>
                    <div className="text-[12px] text-amber-400 font-bold">+ {t.firstMonthBonus} bonus videos FREE</div>
                    <div className="text-[11px] text-amber-400/60 mt-0.5">= {t.firstMonthTotal} videos total</div>
                  </div>
                </div>

                {/* Strategy session */}
                <div className="flex items-start gap-2 mb-5 px-1">
                  <svg className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  <span className="text-[12px] text-zinc-400">Free 1-on-1 strategy session <span className="text-zinc-500">($297 value)</span></span>
                </div>

                <Link href="/login" className={`block w-full py-2.5 rounded-lg text-sm font-semibold transition-colors text-center mb-4 no-underline ${
                  pop ? "text-white" : "text-zinc-300"
                }`} style={pop ? { background: "#8b5cf6" } : { background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)" }}>
                  Get started
                </Link>

                <div className="text-[11px] text-zinc-500">Top-up: <span className="text-zinc-400 font-medium">${t.topUp}/video</span></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Features */}
      <div className="max-w-[1000px] w-full a4">
        <div className="flex items-center justify-center gap-6 flex-wrap text-xs text-zinc-400">
          {["AI-generated videos","20 pro narrators","Cinematic visuals","Auto thumbnails","10-day file access","Cancel anytime"].map(f=>(
            <span key={f} className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
