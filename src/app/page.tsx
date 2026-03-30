"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

/* ── Scroll reveal hook ── */
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { el.classList.add("visible"); obs.unobserve(el); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}
function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useReveal();
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

export default function LandingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen text-zinc-100 overflow-x-hidden">

      {/* ══════════ FULL-PAGE ANIMATED BACKGROUND ══════════ */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Layer 1: Primary grid — drifts diagonally, breathes */}
        <div className="absolute inset-[-80px]" style={{ animation: "grid-drift 25s linear infinite" }}>
          <div className="absolute inset-0" style={{
            backgroundImage:
              "linear-gradient(rgba(124,58,237,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.07) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            animation: "grid-breathe 6s ease-in-out infinite",
          }} />
        </div>
        {/* Layer 2: Secondary grid — slightly offset, different speed */}
        <div className="absolute inset-[-80px]" style={{ animation: "grid-drift-2 35s linear infinite" }}>
          <div className="absolute inset-0" style={{
            backgroundImage:
              "linear-gradient(rgba(79,70,229,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(79,70,229,0.04) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            backgroundPosition: "30px 30px",
            animation: "grid-breathe-2 9s ease-in-out infinite",
          }} />
        </div>
        {/* Layer 3: Dot intersections — glowing crosshairs */}
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle 2px at center, rgba(139,92,246,0.2) 0%, transparent 100%)",
          backgroundSize: "60px 60px",
          animation: "crosshair-pulse 8s ease-in-out infinite",
        }} />

        {/* Aurora blobs — 5 blobs, richer colors, more movement */}
        <div className="absolute top-[-20%] left-[10%] w-[1100px] h-[1100px] rounded-full opacity-[0.09]"
          style={{ background: "radial-gradient(ellipse, #7c3aed, transparent 60%)", animation: "aurora-1 26s ease-in-out infinite" }} />
        <div className="absolute top-[25%] right-[-12%] w-[900px] h-[900px] rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(ellipse, #6d28d9, transparent 60%)", animation: "aurora-2 32s ease-in-out infinite" }} />
        <div className="absolute bottom-[-10%] left-[20%] w-[800px] h-[800px] rounded-full opacity-[0.05]"
          style={{ background: "radial-gradient(ellipse, #4f46e5, transparent 60%)", animation: "aurora-3 22s ease-in-out infinite" }} />
        <div className="absolute top-[55%] left-[-8%] w-[600px] h-[600px] rounded-full opacity-[0.035]"
          style={{ background: "radial-gradient(ellipse, #a78bfa, transparent 60%)", animation: "aurora-1 30s ease-in-out infinite reverse" }} />
        <div className="absolute top-[10%] right-[20%] w-[400px] h-[400px] rounded-full opacity-[0.025]"
          style={{ background: "radial-gradient(ellipse, #f59e0b, transparent 60%)", animation: "aurora-2 20s ease-in-out infinite" }} />

        {/* Depth gradients */}
        <div className="absolute top-0 left-0 right-0 h-[50vh] bg-gradient-to-b from-[rgba(124,58,237,0.04)] to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[20vh] bg-gradient-to-t from-[#09090b] to-transparent" />
        {/* Vignette */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(9,9,11,0.6) 100%)" }} />
      </div>

      {/* ══════════ NAV ══════════ */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-14 bg-[rgba(9,9,11,0.5)] backdrop-blur-2xl backdrop-saturate-150 border-b border-white/[0.05]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-xs font-black text-white"
            style={{ animation: "logo-pulse 4s ease-in-out infinite" }}>V</div>
          <span className="text-[15px] font-extrabold tracking-tight text-white">Videvo</span>
        </div>
        <div className="flex items-center gap-8">
          {[["#pricing","Pricing"],["#features","Features"],["#how","How it works"]].map(([href,label])=>(
            <a key={href} href={href} className="text-[13px] font-medium text-white/50 hover:text-white transition-colors duration-300 hidden sm:block">{label}</a>
          ))}
          <Link href="/login" className="text-[13px] font-semibold text-white/90 hover:text-white px-4 py-1.5 rounded-lg border border-white/[0.1] hover:border-white/[0.2] bg-white/[0.04] hover:bg-white/[0.08] transition-all duration-300">
            Log in
          </Link>
        </div>
      </nav>

      {/* ══════════ HERO ══════════ */}
      <section className="relative z-10 max-w-[1000px] mx-auto px-6 pt-24 md:pt-32 pb-10 text-center">
        {/* Bloom glow behind headline — large, layered */}
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-violet-600/[0.07] blur-[120px] pointer-events-none" />
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[400px] h-[200px] rounded-full bg-violet-400/[0.05] blur-[80px] pointer-events-none" />

        {/* Badge */}
        <div className="ani inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-violet-500/[0.1] border border-violet-500/25 mb-8 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          <span className="text-[12px] font-semibold text-violet-300 tracking-wide">The premium AI video engine</span>
        </div>

        {/* Word-by-word animated headline */}
        <h1 className="text-[clamp(38px,5.5vw,72px)] font-[900] leading-[0.98] tracking-[-0.045em] text-white mb-7 max-w-[900px] mx-auto">
          {"YouTube videos that ".split(" ").map((word, i) => (
            <span key={i} className="word-ani" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>
              {word}{" "}
            </span>
          ))}
          <span className="word-ani relative inline-block" style={{
            animationDelay: "0.5s",
            background: "linear-gradient(100deg, #a78bfa 0%, #e9d5ff 25%, #f59e0b 50%, #fbbf24 65%, #a78bfa 80%, #8b5cf6 100%)",
            backgroundSize: "300% 100%",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            animation: "word-in 0.6s cubic-bezier(0.16,1,0.3,1) 0.5s both, shimmer 6s linear 1.1s infinite",
          }}>
            build themselves
          </span>
        </h1>

        <p className="ani-2 text-[17px] md:text-[19px] text-zinc-400 max-w-[540px] mx-auto mb-10 leading-relaxed tracking-[-0.01em]">
          The most advanced AI video engine available. Type a topic — get a fully produced, publish-ready YouTube video. Script, narration, visuals, subtitles, thumbnail. All done.
        </p>

        <div className="ani-3 flex items-center justify-center gap-3 mb-20">
          {/* Primary CTA with gradient border animation on hover */}
          <Link href="/login" className="group relative px-7 py-3 rounded-xl text-[14px] font-semibold text-white transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-violet-500 transition-all duration-300 group-hover:from-violet-500 group-hover:to-violet-400" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ boxShadow: "0 0 48px rgba(139,92,246,0.4), inset 0 0 24px rgba(139,92,246,0.1)" }} />
            <span className="relative">Get started free</span>
          </Link>
          <a href="#how" className="px-7 py-3 rounded-xl text-[14px] font-semibold text-zinc-400 hover:text-white border border-white/[0.08] hover:border-violet-500/30 hover:bg-white/[0.04] transition-all duration-300">
            How it works
          </a>
        </div>

        {/* Mock browser window */}
        <div className="ani-4 max-w-[760px] mx-auto">
          <div className="rounded-xl border border-white/[0.1] bg-[rgba(15,15,20,0.7)] backdrop-blur-md overflow-hidden shadow-[0_24px_80px_-16px_rgba(139,92,246,0.12),0_0_0_1px_rgba(255,255,255,0.04)]">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.02]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.08]" />
              </div>
              <div className="flex-1 mx-8">
                <div className="mx-auto max-w-[260px] h-6 rounded-md bg-white/[0.05] flex items-center justify-center">
                  <span className="text-[11px] text-zinc-500">videvo.io/dashboard/order</span>
                </div>
              </div>
            </div>
            <div className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-[15px] font-bold text-white mb-1">Generate a New Video</div>
                  <div className="text-[12px] text-zinc-500">Fill in the details below</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Credits</div>
                  <div className="text-[20px] font-extrabold text-violet-400">7</div>
                </div>
              </div>
              <div className="space-y-3 mb-5">
                <div>
                  <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Video Topic</div>
                  <div className="h-10 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center px-3">
                    <span className="text-[13px] text-zinc-300">Why 90% of People Will Never Build Wealth</span>
                    <span className="ml-auto w-px h-4 bg-violet-400 animate-pulse" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Niche</div>
                    <div className="h-10 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center px-3">
                      <span className="text-[13px] text-zinc-400">Finance & Investing</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">Tone</div>
                    <div className="h-10 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center px-3">
                      <span className="text-[13px] text-zinc-400">Dramatic</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="px-5 py-2.5 rounded-lg bg-violet-600 text-white text-[13px] font-semibold">Generate Video (1 credit)</div>
                <div className="px-4 py-2.5 rounded-lg border border-white/[0.08] text-[13px] text-zinc-500">Cancel</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats with shimmer */}
        <div className="flex items-center justify-center gap-10 mt-12 text-[13px] font-medium">
          {[["20+","AI voices"],["1080p","30fps output"],["< 45 min","generation"]].map(([v,l])=>(
            <div key={l} className="flex items-center gap-2">
              <span className="text-white/70 font-bold" style={{
                background: "linear-gradient(90deg, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.9) 50%, rgba(255,255,255,0.7) 100%)",
                backgroundSize: "200% 100%",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                animation: "stat-shimmer 4s ease-in-out infinite",
              }}>{v}</span>
              <span className="text-zinc-500">{l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ PRICING ══════════ */}
      <Reveal>
        <section id="pricing" className="relative z-10 max-w-[1100px] mx-auto px-6 pt-28 pb-28">
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/[0.08] border border-violet-500/20 mb-6">
              <span className="text-[11px] font-semibold text-violet-400 tracking-wide uppercase">Pricing</span>
            </div>
            <h2 className="text-3xl md:text-[42px] font-[900] tracking-[-0.03em] text-white mb-4 leading-tight">
              Choose your plan
            </h2>
            <p className="text-zinc-400 text-[15px] max-w-[460px] mx-auto">
              Every plan unlocks the full production engine — AI scripting, 20+ premium voices, cinematic visuals, and auto thumbnails. Credits stack monthly.
            </p>
          </div>

          {/* Toggle */}
          <div className="flex items-center justify-center mt-8 mb-14">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.07]">
              <span className={`text-[13px] font-medium transition-colors duration-300 ${!annual?"text-white":"text-zinc-500"}`}>Monthly</span>
              <button onClick={()=>setAnnual(!annual)} className={`relative w-11 h-6 rounded-full transition-all duration-300 shrink-0 ${annual?"bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.3)]":"bg-white/[0.1]"}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${annual?"left-6":"left-1"}`} />
              </button>
              <span className={`text-[13px] font-medium transition-colors duration-300 ${annual?"text-white":"text-zinc-500"}`}>Annual</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all duration-300 ${annual?"opacity-100 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20":"opacity-0 scale-90"}`}>Save 17%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {SUBSCRIPTION_TIERS.map((tier) => {
              const pop = tier.id === "creator";
              const price = annual ? tier.annualPrice : tier.price;
              return (
                <div key={tier.id} className={`relative group rounded-2xl p-[1px] transition-all duration-500 ${pop?"":"hover:scale-[1.02]"}`}
                  style={pop?{animation:"border-glow 3s ease-in-out infinite"}:{}}>
                  <div className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${pop?"opacity-100":"opacity-0 group-hover:opacity-100"}`}
                    style={{background:pop?"linear-gradient(135deg, rgba(139,92,246,0.35), rgba(109,40,217,0.15), rgba(139,92,246,0.35))":"linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))"}} />
                  <div className={`relative rounded-2xl p-7 h-full transition-all duration-500 backdrop-blur-xl ${pop?"bg-[rgba(12,10,20,0.92)]":"bg-[rgba(9,9,11,0.95)] group-hover:bg-[rgba(16,14,24,0.95)]"}`}>
                    {pop && (
                      <div className="absolute -top-3 left-1/2" style={{animation:"float-badge 3s ease-in-out infinite"}}>
                        <div className="px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 to-violet-500 text-[10px] font-bold text-white tracking-wider uppercase shadow-[0_4px_20px_rgba(139,92,246,0.35)]">
                          Most popular
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-[0.15em] mb-5 mt-1">{tier.name}</div>

                    <div className="mb-1 flex items-baseline gap-1.5">
                      {annual && <span className="text-[15px] text-zinc-600 line-through font-medium">${tier.price}</span>}
                      <span className="text-[40px] font-[900] text-white tracking-tighter leading-none">${price}</span>
                      <span className="text-[13px] text-zinc-500 font-medium">/mo</span>
                    </div>
                    <p className="text-[13px] text-zinc-400 mb-5">{tier.credits} credits per month</p>

                    {/* First month deal */}
                    <div className="relative rounded-xl overflow-hidden mb-6">
                      <div className="absolute inset-0 bg-gradient-to-r from-amber-500/[0.08] to-amber-600/[0.04]" />
                      <div className="absolute inset-0 border border-amber-500/25 rounded-xl" />
                      <div className="absolute inset-0 overflow-hidden rounded-xl">
                        <div className="absolute top-0 w-[30%] h-full bg-gradient-to-r from-transparent via-amber-400/[0.08] to-transparent" style={{animation:"progress-scan 4s ease-in-out infinite"}} />
                      </div>
                      <div className="relative px-4 py-3">
                        <div className="flex items-baseline gap-2 mb-0.5">
                          <span className="text-zinc-500 text-[13px] line-through">${tier.price}</span>
                          <span className="text-amber-400 text-[24px] font-[900] tracking-tight">${tier.firstMonthPrice}</span>
                          <span className="text-amber-400/70 text-[12px] font-medium">first month</span>
                        </div>
                        <div className="text-[12px] text-amber-400 font-bold">
                          Get {tier.firstMonthBonus} bonus credits FREE
                        </div>
                      </div>
                    </div>

                    <Link href="/login" className={`block text-center py-3 rounded-xl text-[13px] font-semibold transition-all duration-300 mb-5 ${
                      pop
                        ?"bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white shadow-[0_4px_24px_rgba(139,92,246,0.25)] hover:shadow-[0_8px_32px_rgba(139,92,246,0.4)]"
                        :"border border-white/[0.1] hover:border-violet-500/30 text-zinc-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.06]"
                    }`}>
                      Get started
                    </Link>

                    <div className="text-[12px] text-zinc-500">
                      Top-up: <span className="text-zinc-400 font-medium">${tier.topUpPerCredit}/credit</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[13px] text-zinc-400">
            {["AI script & voiceover","1080p 30fps render","Karaoke subtitles","AI thumbnail","10-day file hosting","All 20+ voices"].map((item)=>(
              <div key={item} className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <Reveal>
        <section id="how" className="relative z-10 max-w-[1000px] mx-auto px-6 py-28">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] mb-6">
              <span className="text-[11px] font-semibold text-zinc-400 tracking-wide uppercase">How it works</span>
            </div>
            <h2 className="text-3xl md:text-[42px] font-[900] tracking-[-0.03em] text-white mb-4 leading-tight">
              Three steps. One video.
            </h2>
            <p className="text-zinc-400 text-[15px]">From concept to publish-ready in minutes. No freelancers. No editing. No compromise.</p>
          </div>

          <div className="relative">
            {/* Connecting line with animated dot */}
            <div className="hidden md:block absolute top-[52px] left-[16%] right-[16%] h-px">
              <div className="w-full h-full bg-gradient-to-r from-violet-500/25 via-violet-500/15 to-amber-500/25" />
              <div className="absolute top-[-3px] w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.7)]"
                style={{animation:"progress-scan 5s ease-in-out infinite"}} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { n:"01", title:"Describe your video", desc:"Enter a topic, pick a voice and tone. Or paste a title and let AI handle the rest. Takes under 2 minutes.", icon:(
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                ), color:"violet" },
                { n:"02", title:"AI generates everything", desc:"Script, voiceover, cinematic visuals, animations, music, subtitles, and thumbnail — all created in parallel.", icon:(
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                  </svg>
                ), color:"violet" },
                { n:"03", title:"Download & publish", desc:"Get a finished 1080p video with subtitles burned in, a thumbnail, and SEO metadata. Upload to YouTube.", icon:(
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                ), color:"amber" },
              ].map((step)=>(
                <div key={step.n} className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.02] p-8 hover:border-violet-500/25 hover:bg-white/[0.03] transition-all duration-500 hover:shadow-[0_12px_48px_-12px_rgba(139,92,246,0.12)]">
                  <div className={`w-12 h-12 rounded-xl bg-${step.color}-500/[0.1] border border-${step.color}-500/25 flex items-center justify-center text-${step.color}-400 mb-5 group-hover:scale-110 group-hover:bg-${step.color}-500/[0.15] transition-all duration-500`}>
                    {step.icon}
                  </div>
                  <div className="text-[11px] font-bold text-zinc-500 tracking-[0.2em] uppercase mb-3">Step {step.n}</div>
                  <h3 className="text-[18px] font-bold text-white mb-3 tracking-[-0.01em]">{step.title}</h3>
                  <p className="text-[14px] text-zinc-400 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline card */}
          <div className="mt-16 max-w-[680px] mx-auto">
            <div className="rounded-2xl border border-white/[0.07] bg-[rgba(12,12,16,0.7)] backdrop-blur-sm overflow-hidden">
              <div className="px-6 py-3.5 border-b border-white/[0.05] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                  <span className="text-[13px] font-semibold text-zinc-400">Production Pipeline</span>
                </div>
                <span className="text-[11px] text-zinc-500 font-mono">~10–45 min</span>
              </div>
              <div className="px-6 py-1">
                {[["Script","~30s"],["Voiceover","~45s"],["Visual Analysis","~15s"],["Storyboard","~20s"],["Asset Generation","~3m"],["Render (1080p)","~5m"],["Subtitles + Thumb","~1m"]].map(([s,t],i)=>(
                  <div key={i} className="flex items-center gap-4 py-3 border-b border-white/[0.04] last:border-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-500/50 shrink-0" />
                    <span className="text-[13px] text-zinc-400 flex-1">{s}</span>
                    <span className="text-[11px] text-zinc-500 font-mono">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ══════════ FEATURES ══════════ */}
      <Reveal>
        <section id="features" className="relative z-10 max-w-[1000px] mx-auto px-6 py-28">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] mb-6">
              <span className="text-[11px] font-semibold text-zinc-400 tracking-wide uppercase">Features</span>
            </div>
            <h2 className="text-3xl md:text-[42px] font-[900] tracking-[-0.03em] text-white mb-4 leading-tight">
              Everything your video needs
            </h2>
            <p className="text-zinc-400 text-[15px]">Production-grade quality. Every component automated. Nothing templated.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title:"AI Narration", desc:"20+ premium ElevenLabs voices — male, female, American, British, Australian. Word-level timestamps for perfect sync.", gradient:"from-violet-500/20 to-violet-600/5", iconBg:"bg-violet-500/10 border-violet-500/25 text-violet-400", icon:(
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
              )},
              { title:"Cinematic Visuals", desc:"Charts, timelines, comparisons, stat cards — matched to your content and synced to narration automatically.", gradient:"from-indigo-500/20 to-indigo-600/5", iconBg:"bg-indigo-500/10 border-indigo-500/25 text-indigo-400", icon:(
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>
              )},
              { title:"AI Thumbnails", desc:"AI-generated person composited with dynamic text overlay. Click-optimized thumbnails without Photoshop.", gradient:"from-amber-500/20 to-amber-600/5", iconBg:"bg-amber-500/10 border-amber-500/25 text-amber-400", icon:(
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              )},
              { title:"AI Scriptwriting", desc:"Claude writes engaging, structured scripts with hooks, story arcs, and calls-to-action tailored to your niche.", gradient:"from-violet-500/20 to-violet-600/5", iconBg:"bg-violet-500/10 border-violet-500/25 text-violet-400", icon:(
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              )},
              { title:"Karaoke Subtitles", desc:"Word-by-word highlighted subtitles in ASS format. Burned in, perfectly synced. Proven to boost watch time.", gradient:"from-indigo-500/20 to-indigo-600/5", iconBg:"bg-indigo-500/10 border-indigo-500/25 text-indigo-400", icon:(
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
              )},
              { title:"Smart Storyboarding", desc:"AI analyzes your script to pick the right visual for every moment — stock footage, animations, or AI-generated images.", gradient:"from-amber-500/20 to-amber-600/5", iconBg:"bg-amber-500/10 border-amber-500/25 text-amber-400", icon:(
                <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
              )},
            ].map((f)=>(
              <div key={f.title} className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.02] p-7 hover:border-transparent transition-all duration-500 overflow-hidden">
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{background:"linear-gradient(135deg, rgba(139,92,246,0.12), rgba(139,92,246,0.03))"}} />
                <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-700 pointer-events-none`} />
                <div className="relative">
                  <div className={`w-10 h-10 rounded-xl ${f.iconBg} border flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-500`}>
                    {f.icon}
                  </div>
                  <h3 className="text-[16px] font-bold text-white mb-2.5 tracking-[-0.01em]">{f.title}</h3>
                  <p className="text-[13.5px] text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors duration-500">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* ══════════ FINAL CTA ══════════ */}
      <Reveal>
        <section className="relative z-10 py-32 text-center">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] rounded-full bg-violet-500/[0.06] blur-[120px] pointer-events-none" />
          <div className="relative max-w-[600px] mx-auto px-6">
            <h2 className="text-3xl md:text-5xl font-[900] tracking-[-0.04em] text-white mb-5 leading-[1.05]">
              Stop editing.<br />
              <span className="text-zinc-500">Start scaling.</span>
            </h2>
            <p className="text-zinc-400 mb-10 text-[15px] max-w-[400px] mx-auto">One prompt. One video. Zero compromise on quality. Your next channel starts here.</p>
            <Link href="/login" className="group relative inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-[14px] font-semibold text-white transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-violet-500 transition-all duration-300 group-hover:from-violet-500 group-hover:to-violet-400" />
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{boxShadow:"0 0 48px rgba(139,92,246,0.4)"}} />
              <span className="relative">Get started free</span>
              <svg className="relative w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
          </div>
        </section>
      </Reveal>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="relative z-10 border-t border-white/[0.05] py-8 px-6 md:px-12">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-[9px] font-black text-white">V</div>
            <span className="text-[12px] font-semibold text-zinc-500">Videvo</span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-zinc-500">
            <a href="mailto:support@videvo.io" className="hover:text-zinc-300 transition-colors duration-300">Contact</a>
            <a href="/privacy" className="hover:text-zinc-300 transition-colors duration-300">Privacy</a>
            <a href="/terms" className="hover:text-zinc-300 transition-colors duration-300">Terms</a>
          </div>
          <span className="text-[11px] text-zinc-600">&copy; {new Date().getFullYear()} Videvo</span>
        </div>
      </footer>
    </div>
  );
}
