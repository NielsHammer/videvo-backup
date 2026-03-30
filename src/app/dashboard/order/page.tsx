"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import { VOICES, TONES } from "@/lib/constants";
import Link from "next/link";

function Tip({ text }: { text: string }) {
  return (
    <span className="tooltip-trigger relative ml-1 inline-flex items-center cursor-help">
      <span className="w-4 h-4 rounded-full bg-white/[0.06] text-[10px] text-slate-500 inline-flex items-center justify-center font-bold">?</span>
      <span className="tooltip-box absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-[220px] p-2.5 rounded-lg bg-[#1a1f35] border border-white/[0.1] text-[11px] text-slate-300 leading-relaxed z-50 shadow-xl">{text}</span>
    </span>
  );
}

const VOICE_SAMPLES: Record<string, string> = {
  heisenberg:   "/voices/heisenberg.mp3",
  charles:      "/voices/charles.mp3",
  frank:        "/voices/frank.mp3",
  archer:       "/voices/archer.mp3",
  brian_nguyen: "/voices/brian-nguyen.mp3",
  drew:         "/voices/drew.mp3",
  aaron:        "/voices/aaron.mp3",
  daniel:       "/voices/daniel.mp3",
  king_chuku:   "/voices/king-chuku.mp3",
  carters_edge: "/voices/carters-edge.mp3",
  casey:        "/voices/countdown-casey.mp3",
  australian:   "/voices/australian-baritone.mp3",
  frederick:    "/voices/frederick-surrey.mp3",
  cedric:       "/voices/cedric.mp3",
  ray:          "/voices/ray.mp3",
  christina:    "/voices/christina.mp3",
  tanya:        "/voices/tanya.mp3",
  belle:        "/voices/belle.mp3",
  casey_female: "/voices/casey-female.mp3",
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
      const newCredits = Math.min(requiredCredits, availableCredits, 6);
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
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingVoice(null);
      return;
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
      setError("You need " + effectiveCredits + " credit" + (effectiveCredits > 1 ? "s" : "") + " but only have " + availableCredits + ". Please buy more credits.");
      return;
    }
    setLoading(true); setError("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Please log in."); setLoading(false); return; }

    const { data: profile } = await supabase.from("profiles").select("credits_remaining").eq("id", user.id).single();
    if (!profile) { setError("Profile not found."); setLoading(false); return; }
    if (effectiveCredits > (profile.credits_remaining || 0)) { setError("Not enough credits."); setLoading(false); return; }

    const newCredits = (profile.credits_remaining || 0) - effectiveCredits;
    const { error: profileErr } = await supabase.from("profiles").update({ credits_remaining: newCredits }).eq("id", user.id);
    if (profileErr) { setError("Failed to deduct credits: " + profileErr.message); setLoading(false); return; }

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

  /* ── Success state ─────────────────────────────────────────── */
  if (submitted) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 className="text-xl font-semibold text-slate-100 mb-1.5">Video Queued</h2>
        <p className="text-sm text-slate-500 mb-6">Your video is being generated. Check back soon.</p>
        <button onClick={() => router.push("/dashboard")} className="px-6 py-2.5 rounded-lg text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition-colors cursor-pointer">Back to Dashboard</button>
      </div>
    </div>
  );

  /* ── No credits state ──────────────────────────────────────── */
  if (availableCredits !== null && availableCredits === 0) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/10 border border-violet-500/20">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h2 className="text-xl font-semibold text-slate-100 mb-1.5">No Credits Available</h2>
        <p className="text-sm text-slate-500 mb-6">Subscribe or top up credits to generate videos.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/pricing" className="px-6 py-2.5 rounded-lg text-sm font-medium bg-violet-600 hover:bg-violet-500 text-white transition-colors">View Plans</Link>
          <button onClick={() => router.push("/dashboard")} className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-400 border border-white/[0.08] hover:border-white/[0.12] transition-colors cursor-pointer">Back</button>
        </div>
      </div>
    </div>
  );

  /* ── Loading state ─────────────────────────────────────────── */
  if (availableCredits === null) return <div className="text-slate-500 py-20 text-center text-sm">Loading...</div>;

  const maxCredits = Math.min(availableCredits, 6);
  const lengths = [1,2,3,4,5,6].filter(n => n <= maxCredits).map(n => ({ n, label: n * 10 + " min" }));
  const scriptOverLimit = useOwnScript && scriptLength > maxChars;
  const charPct = useOwnScript && scriptLength > 0 ? Math.min((scriptLength / maxChars) * 100, 100) : 0;
  const maleVoices = VOICES.filter(v => v.gender === "male");
  const femaleVoices = VOICES.filter(v => v.gender === "female");

  return (
    <div>
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-semibold text-slate-100">Generate a New Video</h1>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>{availableCredits} credit{availableCredits !== 1 ? "s" : ""} available</span>
        </div>
      </div>

      {/* ── Error banner ───────────────────────────────────────── */}
      {error && (
        <div className="mb-6 flex items-start gap-3 p-3.5 rounded-lg bg-red-500/[0.08] border border-red-500/20">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          <span className="text-sm text-red-400">{error}</span>
        </div>
      )}

      <div className="max-w-[700px]">
        {/* ── Video Topic ──────────────────────────────────────── */}
        <fieldset className="mb-5">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Video Topic <span className="text-red-400">*</span>
            <Tip text="What is the video about? Be specific. Example: Why 90% of people will never be rich" />
          </label>
          <input
            className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500/50 transition-colors"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Why Most People Stay Broke"
          />
        </fieldset>

        {/* ── Niche + Tone ─────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <fieldset>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Channel Niche <span className="text-red-400">*</span>
              <Tip text="Describe your channel so we can match the video style. Example: Finance tips for millennials" />
            </label>
            <input
              className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500/50 transition-colors"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="e.g. Finance tips for millennials"
            />
          </fieldset>
          <fieldset>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Tone <span className="text-red-400">*</span>
              <Tip text="The mood of the narration." />
            </label>
            <select
              className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-slate-200 outline-none focus:border-violet-500/50 appearance-none cursor-pointer transition-colors"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
            >
              <option value="" className="bg-[#111118] text-slate-500">Select tone...</option>
              {TONES.map((t) => <option key={t} value={t} className="bg-[#111118] text-slate-200">{t}</option>)}
            </select>
          </fieldset>
        </div>

        {/* ── Video Length ──────────────────────────────────────── */}
        <fieldset className="mb-5">
          <label className="block text-xs font-medium text-slate-400 mb-2">
            Video Length
            <Tip text="1 credit = approximately 10 minutes of video." />
          </label>
          <div className="flex gap-2">
            {lengths.map((l) => (
              <button
                key={l.n}
                onClick={() => setCredits(l.n)}
                className={
                  "px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer " +
                  (credits === l.n
                    ? "bg-violet-500/15 text-violet-400 border border-violet-500/40"
                    : "text-slate-400 border border-white/[0.08] hover:border-white/[0.14]")
                }
              >
                {l.label}
              </button>
            ))}
          </div>
          {credits > 1 && <p className="text-xs text-slate-500 mt-2">Uses {credits} credits for a ~{credits * 10} minute video</p>}
        </fieldset>

        {/* ── Key Points ───────────────────────────────────────── */}
        <fieldset className="mb-5">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Key Points
            <Tip text="Optional. Add specific facts, angles, or talking points you want included." />
          </label>
          <textarea
            className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500/50 transition-colors min-h-[72px] resize-y"
            value={keyPoints}
            onChange={(e) => setKeyPoints(e.target.value)}
            placeholder="Optional: specific facts or angles..."
          />
        </fieldset>

        {/* ── Call to Action ───────────────────────────────────── */}
        <fieldset className="mb-5">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Call to Action
            <Tip text="Optional. Your exact CTA wording -- e.g. 'subscribe and hit the bell'." />
          </label>
          <input
            className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500/50 transition-colors"
            value={ctaText}
            onChange={(e) => setCtaText(e.target.value)}
            placeholder="e.g. Subscribe and hit the bell icon"
          />
          {ctaText && <p className="text-xs text-slate-600 mt-1.5">Your CTA will appear near the start and at the end of the video.</p>}
        </fieldset>

        {/* ── Background Style ─────────────────────────────────── */}
        <fieldset className="mb-6">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Background Style
            <Tip text="Optional. Leave on Auto-detect and we'll pick the best match." />
          </label>
          <select
            className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] text-sm text-slate-200 outline-none focus:border-violet-500/50 appearance-none cursor-pointer transition-colors"
            value={backgroundTheme}
            onChange={(e) => setBackgroundTheme(e.target.value)}
          >
            {BACKGROUND_THEMES.map((t) => (
              <option key={t.value} value={t.value} className="bg-[#111118] text-slate-200">{t.label}</option>
            ))}
          </select>
        </fieldset>

        {/* ── Own Script toggle ────────────────────────────────── */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <label className="text-xs font-medium text-slate-400">
              Own Script
              <Tip text="Toggle on to provide your own script instead of AI-generated." />
            </label>
            <button
              onClick={() => setUseOwnScript(!useOwnScript)}
              className={
                "relative w-9 h-5 rounded-full transition-colors cursor-pointer " +
                (useOwnScript ? "bg-violet-500" : "bg-white/[0.1]")
              }
            >
              <div className={
                "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform " +
                (useOwnScript ? "translate-x-[18px]" : "translate-x-0.5")
              } />
            </button>
          </div>
          {useOwnScript && (
            <div>
              <textarea
                className={
                  "w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-violet-500/50 transition-colors min-h-[120px] resize-y font-mono text-xs mt-1 " +
                  (scriptOverLimit ? "border-red-500/50" : "border-white/[0.08]")
                }
                value={customScript}
                onChange={(e) => setCustomScript(e.target.value)}
                placeholder="Paste your script here..."
              />
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-slate-500">
                    <span>{scriptWords.toLocaleString()} words</span>
                    <span className="text-slate-700">|</span>
                    <span>{scriptLength.toLocaleString()} / {maxChars.toLocaleString()} chars</span>
                    {estMinutes > 0 && (<><span className="text-slate-700">|</span><span>~{estMinutes} min</span></>)}
                  </div>
                  <span className={"font-medium " + (scriptOverLimit ? "text-red-400" : "text-slate-500")}>
                    {credits} credit{credits > 1 ? "s" : ""} max: {maxChars.toLocaleString()} chars
                  </span>
                </div>
                <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
                  <div
                    className={"h-full rounded-full transition-all " + (scriptOverLimit ? "bg-red-500" : charPct > 80 ? "bg-amber-500" : "bg-violet-500")}
                    style={{ width: Math.min(charPct, 100) + "%" }}
                  />
                </div>
                {scriptOverLimit && (
                  <p className="text-xs text-red-400">
                    Script exceeds {credits} credit{credits > 1 ? "s" : ""} limit. {requiredCredits <= availableCredits
                      ? "This will auto-use " + requiredCredits + " credits (~" + (requiredCredits * 10) + " min video)."
                      : "You need " + requiredCredits + " credits but only have " + availableCredits + ". Please shorten your script."}
                  </p>
                )}
                {!scriptOverLimit && scriptLength > 0 && (
                  <p className="text-xs text-slate-600">{(maxChars - scriptLength).toLocaleString()} characters remaining</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Separator ────────────────────────────────────────── */}
        <div className="h-px bg-white/[0.06] mb-6" />

        {/* ── Voice Picker ─────────────────────────────────────── */}
        <div className="mb-8">
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Narrator <span className="text-red-400">*</span>
            <Tip text="Select the voice for your video. Click the play button to preview each voice." />
          </label>
          <p className="text-xs text-slate-600 mb-4">Click the play button on each voice to hear a preview</p>

          {/* Male narrators */}
          <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-2">Male</div>
          <div className="grid grid-cols-4 gap-2 mb-5">
            {maleVoices.map((v) => {
              const isPlaying = playingVoice === v.id;
              const isSelected = voice === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setVoice(voice === v.id ? "" : v.id)}
                  className={
                    "relative p-2.5 rounded-lg text-left transition-all cursor-pointer " +
                    (isSelected
                      ? "bg-violet-500/[0.08] border-2 border-violet-500"
                      : "bg-white/[0.02] border border-white/[0.07] hover:border-white/[0.12]")
                  }
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className={"text-xs font-semibold " + (isSelected ? "text-violet-400" : "text-slate-300")}>{v.name}</span>
                    {VOICE_SAMPLES[v.id] && (
                      <span
                        onClick={(e) => playVoiceSample(v.id, e)}
                        className={
                          "flex items-center justify-center w-5 h-5 rounded-full shrink-0 cursor-pointer transition-colors " +
                          (isPlaying ? "bg-violet-500 text-white" : "bg-white/[0.06] text-slate-500 hover:bg-white/[0.1]")
                        }
                        title="Preview voice"
                      >
                        {isPlaying ? (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                        ) : (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-600 truncate">{v.style}</div>
                  {isPlaying && <div className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-violet-500" />}
                </button>
              );
            })}
          </div>

          {/* Female narrators */}
          <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-2">Female</div>
          <div className="grid grid-cols-4 gap-2">
            {femaleVoices.map((v) => {
              const isPlaying = playingVoice === v.id;
              const isSelected = voice === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setVoice(voice === v.id ? "" : v.id)}
                  className={
                    "relative p-2.5 rounded-lg text-left transition-all cursor-pointer " +
                    (isSelected
                      ? "bg-violet-500/[0.08] border-2 border-violet-500"
                      : "bg-white/[0.02] border border-white/[0.07] hover:border-white/[0.12]")
                  }
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className={"text-xs font-semibold " + (isSelected ? "text-violet-400" : "text-slate-300")}>{v.name}</span>
                    {VOICE_SAMPLES[v.id] && (
                      <span
                        onClick={(e) => playVoiceSample(v.id, e)}
                        className={
                          "flex items-center justify-center w-5 h-5 rounded-full shrink-0 cursor-pointer transition-colors " +
                          (isPlaying ? "bg-violet-500 text-white" : "bg-white/[0.06] text-slate-500 hover:bg-white/[0.1]")
                        }
                        title="Preview voice"
                      >
                        {isPlaying ? (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                        ) : (
                          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-600 truncate">{v.style}</div>
                  {isPlaying && <div className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-violet-500" />}
                </button>
              );
            })}
          </div>

          {!voice && <p className="text-xs text-amber-400/80 mt-2">Please select a narrator to continue.</p>}
        </div>

        {/* ── Submit ───────────────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSubmit}
            disabled={loading || !voice || (useOwnScript && scriptOverLimit && requiredCredits > availableCredits)}
            className="px-6 py-2.5 rounded-lg text-sm font-medium bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:hover:bg-violet-600 text-white transition-colors cursor-pointer"
          >
            {loading ? "Submitting..." : "Generate Video (" + effectiveCredits + " credit" + (effectiveCredits > 1 ? "s" : "") + ")"}
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-400 border border-white/[0.08] hover:border-white/[0.12] transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
