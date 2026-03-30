// Videvo.io landing page
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";

export default function LandingPage() {
  const [vis, setVis] = useState(false);
  const [annual, setAnnual] = useState(false);
  useEffect(() => { setTimeout(() => setVis(true), 100); }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", color: "#e2e8f0", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(32px);}to{opacity:1;transform:translateY(0);}}
        @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
        @keyframes float{0%,100%{transform:translateY(0) rotate(0deg);}50%{transform:translateY(-20px) rotate(1deg);}}
        @keyframes float2{0%,100%{transform:translateY(0) rotate(0deg);}50%{transform:translateY(-14px) rotate(-0.5deg);}}
        @keyframes shimmer{0%{background-position:200% center;}100%{background-position:-200% center;}}
        @keyframes pulse-ring{0%{transform:scale(1);opacity:0.4;}100%{transform:scale(1.8);opacity:0;}}
        @keyframes gradient-shift{0%{background-position:0% 50%;}50%{background-position:100% 50%;}100%{background-position:0% 50%;}}
        @keyframes border-glow{0%,100%{border-color:rgba(124,58,237,0.2);}50%{border-color:rgba(124,58,237,0.5);}}
        @keyframes scan-line{0%{top:-2px;}100%{top:100%;}}
        @keyframes number-glow{0%,100%{text-shadow:0 0 20px rgba(124,58,237,0.3);}50%{text-shadow:0 0 40px rgba(124,58,237,0.6);}}
        .vu{animation:fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) both;}
        .vu1{animation:fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.1s both;}
        .vu2{animation:fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.2s both;}
        .vu3{animation:fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.35s both;}
        .vu4{animation:fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.5s both;}
        .fi{animation:fadeIn 1.2s ease both;}
        .fi2{animation:fadeIn 1.2s ease 0.3s both;}
        ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:rgba(124,58,237,0.4);border-radius:2px;}
        .card-hover{transition:all 0.3s cubic-bezier(0.16,1,0.3,1);}
        .card-hover:hover{border-color:rgba(124,58,237,0.35)!important;transform:translateY(-4px);box-shadow:0 20px 40px rgba(0,0,0,0.3),0 0 0 1px rgba(124,58,237,0.15)!important;}
        .glow-btn{position:relative;overflow:hidden;}
        .glow-btn::before{content:'';position:absolute;inset:-2px;background:linear-gradient(135deg,#7C3AED,#4F46E5,#7C3AED);border-radius:inherit;z-index:-1;opacity:0;transition:opacity 0.3s;}
        .glow-btn:hover::before{opacity:1;}
        .stat-number{animation:number-glow 3s ease-in-out infinite;}
        .feature-icon{transition:transform 0.3s cubic-bezier(0.16,1,0.3,1),filter 0.3s;}
        .card-hover:hover .feature-icon{transform:scale(1.15);filter:drop-shadow(0 0 8px rgba(124,58,237,0.4));}
      `}</style>

      {/* ── BACKGROUND ATMOSPHERE ── */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        {/* Primary violet orb */}
        <div style={{ position: "absolute", top: "-15%", left: "30%", width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(124,58,237,0.08) 0%, rgba(124,58,237,0.02) 40%, transparent 70%)", animation: "float 20s ease-in-out infinite" }} />
        {/* Secondary amber orb */}
        <div style={{ position: "absolute", top: "40%", right: "-5%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(245,158,11,0.04) 0%, transparent 65%)", animation: "float2 16s ease-in-out infinite", animationDelay: "3s" }} />
        {/* Deep indigo orb */}
        <div style={{ position: "absolute", bottom: "-10%", left: "-5%", width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(79,70,229,0.06) 0%, transparent 60%)", animation: "float 22s ease-in-out infinite", animationDelay: "5s" }} />
        {/* Subtle grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(124,58,237,0.015) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.015) 1px,transparent 1px)", backgroundSize: "80px 80px", maskImage: "radial-gradient(ellipse at 50% 30%, black 20%, transparent 70%)" }} />
        {/* Top gradient wash */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "60vh", background: "linear-gradient(180deg, rgba(124,58,237,0.03) 0%, transparent 100%)" }} />
      </div>

      {/* ── NAV ── */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 48px", background: "rgba(10,10,15,0.6)", backdropFilter: "blur(24px) saturate(1.4)", borderBottom: "1px solid rgba(124,58,237,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#7C3AED,#6D28D9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff", boxShadow: "0 0 20px rgba(124,58,237,0.3)" }}>V</div>
          <span style={{ fontSize: 16, fontWeight: 800, color: "#fff", letterSpacing: "-0.4px" }}>Videvo</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          {[["#how","How It Works"],["#features","Features"],["#pricing","Pricing"]].map(([href, label]) => (
            <a key={href} href={href} style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", textDecoration: "none", transition: "color 0.2s", fontWeight: 500, letterSpacing: "-0.1px" }}
              onMouseEnter={e=>(e.currentTarget.style.color="#fff")} onMouseLeave={e=>(e.currentTarget.style.color="rgba(255,255,255,0.5)")}>{label}</a>
          ))}
          <Link href="/login" style={{ padding: "8px 20px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.8)", border: "1px solid rgba(255,255,255,0.08)", textDecoration: "none", transition: "all 0.2s", letterSpacing: "-0.1px" }}
            onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,0.1)";e.currentTarget.style.color="#fff";e.currentTarget.style.borderColor="rgba(255,255,255,0.15)";}}
            onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,0.06)";e.currentTarget.style.color="rgba(255,255,255,0.8)";e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";}}>Dashboard</Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ position: "relative", zIndex: 10, maxWidth: 1100, margin: "0 auto", padding: "100px 48px 80px", textAlign: "center" }}>
        {/* Decorative ring behind hero */}
        <div className={vis?"fi":""} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 700, height: 700, borderRadius: "50%", border: "1px solid rgba(124,58,237,0.04)", pointerEvents: "none" }} />
        <div className={vis?"fi2":""} style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 500, height: 500, borderRadius: "50%", border: "1px solid rgba(124,58,237,0.06)", pointerEvents: "none" }} />

        <div className={vis ? "vu" : ""}>
          {/* Badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 5px 5px 6px", borderRadius: 100, background: "rgba(124,58,237,0.06)", border: "1px solid rgba(124,58,237,0.12)", marginBottom: 32 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#7C3AED", boxShadow: "0 0 8px rgba(124,58,237,0.6)" }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: "#a78bfa", letterSpacing: "0.02em", paddingRight: 8 }}>AI Video Generation Engine</span>
          </div>
        </div>

        <h1 className={vis ? "vu1" : ""} style={{ fontSize: "clamp(40px,5.5vw,72px)", fontWeight: 900, lineHeight: 1.02, letterSpacing: "-3px", marginBottom: 24, color: "#fff", maxWidth: 850, margin: "0 auto 24px" }}>
          YouTube Videos That<br />
          <span style={{
            background: "linear-gradient(135deg, #7C3AED 0%, #a78bfa 30%, #c4b5fd 50%, #F59E0B 75%, #FBBF24 100%)",
            backgroundSize: "300% auto",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "shimmer 6s linear infinite",
          }}>Build Themselves.</span>
        </h1>

        <p className={vis ? "vu2" : ""} style={{ fontSize: 18, color: "rgba(255,255,255,0.5)", lineHeight: 1.7, marginBottom: 40, maxWidth: 520, margin: "0 auto 40px", fontWeight: 400, letterSpacing: "-0.2px" }}>
          Enter a topic. Our AI writes the script, generates narration, creates cinematic visuals, burns subtitles, and designs the thumbnail. Done.
        </p>

        <div className={vis ? "vu3" : ""} style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginBottom: 64 }}>
          <a href="#pricing" className="glow-btn" style={{ padding: "14px 32px", borderRadius: 10, fontSize: 15, fontWeight: 700, background: "linear-gradient(135deg,#7C3AED,#6D28D9)", color: "#fff", textDecoration: "none", boxShadow: "0 0 0 1px rgba(124,58,237,0.3), 0 8px 32px rgba(124,58,237,0.25), 0 2px 8px rgba(0,0,0,0.3)", transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)", letterSpacing: "-0.2px" }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 0 0 1px rgba(124,58,237,0.5), 0 12px 48px rgba(124,58,237,0.4), 0 4px 12px rgba(0,0,0,0.4)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 0 0 1px rgba(124,58,237,0.3), 0 8px 32px rgba(124,58,237,0.25), 0 2px 8px rgba(0,0,0,0.3)";}}>
            Start Generating →
          </a>
          <a href="#how" style={{ padding: "14px 32px", borderRadius: 10, fontSize: 15, fontWeight: 600, background: "transparent", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.08)", textDecoration: "none", transition: "all 0.3s", letterSpacing: "-0.2px" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.2)";e.currentTarget.style.color="#fff";e.currentTarget.style.background="rgba(255,255,255,0.03)";}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";e.currentTarget.style.color="rgba(255,255,255,0.6)";e.currentTarget.style.background="transparent";}}>
            See How It Works
          </a>
        </div>

        {/* Stats bar — premium glassmorphism */}
        <div className={vis ? "vu4" : ""} style={{ display: "inline-flex", padding: "2px", borderRadius: 16, background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(124,58,237,0.05), rgba(245,158,11,0.05))", boxShadow: "0 20px 60px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.03)" }}>
          <div style={{ display: "flex", padding: "18px 8px", borderRadius: 14, background: "rgba(10,10,15,0.85)", backdropFilter: "blur(20px)" }}>
            {[
              {n:"20+",l:"AI Narrators",c:"#a78bfa"},
              {n:"142",l:"Visual Components",c:"#818cf8"},
              {n:"1080p",l:"30fps Output",c:"#c4b5fd"},
              {n:"<15m",l:"Generation Time",c:"#F59E0B"},
            ].map((s,i) => (
              <div key={i} style={{ display: "flex", alignItems: "center" }}>
                <div style={{ textAlign: "center", padding: "0 28px" }}>
                  <div className="stat-number" style={{ fontSize: 24, fontWeight: 800, color: s.c, letterSpacing: "-1px", lineHeight: 1 }}>{s.n}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "1.2px", marginTop: 4, fontWeight: 500 }}>{s.l}</div>
                </div>
                {i < 3 && <div style={{ width: 1, height: 28, background: "rgba(124,58,237,0.12)" }} />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF BAR ── */}
      <section style={{ position: "relative", zIndex: 10, padding: "20px 48px", borderTop: "1px solid rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
          {["Powered by Claude AI","ElevenLabs Voices","Flux Pro Imagery","Remotion Rendering","FFmpeg Post-Production"].map((x,i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(124,58,237,0.4)" }} />
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.28)", fontWeight: 500, letterSpacing: "0.02em" }}>{x}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" style={{ position: "relative", zIndex: 10, padding: "120px 48px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 72 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: "rgba(124,58,237,0.7)", marginBottom: 12 }}>How It Works</div>
            <h2 style={{ fontSize: "clamp(30px,3.5vw,48px)", fontWeight: 900, color: "#fff", letterSpacing: "-1.5px", lineHeight: 1.1 }}>Three steps. Zero effort.</h2>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.4)", marginTop: 12, maxWidth: 400, margin: "12px auto 0", letterSpacing: "-0.1px" }}>From idea to finished video in under 15 minutes.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
            {[
              { step: "01", color: "#7C3AED", glow: "rgba(124,58,237,0.06)", title: "Describe Your Video", desc: "Enter a topic, pick your niche, choose a tone and narrator voice. Takes under 2 minutes.", connector: true },
              { step: "02", color: "#4F46E5", glow: "rgba(79,70,229,0.06)", title: "AI Builds Everything", desc: "Script, voiceover, visuals, animations, subtitles, music, and thumbnail — generated in parallel.", connector: true },
              { step: "03", color: "#F59E0B", glow: "rgba(245,158,11,0.06)", title: "Download & Publish", desc: "Get a complete 1080p video ready for YouTube. Upload, hit publish, watch it grow.", connector: false },
            ].map((s, i) => (
              <div key={i} className="card-hover" style={{
                padding: "36px 28px",
                borderRadius: 16,
                background: `linear-gradient(135deg, ${s.glow}, rgba(255,255,255,0.015))`,
                border: "1px solid rgba(255,255,255,0.04)",
                position: "relative",
              }}>
                {/* Step number */}
                <div style={{ fontSize: 48, fontWeight: 900, color: "rgba(255,255,255,0.03)", position: "absolute", top: 16, right: 20, letterSpacing: "-3px", lineHeight: 1 }}>{s.step}</div>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: `${s.color}15`,
                  border: `1px solid ${s.color}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 20,
                }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, boxShadow: `0 0 12px ${s.color}` }} />
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 10, letterSpacing: "-0.4px" }}>{s.title}</div>
                <div style={{ fontSize: 14, color: "rgba(255,255,255,0.45)", lineHeight: 1.65, letterSpacing: "-0.1px" }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ position: "relative", zIndex: 10, padding: "100px 48px", background: "rgba(124,58,237,0.01)", borderTop: "1px solid rgba(255,255,255,0.03)" }}>
        <div style={{ maxWidth: 1060, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: "rgba(124,58,237,0.7)", marginBottom: 12 }}>The Full Stack</div>
            <h2 style={{ fontSize: "clamp(30px,3.5vw,48px)", fontWeight: 900, color: "#fff", letterSpacing: "-1.5px", lineHeight: 1.1, marginBottom: 12 }}>Everything. Automated.</h2>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.4)", maxWidth: 440, margin: "0 auto", letterSpacing: "-0.1px" }}>Each video is a complete production — no templates, no generic clips.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 2 }}>
            {[
              {icon:"🎙",t:"20 AI Narrators",d:"Male, female, American, British, Australian. Dramatic, casual, cinematic — powered by ElevenLabs Multilingual v2.",grad:"from-violet-500/10 to-indigo-500/5"},
              {icon:"🎬",t:"Cinematic Visuals",d:"142 animated components, AI-generated imagery via Flux Pro, and curated stock footage — all synced to word-level timestamps.",grad:"from-indigo-500/10 to-blue-500/5"},
              {icon:"🖼",t:"AI Thumbnails",d:"AI-generated person composited with dynamic text overlays. Designed for maximum click-through rate.",grad:"from-amber-500/10 to-orange-500/5"},
              {icon:"📝",t:"AI Scriptwriting",d:"Claude analyzes your topic and writes engaging, retention-optimized scripts with natural hooks, pacing, and CTAs.",grad:"from-purple-500/10 to-violet-500/5"},
              {icon:"🎵",t:"Licensed Music",d:"Mood-matched background tracks automatically selected to complement your content. Zero copyright risk.",grad:"from-blue-500/10 to-cyan-500/5"},
              {icon:"💬",t:"Karaoke Subtitles",d:"ASS format with word-by-word yellow highlighting. 4 words per phrase, perfectly synced. Proven to boost watch time.",grad:"from-emerald-500/10 to-teal-500/5"},
            ].map((f,i)=>(
              <div key={i} className="card-hover" style={{
                padding: "32px 26px",
                borderRadius: 16,
                background: "rgba(255,255,255,0.015)",
                border: "1px solid rgba(255,255,255,0.04)",
                position: "relative",
                overflow: "hidden",
              }}>
                {/* Subtle gradient corner */}
                <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: 120, background: `radial-gradient(ellipse at top right, rgba(124,58,237,0.04), transparent 70%)`, pointerEvents: "none" }} />
                <div className="feature-icon" style={{ fontSize: 32, marginBottom: 16, display: "inline-block" }}>{f.icon}</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#fff", marginBottom: 8, letterSpacing: "-0.3px" }}>{f.t}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", lineHeight: 1.7, letterSpacing: "-0.1px" }}>{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DEMO MOCKUP ── */}
      <section style={{ position: "relative", zIndex: 10, padding: "100px 48px", overflow: "hidden" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: "rgba(124,58,237,0.7)", marginBottom: 12 }}>The Pipeline</div>
            <h2 style={{ fontSize: "clamp(28px,3vw,42px)", fontWeight: 900, color: "#fff", letterSpacing: "-1.5px" }}>What happens after you click Generate</h2>
          </div>
          {/* Pipeline visualization */}
          <div style={{ display: "flex", gap: 3, padding: 2, borderRadius: 16, background: "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(79,70,229,0.04))", boxShadow: "0 30px 80px rgba(0,0,0,0.4)" }}>
            <div style={{ flex: 1, background: "rgba(10,10,15,0.9)", borderRadius: 14, padding: "28px 24px" }}>
              {[
                { label: "Script Generation", color: "#7C3AED", time: "~30s" },
                { label: "Voiceover Synthesis", color: "#6D28D9", time: "~45s" },
                { label: "Visual Analysis", color: "#4F46E5", time: "~15s" },
                { label: "Storyboard Direction", color: "#4338CA", time: "~20s" },
                { label: "Asset Generation", color: "#3730A3", time: "~3m" },
                { label: "Video Rendering", color: "#F59E0B", time: "~4m" },
                { label: "Subtitle Burn", color: "#D97706", time: "~30s" },
                { label: "Thumbnail Creation", color: "#10b981", time: "~20s" },
              ].map((step, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: i < 7 ? "1px solid rgba(255,255,255,0.03)" : "none" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: step.color, boxShadow: `0 0 8px ${step.color}40`, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 500, color: "rgba(255,255,255,0.6)", letterSpacing: "-0.1px" }}>{step.label}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.25)", fontFamily: "monospace" }}>{step.time}</div>
                </div>
              ))}
              <div style={{ marginTop: 16, padding: "10px 14px", borderRadius: 8, background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)", display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px rgba(16,185,129,0.5)" }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: "#10b981" }}>Complete — Video ready for download</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" style={{ position: "relative", zIndex: 10, padding: "120px 48px", borderTop: "1px solid rgba(255,255,255,0.03)" }}>
        {/* Subtle violet glow behind pricing */}
        <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: 800, height: 400, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(124,58,237,0.04), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 1000, margin: "0 auto", position: "relative" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "3px", textTransform: "uppercase", color: "rgba(124,58,237,0.7)", marginBottom: 12 }}>Pricing</div>
            <h2 style={{ fontSize: "clamp(30px,3.5vw,48px)", fontWeight: 900, color: "#fff", letterSpacing: "-1.5px", lineHeight: 1.1, marginBottom: 12 }}>Simple, transparent pricing.</h2>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.4)", marginTop: 0, letterSpacing: "-0.1px" }}>Monthly credits that stack. Cancel anytime. First month 50% off.</p>

            {/* Billing toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 28 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: !annual ? "#fff" : "rgba(255,255,255,0.35)", transition: "color 0.2s" }}>Monthly</span>
              <button
                onClick={() => setAnnual(!annual)}
                style={{
                  position: "relative", width: 44, height: 24, borderRadius: 12, border: "none",
                  background: annual ? "linear-gradient(135deg, #7C3AED, #6D28D9)" : "rgba(255,255,255,0.08)",
                  cursor: "pointer", transition: "background 0.3s", padding: 0,
                  boxShadow: annual ? "0 0 16px rgba(124,58,237,0.3)" : "none",
                }}
              >
                <div style={{ position: "absolute", top: 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "transform 0.3s cubic-bezier(0.16,1,0.3,1)", transform: annual ? "translateX(23px)" : "translateX(3px)" }} />
              </button>
              <span style={{ fontSize: 13, fontWeight: 600, color: annual ? "#fff" : "rgba(255,255,255,0.35)", transition: "color 0.2s" }}>Annual</span>
              {annual && <span style={{ fontSize: 10, fontWeight: 800, color: "#F59E0B", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", padding: "3px 8px", borderRadius: 20, letterSpacing: "0.03em" }}>SAVE 17%</span>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 2, marginBottom: 48 }}>
            {SUBSCRIPTION_TIERS.map((t, i) => {
              const isPopular = i === 1;
              const price = annual ? t.annualPrice : t.price;
              return (
                <div key={i} className="card-hover" style={{
                  padding: "32px 22px 28px",
                  borderRadius: 16,
                  textAlign: "center",
                  background: isPopular ? "rgba(124,58,237,0.04)" : "rgba(255,255,255,0.015)",
                  border: isPopular ? "1px solid rgba(124,58,237,0.2)" : "1px solid rgba(255,255,255,0.04)",
                  position: "relative",
                  overflow: "hidden",
                }}>
                  {isPopular && (
                    <>
                      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, transparent, #7C3AED, transparent)" }} />
                      <div style={{ position: "absolute", top: 12, right: 12, fontSize: 8, fontWeight: 800, color: "#fff", background: "linear-gradient(135deg, #7C3AED, #6D28D9)", padding: "3px 8px", borderRadius: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>Popular</div>
                    </>
                  )}
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "2px", fontWeight: 700, marginBottom: 16 }}>{t.name}</div>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 2, marginBottom: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.35)" }}>$</span>
                    <span style={{ fontSize: 42, fontWeight: 900, color: "#fff", letterSpacing: "-2px", lineHeight: 1 }}>{price}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 20 }}>/month</div>

                  <div style={{ padding: "12px 0", borderTop: "1px solid rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.04)", marginBottom: 16 }}>
                    <div style={{ fontSize: 28, fontWeight: 900, color: isPopular ? "#a78bfa" : "#7C3AED", letterSpacing: "-1px" }}>{t.credits}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>credits per month</div>
                  </div>

                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 6 }}>Top-up: ${t.topUpPerCredit}/credit</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#F59E0B", marginBottom: 20 }}>First month: ${t.firstMonthPrice} + {t.firstMonthBonus} bonus</div>

                  <a href={t.whopUrl || "#"} style={{
                    display: "block", padding: "10px 0", borderRadius: 8,
                    fontSize: 13, fontWeight: 700, textDecoration: "none",
                    background: isPopular ? "linear-gradient(135deg, #7C3AED, #6D28D9)" : "rgba(255,255,255,0.04)",
                    color: isPopular ? "#fff" : "rgba(255,255,255,0.6)",
                    border: isPopular ? "none" : "1px solid rgba(255,255,255,0.06)",
                    boxShadow: isPopular ? "0 4px 20px rgba(124,58,237,0.25)" : "none",
                    transition: "all 0.2s",
                  }}>Get Started</a>
                </div>
              );
            })}
          </div>

          {/* Features list */}
          <div style={{ textAlign: "center" }}>
            <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
              {["AI-generated videos","20 narrators","Cinematic visuals","Auto thumbnails","10-day file access","Cancel anytime"].map(f => (
                <span key={f} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "rgba(255,255,255,0.3)", fontWeight: 500 }}>
                  <span style={{ color: "#7C3AED", fontSize: 14 }}>✓</span> {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section style={{ position: "relative", zIndex: 10, padding: "120px 48px", textAlign: "center", overflow: "hidden" }}>
        {/* Atmospheric glow */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 400, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(124,58,237,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: 600, margin: "0 auto", position: "relative" }}>
          <h2 style={{ fontSize: "clamp(28px,3.2vw,46px)", fontWeight: 900, color: "#fff", letterSpacing: "-1.5px", lineHeight: 1.08, marginBottom: 16 }}>
            Stop editing.<br />
            <span style={{ color: "rgba(255,255,255,0.4)" }}>Start publishing.</span>
          </h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.4)", lineHeight: 1.7, marginBottom: 36, letterSpacing: "-0.1px" }}>
            The most advanced AI video generator on the market. One prompt in, one publish-ready video out.
          </p>
          <a href="#pricing" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "16px 36px", borderRadius: 12, fontSize: 16, fontWeight: 800, color: "#fff", textDecoration: "none",
            background: "linear-gradient(135deg,#7C3AED,#6D28D9)",
            boxShadow: "0 0 0 1px rgba(124,58,237,0.3), 0 8px 40px rgba(124,58,237,0.3), 0 2px 8px rgba(0,0,0,0.3)",
            transition: "all 0.3s cubic-bezier(0.16,1,0.3,1)",
            letterSpacing: "-0.2px",
          }}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 0 0 1px rgba(124,58,237,0.5), 0 16px 56px rgba(124,58,237,0.45), 0 4px 12px rgba(0,0,0,0.4)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 0 0 1px rgba(124,58,237,0.3), 0 8px 40px rgba(124,58,237,0.3), 0 2px 8px rgba(0,0,0,0.3)";}}>
            Get Started Now
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </a>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ position: "relative", zIndex: 10, borderTop: "1px solid rgba(255,255,255,0.03)", padding: "24px 48px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: "linear-gradient(135deg,#7C3AED,#6D28D9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 900, color: "#fff" }}>V</div>
          <span style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.4)" }}>Videvo</span>
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>© 2026 Videvo.io</div>
        <div style={{ display: "flex", gap: 20 }}>
          {["Privacy","Terms","Contact"].map(x=>(
            <a key={x} href="#" style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e=>(e.currentTarget.style.color="rgba(255,255,255,0.6)")} onMouseLeave={e=>(e.currentTarget.style.color="rgba(255,255,255,0.2)")}>{x}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}
