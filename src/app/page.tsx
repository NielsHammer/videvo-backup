"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS, ROI_DATA } from "@/lib/constants";

function Rv({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = r.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("visible"); o.unobserve(el); } }, { threshold: 0.08 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return <div ref={r} className={`rv ${className}`}>{children}</div>;
}

export default function LandingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden text-white">

      {/* ═══ BACKGROUND ═══ */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Grid — visible, drifts, pulses */}
        <div className="absolute" style={{ inset: "-80px", animation: "grid-drift 28s linear infinite" }}>
          <div className="absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgba(139,92,246,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,.08) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            animation: "pulse-grid 6s ease-in-out infinite",
          }} />
        </div>
        {/* Orbs */}
        <div className="absolute" style={{ top: "-15%", left: "15%", width: 1000, height: 1000, borderRadius: "50%", opacity: 0.1, background: "radial-gradient(circle, #7c3aed, transparent 60%)", animation: "orb-a 26s ease-in-out infinite" }} />
        <div className="absolute" style={{ top: "30%", right: "-10%", width: 800, height: 800, borderRadius: "50%", opacity: 0.07, background: "radial-gradient(circle, #6d28d9, transparent 60%)", animation: "orb-b 32s ease-in-out infinite" }} />
        <div className="absolute" style={{ bottom: "-10%", left: "25%", width: 700, height: 700, borderRadius: "50%", opacity: 0.05, background: "radial-gradient(circle, #4f46e5, transparent 60%)", animation: "orb-a 22s ease-in-out infinite reverse" }} />
        <div className="absolute" style={{ top: "55%", left: "-5%", width: 500, height: 500, borderRadius: "50%", opacity: 0.035, background: "radial-gradient(circle, #f59e0b, transparent 60%)", animation: "orb-b 20s ease-in-out infinite" }} />
        {/* Soft vignette — only darkens far edges */}
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(8,8,12,0.7) 100%)" }} />
      </div>

      {/* ═══ NAV ═══ */}
      <nav className="sticky top-0 z-50 h-14 flex items-center justify-between px-6 lg:px-12" style={{ background: "rgba(8,8,12,.55)", backdropFilter: "blur(20px) saturate(1.5)", borderBottom: "1px solid rgba(255,255,255,.04)" }}>
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-black text-white" style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", animation: "logo-glow 4s ease-in-out infinite" }}>V</div>
          <span className="text-[15px] font-extrabold tracking-tight text-white">Videvo</span>
        </Link>
        <div className="flex items-center gap-7">
          {[["#pricing","Pricing"],["#how","How it works"],["#features","Features"]].map(([h,l])=>(
            <a key={h} href={h} className="text-[13px] text-zinc-500 hover:text-zinc-200 transition-colors duration-200 hidden md:block no-underline">{l}</a>
          ))}
          <Link href="/login" className="text-[13px] font-medium text-zinc-300 px-4 py-1.5 rounded-lg no-underline" style={{ border: "1px solid rgba(255,255,255,.08)", background: "rgba(255,255,255,.03)" }}>
            Log in
          </Link>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative z-10 max-w-[900px] mx-auto px-6 pt-32 pb-28 text-center">
        {/* Bloom behind headline */}
        <div className="absolute left-1/2 -translate-x-1/2 pointer-events-none rounded-full" style={{ top: "10%", width: 700, height: 350, background: "rgba(139,92,246,.06)", filter: "blur(100px)" }} />

        <div className="a0 mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[12px] font-semibold text-violet-300 tracking-wide" style={{ background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.2)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            The premium AI video engine
          </span>
        </div>

        <h1 className="a1 mb-10">
          <span className="block text-5xl md:text-7xl font-black leading-tight tracking-tight text-white">
            AI-generated videos
          </span>
          <span className="block text-5xl md:text-7xl font-black leading-tight tracking-tight mt-1" style={{
            background: "linear-gradient(100deg, #a78bfa, #e9d5ff 25%, #f59e0b 50%, #fbbf24 65%, #c4b5fd 80%, #8b5cf6)",
            backgroundSize: "300% 100%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "shimmer 7s linear infinite",
          }}>
            that are actually good.
          </span>
        </h1>

        <p className="a2 text-lg text-zinc-400 max-w-[500px] mx-auto mb-12 leading-relaxed">
          Type a topic. Videvo writes the script, generates voiceover, creates cinematic visuals, burns subtitles, and designs the thumbnail. You upload.
        </p>

        <div className="a3 flex items-center justify-center gap-3.5 mb-20">
          <Link href="/login" className="px-8 py-3.5 rounded-xl text-sm font-semibold text-white no-underline transition-all duration-200" style={{ background: "#8b5cf6", boxShadow: "0 0 0 1px rgba(139,92,246,.4), 0 4px 24px rgba(139,92,246,.2)" }}>
            Start creating
          </Link>
          <a href="#pricing" className="px-8 py-3.5 rounded-xl text-sm font-medium text-zinc-400 no-underline transition-all duration-200" style={{ border: "1px solid rgba(255,255,255,.07)" }}>
            View pricing
          </a>
        </div>

        {/* Stats */}
        <div className="a4 inline-flex items-center rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,.06)", background: "rgba(255,255,255,.02)" }}>
          {[["20+","premium voices"],["1080p","30fps render"],["< 45 min","per video"]].map(([v,l],i)=>(
            <div key={l} className="px-8 py-5 text-center" style={i < 2 ? { borderRight: "1px solid rgba(255,255,255,.06)" } : {}}>
              <div className="text-xl font-extrabold text-white tracking-tight">{v}</div>
              <div className="text-[11px] text-zinc-500 mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <Rv>
      <section id="pricing" className="relative z-10 max-w-[1100px] mx-auto px-6 py-28">
        <div className="text-center mb-12">
          <p className="text-[11px] font-semibold text-violet-400 uppercase tracking-widest mb-4">Pricing</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">Choose your plan</h2>
          <p className="text-zinc-400 text-[15px] max-w-[460px] mx-auto leading-relaxed">
            Every plan includes the full engine — AI scripting, 20+ voices, cinematic visuals, thumbnails, and a free 1-on-1 strategy session. Videos renew monthly.
          </p>
        </div>

        {/* Toggle */}
        <div className="flex justify-center mb-14">
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }}>
            <span className={`text-[13px] font-medium transition-colors duration-200 ${!annual ? "text-white" : "text-zinc-500"}`}>Monthly</span>
            <button onClick={() => setAnnual(!annual)} className="relative w-11 h-6 rounded-full shrink-0 transition-all duration-200" style={{ background: annual ? "#8b5cf6" : "rgba(255,255,255,.08)", boxShadow: annual ? "0 0 12px rgba(139,92,246,.3)" : "none" }}>
              <div className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300" style={{ left: annual ? 24 : 4 }} />
            </button>
            <span className={`text-[13px] font-medium transition-colors duration-200 ${annual ? "text-white" : "text-zinc-500"}`}>Annual</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all duration-200 ${annual ? "opacity-100 text-emerald-400" : "opacity-0"}`} style={annual ? { background: "rgba(16,185,129,.1)", border: "1px solid rgba(16,185,129,.2)" } : {}}>Save ~17%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {SUBSCRIPTION_TIERS.map((t) => {
            const pop = t.id === "creator";
            const price = annual ? t.annualPrice : t.price;
            return (
              <div key={t.id} className="relative rounded-2xl transition-all duration-300" style={pop ? { animation: "glow-border 4s ease-in-out infinite", marginTop: -8, marginBottom: -8 } : {}}>
                <div className="relative rounded-2xl p-7 h-full transition-all duration-300" style={{
                  border: pop ? "1px solid rgba(139,92,246,.3)" : "1px solid rgba(255,255,255,.06)",
                  background: pop ? "rgba(15,10,30,.9)" : "rgba(8,8,12,.9)",
                  backdropFilter: "blur(16px)",
                }}>
                  {pop && (
                    <div className="absolute -top-3 left-1/2" style={{ animation: "float-y 3s ease-in-out infinite" }}>
                      <div className="px-3 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider" style={{ background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", boxShadow: "0 4px 20px rgba(139,92,246,.35)" }}>Most popular</div>
                    </div>
                  )}

                  <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-4 mt-1">{t.name}</div>

                  {/* Price */}
                  <div className="flex items-baseline gap-1.5 mb-1">
                    {annual && <span className="text-[15px] text-zinc-600 line-through">${t.price}</span>}
                    <span className="text-[42px] font-black text-white tracking-tighter" style={{ lineHeight: 1 }}>${price}</span>
                    <span className="text-[13px] text-zinc-500">/mo</span>
                  </div>
                  <p className="text-[14px] text-zinc-400 mb-5">{t.videos} videos per month</p>

                  {/* First month deal — THE MOST PROMINENT THING */}
                  <div className="relative rounded-xl overflow-hidden mb-5" style={{ border: "1px solid rgba(245,158,11,.25)" }}>
                    <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, rgba(245,158,11,.1), rgba(245,158,11,.04))" }} />
                    <div className="absolute inset-0 overflow-hidden rounded-xl">
                      <div className="absolute top-0 h-full" style={{ width: "30%", background: "linear-gradient(to right, transparent, rgba(245,158,11,.08), transparent)", animation: "sweep 4s ease-in-out infinite" }} />
                    </div>
                    <div className="relative px-4 py-4">
                      <div className="text-[10px] font-bold text-amber-400/70 uppercase tracking-widest mb-2">First month deal</div>
                      <div className="flex items-baseline gap-2 mb-1.5">
                        <span className="text-zinc-500 text-[15px] line-through">${t.price}</span>
                        <span className="text-amber-400 text-[32px] font-black tracking-tight" style={{ lineHeight: 1 }}>${t.firstMonthPrice}</span>
                      </div>
                      <div className="text-[13px] text-amber-400 font-bold mb-1">
                        + {t.firstMonthBonus} bonus videos FREE
                      </div>
                      <div className="text-[12px] text-amber-400/60">
                        = {t.firstMonthTotal} videos your first month
                      </div>
                    </div>
                  </div>

                  {/* Strategy session */}
                  <div className="flex items-center gap-2 mb-5 px-1">
                    <svg className="w-3.5 h-3.5 text-violet-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    <span className="text-[12px] text-zinc-400">Free 1-on-1 strategy session <span className="text-zinc-500">($297 value)</span></span>
                  </div>

                  <Link href="/login" className="block text-center py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 mb-4 no-underline" style={pop ? {
                    background: "#8b5cf6", color: "white", boxShadow: "0 4px 20px rgba(139,92,246,.2)"
                  } : {
                    border: "1px solid rgba(255,255,255,.08)", color: "#a1a1aa", background: "rgba(255,255,255,.02)"
                  }}>Get started</Link>

                  <div className="text-[12px] text-zinc-500">Top-up: <span className="text-zinc-400 font-medium">${t.topUp}/video</span></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 text-[13px] text-zinc-400">
          {["AI script & voiceover","1080p 30fps render","Karaoke subtitles","AI thumbnail","10-day file hosting","All 20+ voices","Cancel anytime"].map(x=>(
            <div key={x} className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              {x}
            </div>
          ))}
        </div>
      </section>
      </Rv>

      {/* ═══ ROI SECTION ═══ */}
      <Rv>
      <section className="relative z-10 max-w-[1000px] mx-auto px-6 py-28">
        <div className="text-center mb-14">
          <p className="text-[11px] font-semibold text-violet-400 uppercase tracking-widest mb-4">Return on Investment</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">Each video pays for itself</h2>
          <p className="text-zinc-400 text-[15px] max-w-[500px] mx-auto leading-relaxed">
            At an average YouTube RPM of $10 per 1,000 views, each video only needs about 1,600 views to cover its cost. Most faceless channels get 5,000–50,000 views per video.
          </p>
        </div>

        {/* ROI cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {ROI_DATA.map((r) => {
            const profitAt10k = Math.round((10000 / 1000) * 10 * r.videos - r.price);
            return (
              <div key={r.tier} className="rounded-2xl p-6 transition-all duration-300" style={{ border: "1px solid rgba(255,255,255,.06)", background: "rgba(255,255,255,.02)" }}>
                <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-4">{r.tier}</div>

                {/* Break-even bar */}
                <div className="mb-4">
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-[12px] text-zinc-500">Break-even point</span>
                    <span className="text-[13px] font-bold text-white">{r.viewsPerVideo.toLocaleString()} views</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,.04)" }}>
                    <div className="h-full rounded-full" style={{
                      width: `${Math.min((r.viewsPerVideo / 5000) * 100, 100)}%`,
                      background: "linear-gradient(90deg, #8b5cf6, #a78bfa)",
                    }} />
                  </div>
                  <div className="flex justify-between mt-1.5">
                    <span className="text-[10px] text-zinc-600">0</span>
                    <span className="text-[10px] text-zinc-600">5,000 views/video</span>
                  </div>
                </div>

                {/* Profit scenario */}
                <div className="rounded-lg p-3" style={{ background: "rgba(16,185,129,.06)", border: "1px solid rgba(16,185,129,.12)" }}>
                  <div className="text-[11px] text-zinc-500 mb-1">At 10,000 views/video</div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[22px] font-black text-emerald-400 tracking-tight" style={{ lineHeight: 1 }}>${profitAt10k.toLocaleString()}</span>
                    <span className="text-[12px] text-emerald-400/60">profit/mo</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-1">from ${r.price} invested</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Key insight */}
        <div className="max-w-[700px] mx-auto rounded-2xl p-8 text-center" style={{ border: "1px solid rgba(139,92,246,.12)", background: "rgba(139,92,246,.03)" }}>
          <div className="text-[28px] md:text-[36px] font-black text-white tracking-tight mb-3" style={{ lineHeight: 1.1 }}>
            ~1,600 views per video.
          </div>
          <div className="text-[15px] text-zinc-400 leading-relaxed max-w-[480px] mx-auto mb-4">
            That&apos;s all it takes to break even on any plan. Everything after that is pure profit — and YouTube videos keep earning views for months, even years. Passive income that compounds.
          </div>
          <div className="text-[13px] text-zinc-500">
            The average faceless channel gets <span className="text-white font-semibold">5,000–50,000 views</span> per video.
          </div>
        </div>
      </section>
      </Rv>

      {/* ═══ HOW IT WORKS ═══ */}
      <Rv>
      <section id="how" className="relative z-10 max-w-[980px] mx-auto px-6 py-28">
        <div className="text-center mb-16">
          <p className="text-[11px] font-semibold text-violet-400 uppercase tracking-widest mb-4">How it works</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">Three steps. One video.</h2>
          <p className="text-zinc-400 text-[15px]">No freelancers. No editing. No compromise.</p>
        </div>

        <div className="relative">
          {/* Connecting line with dot */}
          <div className="hidden lg:block absolute h-px" style={{ top: 56, left: "17%", right: "17%", background: "linear-gradient(to right, rgba(139,92,246,.2), rgba(139,92,246,.1), rgba(245,158,11,.2))" }}>
            <div className="absolute rounded-full" style={{ top: -3, width: 8, height: 8, background: "#a78bfa", boxShadow: "0 0 10px rgba(139,92,246,.7)", animation: "dot-move 4s ease-in-out infinite alternate" }} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[
              { n: "01", title: "Describe your video", desc: "Enter a topic, pick a voice and tone. Two minutes of input — the AI handles everything else.", color: "#8b5cf6" },
              { n: "02", title: "AI builds your video", desc: "Script, voiceover, cinematic visuals, animations, music, subtitles, and thumbnail — all generated in parallel.", color: "#818cf8" },
              { n: "03", title: "Download & publish", desc: "Get a finished 1080p video with subtitles, a click-optimized thumbnail, and SEO metadata. Upload to YouTube.", color: "#f59e0b" },
            ].map((s) => (
              <div key={s.n} className="group rounded-2xl p-8 transition-all duration-300" style={{ border: "1px solid rgba(255,255,255,.06)", background: "rgba(255,255,255,.02)" }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110" style={{ background: `${s.color}12`, border: `1px solid ${s.color}30` }}>
                  <span className="text-[14px] font-bold" style={{ color: s.color }}>{s.n}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3 tracking-tight">{s.title}</h3>
                <p className="text-[14px] text-zinc-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline */}
        <div className="mt-14 max-w-[640px] mx-auto">
          <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,.06)", background: "rgba(12,12,16,.7)", backdropFilter: "blur(12px)" }}>
            <div className="px-6 py-3.5 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,.05)" }}>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                <span className="text-[13px] font-semibold text-zinc-400">What happens behind the scenes</span>
              </div>
              <span className="text-[11px] text-zinc-500 font-mono">~10–45 min total</span>
            </div>
            <div className="px-6 py-1">
              {[["AI Script","~30s"],["Voiceover","~45s"],["Visual Analysis","~15s"],["Storyboard","~20s"],["Asset Generation","~3m"],["1080p Render","~5m"],["Subtitles + Thumbnail","~1m"]].map(([s,t],i)=>(
                <div key={i} className="flex items-center gap-4 py-3" style={i < 6 ? { borderBottom: "1px solid rgba(255,255,255,.04)" } : {}}>
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "rgba(139,92,246,.5)" }} />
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
          <p className="text-[11px] font-semibold text-violet-400 uppercase tracking-widest mb-4">Features</p>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-4">Everything your video needs</h2>
          <p className="text-zinc-400 text-[15px]">Production-grade quality. Every component automated. Nothing templated.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "AI Narration", desc: "20+ premium ElevenLabs voices. Male, female, American, British, Australian. Word-level timestamps for perfect sync.", color: "#8b5cf6",
              icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg> },
            { title: "Cinematic Visuals", desc: "Charts, timelines, comparisons, stat cards, and more — matched to your content and synced to narration.", color: "#818cf8",
              icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg> },
            { title: "AI Thumbnails", desc: "AI-generated person composited with dynamic text overlay. Click-optimized, no design skills required.", color: "#f59e0b",
              icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> },
            { title: "AI Scriptwriting", desc: "Claude writes structured scripts with hooks, story arcs, and calls-to-action — tailored to your niche.", color: "#8b5cf6",
              icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
            { title: "Karaoke Subtitles", desc: "Word-by-word highlighted subtitles. Burned in, perfectly synced. Proven to increase watch time.", color: "#818cf8",
              icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
            { title: "Smart Storyboarding", desc: "AI reads your script and picks the right visual for every moment — stock footage, animations, or AI images.", color: "#f59e0b",
              icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg> },
          ].map(f => (
            <div key={f.title} className="group relative rounded-2xl p-7 transition-all duration-300 overflow-hidden" style={{ border: "1px solid rgba(255,255,255,.06)", background: "rgba(255,255,255,.02)" }}>
              {/* Hover glow */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: `linear-gradient(135deg, ${f.color}12, transparent)` }} />
              <div className="relative">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110" style={{ background: `${f.color}12`, border: `1px solid ${f.color}30`, color: f.color }}>
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-2.5 tracking-tight">{f.title}</h3>
                <p className="text-[13.5px] text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors duration-300">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      </Rv>

      {/* ═══ CTA ═══ */}
      <Rv>
      <section className="relative z-10 py-32 text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full pointer-events-none" style={{ background: "rgba(139,92,246,.05)", filter: "blur(100px)" }} />
        <div className="relative max-w-[560px] mx-auto px-6">
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white leading-tight mb-5">
            Stop editing.<br />
            <span className="text-zinc-500">Start scaling.</span>
          </h2>
          <p className="text-zinc-400 text-[15px] mb-10 max-w-[380px] mx-auto">One prompt. One video. Zero compromise on quality.</p>
          <Link href="/login" className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-semibold text-white no-underline transition-all duration-200" style={{ background: "#8b5cf6", boxShadow: "0 0 0 1px rgba(139,92,246,.4), 0 4px 24px rgba(139,92,246,.2)" }}>
            Get started free
            <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </Link>
        </div>
      </section>
      </Rv>

      {/* ═══ FOOTER ═══ */}
      <footer className="relative z-10 py-8 px-6 lg:px-12" style={{ borderTop: "1px solid rgba(255,255,255,.04)" }}>
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-black text-white" style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)" }}>V</div>
            <span className="text-[12px] font-semibold text-zinc-500">Videvo</span>
          </div>
          <div className="flex items-center gap-6 text-[12px] text-zinc-500">
            <a href="mailto:support@videvo.io" className="hover:text-zinc-300 transition-colors no-underline">Contact</a>
            <a href="/privacy" className="hover:text-zinc-300 transition-colors no-underline">Privacy</a>
            <a href="/terms" className="hover:text-zinc-300 transition-colors no-underline">Terms</a>
          </div>
          <span className="text-[11px] text-zinc-600">&copy; {new Date().getFullYear()} Videvo</span>
        </div>
      </footer>
    </div>
  );
}
