"use client";
import { useState } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-16 bg-[#09090b]">
      <Link
        href="/dashboard"
        className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-10"
      >
        Back to Dashboard
      </Link>

      <h1 className="text-3xl font-extrabold text-zinc-50 tracking-tight mb-2 ani">
        Choose Your Plan
      </h1>
      <p className="text-sm text-zinc-400 mb-8 ani-1">
        Monthly credits. Cancel anytime. Credits stack while subscribed.
      </p>

      {/* Billing toggle — fixed width container */}
      <div className="flex items-center justify-center mb-10 ani-2">
        <div className="flex items-center gap-3 w-[280px] justify-center">
          <span className={`text-sm font-medium transition-colors ${!annual ? "text-zinc-100" : "text-zinc-500"}`}>
            Monthly
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
              annual ? "bg-violet-600" : "bg-zinc-700"
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                annual ? "translate-x-[22px]" : "translate-x-1"
              }`}
            />
          </button>
          <span className={`text-sm font-medium transition-colors ${annual ? "text-zinc-100" : "text-zinc-500"}`}>
            Annual
          </span>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded transition-opacity ${annual ? "opacity-100 text-amber-400 bg-amber-500/10" : "opacity-0"}`}>
            -17%
          </span>
        </div>
      </div>

      {/* Tier cards */}
      <div className="grid grid-cols-4 gap-4 max-w-[920px] w-full mb-10 ani-3">
        {SUBSCRIPTION_TIERS.map((tier, i) => {
          const isPopular = i === 1;
          const displayPrice = annual ? tier.annualPrice : tier.price;

          return (
            <div
              key={tier.id}
              className={`relative rounded-xl border p-6 transition-colors ${
                isPopular
                  ? "border-violet-500/30 bg-violet-500/[0.04] shadow-[0_0_40px_-12px_rgba(139,92,246,0.15)]"
                  : "border-zinc-800 bg-[#09090b] hover:bg-zinc-900/40"
              }`}
            >
              {isPopular && (
                <div className="absolute -top-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-violet-500/60 to-transparent" />
              )}

              <div className="flex items-center gap-2 mb-4">
                <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                  {tier.name}
                </div>
                {isPopular && (
                  <span className="text-[10px] font-semibold text-violet-400 bg-violet-500/10 px-1.5 py-0.5 rounded-full">
                    Popular
                  </span>
                )}
              </div>

              <div className="mb-1">
                {annual && (
                  <span className="text-sm text-zinc-600 line-through mr-2">${tier.price}</span>
                )}
                <span className="text-3xl font-extrabold text-zinc-100">${displayPrice}</span>
                <span className="text-xs text-zinc-600 ml-1">/mo</span>
              </div>

              <div className="text-sm text-zinc-500 mb-5">
                {tier.credits} videos per month
              </div>

              {/* First month deal — prominent */}
              <div className="rounded-lg bg-amber-500/[0.08] border border-amber-500/20 px-3 py-2.5 mb-5">
                <div className="flex items-baseline gap-1.5 mb-0.5">
                  <span className="text-zinc-500 text-[12px] line-through">${tier.price}</span>
                  <span className="text-amber-400 text-[20px] font-extrabold tracking-tight">${tier.firstMonthPrice}</span>
                  <span className="text-amber-400/60 text-[11px]">first month</span>
                </div>
                <div className="text-[11px] text-amber-400/80 font-semibold">
                  + {tier.firstMonthBonus} bonus credits FREE
                </div>
              </div>

              <Link
                href="/login"
                className={`block w-full py-2.5 rounded-lg text-sm font-semibold transition-colors text-center mb-4 ${
                  isPopular
                    ? "bg-violet-600 text-white hover:bg-violet-500"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                Get started
              </Link>

              <div className="text-[11px] text-zinc-500">
                Top-up: <span className="text-zinc-400 font-medium">${tier.topUpPerCredit}/credit</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Included features */}
      <div className="max-w-[920px] w-full ani-4">
        <div className="flex items-center justify-center gap-6 flex-wrap text-xs text-zinc-400">
          {[
            "AI-generated videos",
            "20 pro narrators",
            "Cinematic visuals",
            "Auto thumbnails",
            "10-day file access",
            "Cancel anytime",
          ].map((f) => (
            <span key={f} className="flex items-center gap-1.5">
              <svg
                className="w-3.5 h-3.5 text-violet-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {f}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
