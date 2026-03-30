"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

function Rv({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = r.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("visible"); o.unobserve(el); } }, { threshold: 0.1 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return <div ref={r} className={`rv ${className}`}>{children}</div>;
}

export default function LandingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden">

      {/* ═══ BACKGROUND ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Grid layer */}
        <div className="absolute inset-[-80px]" style={{ animation: "grid-flow 30s linear infinite" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(139,92,246,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,.06) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            animation: "breathe 7s ease-in-out infinite",
          }} />
        </div>
        {/* Orbs */}
        <div className="absolute top-[-15%] left-[20%] w-[1000px] h-[1000px] rounded-full opacity-[.09]"
          style={{ background: "radial-gradient(circle, #7c3aed, transparent 60%)", animation: "orb1 28s ease-in-out infinite" }} />
        <div className="absolute top-[35%] right-[-8%] w-[800px] h-[800px] rounded-full opacity-[.06]"
          style={{ background: "radial-gradient(circle, #6d28d9, transparent 60%)", animation: "orb2 34s ease-in-out infinite" }} />
        <div className="absolute bottom-[-10%] left-[30%] w-[700px] h-[700px] rounded-full opacity-[.04]"
          style={{ background: "radial-gradient(circle, #4f46e5, transparent 60%)", animation: "orb1 24s ease-in-out infinite reverse" }} />
        <div className="absolute top-[60%] left-[-5%] w-[500px] h-[500px] rounded-full opacity-[.03]"
          style={{ background: "radial-gradient(circle, #f59e0b, transparent 60%)", animation: "orb2 22s ease-in-out infinite" }} />
        {/* Depth */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 30%, transparent 30%, #07070a 75%)" }} />
      </div>

      {/* ═══ NAV ═══ */}
      <nav className="sticky top-0 z-50 h-14 flex items-center justify-between px-6 lg:px-12 bg-[rgba(7,7,10,.55)] backdrop-blur-2xl backdrop-saturate-150 border-b border-white/[0.04]">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-[11px] font-black text-white" style={{ animation: "logo-glow 4s ease-in-out infinite" }}>V</div>
          <span className="text-[15px] font-extrabold tracking-tight text-white">Videvo</span>
        </Link>
        <div className="flex items-center gap-7">
          {[["#pricing","Pricing"],["#how","How it works"],["#features","Features"]].map(([h,l])=>(
            <a key={h} href={h} className="text-[13px] text-zinc-500 hover:text-zinc-200 transition-colors hidden md:block">{l}</a>
          ))}
          <Link href="/login" className="text-[13px] font-medium text-zinc-300 px-4 py-1.5 rounded-lg border border-white/[0.08] hover:border-white/[0.16] bg-white/[0.03] hover:bg-white/[0.06] transition-all">
            Log in
          </Link>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative z-10 max-w-[860px] mx-auto px-6 pt-32 pb-24 text-center">
        {/* Bloom */}
        <div className="absolute top-[8%] left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-violet-600/[.06] blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[300px] h-[180px] bg-violet-400/[.04] blur-[80px] pointer-events-none rounded-full" />

        <div className="a0 mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/[.08] border border-violet-500/20 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            <span className="text-[12px] font-semibold text-violet-300 tracking-wide">The premium AI video engine</span>
          </span>
        </div>

        <h1 className="a1 mb-8">
          <span className="block text-[clamp(42px,6vw,76px)] font-[900] leading-[.95] tracking-[-.05em] text-white">
            AI-generated videos
          </span>
          <span className="block text-[clamp(42px,6vw,76px)] font-[900] leading-[.95] tracking-[-.05em] mt-2" style={{
            background: "linear-gradient(100deg, #a78bfa, #e9d5ff 30%, #f59e0b 55%, #fbbf24 70%, #a78bfa)",
            backgroundSize: "300% 100%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "shimmer 7s linear infinite",
          }}>
            that are actually good.
          </span>
        </h1>

        <p className="a2 text-[18px] text-zinc-400 max-w-[480px] mx-auto mb-12 leading-[1.7]">
          Type a topic. Videvo writes the script, generates voiceover, creates cinematic visuals, burns subtitles, and designs the thumbnail. You upload. That&apos;s it.
        </p>

        <div className="a3 flex items-center justify-center gap-3.5 mb-16">
          <Link href="/login" className="relative px-8 py-3.5 rounded-xl text-[14px] font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-all shadow-[0_0_0_1px_rgba(139,92,246,.3),0_4px_24px_rgba(139,92,246,.2)] hover:shadow-[0_0_0_1px_rgba(139,92,246,.5),0_8px_40px_rgba(139,92,246,.3)]">
            Start creating
          </Link>
          <a href="#pricing" className="px-8 py-3.5 rounded-xl text-[14px] font-medium text-zinc-400 hover:text-white border border-white/[0.07] hover:border-white/[0.14] transition-all">
            View pricing
          </a>
        </div>

        {/* Stats */}
        <div className="a4 inline-flex items-center gap-0 rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm overflow-hidden divide-x divide-white/[0.06]">
          {[["20+","premium voices"],["1080p","30fps render"],["< 45 min","per video"]].map(([v,l])=>(
            <div key={l} className="px-7 py-4 text-center">
              <div className="text-[20px] font-extrabold text-white tracking-tight">{v}</div>
              <div className="text-[11px] text-zinc-500 mt-0.5">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <Rv>
      <section id="pricing" className="relative z-10 max-w-[1100px] mx-auto px-6 py-28">
        <div className="text-center mb-12">
          <p className="text-[11px] font-semibold text-violet-400 uppercase tracking-[.2em] mb-4">Pricing</p>
          <h2 className="text-[clamp(28px,3.5vw,44px)] font-[900] tracking-[-.03em] text-white mb-4">
            Choose your plan
          </h2>
          <p className="text-zinc-400 text-[15px] max-w-[440px] mx-auto leading-relaxed">
            Every plan includes the full engine — AI scripting, 20+ voices, cinematic visuals, thumbnails. Credits renew monthly and stack.
          </p>
        </div>

        {/* Toggle */}
        <div className="flex justify-center mb-14">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/[0.03] border border-white/[0.06]">
            <span className={`text-[13px] font-medium transition-colors ${!annual ? "text-white" : "text-zinc-500"}`}>Monthly</span>
            <button onClick={() => setAnnual(!annual)} className={`relative w-11 h-6 rounded-full transition-all shrink-0 ${annual ? "bg-violet-600 shadow-[0_0_12px_rgba(139,92,246,.3)]" : "bg-white/[0.08]"}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 ${annual ? "left-6" : "left-1"}`} />
            </button>
            <span className={`text-[13px] font-medium transition-colors ${annual ? "text-white" : "text-zinc-500"}`}>Annual</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${annual ? "opacity-100 text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "opacity-0 scale-90 border-transparent"}`}>-17%</span>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-14">
          {SUBSCRIPTION_TIERS.map((t) => {
            const pop = t.id === "creator";
            const price = annual ? t.annualPrice : t.price;
            return (
              <div key={t.id}
                className={`relative group rounded-2xl transition-all duration-500 ${pop ? "lg:-mt-2 lg:mb-[-8px]" : "hover:scale-[1.015]"}`}
                style={pop ? { animation: "glow-border 4s ease-in-out infinite" } : {}}
              >
                {/* Outer glow wrapper */}
                <div className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${pop ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                  style={{ background: pop
                    ? "linear-gradient(135deg, rgba(139,92,246,.3), rgba(109,40,217,.12), rgba(139,92,246,.3))"
                    : "linear-gradient(135deg, rgba(255,255,255,.06), transparent)" }} />

                <div className={`relative rounded-2xl border p-7 h-full backdrop-blur-lg transition-all duration-500 ${pop
                  ? "border-violet-500/30 bg-[rgba(10,8,18,.92)]"
                  : "border-white/[0.06] bg-[rgba(7,7,10,.92)] group-hover:border-white/[0.12] group-hover:bg-[rgba(14,13,20,.92)]"
                }`}>
                  {pop && (
                    <div className="absolute -top-3 left-1/2" style={{ animation: "float 3s ease-in-out infinite" }}>
                      <div className="px-3 py-1 rounded-full bg-violet-600 text-[10px] font-bold text-white tracking-wider uppercase shadow-[0_4px_20px_rgba(139,92,246,.35)]">Most popular</div>
                    </div>
                  )}

                  <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-[.15em] mb-5 mt-1">{t.name}</div>

                  <div className="flex items-baseline gap-1.5 mb-1">
                    {annual && <span className="text-[15px] text-zinc-600 line-through">${t.price}</span>}
                    <span className="text-[42px] font-[900] text-white tracking-tighter leading-none">${price}</span>
                    <span className="text-[13px] text-zinc-500">/mo</span>
                  </div>
                  <p className="text-[13px] text-zinc-400 mb-6">{t.credits} credits per month</p>

                  {/* First month deal */}
                  <div className="relative rounded-xl overflow-hidden mb-6">
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-500/[.07] to-amber-600/[.03]" />
                    <div className="absolute inset-0 border border-amber-500/20 rounded-xl" />
                    <div className="absolute inset-0 overflow-hidden rounded-xl">
                      <div className="absolute top-0 w-[30%] h-full bg-gradient-to-r from-transparent via-amber-400/[.07] to-transparent" style={{ animation: "sweep 4s ease-in-out infinite" }} />
                    </div>
                    <div className="relative px-4 py-3">
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <span className="text-zinc-500 text-[13px] line-through">${t.price}</span>
                        <span className="text-amber-400 text-[24px] font-[900] tracking-tight">${t.firstMonthPrice}</span>
                        <span className="text-amber-400/60 text-[12px]">first month</span>
                      </div>
                      <div className="text-[12px] text-amber-400 font-bold">
                        + {t.firstMonthBonus} bonus credits FREE
                      </div>
                    </div>
                  </div>

                  <Link href="/login" className={`block text-center py-3 rounded-xl text-[13px] font-semibold transition-all duration-300 mb-5 ${pop
                    ? "bg-violet-600 hover:bg-violet-500 text-white shadow-[0_4px_20px_rgba(139,92,246,.2)] hover:shadow-[0_8px_32px_rgba(139,92,246,.35)]"
                    : "border border-white/[0.08] hover:border-violet-500/30 text-zinc-400 hover:text-white bg-white/[0.02] hover:bg-white/[0.05]"
                  }`}>Get started</Link>

                  <div className="text-[12px] text-zinc-500">Top-up: <span className="text-zinc-400 font-medium">${t.topUpPerCredit}/credit</span></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Included */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-[13px] text-zinc-400">
          {["AI script & voiceover","1080p 30fps render","Karaoke subtitles","AI thumbnail","10-day file hosting","All 20+ voices"].map(x=>(
            <div key={x} className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              {x}
            </div>
          ))}
        </div>
      </section>
      </Rv>

      {/* ═══ HOW IT WORKS ═══ */}
      <Rv>
      <section id="how" className="relative z-10 max-w-[980px] mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <p className="text-[11px] font-semibold text-violet-400 uppercase tracking-[.2em] mb-4">How it works</p>
          <h2 className="text-[clamp(28px,3.5vw,44px)] font-[900] tracking-[-.03em] text-white mb-4">
            Three steps. One video.
          </h2>
          <p className="text-zinc-400 text-[15px]">No freelancers. No editing. No compromise.</p>
        </div>

        <div className="relative">
          {/* Connecting line with traveling dot */}
          <div className="hidden lg:block absolute top-[56px] left-[17%] right-[17%] h-px bg-gradient-to-r from-violet-500/20 via-violet-500/10 to-amber-500/20">
            <div className="absolute top-[-3px] w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(139,92,246,.7)]" style={{ animation: "dot-travel 4s ease-in-out infinite alternate" }} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[
              { n: "01", title: "Describe your video", desc: "Enter a topic, pick a voice and tone. Two minutes of input — the AI handles everything else.", color: "violet" },
              { n: "02", title: "AI builds your video", desc: "Script, voiceover, cinematic visuals, animations, music, subtitles, and thumbnail — all generated in parallel.", color: "violet" },
              { n: "03", title: "Download & publish", desc: "Get a finished 1080p video with subtitles, a click-optimized thumbnail, and SEO metadata. Upload to YouTube and grow.", color: "amber" },
            ].map((s, i) => (
              <div key={s.n} className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-8 hover:border-violet-500/20 hover:bg-white/[0.035] transition-all duration-500 hover:shadow-[0_8px_40px_-12px_rgba(139,92,246,.1)]">
                <div className={`w-12 h-12 rounded-xl bg-${s.color}-500/[.08] border border-${s.color}-500/20 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-${s.color}-500/[.14] transition-all duration-500`}>
                  <span className={`text-${s.color}-400 text-[14px] font-bold`}>{s.n}</span>
                </div>
                <h3 className="text-[18px] font-bold text-white mb-3 tracking-tight">{s.title}</h3>
                <p className="text-[14px] text-zinc-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline */}
        <div className="mt-14 max-w-[640px] mx-auto">
          <div className="rounded-2xl border border-white/[0.06] bg-[rgba(10,10,14,.7)] backdrop-blur-sm overflow-hidden">
            <div className="px-6 py-3.5 border-b border-white/[0.05] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                <span className="text-[13px] font-semibold text-zinc-400">What happens behind the scenes</span>
              </div>
              <span className="text-[11px] text-zinc-500 font-mono">~10–45 min total</span>
            </div>
            <div className="px-6 py-1">
              {[["AI Script","~30s"],["Voiceover","~45s"],["Visual Analysis","~15s"],["Storyboard","~20s"],["Asset Generation","~3m"],["1080p Render","~5m"],["Subtitles + Thumbnail","~1m"]].map(([s,t],i)=>(
                <div key={i} className="flex items-center gap-4 py-3 border-b border-white/[0.04] last:border-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500/50" />
                  <span className="text-[13px] text-zinc-400 flex-1">{s}</span>
                  <span className="text-[11px] text-zinc-500 font-mono">{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      </Rv>

      {/* ═══ FEATURES ═══ */}
      <Rv>
      <section id="features" className="relative z-10 max-w-[980px] mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <p className="text-[11px] font-semibold text-violet-400 uppercase tracking-[.2em] mb-4">Features</p>
          <h2 className="text-[clamp(28px,3.5vw,44px)] font-[900] tracking-[-.03em] text-white mb-4">
            Everything your video needs
          </h2>
          <p className="text-zinc-400 text-[15px]">Production-grade quality. Every component automated. Nothing templated.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "AI Narration", desc: "20+ premium ElevenLabs voices. Male, female, American, British, Australian. Word-level timestamps for perfect sync.", c: "violet",
              icon: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg> },
            { title: "Cinematic Visuals", desc: "Charts, timelines, comparisons, stat cards, and more — matched to your content and synced to narration.", c: "indigo",
              icon: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg> },
            { title: "AI Thumbnails", desc: "AI-generated person composited with dynamic text overlay. Click-optimized, no design skills required.", c: "amber",
              icon: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> },
            { title: "AI Scriptwriting", desc: "Claude writes structured scripts with hooks, story arcs, and calls-to-action — tailored to your niche.", c: "violet",
              icon: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
            { title: "Karaoke Subtitles", desc: "Word-by-word highlighted subtitles. Burned in, perfectly synced. Proven to increase watch time.", c: "indigo",
              icon: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
            { title: "Smart Storyboarding", desc: "AI reads your script and picks the right visual for every moment — stock footage, animations, or AI images.", c: "amber",
              icon: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg> },
          ].map(f => (
            <div key={f.title} className="group relative rounded-2xl border border-white/[0.06] bg-white/[0.02] p-7 hover:border-transparent transition-all duration-500 overflow-hidden">
              {/* Hover glow */}
              <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-gradient-to-br from-${f.c}-500/[.08] to-transparent`} />
              <div className="relative">
                <div className={`w-10 h-10 rounded-xl bg-${f.c}-500/[.08] border border-${f.c}-500/20 flex items-center justify-center text-${f.c}-400 mb-5 group-hover:scale-110 group-hover:bg-${f.c}-500/[.14] transition-all duration-500`}>
                  {f.icon}
                </div>
                <h3 className="text-[16px] font-bold text-white mb-2.5 tracking-tight">{f.title}</h3>
                <p className="text-[13.5px] text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors duration-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      </Rv>

      {/* ═══ CTA ═══ */}
      <Rv>
      <section className="relative z-10 py-32 text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-violet-600/[.05] blur-[120px] pointer-events-none rounded-full" />
        <div className="relative max-w-[560px] mx-auto px-6">
          <h2 className="text-[clamp(30px,4vw,52px)] font-[900] tracking-[-.04em] text-white leading-[1.05] mb-5">
            Stop editing.<br />
            <span className="text-zinc-500">Start scaling.</span>
          </h2>
          <p className="text-zinc-400 text-[15px] mb-10 max-w-[380px] mx-auto">One prompt. One video. Zero compromise on quality.</p>
          <Link href="/login" className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-[14px] font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-all shadow-[0_0_0_1px_rgba(139,92,246,.3),0_4px_24px_rgba(139,92,246,.2)] hover:shadow-[0_0_0_1px_rgba(139,92,246,.5),0_8px_40px_rgba(139,92,246,.3)]">
            Get started free
            <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </Link>
        </div>
      </section>
      </Rv>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative z-10 border-t border-white/[0.04] py-8 px-6 lg:px-12">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-violet-500 to-violet-700 flex items-center justify-center text-[9px] font-black text-white">V</div>
            <span className="text-[12px] font-semibold text-zinc-500">Videvo</span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-zinc-500">
            <a href="mailto:support@videvo.io" className="hover:text-zinc-300 transition-colors">Contact</a>
            <a href="/privacy" className="hover:text-zinc-300 transition-colors">Privacy</a>
            <a href="/terms" className="hover:text-zinc-300 transition-colors">Terms</a>
          </div>
          <span className="text-[11px] text-zinc-600">&copy; {new Date().getFullYear()} Videvo</span>
        </div>
      </footer>
    </div>
  );
}
