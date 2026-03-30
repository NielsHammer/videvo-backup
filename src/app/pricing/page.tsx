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
      <p className="text-sm text-zinc-500 mb-8 ani-1">
        Monthly credits. Cancel anytime. Credits stack while subscribed.
      </p>

      {/* Billing toggle */}
      <div className="flex items-center gap-3 mb-10 ani-2">
        <span className={`text-sm font-medium ${!annual ? "text-zinc-100" : "text-zinc-500"}`}>
          Monthly
        </span>
        <button
          onClick={() => setAnnual(!annual)}
          className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
            annual ? "bg-violet-600" : "bg-zinc-700"
          }`}
        >
          <div
            className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
              annual ? "translate-x-[22px]" : "translate-x-1"
            }`}
          />
        </button>
        <span className={`text-sm font-medium ${annual ? "text-zinc-100" : "text-zinc-500"}`}>
          Annual
        </span>
        {annual && (
          <span className="text-[11px] font-semibold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">
            Save ~17%
          </span>
        )}
      </div>

      {/* Tier cards */}
      <div className="grid grid-cols-4 gap-4 max-w-[920px] w-full mb-10 ani-3">
        {SUBSCRIPTION_TIERS.map((tier, i) => {
          const isPopular = i === 1;
          const price = annual ? tier.annualPrice : tier.price;

          return (
            <div
              key={tier.id}
              className={`relative rounded-xl border p-6 text-center transition-colors ${
                isPopular
                  ? "border-t-2 border-t-violet-500 border-x-zinc-800 border-b-zinc-800 bg-zinc-900/60"
                  : "border-zinc-800 bg-[#09090b] hover:bg-zinc-900/40"
              }`}
            >
              <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-4">
                {tier.name}
              </div>

              <div className="mb-1">
                {annual && (
                  <span className="text-sm text-zinc-600 line-through mr-2">${tier.price}</span>
                )}
                <span className="text-3xl font-extrabold text-zinc-100">${price}</span>
              </div>
              <div className="text-xs text-zinc-600 mb-5">/month</div>

              <div className="text-lg font-bold text-violet-400 mb-0.5">
                {tier.credits} credits
              </div>
              <div className="text-[11px] text-zinc-600 mb-5">per month</div>

              <div className="border-t border-zinc-800 pt-4 mb-5">
                <div className="text-[11px] text-zinc-500">
                  Top-up: ${tier.topUpPerCredit}/credit
                </div>
              </div>

              <div className="text-[11px] text-amber-500/80 mb-4">
                First month ${tier.firstMonthPrice} + {tier.firstMonthBonus} bonus credits
              </div>

              <a
                href={tier.whopUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className={`block w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isPopular
                    ? "bg-violet-600 text-white hover:bg-violet-500"
                    : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                }`}
              >
                Get started
              </a>
            </div>
          );
        })}
      </div>

      {/* Included features */}
      <div className="max-w-[920px] w-full ani-4">
        <div className="flex items-center justify-center gap-6 flex-wrap text-xs text-zinc-500">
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
