// Videvo.io landing page
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

export default function LandingPage() {
  const [vis, setVis] = useState(false);
  const [selectedTier, setSelectedTier] = useState(1);
  useEffect(() => { setTimeout(() => setVis(true), 50); }, []);

  const tier = SUBSCRIPTION_TIERS[selectedTier];

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", color: "#e2e8f0", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.65;}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(28px);}to{opacity:1;transform:translateY(0);}}
        @keyframes float{0%,100%{transform:translateY(0);}50%{transform:translateY(-18px);}}
        @keyframes shimmer{0%{background-position:200% center;}100%{background-position:-200% center;}}
        .vu{animation:fadeUp 0.75s cubic-bezier(0.22,1,0.36,1) both;}
        .vu2{animation:fadeUp 0.75s cubic-bezier(0.22,1,0.36,1) 0.15s both;}
        .vu3{animation:fadeUp 0.75s cubic-bezier(0.22,1,0.36,1) 0.3s both;}
        ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-track{background:#0A0A0F;}::-webkit-scrollbar-thumb{background:#7C3AED;border-radius:3px;}
        .card-hover{transition:border-color 0.2s,transform 0.2s;}
        .card-hover:hover{border-color:rgba(124,58,237,0.3)!important;transform:translateY(-3px);}
      `}</style>

      {/* Background */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-8%", left: "-12%", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(124,58,237,0.07) 0%, transparent 65%)", animation: "float 14s ease-in-out infinite" }} />
        <div style={{ position: "absolute", top: "35%", right: "-8%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(245,158,11,0.04) 0%, transparent 65%)", animation: "float 18s ease-in-out infinite", animationDelay: "2s" }} />
        <div style={{ position: "absolute", bottom: "5%", left: "25%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(79,70,229,0.04) 0%, transparent 65%)", animation: "float 11s ease-in-out infinite", animationDelay: "1s" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.012) 1px,transparent 1px)", backgroundSize: "64px 64px" }} />
      </div>

      {/* NAV */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "15px 40px", background: "rgba(10,10,15,0.88)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 33, height: 33, borderRadius: 9, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 900, color: "#fff" }}>V</div>
          <span style={{ fontSize: 17, fontWeight: 800, color: "#fff", letterSpacing: "-0.3px" }}>Videvo</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {[["#how","How It Works"],["#features","Features"],["#pricing","Pricing"]].map(([href, label]) => (
            <a key={href} href={href} style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e=>(e.currentTarget.style.color="#fff")} onMouseLeave={e=>(e.currentTarget.style.color="rgba(255,255,255,0.65)")}>{label}</a>
          ))}
          <Link href="/login" style={{ padding: "9px 18px", borderRadius: 9, fontSize: 13, fontWeight: 700, background: "rgba(124,58,237,0.1)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.2)", textDecoration: "none", transition: "all 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(124,58,237,0.2)";e.currentTarget.style.color="#fff";}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(124,58,237,0.1)";e.currentTarget.style.color="#a78bfa";}}>Log In</Link>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ position: "relative", zIndex: 10, maxWidth: 1200, margin: "0 auto", padding: "80px 40px 60px", textAlign: "center" }}>
        <div className={vis ? "vu" : ""}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 100, background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", marginBottom: 28, fontSize: 13, fontWeight: 600, color: "#a78bfa" }}>
            AI-Powered Video Generation
          </div>

          <h1 style={{ fontSize: "clamp(34px,4.5vw,62px)", fontWeight: 900, lineHeight: 1.06, letterSpacing: "-2px", marginBottom: 20, color: "#fff", maxWidth: 800, margin: "0 auto 20px" }}>
            Publish-Ready YouTube Videos.<br />
            <span style={{ background: "linear-gradient(135deg,#7C3AED 0%,#a78bfa 45%,#F59E0B 100%)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "shimmer 4s linear infinite" }}>Generated by AI.</span>
          </h1>

          <p style={{ fontSize: 17, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, marginBottom: 32, maxWidth: 560, margin: "0 auto 32px" }}>
            Enter a topic. Get a complete faceless YouTube video — script, narration, visuals, subtitles, and thumbnail. Better quality than InVideo or Pictory. Fully automated.
          </p>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 48 }}>
            <a href="#pricing" style={{ padding: "14px 30px", borderRadius: 12, fontSize: 15, fontWeight: 800, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", color: "#fff", textDecoration: "none", boxShadow: "0 4px 28px rgba(124,58,237,0.35)", transition: "all 0.2s" }}
              onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.02)";e.currentTarget.style.boxShadow="0 4px 48px rgba(124,58,237,0.55)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.boxShadow="0 4px 28px rgba(124,58,237,0.35)";}}>
              Start Generating →
            </a>
            <a href="#how" style={{ padding: "14px 30px", borderRadius: 12, fontSize: 15, fontWeight: 700, background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.72)", border: "1px solid rgba(124,58,237,0.15)", textDecoration: "none", transition: "all 0.2s" }}
              onMouseEnter={e=>{e.currentTarget.style.background="rgba(124,58,237,0.08)";e.currentTarget.style.color="#fff";}}
              onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.04)";e.currentTarget.style.color="rgba(255,255,255,0.72)";}}>
              See How It Works
            </a>
          </div>
        </div>

        {/* Stats bar */}
        <div className={vis ? "vu2" : ""} style={{ display: "flex", padding: "16px 24px", borderRadius: 14, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(124,58,237,0.1)", width: "fit-content", margin: "0 auto", gap: 0 }}>
          {[{n:"20",l:"Pro Narrators"},{n:"142",l:"Visual Components"},{n:"1080p",l:"Resolution"},{n:"< 15min",l:"Generation Time"}].map((s,i) => (
            <div key={i} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ textAlign: "center", padding: "0 22px" }}>
                <div style={{ fontSize: 22, fontWeight: 900, color: "#fff", letterSpacing: "-0.5px" }}>{s.n}</div>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "1.5px", marginTop: 2, fontWeight: 600 }}>{s.l}</div>
              </div>
              {i < 3 && <div style={{ width: 1, height: 30, background: "rgba(124,58,237,0.15)" }} />}
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ position: "relative", zIndex: 10, padding: "80px 40px", background: "rgba(255,255,255,0.008)", borderTop: "1px solid rgba(124,58,237,0.06)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "4px", textTransform: "uppercase", color: "#7C3AED", marginBottom: 10 }}>How It Works</div>
            <h2 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 900, color: "#fff", letterSpacing: "-1px" }}>Three Steps. Fully Automated.</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { step: "1", color: "#7C3AED", title: "Enter Your Topic", desc: "Pick a topic, niche, tone, and narrator. Our AI handles the rest — script, visuals, everything." },
              { step: "2", color: "#4F46E5", title: "AI Generates Everything", desc: "Script writing, voiceover, cinematic visuals, motion graphics, subtitles, and thumbnail — all automated." },
              { step: "3", color: "#F59E0B", title: "Download & Upload", desc: "Get your finished 1080p video, thumbnail, and optimized title/description. Upload to YouTube and grow." },
            ].map((s, i) => (
              <div key={i} className="card-hover" style={{ padding: "28px 24px", borderRadius: 16, background: "rgba(255,255,255,0.025)", border: `1px solid ${s.color}20` }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff", marginBottom: 16 }}>{s.step}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 8, letterSpacing: "-0.3px" }}>{s.title}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", lineHeight: 1.65 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ position: "relative", zIndex: 10, padding: "80px 40px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <h3 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 900, color: "#fff", textAlign: "center", marginBottom: 10, letterSpacing: "-1px" }}>Every Video Includes</h3>
          <p style={{ textAlign: "center", fontSize: 15, color: "rgba(255,255,255,0.6)", marginBottom: 44 }}>Production-grade quality, powered by AI</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
            {[
              {icon:"🎙️",t:"20 Pro Narrators",d:"Male, female, American, British, dramatic, casual. Every niche covered with ElevenLabs voices."},
              {icon:"🎬",t:"Cinematic Visuals",d:"142 animation components, AI-generated imagery, and stock footage — all synced to narration."},
              {icon:"🖼️",t:"AI Thumbnails",d:"AI-generated person + Puppeteer text overlay. Click-optimized for maximum CTR."},
              {icon:"📝",t:"AI Script Writing",d:"Claude writes engaging, retention-optimized scripts tailored to your topic and niche."},
              {icon:"🎵",t:"Licensed Music",d:"Mood-matched background audio. No copyright strikes, ever."},
              {icon:"💬",t:"Karaoke Subtitles",d:"ASS format subtitles with word-by-word highlighting. Proven to boost retention."},
            ].map((f,i)=>(
              <div key={i} className="card-hover" style={{ padding: "26px 22px", borderRadius: 16, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(124,58,237,0.1)" }}>
                <div style={{ fontSize: 34, marginBottom: 14 }}>{f.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#ffffff", marginBottom: 8, letterSpacing: "-0.2px" }}>{f.t}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", lineHeight: 1.65 }}>{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" style={{ position: "relative", zIndex: 10, padding: "80px 40px", background: "rgba(124,58,237,0.02)", borderTop: "1px solid rgba(124,58,237,0.08)" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "4px", textTransform: "uppercase", color: "#7C3AED", marginBottom: 10 }}>Simple Pricing</div>
            <h2 style={{ fontSize: "clamp(24px,2.8vw,38px)", fontWeight: 900, color: "#fff", letterSpacing: "-0.8px" }}>Monthly Credits. Cancel Anytime.</h2>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.55)", marginTop: 8 }}>First month 50% off + bonus credits on every plan</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 44 }}>
            {SUBSCRIPTION_TIERS.map((t, i) => {
              const isPopular = i === 1;
              return (
                <div key={i} className="card-hover" style={{ padding: "24px 16px", borderRadius: 16, textAlign: "center", background: isPopular ? "rgba(124,58,237,0.07)" : "rgba(255,255,255,0.015)", border: `1px solid ${isPopular ? "rgba(245,158,11,0.3)" : "rgba(124,58,237,0.1)"}`, position: "relative" }}>
                  {isPopular && <div style={{ position: "absolute", top: -9, left: "50%", transform: "translateX(-50%)", fontSize: 8, fontWeight: 800, color: "#fff", background: "linear-gradient(135deg, #F59E0B, #D97706)", padding: "3px 9px", borderRadius: 20, textTransform: "uppercase", letterSpacing: "0.8px", whiteSpace: "nowrap" }}>Most Popular</div>}
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 700, marginBottom: 6, marginTop: isPopular ? 6 : 0 }}>{t.name}</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: "#fff", letterSpacing: "-1px" }}>${t.price}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>/month</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#7C3AED" }}>{t.credits}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginBottom: 10 }}>credits/mo</div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: "#F59E0B", background: "rgba(245,158,11,0.08)", padding: "3px 8px", borderRadius: 20, display: "inline-block" }}>First month ${t.firstMonthPrice}</div>
                </div>
              );
            })}
          </div>
          <div style={{ textAlign: "center" }}>
            <Link href="/login" style={{ display: "inline-block", padding: "14px 32px", borderRadius: 12, fontSize: 15, fontWeight: 800, color: "#fff", textDecoration: "none", background: "linear-gradient(135deg,#7C3AED,#4F46E5)", boxShadow: "0 4px 28px rgba(124,58,237,0.35)", transition: "all 0.2s" }}
              onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.02)";}}
              onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";}}>
              Get Started →
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ position: "relative", zIndex: 10, padding: "90px 40px", textAlign: "center" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <h2 style={{ fontSize: "clamp(24px,2.8vw,38px)", fontWeight: 900, color: "#fff", letterSpacing: "-0.8px", marginBottom: 14 }}>
            Stop Editing Videos.<br />Start Uploading Them.
          </h2>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.6)", lineHeight: 1.7, marginBottom: 28 }}>
            The best AI video generation tool on the market. Enter a topic, get a publish-ready video. No editing skills, no freelancers, no waiting.
          </p>
          <a href="#pricing" style={{ display: "inline-block", padding: "15px 38px", borderRadius: 13, fontSize: 15, fontWeight: 800, color: "#fff", textDecoration: "none", background: "linear-gradient(135deg,#7C3AED,#4F46E5)", boxShadow: "0 4px 36px rgba(124,58,237,0.4)", transition: "all 0.2s" }}
            onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.03)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";}}>
            Start Generating Today →
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ position: "relative", zIndex: 10, borderTop: "1px solid rgba(124,58,237,0.08)", padding: "28px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: "linear-gradient(135deg,#7C3AED,#4F46E5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, color: "#fff" }}>V</div>
          <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.65)" }}>Videvo</span>
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.38)" }}>© 2026 Videvo.io — All rights reserved</div>
        <div style={{ display: "flex", gap: 18 }}>
          {["Privacy","Terms","Contact"].map(x=>(
            <a key={x} href="#" style={{ fontSize: 11, color: "rgba(255,255,255,0.38)", textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e=>(e.currentTarget.style.color="rgba(255,255,255,0.72)")} onMouseLeave={e=>(e.currentTarget.style.color="rgba(255,255,255,0.38)")}>{x}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}
