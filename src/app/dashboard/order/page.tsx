"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import { VOICES, TONES } from "@/lib/constants";
import Link from "next/link";

function Tip({ text }: { text: string }) {
  return (
    <span className="tooltip-trigger relative ml-1 inline-flex items-center cursor-help">
      <span className="w-4 h-4 rounded-full bg-white/[0.06] text-[10px] text-white/50 inline-flex items-center justify-center font-bold">?</span>
      <span className="tooltip-box absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[220px] p-2.5 rounded-lg bg-[#1a1f35] border border-white/[0.1] text-[11px] text-white/70 leading-relaxed z-50 shadow-xl">{text}</span>
    </span>
  );
}

function StepLabel({ number, title }: { number: number; title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold text-white shrink-0"
        style={{ background: "linear-gradient(135deg, rgba(139,92,246,.3), rgba(109,40,217,.2))", border: "1px solid rgba(139,92,246,.2)" }}
      >
        {number}
      </div>
      <h2 className="text-[15px] font-semibold text-white">{title}</h2>
    </div>
  );
}

const VOICE_SAMPLES: Record<string, string> = {
  matt_par:     "/voices/matt-par.mp3",
  heisenberg:   "/voices/heisenberg.mp3",
  charles:      "/voices/charles.mp3",
  frank:        "/voices/frank.mp3",
  archer:       "/voices/archer.mp3",
  brian_nguyen: "/voices/brian-nguyen.mp3",
  drew:         "/voices/drew.mp3",
  aaron:        "/voices/aaron.mp3",
  daniel:       "/voices/daniel.mp3",
  carters_edge: "/voices/carters-edge.mp3",
  casey:        "/voices/countdown-casey.mp3",
  australian:   "/voices/australian-baritone.mp3",
  frederick:    "/voices/frederick-surrey.mp3",
  ray:          "/voices/ray.mp3",
  christina:    "/voices/christina.mp3",
  tanya:        "/voices/tanya.mp3",
  belle:        "/voices/belle.mp3",
  casey_female: "/voices/casey-female.mp3",
  jessica:      "/voices/jessica.mp3",
  charlotte:    "/voices/charlotte.mp3",
  alice:        "/voices/alice.mp3",
  sarah:        "/voices/sarah.mp3",
};

const BACKGROUND_THEMES = [
  { value: "",               label: "Auto-detect (recommended)" },
  { value: "blue_grid",      label: "Blue Grid — Finance, Business" },
  { value: "green_matrix",   label: "Green Matrix — Tech, Hacking" },
  { value: "gold_luxury",    label: "Gold Luxury — Wealth, Celebrity" },
  { value: "red_energy",     label: "Red Energy — Urgent, Breaking" },
  { value: "purple_cosmic",  label: "Purple Cosmic — Space, Mystery" },
  { value: "teal_ocean",     label: "Teal Ocean — Wellness, Calm" },
  { value: "orange_fire",    label: "Orange Fire — Motivation, Hustle" },
  { value: "pink_neon",      label: "Pink Neon — Pop Culture, Music" },
  { value: "ice_blue",       label: "Ice Blue — Clean, Winter" },
  { value: "forest_green",   label: "Forest Green — Nature, Environment" },
  { value: "sunset_warm",    label: "Sunset Warm — Travel, Lifestyle" },
  { value: "midnight_blue",  label: "Midnight Blue — Crime, Noir" },
  { value: "electric_cyan",  label: "Electric Cyan — AI, Futuristic" },
  { value: "earth_brown",    label: "Earth Brown — History, Traditional" },
  { value: "blood_red",      label: "Blood Red — Horror, True Crime" },
  { value: "royal_purple",   label: "Royal Purple — Premium, Elite" },
  { value: "neon_green",     label: "Neon Green — Gaming, Youth" },
  { value: "rose_gold",      label: "Rose Gold — Beauty, Elegance" },
  { value: "steel_grey",     label: "Steel Grey — Military, Serious" },
  { value: "dark_horror",    label: "Dark Horror — Scary, Intense" },
  { value: "aurora",         label: "Aurora — Health, Versatile" },
];

const CHARS_PER_CREDIT = 7500;

export default function OrderPage() {
  const [topic, setTopic] = useState("");
  const [niche, setNiche] = useState("");
  const [tone, setTone] = useState("");
  const [credits, setCredits] = useState(1);
  const [availableCredits, setAvailableCredits] = useState<number | null>(null);
  const [voice, setVoice] = useState("");
  const [keyPoints, setKeyPoints] = useState("");
  const [ctaText, setCtaText] = useState("");
  const [backgroundTheme, setBackgroundTheme] = useState("");
  const [customScript, setCustomScript] = useState("");
  const [useOwnScript, setUseOwnScript] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const maxChars = credits * CHARS_PER_CREDIT;
  const scriptLength = customScript.length;
  const scriptWords = customScript.trim() ? customScript.trim().split(/\s+/).length : 0;
  const estMinutes = Math.round(scriptWords / 150);
  const requiredCredits = useOwnScript && scriptLength > 0 ? Math.max(1, Math.ceil(scriptLength / CHARS_PER_CREDIT)) : credits;

  useEffect(() => {
    if (useOwnScript && scriptLength > 0 && requiredCredits !== credits && availableCredits !== null) {
      const newCredits = Math.min(requiredCredits, availableCredits, 2);
      if (newCredits !== credits) setCredits(newCredits);
    }
  }, [scriptLength, useOwnScript]);

  useEffect(() => {
    const loadCredits = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("profiles").select("credits_remaining").eq("id", user.id).single();
      if (profile) setAvailableCredits(profile.credits_remaining || 0);
    };
    loadCredits();
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    };
  }, []);

  const playVoiceSample = (voiceId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (playingVoice === voiceId && audioRef.current) {
      audioRef.current.pause(); audioRef.current = null; setPlayingVoice(null); return;
    }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    const src = VOICE_SAMPLES[voiceId];
    if (!src) return;
    const audio = new Audio(src);
    audioRef.current = audio;
    setPlayingVoice(voiceId);
    audio.play().catch(() => setPlayingVoice(null));
    audio.onended = () => { setPlayingVoice(null); audioRef.current = null; };
  };

  const handleSubmit = async () => {
    if (!topic || !niche || !tone || !voice) { setError("Please fill in all required fields and choose a narrator."); return; }
    const effectiveCredits = useOwnScript && scriptLength > 0 ? requiredCredits : credits;
    if (availableCredits !== null && effectiveCredits > availableCredits) {
      setError("You need " + effectiveCredits + " video" + (effectiveCredits > 1 ? "s" : "") + " but only have " + availableCredits + ". Please get more videos.");
      return;
    }
    setLoading(true); setError("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Please log in."); setLoading(false); return; }

    const { data: profile } = await supabase.from("profiles").select("credits_remaining").eq("id", user.id).single();
    if (!profile) { setError("Profile not found."); setLoading(false); return; }
    if (effectiveCredits > (profile.credits_remaining || 0)) { setError("Not enough videos available."); setLoading(false); return; }

    const newCredits = (profile.credits_remaining || 0) - effectiveCredits;
    const { error: profileErr } = await supabase.from("profiles").update({ credits_remaining: newCredits }).eq("id", user.id);
    if (profileErr) { setError("Failed to deduct: " + profileErr.message); setLoading(false); return; }

    await supabase.from("credit_logs").insert({ user_id: user.id, amount: -effectiveCredits, type: "order", description: "Order: " + topic });

    const v = VOICES.find((x) => x.id === voice);
    const { error: e } = await supabase.from("orders").insert({
      user_id: user.id, topic, niche, tone,
      voice: v?.voiceId || null,
      voice_id: v?.voiceId || null,
      voice_name: v?.name || "Auto",
      video_length: String(effectiveCredits * 10) + " minutes",
      key_points: keyPoints || null,
      cta: ctaText || null,
      background_theme: backgroundTheme || null,
      custom_script: customScript || null,
      credits_used: effectiveCredits,
    });
    if (e) setError(e.message); else setSubmitted(true);
    setLoading(false);
  };

  const effectiveCredits = useOwnScript && scriptLength > 0 ? requiredCredits : credits;

  /* ── Success state ── */
  if (submitted) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 className="text-xl font-semibold text-white mb-1.5">Video Queued</h2>
        <p className="text-sm text-white/55 mb-6">Your video is being generated. We&apos;ll notify you when it&apos;s ready.</p>
        <button onClick={() => router.push("/dashboard")} className="px-6 py-2.5 rounded-lg text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition-colors cursor-pointer">Back to Dashboard</button>
      </div>
    </div>
  );

  /* ── No credits state ── */
  if (availableCredits !== null && availableCredits === 0) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/10 border border-violet-500/20">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h2 className="text-xl font-semibold text-white mb-1.5">No Videos Available</h2>
        <p className="text-sm text-white/55 mb-6">Subscribe or top up to start generating videos.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/pricing" className="px-6 py-2.5 rounded-lg text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition-colors">View Plans</Link>
          <button onClick={() => router.push("/dashboard")} className="px-5 py-2.5 rounded-lg text-sm font-medium text-white/60 border border-white/[0.08] hover:border-white/[0.12] transition-colors cursor-pointer">Back</button>
        </div>
      </div>
    </div>
  );

  /* ── Loading state ── */
  if (availableCredits === null) return <div className="text-white/50 py-20 text-center text-sm">Loading...</div>;

  const maxCredits = Math.min(availableCredits, 2);
  const lengths = [1, 2].filter(n => n <= maxCredits).map(n => ({ n, label: n * 10 + " min" }));
  const scriptOverLimit = useOwnScript && scriptLength > maxChars;
  const charPct = useOwnScript && scriptLength > 0 ? Math.min((scriptLength / maxChars) * 100, 100) : 0;
  const maleVoices = VOICES.filter(v => v.gender === "male");
  const femaleVoices = VOICES.filter(v => v.gender === "female");

  return (
    <div className="max-w-[740px] mx-auto">
      {/* Header */}
      <div className="text-center mb-10 a0">
        <h1 className="text-2xl font-extrabold text-white tracking-tight mb-2">Create a New Video</h1>
        <p className="text-[14px] text-white/50 mb-3">Describe your video and our AI engine handles the rest</p>
        <span
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold"
          style={{ background: "rgba(139,92,246,.12)", border: "1px solid rgba(139,92,246,.2)", color: "#a78bfa" }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" /><path d="M6 3v3l2 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
          {availableCredits} video{availableCredits !== 1 ? "s" : ""} available
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-start gap-3 p-3.5 rounded-lg bg-red-500/[0.08] border border-red-500/20">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          <span className="text-sm text-red-400">{error}</span>
        </div>
      )}

      {/* ═══ STEP 1: Describe your video ═══ */}
      <div
        className="rounded-xl p-[1px] mb-6 a0"
        style={{ background: "linear-gradient(135deg, rgba(139,92,246,.15), rgba(255,255,255,.04))" }}
      >
        <div className="rounded-xl p-6" style={{ background: "rgba(10,10,15,.7)", backdropFilter: "blur(8px)" }}>
          <StepLabel number={1} title="Describe your video" />

          {/* Topic — large premium input */}
          <div className="mb-5">
            <label className="block text-[12px] font-semibold text-white/70 mb-2 uppercase tracking-wider">
              Video Topic <span className="text-red-400">*</span>
            </label>
            <input
              className="w-full px-5 py-3.5 rounded-xl text-[16px] font-medium text-white placeholder-white/25 outline-none transition-all duration-200"
              style={{
                background: "rgba(255,255,255,.03)",
                border: topic ? "1px solid rgba(139,92,246,.3)" : "1px solid rgba(255,255,255,.08)",
                boxShadow: topic ? "0 0 20px -4px rgba(139,92,246,.1)" : "none",
              }}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Why Most People Stay Broke"
            />
          </div>

          {/* Niche + Tone */}
          <div className="grid grid-cols-2 gap-4 mb-5">
            <fieldset>
              <label className="block text-[11px] font-semibold text-white/70 mb-1.5 uppercase tracking-wider">
                Channel Niche <span className="text-red-400">*</span>
              </label>
              <input
                className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-white/90 placeholder-white/25 outline-none focus:border-violet-500/40 transition-all"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g. Finance tips for millennials"
              />
            </fieldset>
            <fieldset>
              <label className="block text-[11px] font-semibold text-white/70 mb-1.5 uppercase tracking-wider">
                Tone <span className="text-red-400">*</span>
              </label>
              <select
                className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-white/90 outline-none focus:border-violet-500/40 appearance-none cursor-pointer transition-all"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              >
                <option value="" className="bg-[#111118] text-white/40">Select tone...</option>
                {TONES.map((t) => <option key={t} value={t} className="bg-[#111118] text-white/90">{t}</option>)}
              </select>
            </fieldset>
          </div>

          {/* Video Length — only 10 min and 20 min */}
          <div className="mb-5">
            <label className="block text-[11px] font-semibold text-white/70 mb-2 uppercase tracking-wider">
              Video Length
              <Tip text="Choose 10 or 20 minutes. Each 10 minutes uses 1 video credit." />
            </label>
            <div className="flex gap-3">
              {lengths.map((l) => (
                <button
                  key={l.n}
                  onClick={() => setCredits(l.n)}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer"
                  style={credits === l.n ? {
                    background: "rgba(139,92,246,.12)",
                    border: "1px solid rgba(139,92,246,.35)",
                    color: "#a78bfa",
                    boxShadow: "0 0 15px -4px rgba(139,92,246,.2)",
                  } : {
                    background: "rgba(255,255,255,.02)",
                    border: "1px solid rgba(255,255,255,.08)",
                    color: "rgba(255,255,255,.6)",
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
            {credits > 1 && <p className="text-xs text-white/50 mt-2">Uses {credits} videos for a ~{credits * 10} minute video</p>}
          </div>

          {/* Key Points */}
          <div className="mb-5">
            <label className="block text-[11px] font-semibold text-white/70 mb-1.5 uppercase tracking-wider">
              Key Points <span className="text-white/40 normal-case font-normal">(optional)</span>
            </label>
            <textarea
              className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-white/90 placeholder-white/25 outline-none focus:border-violet-500/40 transition-all min-h-[72px] resize-y"
              value={keyPoints}
              onChange={(e) => setKeyPoints(e.target.value)}
              placeholder="Specific facts, angles, or talking points..."
            />
          </div>

          {/* CTA */}
          <div className="mb-5">
            <label className="block text-[11px] font-semibold text-white/70 mb-1.5 uppercase tracking-wider">
              Call to Action <span className="text-white/40 normal-case font-normal">(optional)</span>
            </label>
            <input
              className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-white/90 placeholder-white/25 outline-none focus:border-violet-500/40 transition-all"
              value={ctaText}
              onChange={(e) => setCtaText(e.target.value)}
              placeholder="e.g. Subscribe and hit the bell icon"
            />
          </div>

          {/* Background Style */}
          <div className="mb-5">
            <label className="block text-[11px] font-semibold text-white/70 mb-1.5 uppercase tracking-wider">
              Background Style <span className="text-white/40 normal-case font-normal">(optional)</span>
            </label>
            <select
              className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-white/90 outline-none focus:border-violet-500/40 appearance-none cursor-pointer transition-all"
              value={backgroundTheme}
              onChange={(e) => setBackgroundTheme(e.target.value)}
            >
              {BACKGROUND_THEMES.map((t) => (
                <option key={t.value} value={t.value} className="bg-[#111118] text-white/90">{t.label}</option>
              ))}
            </select>
          </div>

          {/* Own Script toggle */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <label className="text-[11px] font-semibold text-white/70 uppercase tracking-wider">
                Own Script
              </label>
              <button
                onClick={() => setUseOwnScript(!useOwnScript)}
                className={"relative w-9 h-5 rounded-full transition-colors cursor-pointer " + (useOwnScript ? "bg-violet-500" : "bg-white/[0.1]")}
              >
                <div className={"absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform " + (useOwnScript ? "translate-x-[18px]" : "translate-x-0.5")} />
              </button>
            </div>
            {useOwnScript && (
              <div>
                <textarea
                  className={"w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border text-sm text-white/90 placeholder-white/25 outline-none focus:border-violet-500/40 transition-all min-h-[120px] resize-y font-mono text-xs mt-1 " + (scriptOverLimit ? "border-red-500/50" : "border-white/[0.08]")}
                  value={customScript}
                  onChange={(e) => setCustomScript(e.target.value)}
                  placeholder="Paste your script here..."
                />
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3 text-white/50">
                      <span>{scriptWords.toLocaleString()} words</span>
                      <span className="text-white/20">|</span>
                      <span>{scriptLength.toLocaleString()} / {maxChars.toLocaleString()} chars</span>
                      {estMinutes > 0 && (<><span className="text-white/20">|</span><span>~{estMinutes} min</span></>)}
                    </div>
                    <span className={"font-medium " + (scriptOverLimit ? "text-red-400" : "text-white/50")}>
                      {credits} video{credits > 1 ? "s" : ""} max: {maxChars.toLocaleString()} chars
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
                    <div className={"h-full rounded-full transition-all " + (scriptOverLimit ? "bg-red-500" : charPct > 80 ? "bg-amber-500" : "bg-violet-500")} style={{ width: Math.min(charPct, 100) + "%" }} />
                  </div>
                  {scriptOverLimit && (
                    <p className="text-xs text-red-400">
                      Script exceeds limit. {requiredCredits <= availableCredits
                        ? "This will auto-use " + requiredCredits + " video" + (requiredCredits > 1 ? "s" : "") + " (~" + (requiredCredits * 10) + " min)."
                        : "You need " + requiredCredits + " videos but only have " + availableCredits + ". Please shorten your script."}
                    </p>
                  )}
                  {!scriptOverLimit && scriptLength > 0 && (
                    <p className="text-xs text-white/40">{(maxChars - scriptLength).toLocaleString()} characters remaining</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══ STEP 2: Choose your voice ═══ */}
      <div
        className="rounded-xl p-[1px] mb-6 a1"
        style={{ background: "linear-gradient(135deg, rgba(139,92,246,.12), rgba(255,255,255,.03))" }}
      >
        <div className="rounded-xl p-6" style={{ background: "rgba(10,10,15,.7)", backdropFilter: "blur(8px)" }}>
          <StepLabel number={2} title="Choose your narrator" />
          <p className="text-[13px] text-white/45 mb-5 -mt-2">Click the play button to preview each voice</p>

          {/* Male */}
          <div className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2.5">Male Narrators</div>
          <div className="grid grid-cols-4 gap-2.5 mb-6">
            {maleVoices.map((v) => {
              const isPlaying = playingVoice === v.id;
              const isSelected = voice === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setVoice(voice === v.id ? "" : v.id)}
                  className="relative p-3 rounded-lg text-left transition-all duration-200 cursor-pointer"
                  style={isSelected ? {
                    background: "rgba(139,92,246,.1)",
                    border: "2px solid rgba(139,92,246,.6)",
                    boxShadow: "0 0 20px -4px rgba(139,92,246,.25)",
                  } : {
                    background: "rgba(255,255,255,.02)",
                    border: "1px solid rgba(255,255,255,.07)",
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={"text-[12px] font-semibold " + (isSelected ? "text-violet-400" : "text-white/75")}>{v.name}</span>
                    {VOICE_SAMPLES[v.id] && (
                      <span
                        onClick={(e) => playVoiceSample(v.id, e)}
                        className={"flex items-center justify-center w-5 h-5 rounded-full shrink-0 cursor-pointer transition-all " + (isPlaying ? "bg-violet-500 text-white" : "bg-white/[0.06] text-white/50 hover:bg-white/[0.1]")}
                      >
                        {isPlaying ? (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                        ) : (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-white/40 truncate">{v.style}</div>
                  {isPlaying && <div className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-violet-500" style={{ boxShadow: "0 0 8px rgba(139,92,246,.5)" }} />}
                </button>
              );
            })}
          </div>

          {/* Female */}
          <div className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2.5">Female Narrators</div>
          <div className="grid grid-cols-4 gap-2.5">
            {femaleVoices.map((v) => {
              const isPlaying = playingVoice === v.id;
              const isSelected = voice === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setVoice(voice === v.id ? "" : v.id)}
                  className="relative p-3 rounded-lg text-left transition-all duration-200 cursor-pointer"
                  style={isSelected ? {
                    background: "rgba(139,92,246,.1)",
                    border: "2px solid rgba(139,92,246,.6)",
                    boxShadow: "0 0 20px -4px rgba(139,92,246,.25)",
                  } : {
                    background: "rgba(255,255,255,.02)",
                    border: "1px solid rgba(255,255,255,.07)",
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={"text-[12px] font-semibold " + (isSelected ? "text-violet-400" : "text-white/75")}>{v.name}</span>
                    {VOICE_SAMPLES[v.id] && (
                      <span
                        onClick={(e) => playVoiceSample(v.id, e)}
                        className={"flex items-center justify-center w-5 h-5 rounded-full shrink-0 cursor-pointer transition-all " + (isPlaying ? "bg-violet-500 text-white" : "bg-white/[0.06] text-white/50 hover:bg-white/[0.1]")}
                      >
                        {isPlaying ? (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                        ) : (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-white/40 truncate">{v.style}</div>
                  {isPlaying && <div className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-violet-500" style={{ boxShadow: "0 0 8px rgba(139,92,246,.5)" }} />}
                </button>
              );
            })}
          </div>

          {!voice && <p className="text-xs text-amber-400/80 mt-3">Please select a narrator to continue.</p>}
        </div>
      </div>

      {/* ═══ STEP 3: Generate ═══ */}
      <div
        className="rounded-xl p-[1px] mb-4 a2"
        style={{ background: "linear-gradient(135deg, rgba(139,92,246,.15), rgba(255,255,255,.04))" }}
      >
        <div className="rounded-xl p-6 text-center" style={{ background: "rgba(10,10,15,.7)", backdropFilter: "blur(8px)" }}>
          <StepLabel number={3} title="Generate your video" />

          <button
            onClick={handleSubmit}
            disabled={loading || !voice || (useOwnScript && scriptOverLimit && requiredCredits > availableCredits)}
            className="w-full py-4 rounded-xl text-[15px] font-bold text-white transition-all duration-300 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
            style={{
              background: loading ? "rgba(139,92,246,.4)" : "linear-gradient(135deg, #7C3AED, #6D28D9)",
              boxShadow: loading ? "none" : "0 0 30px -4px rgba(139,92,246,.4), 0 0 0 1px rgba(139,92,246,.3)",
              animation: !loading && voice ? "cta-pulse 3s ease-in-out infinite" : "none",
            }}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin" width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="white" strokeWidth="2" strokeDasharray="30" strokeLinecap="round" /></svg>
                Generating...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-white">
                  <path d="M12 3l1.5 3.2 3.5.5-2.5 2.5.6 3.5L12 11l-3.1 1.7.6-3.5L7 6.7l3.5-.5L12 3z" fill="currentColor" opacity="0.9" />
                </svg>
                Generate Video ({effectiveCredits} video{effectiveCredits > 1 ? "s" : ""})
              </span>
            )}
          </button>

          <p className="text-[12px] text-white/35 mt-3 flex items-center justify-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1l1.2 2.4 2.6.4-1.9 1.8.5 2.6L6 7l-2.4 1.2.5-2.6L2.2 3.8l2.6-.4L6 1z" fill="currentColor" opacity="0.5" /></svg>
            Powered by proprietary AI engine — studio-grade production
          </p>
        </div>
      </div>

      <div className="text-center a2">
        <button
          onClick={() => router.push("/dashboard")}
          className="text-[13px] font-medium text-white/40 hover:text-white/60 transition-colors cursor-pointer bg-transparent border-none"
        >
          Cancel and go back
        </button>
      </div>
    </div>
  );
}
