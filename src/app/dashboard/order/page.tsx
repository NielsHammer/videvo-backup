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
      video_length: String(effectiveCredits * 10) + " minutes",
      voice_id: v?.voiceId || null, voice_name: v?.name || "Auto",
      key_points: keyPoints || null,
      cta_text: ctaText || null,
      background_theme: backgroundTheme || null,
      custom_script: customScript || null,
      credits_used: effectiveCredits,
    });
    if (e) setError(e.message); else setSubmitted(true);
    setLoading(false);
  };

  if (submitted) return (
    <div className="flex items-center justify-center min-h-[60vh]"><div className="text-center">
      <div className="text-6xl mb-5">✅</div>
      <h2 className="text-2xl font-bold text-slate-100 mb-2">Video Queued!</h2>
      <p className="text-slate-500 mb-5">Your video is being generated automatically. Check back soon.</p>
      <button onClick={() => router.push("/dashboard")} className="px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white cursor-pointer">Back to Dashboard</button>
    </div></div>
  );

  if (availableCredits !== null && availableCredits === 0) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 flex items-center justify-center text-4xl mx-auto mb-5">🎬</div>
        <h2 className="text-2xl font-bold text-slate-100 mb-2">No Credits Available</h2>
        <p className="text-slate-500 mb-6">Subscribe or top up credits to generate videos.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/pricing" className="px-7 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/25">View Plans</Link>
          <button onClick={() => router.push("/dashboard")} className="px-5 py-3 rounded-xl text-sm font-semibold bg-white/[0.04] text-slate-400 border border-white/[0.06] cursor-pointer">Back</button>
        </div>
      </div>
    </div>
  );

  if (availableCredits === null) return <div className="text-slate-500 py-20 text-center">Loading...</div>;

  const ic = "w-full px-3.5 py-3 rounded-lg border border-violet-500/15 bg-[#111118] text-slate-200 text-sm outline-none focus:border-violet-500/50 transition-colors";
  const selectClass = "w-full px-3.5 py-3 rounded-lg border border-violet-500/15 bg-[#111118] text-slate-200 text-sm outline-none focus:border-violet-500/50 appearance-none cursor-pointer";
  const lc = "block text-[11px] font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";
  const maxCredits = Math.min(availableCredits, 6);
  const lengths = [1,2,3,4,5,6].filter(n => n <= maxCredits).map(n => ({ n, label: n * 10 + " Min" }));

  const scriptOverLimit = useOwnScript && scriptLength > maxChars;
  const charPct = useOwnScript && scriptLength > 0 ? Math.min((scriptLength / maxChars) * 100, 100) : 0;

  const maleVoices = VOICES.filter(v => v.gender === "male");
  const femaleVoices = VOICES.filter(v => v.gender === "female");

  const renderVoice = (v: typeof VOICES[0]) => {
    const isPlaying = playingVoice === v.id;
    const isSelected = voice === v.id;
    return (
      <button
        key={v.id}
        onClick={() => setVoice(voice === v.id ? "" : v.id)}
        style={{
          padding: "10px",
          borderRadius: "10px",
          textAlign: "left",
          cursor: "pointer",
          position: "relative",
          transition: "all 0.15s",
          background: isSelected ? "rgba(124,58,237,0.12)" : "rgba(255,255,255,0.02)",
          border: isSelected ? "2px solid #7C3AED" : "1px solid rgba(124,58,237,0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "3px" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: isSelected ? "#a78bfa" : "#e2e8f0" }}>{v.name}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            {VOICE_SAMPLES[v.id] && (
              <span
                onClick={(e) => playVoiceSample(v.id, e)}
                style={{
                  width: "22px", height: "22px", borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: isPlaying ? "#7C3AED" : "rgba(255,255,255,0.08)",
                  color: isPlaying ? "#fff" : "#94a3b8",
                  cursor: "pointer", flexShrink: 0,
                }}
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
        </div>
        <div style={{ fontSize: "10px", color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v.style}</div>
        {isPlaying && (
          <div style={{
            position: "absolute", bottom: "0", left: "8px", right: "8px",
            height: "2px", borderRadius: "1px", background: "#7C3AED",
          }} />
        )}
      </button>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 mb-1">Generate a New Video</h1>
          <p className="text-sm text-slate-600">Fill in the details below. Fully automated — no manual steps.</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-slate-600 uppercase tracking-wide">Available Credits</div>
          <div className="text-2xl font-extrabold text-violet-400">{availableCredits}</div>
        </div>
      </div>
      {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
      <div className="max-w-[720px]">
        <div className="mb-4">
          <label className={lc}>Video Topic *<Tip text="What is the video about? Be specific. Example: Why 90% of people will never be rich" /></label>
          <input className={ic} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Why Most People Stay Broke" />
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className={lc}>Channel Niche *<Tip text="Describe your channel so we can match the video style. Example: Finance tips for millennials" /></label>
            <input className={ic} value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="e.g. Finance tips for millennials" />
          </div>
          <div>
            <label className={lc}>Tone *<Tip text="The mood of the narration." /></label>
            <select className={selectClass} value={tone} onChange={(e) => setTone(e.target.value)}>
              <option value="" style={{ background: "#111118", color: "#94a3b8" }}>Select tone...</option>
              {TONES.map((t) => <option key={t} value={t} style={{ background: "#111118", color: "#e2e8f0" }}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="mb-4">
          <label className={lc}>Video Length<Tip text="1 credit = approximately 10 minutes of video." /></label>
          <div className="grid grid-cols-6 gap-1.5">
            {lengths.map((l) => (
              <button key={l.n} onClick={() => setCredits(l.n)}
                className={"py-3 rounded-lg text-center transition-all cursor-pointer " + (credits === l.n ? "bg-violet-500/15 border-2 border-violet-500" : "bg-white/[0.02] border border-violet-500/10 hover:border-violet-500/20")}>
                <div className={"text-[18px] font-bold " + (credits === l.n ? "text-violet-400" : "text-slate-300")}>{l.n}</div>
                <div className={"text-[10px] font-medium " + (credits === l.n ? "text-violet-400/70" : "text-slate-600")}>{l.label}</div>
              </button>
            ))}
          </div>
          {credits > 1 && <p className="text-[11px] text-amber-400 mt-1.5">Uses {credits} video credits for a ~{credits * 10} minute video</p>}
        </div>
        <div className="mb-4">
          <label className={lc}>Key Points<Tip text="Optional. Add specific facts, angles, or talking points you want included." /></label>
          <textarea className={ic + " min-h-[70px] resize-y"} value={keyPoints} onChange={(e) => setKeyPoints(e.target.value)} placeholder="Optional: specific facts or angles..." />
        </div>
        <div className="mb-4">
          <label className={lc}>Call to Action<Tip text="Optional. Your exact CTA wording — e.g. 'subscribe and hit the bell'." /></label>
          <input className={ic} value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="e.g. Subscribe and hit the bell icon for more videos like this" />
          {ctaText && <p className="text-[11px] text-slate-500 mt-1">Your CTA will appear near the start and at the end of the video.</p>}
        </div>
        <div className="mb-5">
          <label className={lc}>Background Style<Tip text="Optional. Leave on Auto-detect and we'll pick the best match." /></label>
          <select className={selectClass} value={backgroundTheme} onChange={(e) => setBackgroundTheme(e.target.value)}>
            {BACKGROUND_THEMES.map((t) => (
              <option key={t.value} value={t.value} style={{ background: "#111118", color: "#e2e8f0" }}>{t.label}</option>
            ))}
          </select>
        </div>
        <div className="mb-5">
          <div className="flex items-center gap-3 mb-1.5">
            <label className={lc} style={{ marginBottom: 0 }}>Own Script<Tip text="Toggle on to provide your own script." /></label>
            <button onClick={() => setUseOwnScript(!useOwnScript)} className={"relative w-9 h-[18px] rounded-full transition-colors cursor-pointer " + (useOwnScript ? "bg-violet-500" : "bg-white/[0.1]")}>
              <div className={"absolute top-[2px] w-3.5 h-3.5 rounded-full bg-white transition-transform " + (useOwnScript ? "translate-x-[18px]" : "translate-x-[2px]")} />
            </button>
          </div>
          {useOwnScript && (
            <div>
              <textarea
                className={ic + " min-h-[120px] resize-y font-mono text-[12px] mt-2" + (scriptOverLimit ? " border-red-500/50" : "")}
                value={customScript}
                onChange={(e) => setCustomScript(e.target.value)}
                placeholder="Paste your script here..."
              />
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-500">{scriptWords.toLocaleString()} words</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-slate-500">{scriptLength.toLocaleString()} / {maxChars.toLocaleString()} chars</span>
                    {estMinutes > 0 && (<><span className="text-slate-600">|</span><span className="text-slate-500">~{estMinutes} min</span></>)}
                  </div>
                  <span className={"font-semibold " + (scriptOverLimit ? "text-red-400" : "text-slate-500")}>
                    {credits} credit{credits > 1 ? "s" : ""} max: {maxChars.toLocaleString()} chars
                  </span>
                </div>
                <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
                  <div className={"h-full rounded-full transition-all " + (scriptOverLimit ? "bg-red-500" : charPct > 80 ? "bg-amber-500" : "bg-violet-500")} style={{ width: Math.min(charPct, 100) + "%" }} />
                </div>
                {scriptOverLimit && (
                  <p className="text-[11px] text-red-400">
                    Script exceeds {credits} credit{credits > 1 ? "s" : ""} limit. {requiredCredits <= availableCredits
                      ? "This will auto-use " + requiredCredits + " credits (~" + (requiredCredits * 10) + " min video)."
                      : "You need " + requiredCredits + " credits but only have " + availableCredits + ". Please shorten your script."}
                  </p>
                )}
                {!scriptOverLimit && scriptLength > 0 && (
                  <p className="text-[11px] text-slate-600">{(maxChars - scriptLength).toLocaleString()} characters remaining</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Voice Picker */}
        <div className="mb-6">
          <label className={lc}>Choose Narrator *<Tip text="Select the voice for your video. Click the play button to preview each voice." /></label>
          <p className="text-[11px] text-violet-400 mb-3 flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Click the play button on each voice to hear a preview
          </p>

          <div className="mb-1" style={{ fontSize: "10px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>Male Narrators</div>
          <div className="grid grid-cols-4 gap-1.5 mb-4">
            {maleVoices.map((v) => renderVoice(v))}
          </div>

          <div className="mb-1" style={{ fontSize: "10px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em" }}>Female Narrators</div>
          <div className="grid grid-cols-4 gap-1.5">
            {femaleVoices.map((v) => renderVoice(v))}
          </div>

          {!voice && <p className="text-[11px] text-amber-400 mt-1.5">Please select a narrator to continue.</p>}
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={handleSubmit}
            disabled={loading || !voice || (useOwnScript && scriptOverLimit && requiredCredits > availableCredits)}
            className="px-7 py-3 rounded-xl text-[14px] font-bold bg-gradient-to-r from-violet-600 to-indigo-600 text-white disabled:opacity-50 cursor-pointer hover:shadow-lg transition-all"
          >
            {loading ? "Submitting..." : "Generate Video (" + (useOwnScript && scriptLength > 0 ? requiredCredits : credits) + " credit" + ((useOwnScript && scriptLength > 0 ? requiredCredits : credits) > 1 ? "s" : "") + ")"}
          </button>
          <button onClick={() => router.push("/dashboard")} className="px-5 py-3 rounded-xl text-sm font-semibold bg-white/[0.04] text-slate-400 border border-white/[0.06] cursor-pointer">Cancel</button>
        </div>
      </div>
    </div>
  );
}
