"use client";
import { useState } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const [selectedTier, setSelectedTier] = useState(1); // Creator default

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ background: "#0A0A0F" }}>
      <Link href="/dashboard" className="text-sm text-slate-500 hover:text-slate-300 mb-8">&larr; Back to Dashboard</Link>
      <h1 className="text-3xl font-black text-white mb-2">Choose Your Plan</h1>
      <p className="text-sm text-slate-500 mb-6">Monthly credits. Cancel anytime. Credits stack while subscribed.</p>

      {/* Billing toggle */}
      <div className="flex items-center gap-3 mb-8">
        <span className={"text-sm font-medium " + (!annual ? "text-white" : "text-slate-500")}>Monthly</span>
        <button
          onClick={() => setAnnual(!annual)}
          className={"relative w-12 h-6 rounded-full transition-colors cursor-pointer " + (annual ? "bg-violet-600" : "bg-white/10")}
        >
          <div className={"absolute top-1 w-4 h-4 rounded-full bg-white transition-transform " + (annual ? "translate-x-7" : "translate-x-1")} />
        </button>
        <span className={"text-sm font-medium " + (annual ? "text-white" : "text-slate-500")}>Annual</span>
        {annual && <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">Save ~17%</span>}
      </div>

      {/* Tier cards */}
      <div className="grid grid-cols-4 gap-4 max-w-[900px] w-full mb-8">
        {SUBSCRIPTION_TIERS.map((tier, i) => {
          const isSelected = selectedTier === i;
          const isPopular = i === 1;
          const price = annual ? tier.annualPrice : tier.price;

          return (
            <div
              key={tier.id}
              onClick={() => setSelectedTier(i)}
              className="cursor-pointer transition-all"
              style={{
                padding: "24px 20px",
                borderRadius: "16px",
                textAlign: "center",
                background: isSelected ? "rgba(124,58,237,0.08)" : "rgba(255,255,255,0.02)",
                border: isSelected ? "2px solid #7C3AED" : isPopular ? "1px solid rgba(245,158,11,0.3)" : "1px solid rgba(124,58,237,0.1)",
                position: "relative",
              }}
            >
              {isPopular && (
                <div style={{
                  position: "absolute", top: "-10px", left: "50%", transform: "translateX(-50%)",
                  fontSize: "9px", fontWeight: 800, color: "#fff",
                  background: "linear-gradient(135deg, #F59E0B, #D97706)",
                  padding: "3px 10px", borderRadius: "20px",
                  textTransform: "uppercase", letterSpacing: "0.8px", whiteSpace: "nowrap",
                }}>Most Popular</div>
              )}
              <div className="text-xs text-slate-500 uppercase tracking-wider font-bold mb-2">{tier.name}</div>
              <div className="text-3xl font-black text-white mb-1">${price}</div>
              <div className="text-xs text-slate-600 mb-3">/month</div>
              <div className="text-lg font-bold text-violet-400 mb-1">{tier.credits} credits</div>
              <div className="text-[11px] text-slate-500">per month</div>
              <div className="mt-3 pt-3 border-t border-white/[0.05]">
                <div className="text-[10px] text-slate-600">Top-up: ${tier.topUpPerCredit}/credit</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* First month promo */}
      <div className="max-w-[900px] w-full mb-6">
        <div style={{
          padding: "16px 24px",
          background: "linear-gradient(135deg, rgba(245,158,11,0.08), rgba(124,58,237,0.06))",
          border: "1px solid rgba(245,158,11,0.2)",
          borderRadius: "12px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div className="text-sm font-bold text-amber-400">First Month: 50% Off + Bonus Credits</div>
            <div className="text-xs text-slate-500 mt-1">
              {SUBSCRIPTION_TIERS[selectedTier].name}: ${SUBSCRIPTION_TIERS[selectedTier].firstMonthPrice} first month + {SUBSCRIPTION_TIERS[selectedTier].firstMonthBonus} bonus credits
            </div>
          </div>
          <a
            href={SUBSCRIPTION_TIERS[selectedTier].whopUrl || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg transition-all whitespace-nowrap"
            style={{ boxShadow: "0 4px 20px rgba(124,58,237,0.3)" }}
          >
            Subscribe to {SUBSCRIPTION_TIERS[selectedTier].name} →
          </a>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-[900px] w-full text-center">
        <div className="text-xs text-slate-600 mb-2">All plans include</div>
        <div className="flex gap-4 justify-center flex-wrap text-xs text-slate-500">
          {["AI-generated videos", "20 pro narrators", "Cinematic visuals", "Auto thumbnails", "10-day file access", "Cancel anytime"].map(f => (
            <span key={f} className="flex items-center gap-1">
              <span className="text-violet-400">✓</span> {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
