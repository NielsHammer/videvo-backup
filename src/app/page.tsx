"use client";
import { useState } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

export default function LandingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen text-zinc-100 overflow-x-hidden">

      {/* ══════════ ANIMATED BACKGROUND ══════════ */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Aurora blobs */}
        <div className="absolute top-[-30%] left-[10%] w-[900px] h-[900px] rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(ellipse, #8b5cf6, transparent 70%)", animation: "aurora 20s ease-in-out infinite" }} />
        <div className="absolute top-[20%] right-[-15%] w-[700px] h-[700px] rounded-full opacity-[0.05]"
          style={{ background: "radial-gradient(ellipse, #6d28d9, transparent 70%)", animation: "aurora2 25s ease-in-out infinite" }} />
        <div className="absolute bottom-[-20%] left-[30%] w-[600px] h-[600px] rounded-full opacity-[0.04]"
          style={{ background: "radial-gradient(ellipse, #f59e0b, transparent 70%)", animation: "aurora 18s ease-in-out infinite reverse" }} />
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(rgba(139,92,246,0.15) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage: "radial-gradient(ellipse at 50% 0%, black 30%, transparent 70%)",
          }} />
        {/* Noise overlay */}
        <div className="absolute inset-0 opacity-[0.02]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
      </div>

      {/* ══════════ NAV ══════════ */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-14 bg-[rgba(9,9,11,0.5)] backdrop-blur-2xl backdrop-saturate-150 border-b border-white/[0.04]">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-xs font-black text-white shadow-[0_0_16px_rgba(139,92,246,0.35)]">V</div>
          <span className="text-[15px] font-extrabold tracking-tight text-white">Videvo</span>
        </div>
        <div className="flex items-center gap-8">
          {[["#pricing","Pricing"],["#features","Features"],["#how","How it works"]].map(([href,label])=>(
            <a key={href} href={href} className="text-[13px] font-medium text-white/35 hover:text-white/80 transition-colors duration-300 hidden sm:block">{label}</a>
          ))}
          <Link href="/login" className="text-[13px] font-semibold text-white/80 hover:text-white px-4 py-1.5 rounded-lg border border-white/[0.08] hover:border-white/[0.16] bg-white/[0.03] hover:bg-white/[0.07] transition-all duration-300">
            Log in
          </Link>
        </div>
      </nav>

      {/* ══════════ HERO ══════════ */}
      <section className="relative z-10 max-w-[1000px] mx-auto px-6 pt-24 md:pt-32 pb-10 text-center">
        {/* Badge */}
        <div className="ani inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/[0.08] border border-violet-500/20 mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          <span className="text-[12px] font-medium text-violet-300/80 tracking-wide">Now in public beta</span>
        </div>

        <h1 className="ani-1 text-[clamp(38px,5.5vw,72px)] font-[900] leading-[0.98] tracking-[-0.045em] text-white mb-7 max-w-[900px] mx-auto">
          YouTube videos that{" "}
          <span className="relative inline-block" style={{
            background: "linear-gradient(100deg, #a78bfa 0%, #c4b5fd 20%, #f59e0b 40%, #fbbf24 55%, #a78bfa 70%, #8b5cf6 100%)",
            backgroundSize: "300% 100%",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            animation: "shimmer 6s linear infinite",
          }}>
            build themselves
          </span>
        </h1>

        <p className="ani-2 text-[17px] md:text-[19px] text-white/40 max-w-[520px] mx-auto mb-10 leading-relaxed tracking-[-0.01em]">
          Type a topic. Our AI writes the script, generates narration, creates visuals, burns subtitles, and designs the thumbnail. You just upload.
        </p>

        <div className="ani-3 flex items-center justify-center gap-3 mb-20">
          <Link href="/login" className="group relative px-7 py-3 rounded-xl text-[14px] font-semibold text-white transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-violet-500 transition-all duration-300 group-hover:from-violet-500 group-hover:to-violet-400" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_40px_rgba(139,92,246,0.4)]" />
            <span className="relative">Get started free</span>
          </Link>
          <a href="#how" className="px-7 py-3 rounded-xl text-[14px] font-semibold text-white/50 hover:text-white border border-white/[0.06] hover:border-white/[0.14] hover:bg-white/[0.04] transition-all duration-300">
            How it works
          </a>
        </div>

        {/* ── Mock browser window ── */}
        <div className="ani-4 max-w-[760px] mx-auto">
          <div className="rounded-xl border border-white/[0.08] bg-[rgba(15,15,20,0.6)] backdrop-blur-sm overflow-hidden shadow-[0_20px_80px_-20px_rgba(139,92,246,0.15),0_0_0_1px_rgba(255,255,255,0.03)]">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.05] bg-white/[0.02]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.06]" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.06]" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.06]" />
              </div>
              <div className="flex-1 mx-8">
                <div className="mx-auto max-w-[260px] h-6 rounded-md bg-white/[0.04] flex items-center justify-center">
                  <span className="text-[11px] text-white/20">videvo.io/dashboard/order</span>
                </div>
              </div>
            </div>
            {/* Content */}
            <div className="p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-[15px] font-bold text-white mb-1">Generate a New Video</div>
                  <div className="text-[12px] text-white/25">Fill in the details below</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-white/20 uppercase tracking-wider">Credits</div>
                  <div className="text-[20px] font-extrabold text-violet-400">7</div>
                </div>
              </div>
              {/* Fake form fields */}
              <div className="space-y-3 mb-5">
                <div>
                  <div className="text-[10px] font-semibold text-white/25 uppercase tracking-wider mb-1.5">Video Topic</div>
                  <div className="h-10 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center px-3">
                    <span className="text-[13px] text-white/50">Why 90% of People Will Never Build Wealth</span>
                    <span className="ml-auto w-px h-4 bg-violet-400 animate-pulse" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[10px] font-semibold text-white/25 uppercase tracking-wider mb-1.5">Niche</div>
                    <div className="h-10 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center px-3">
                      <span className="text-[13px] text-white/40">Finance & Investing</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-white/25 uppercase tracking-wider mb-1.5">Tone</div>
                    <div className="h-10 rounded-lg bg-white/[0.03] border border-white/[0.06] flex items-center px-3">
                      <span className="text-[13px] text-white/40">Dramatic</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="px-5 py-2.5 rounded-lg bg-violet-600 text-white text-[13px] font-semibold">Generate Video (1 credit)</div>
                <div className="px-4 py-2.5 rounded-lg border border-white/[0.06] text-[13px] text-white/30">Cancel</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-center gap-10 mt-12 text-[13px] text-white/25 font-medium">
          {[["20+","AI voices"],["1080p","30fps output"],["< 45 min","generation"]].map(([v,l])=>(
            <div key={l} className="flex items-center gap-2">
              <span className="text-white/50 font-semibold">{v}</span>
              <span>{l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ PRICING ══════════ */}
      <section id="pricing" className="relative z-10 max-w-[1100px] mx-auto px-6 pt-28 pb-28">
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/[0.06] border border-violet-500/15 mb-6">
            <span className="text-[11px] font-semibold text-violet-400/80 tracking-wide uppercase">Pricing</span>
          </div>
          <h2 className="text-3xl md:text-[42px] font-[900] tracking-[-0.03em] text-white mb-4 leading-tight">
            Start generating today
          </h2>
          <p className="text-white/45 text-[15px] max-w-[420px] mx-auto">
            Monthly credits that stack. Cancel anytime. Every plan includes the full production pipeline.
          </p>
        </div>

        {/* Toggle */}
        <div className="flex items-center justify-center mt-8 mb-14">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <span className={`text-[13px] font-medium transition-colors duration-300 ${!annual?"text-white":"text-white/30"}`}>Monthly</span>
            <button onClick={()=>setAnnual(!annual)} className={`relative w-11 h-6 rounded-full transition-all duration-300 shrink-0 ${annual?"bg-violet-500 shadow-[0_0_12px_rgba(139,92,246,0.3)]":"bg-white/[0.08]"}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${annual?"left-6":"left-1"}`} />
            </button>
            <span className={`text-[13px] font-medium transition-colors duration-300 ${annual?"text-white":"text-white/30"}`}>Annual</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all duration-300 ${annual?"opacity-100 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20":"opacity-0 scale-90"}`}>Save 17%</span>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {SUBSCRIPTION_TIERS.map((tier) => {
            const pop = tier.id === "creator";
            const price = annual ? tier.annualPrice : tier.price;
            return (
              <div key={tier.id} className={`relative group rounded-2xl p-[1px] transition-all duration-500 ${pop ? "" : "hover:scale-[1.02]"}`}
                style={pop ? { animation: "border-glow 3s ease-in-out infinite" } : {}}>
                {/* Gradient border wrapper for popular */}
                <div className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${pop ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                  style={{ background: pop ? "linear-gradient(135deg, rgba(139,92,246,0.3), rgba(109,40,217,0.15), rgba(139,92,246,0.3))" : "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))" }} />
                <div className={`relative rounded-2xl p-7 h-full transition-all duration-500 ${pop ? "bg-[rgba(12,10,20,0.9)] backdrop-blur-xl" : "bg-[rgba(9,9,11,0.95)] backdrop-blur-sm group-hover:bg-[rgba(15,14,22,0.95)]"}`}>
                  {/* Popular badge */}
                  {pop && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2" style={{ animation: "float-badge 3s ease-in-out infinite" }}>
                      <div className="px-3 py-1 rounded-full bg-gradient-to-r from-violet-600 to-violet-500 text-[10px] font-bold text-white tracking-wider uppercase shadow-[0_4px_16px_rgba(139,92,246,0.3)]">
                        Most popular
                      </div>
                    </div>
                  )}

                  <div className="text-[11px] font-semibold text-white/40 uppercase tracking-[0.15em] mb-5 mt-1">{tier.name}</div>

                  {/* Price */}
                  <div className="mb-1 flex items-baseline gap-1.5">
                    {annual && <span className="text-[15px] text-white/20 line-through font-medium">${tier.price}</span>}
                    <span className="text-[40px] font-[900] text-white tracking-tighter leading-none">${price}</span>
                    <span className="text-[13px] text-white/20 font-medium">/mo</span>
                  </div>
                  <p className="text-[13px] text-white/35 mb-5">{tier.credits} credits per month</p>

                  {/* First month deal */}
                  <div className="relative rounded-xl overflow-hidden mb-6">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/[0.06] to-amber-600/[0.03]" />
                    <div className="absolute inset-0 border border-amber-500/20 rounded-xl" />
                    {/* Animated shine */}
                    <div className="absolute inset-0 overflow-hidden rounded-xl">
                      <div className="absolute top-0 w-[30%] h-full bg-gradient-to-r from-transparent via-amber-400/[0.06] to-transparent" style={{ animation: "progress-scan 4s ease-in-out infinite" }} />
                    </div>
                    <div className="relative px-4 py-3">
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <span className="text-white/25 text-[13px] line-through">${tier.price}</span>
                        <span className="text-amber-400 text-[24px] font-[900] tracking-tight">${tier.firstMonthPrice}</span>
                        <span className="text-amber-400/50 text-[12px] font-medium">first month</span>
                      </div>
                      <div className="text-[12px] text-amber-400/90 font-bold">
                        Get {tier.firstMonthBonus} bonus credits FREE
                      </div>
                    </div>
                  </div>

                  <Link href="/login" className={`block text-center py-3 rounded-xl text-[13px] font-semibold transition-all duration-300 mb-5 ${
                    pop
                      ? "bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white shadow-[0_4px_24px_rgba(139,92,246,0.25)] hover:shadow-[0_8px_32px_rgba(139,92,246,0.35)]"
                      : "border border-white/[0.08] hover:border-white/[0.16] text-white/50 hover:text-white bg-white/[0.02] hover:bg-white/[0.05]"
                  }`}>
                    Get started
                  </Link>

                  <div className="text-[12px] text-white/25">
                    Top-up: <span className="text-white/40 font-medium">${tier.topUpPerCredit}/credit</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Included */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[13px] text-white/40">
          {["AI script & voiceover","1080p 30fps render","Karaoke subtitles","AI thumbnail","10-day file hosting","All 20+ voices"].map((item)=>(
            <div key={item} className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-violet-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section id="how" className="relative z-10 max-w-[1000px] mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] mb-6">
            <span className="text-[11px] font-semibold text-white/40 tracking-wide uppercase">How it works</span>
          </div>
          <h2 className="text-3xl md:text-[42px] font-[900] tracking-[-0.03em] text-white mb-4 leading-tight">
            Three steps. One video.
          </h2>
          <p className="text-white/35 text-[15px]">From idea to upload-ready in under 45 minutes.</p>
        </div>

        {/* Steps with connecting line */}
        <div className="relative">
          {/* Horizontal connecting line */}
          <div className="hidden md:block absolute top-[52px] left-[16%] right-[16%] h-px">
            <div className="w-full h-full bg-gradient-to-r from-violet-500/20 via-violet-500/10 to-amber-500/20" />
            {/* Animated dot */}
            <div className="absolute top-[-3px] w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(139,92,246,0.6)]"
              style={{ animation: "progress-scan 5s ease-in-out infinite" }} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { n: "01", title: "Describe your video", desc: "Enter a topic, pick a voice and tone. Or paste a title and let AI handle the rest. Takes under 2 minutes.", icon: (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              ), color: "violet" },
              { n: "02", title: "AI generates everything", desc: "Script, voiceover, cinematic visuals, animations, music, subtitles, and thumbnail — all created in parallel.", icon: (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                </svg>
              ), color: "violet" },
              { n: "03", title: "Download & publish", desc: "Get a finished 1080p video with subtitles burned in, a thumbnail, and SEO metadata. Upload to YouTube.", icon: (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              ), color: "amber" },
            ].map((step) => (
              <div key={step.n} className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.015] p-8 hover:border-violet-500/20 hover:bg-white/[0.025] transition-all duration-500 hover:shadow-[0_8px_40px_-12px_rgba(139,92,246,0.1)]">
                {/* Icon circle */}
                <div className={`w-12 h-12 rounded-xl bg-${step.color}-500/[0.08] border border-${step.color}-500/20 flex items-center justify-center text-${step.color}-400 mb-5 group-hover:scale-110 group-hover:bg-${step.color}-500/[0.12] transition-all duration-500`}>
                  {step.icon}
                </div>
                <div className="text-[11px] font-bold text-white/15 tracking-[0.2em] uppercase mb-3">Step {step.n}</div>
                <h3 className="text-[18px] font-bold text-white mb-3 tracking-[-0.01em]">{step.title}</h3>
                <p className="text-[14px] text-white/35 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline card */}
        <div className="mt-16 max-w-[680px] mx-auto">
          <div className="rounded-2xl border border-white/[0.06] bg-[rgba(12,12,16,0.6)] backdrop-blur-sm overflow-hidden">
            <div className="px-6 py-3.5 border-b border-white/[0.04] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-400/60" />
                <span className="text-[13px] font-semibold text-white/40">Production Pipeline</span>
              </div>
              <span className="text-[11px] text-white/20 font-mono">~10–45 min</span>
            </div>
            <div className="px-6 py-1">
              {[
                ["Script","~30s"],["Voiceover","~45s"],["Visual Analysis","~15s"],["Storyboard","~20s"],["Asset Generation","~3m"],["Render (1080p)","~5m"],["Subtitles + Thumb","~1m"]
              ].map(([s,t],i)=>(
                <div key={i} className="flex items-center gap-4 py-3 border-b border-white/[0.03] last:border-0">
                  <div className="w-1 h-1 rounded-full bg-violet-500/40 shrink-0" />
                  <span className="text-[13px] text-white/40 flex-1">{s}</span>
                  <span className="text-[11px] text-white/15 font-mono">{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════ FEATURES ══════════ */}
      <section id="features" className="relative z-10 max-w-[1000px] mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.06] mb-6">
            <span className="text-[11px] font-semibold text-white/40 tracking-wide uppercase">Features</span>
          </div>
          <h2 className="text-3xl md:text-[42px] font-[900] tracking-[-0.03em] text-white mb-4 leading-tight">
            Everything your video needs
          </h2>
          <p className="text-white/35 text-[15px]">Every component of a professional YouTube video, fully automated.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "AI Narration", desc: "20+ premium ElevenLabs voices — male, female, American, British, Australian. Word-level timestamps for perfect sync.", gradient: "from-violet-500/20 to-violet-600/5", iconBg: "bg-violet-500/10 border-violet-500/20 text-violet-400", icon: (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" /><path d="M19 10v2a7 7 0 01-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
            )},
            { title: "Cinematic Visuals", desc: "Charts, timelines, comparisons, stat cards — matched to your content and synced to narration automatically.", gradient: "from-indigo-500/20 to-indigo-600/5", iconBg: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400", icon: (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="2" y="2" width="20" height="20" rx="2.18" /><line x1="7" y1="2" x2="7" y2="22" /><line x1="17" y1="2" x2="17" y2="22" /><line x1="2" y1="12" x2="22" y2="12" /></svg>
            )},
            { title: "AI Thumbnails", desc: "AI-generated person composited with dynamic text overlay. Click-optimized thumbnails without Photoshop.", gradient: "from-amber-500/20 to-amber-600/5", iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-400", icon: (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
            )},
            { title: "AI Scriptwriting", desc: "Claude writes engaging, structured scripts with hooks, story arcs, and calls-to-action tailored to your niche.", gradient: "from-violet-500/20 to-violet-600/5", iconBg: "bg-violet-500/10 border-violet-500/20 text-violet-400", icon: (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>
            )},
            { title: "Karaoke Subtitles", desc: "Word-by-word highlighted subtitles in ASS format. Burned in, perfectly synced. Proven to boost watch time.", gradient: "from-indigo-500/20 to-indigo-600/5", iconBg: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400", icon: (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
            )},
            { title: "Smart Storyboarding", desc: "AI analyzes your script to pick the right visual for every moment — stock footage, animations, or AI-generated images.", gradient: "from-amber-500/20 to-amber-600/5", iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-400", icon: (
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></svg>
            )},
          ].map((f)=>(
            <div key={f.title} className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.015] p-7 hover:border-transparent transition-all duration-500 overflow-hidden">
              {/* Gradient border on hover */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.12), rgba(139,92,246,0.03))" }} />
              {/* Inner glow */}
              <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-700 pointer-events-none`} />

              <div className="relative">
                <div className={`w-10 h-10 rounded-xl ${f.iconBg} border flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-500`}>
                  {f.icon}
                </div>
                <h3 className="text-[16px] font-bold text-white mb-2.5 tracking-[-0.01em]">{f.title}</h3>
                <p className="text-[13.5px] text-white/30 leading-relaxed group-hover:text-white/40 transition-colors duration-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════ FINAL CTA ══════════ */}
      <section className="relative z-10 py-32 text-center">
        {/* Glow behind */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full bg-violet-500/[0.04] blur-3xl pointer-events-none" />
        <div className="relative max-w-[600px] mx-auto px-6">
          <h2 className="text-3xl md:text-5xl font-[900] tracking-[-0.04em] text-white mb-5 leading-[1.05]">
            Stop editing.<br />
            <span className="text-white/30">Start publishing.</span>
          </h2>
          <p className="text-white/35 mb-10 text-[15px]">Your next video is one prompt away.</p>
          <Link href="/login" className="group relative inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-[14px] font-semibold text-white transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-violet-500 transition-all duration-300 group-hover:from-violet-500 group-hover:to-violet-400" />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[0_0_48px_rgba(139,92,246,0.4)]" />
            <span className="relative">Get started free</span>
            <svg className="relative w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>
      </section>

      {/* ══════════ FOOTER ══════════ */}
      <footer className="relative z-10 border-t border-white/[0.04] py-8 px-6 md:px-12">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-[9px] font-black text-white">V</div>
            <span className="text-[12px] font-semibold text-white/30">Videvo</span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-white/20">
            <a href="mailto:support@videvo.io" className="hover:text-white/40 transition-colors duration-300">Contact</a>
            <a href="/privacy" className="hover:text-white/40 transition-colors duration-300">Privacy</a>
            <a href="/terms" className="hover:text-white/40 transition-colors duration-300">Terms</a>
          </div>
          <span className="text-[11px] text-white/10">&copy; {new Date().getFullYear()} Videvo</span>
        </div>
      </footer>
    </div>
  );
}
