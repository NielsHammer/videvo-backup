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

const VOICE_SAMPLES: Record<string, string> = {
  matt_par: "/voices/matt-par.mp3", heisenberg: "/voices/heisenberg.mp3", charles: "/voices/charles.mp3",
  frank: "/voices/frank.mp3", archer: "/voices/archer.mp3", brian_nguyen: "/voices/brian-nguyen.mp3",
  drew: "/voices/drew.mp3", aaron: "/voices/aaron.mp3", daniel: "/voices/daniel.mp3",
  carters_edge: "/voices/carters-edge.mp3", casey: "/voices/countdown-casey.mp3",
  australian: "/voices/australian-baritone.mp3", frederick: "/voices/frederick-surrey.mp3",
  ray: "/voices/ray.mp3", christina: "/voices/christina.mp3", tanya: "/voices/tanya.mp3",
  belle: "/voices/belle.mp3", casey_female: "/voices/casey-female.mp3", jessica: "/voices/jessica.mp3",
  charlotte: "/voices/charlotte.mp3", alice: "/voices/alice.mp3", sarah: "/voices/sarah.mp3",
};

const BACKGROUND_THEMES = [
  { value: "", label: "Auto-detect (recommended)" },
  { value: "blue_grid", label: "Blue Grid" }, { value: "green_matrix", label: "Green Matrix" },
  { value: "gold_luxury", label: "Gold Luxury" }, { value: "red_energy", label: "Red Energy" },
  { value: "purple_cosmic", label: "Purple Cosmic" }, { value: "teal_ocean", label: "Teal Ocean" },
  { value: "orange_fire", label: "Orange Fire" }, { value: "pink_neon", label: "Pink Neon" },
  { value: "ice_blue", label: "Ice Blue" }, { value: "forest_green", label: "Forest Green" },
  { value: "sunset_warm", label: "Sunset Warm" }, { value: "midnight_blue", label: "Midnight Blue" },
  { value: "electric_cyan", label: "Electric Cyan" }, { value: "earth_brown", label: "Earth Brown" },
  { value: "blood_red", label: "Blood Red" }, { value: "royal_purple", label: "Royal Purple" },
  { value: "neon_green", label: "Neon Green" }, { value: "rose_gold", label: "Rose Gold" },
  { value: "steel_grey", label: "Steel Grey" }, { value: "dark_horror", label: "Dark Horror" },
  { value: "aurora", label: "Aurora" },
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
  const [showAdvanced, setShowAdvanced] = useState(false);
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
      const n = Math.min(requiredCredits, availableCredits, 2);
      if (n !== credits) setCredits(n);
    }
  }, [scriptLength, useOwnScript]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: p } = await supabase.from("profiles").select("credits_remaining").eq("id", user.id).single();
      if (p) setAvailableCredits(p.credits_remaining || 0);
    })();
  }, []);

  useEffect(() => () => { if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; } }, []);

  const playVoiceSample = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (playingVoice === id && audioRef.current) { audioRef.current.pause(); audioRef.current = null; setPlayingVoice(null); return; }
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    const src = VOICE_SAMPLES[id];
    if (!src) return;
    const a = new Audio(src);
    audioRef.current = a; setPlayingVoice(id);
    a.play().catch(() => setPlayingVoice(null));
    a.onended = () => { setPlayingVoice(null); audioRef.current = null; };
  };

  const handleSubmit = async () => {
    if (!topic || !niche || !tone || !voice) { setError("Please fill in all required fields and choose a narrator."); return; }
    const eff = useOwnScript && scriptLength > 0 ? requiredCredits : credits;
    if (availableCredits !== null && eff > availableCredits) { setError(`You need ${eff} video${eff > 1 ? "s" : ""} but only have ${availableCredits}.`); return; }
    setLoading(true); setError("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("Please log in."); setLoading(false); return; }
    const { data: profile } = await supabase.from("profiles").select("credits_remaining").eq("id", user.id).single();
    if (!profile || eff > (profile.credits_remaining || 0)) { setError("Not enough videos."); setLoading(false); return; }
    const nc = (profile.credits_remaining || 0) - eff;
    const { error: pe } = await supabase.from("profiles").update({ credits_remaining: nc }).eq("id", user.id);
    if (pe) { setError("Failed: " + pe.message); setLoading(false); return; }
    await supabase.from("credit_logs").insert({ user_id: user.id, amount: -eff, type: "order", description: "Order: " + topic });
    const v = VOICES.find(x => x.id === voice);
    const { error: e } = await supabase.from("orders").insert({
      user_id: user.id, topic, niche, tone, voice: v?.voiceId || null, voice_id: v?.voiceId || null,
      voice_name: v?.name || "Auto", video_length: String(eff * 10) + " minutes",
      key_points: keyPoints || null, cta: ctaText || null, background_theme: backgroundTheme || null,
      custom_script: customScript || null, credits_used: eff,
    });
    if (e) setError(e.message); else setSubmitted(true);
    setLoading(false);
  };

  const eff = useOwnScript && scriptLength > 0 ? requiredCredits : credits;

  /* ── Success ── */
  if (submitted) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md a0">
        <div className="mx-auto mb-6 w-20 h-20 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(16,185,129,.15), rgba(16,185,129,.08))", border: "1px solid rgba(16,185,129,.2)" }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your video is being created</h2>
        <p className="text-[14px] text-white/55 mb-8 leading-relaxed">Our AI engine is writing the script, generating voiceover, creating visuals, and assembling your video. This typically takes 8-15 minutes.</p>
        <button onClick={() => router.push("/dashboard")} className="px-8 py-3 rounded-xl text-[14px] font-semibold text-white transition-all cursor-pointer" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)", boxShadow: "0 0 20px -4px rgba(139,92,246,.3)" }}>Back to Dashboard</button>
      </div>
    </div>
  );

  /* ── No credits ── */
  if (availableCredits !== null && availableCredits === 0) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm a0">
        <div className="mx-auto mb-5 w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.15)" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h2 className="text-xl font-bold text-white mb-1.5">No Videos Available</h2>
        <p className="text-sm text-white/55 mb-6">Get a plan to start creating videos.</p>
        <div className="flex gap-3 justify-center">
          <Link href="/pricing" className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-all" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>View Plans</Link>
          <button onClick={() => router.push("/dashboard")} className="px-5 py-2.5 rounded-lg text-sm font-medium text-white/60 border border-white/[0.08] hover:border-white/[0.12] transition-colors cursor-pointer">Back</button>
        </div>
      </div>
    </div>
  );

  if (availableCredits === null) return <div className="text-white/50 py-20 text-center text-sm">Loading...</div>;

  const maxC = Math.min(availableCredits, 2);
  const lengths = [1, 2].filter(n => n <= maxC).map(n => ({ n, label: n === 1 ? "~10 min" : "~20 min" }));
  const scriptOverLimit = useOwnScript && scriptLength > maxChars;
  const charPct = useOwnScript && scriptLength > 0 ? Math.min((scriptLength / maxChars) * 100, 100) : 0;
  const maleVoices = VOICES.filter(v => v.gender === "male");
  const femaleVoices = VOICES.filter(v => v.gender === "female");
  const selectedVoice = VOICES.find(v => v.id === voice);

  return (
    <div className="max-w-[800px] mx-auto">
      {/* ═══ HERO HEADER ═══ */}
      <div className="text-center mb-10 a0">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5 text-[12px] font-semibold" style={{ background: "rgba(139,92,246,.1)", border: "1px solid rgba(139,92,246,.15)", color: "#a78bfa" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          {availableCredits} video{availableCredits !== 1 ? "s" : ""} remaining
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">What video should we create?</h1>
        <p className="text-[15px] text-white/45">Enter your idea below. Our AI handles everything else.</p>
      </div>

      {/* ═══ MAIN TOPIC — BIG SEARCH BAR ═══ */}
      <div className="a0 mb-8">
        <div className="relative">
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-violet-400/60">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3l1.5 3.2 3.5.5-2.5 2.5.6 3.5L12 11l-3.1 1.7.6-3.5L7 6.7l3.5-.5L12 3z" fill="currentColor" opacity="0.7"/></svg>
          </div>
          <input
            className="w-full pl-14 pr-5 py-5 rounded-2xl text-[17px] font-medium text-white placeholder-white/20 outline-none transition-all duration-300"
            style={{
              background: "rgba(14,14,20,.8)",
              border: topic ? "1px solid rgba(139,92,246,.3)" : "1px solid rgba(255,255,255,.06)",
              boxShadow: topic ? "0 0 40px -8px rgba(139,92,246,.15), inset 0 0 0 1px rgba(139,92,246,.1)" : "0 0 0 0 transparent",
            }}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Why Most Millionaires Wake Up at 5AM"
          />
        </div>
      </div>

      {/* ═══ TWO-COLUMN: DETAILS + VOICE ═══ */}
      <div className="grid grid-cols-5 gap-5 mb-8 a1">
        {/* LEFT: Details (3 cols) */}
        <div className="col-span-3 glass-card p-5">
          <h3 className="text-[13px] font-bold text-white/80 uppercase tracking-wider mb-4">Video Details</h3>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-[11px] font-semibold text-white/60 mb-1.5">Channel Niche <span className="text-red-400">*</span></label>
              <input className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 placeholder-white/20 outline-none transition-all" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} value={niche} onChange={(e) => setNiche(e.target.value)} placeholder="Finance for millennials" />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-white/60 mb-1.5">Tone <span className="text-red-400">*</span></label>
              <select className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 outline-none appearance-none cursor-pointer transition-all" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="" style={{ background: "#111118" }}>Select...</option>
                {TONES.map(t => <option key={t} value={t} style={{ background: "#111118" }}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Length */}
          <div className="mb-4">
            <label className="block text-[11px] font-semibold text-white/60 mb-2">Length</label>
            <div className="flex gap-2">
              {lengths.map(l => (
                <button key={l.n} onClick={() => setCredits(l.n)} className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold transition-all duration-200 cursor-pointer" style={credits === l.n ? { background: "rgba(139,92,246,.12)", border: "1px solid rgba(139,92,246,.3)", color: "#a78bfa", boxShadow: "0 0 12px -3px rgba(139,92,246,.15)" } : { background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.06)", color: "rgba(255,255,255,.55)" }}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced toggle */}
          <button onClick={() => setShowAdvanced(!showAdvanced)} className="text-[12px] font-medium text-violet-400/70 hover:text-violet-400 transition-colors cursor-pointer bg-transparent border-none flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={`transition-transform duration-200 ${showAdvanced ? "rotate-90" : ""}`}><path d="M3 1l4 4-4 4"/></svg>
            {showAdvanced ? "Hide" : "Show"} advanced options
          </button>

          {showAdvanced && (
            <div className="mt-4 pt-4 space-y-4" style={{ borderTop: "1px solid rgba(255,255,255,.04)" }}>
              <div>
                <label className="block text-[11px] font-semibold text-white/60 mb-1.5">Key Points <span className="text-white/30 font-normal">(optional)</span></label>
                <textarea className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 placeholder-white/20 outline-none transition-all min-h-[64px] resize-y" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} value={keyPoints} onChange={(e) => setKeyPoints(e.target.value)} placeholder="Specific facts or angles..." />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-white/60 mb-1.5">Call to Action <span className="text-white/30 font-normal">(optional)</span></label>
                <input className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 placeholder-white/20 outline-none transition-all" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} value={ctaText} onChange={(e) => setCtaText(e.target.value)} placeholder="Subscribe and hit the bell" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-white/60 mb-1.5">Visual Theme <span className="text-white/30 font-normal">(optional)</span></label>
                <select className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 outline-none appearance-none cursor-pointer transition-all" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} value={backgroundTheme} onChange={(e) => setBackgroundTheme(e.target.value)}>
                  {BACKGROUND_THEMES.map(t => <option key={t.value} value={t.value} style={{ background: "#111118" }}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <label className="text-[11px] font-semibold text-white/60">Use own script</label>
                  <button onClick={() => setUseOwnScript(!useOwnScript)} className={"relative w-9 h-5 rounded-full transition-colors cursor-pointer " + (useOwnScript ? "bg-violet-500" : "bg-white/[0.1]")}>
                    <div className={"absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform " + (useOwnScript ? "translate-x-[18px]" : "translate-x-0.5")} />
                  </button>
                </div>
                {useOwnScript && (
                  <div>
                    <textarea className={"w-full px-3 py-2.5 rounded-lg text-[12px] text-white/90 placeholder-white/20 outline-none transition-all min-h-[100px] resize-y font-mono " + (scriptOverLimit ? "border-red-500/40" : "")} style={{ background: "rgba(255,255,255,.03)", border: `1px solid ${scriptOverLimit ? "rgba(239,68,68,.3)" : "rgba(255,255,255,.06)"}` }} value={customScript} onChange={(e) => setCustomScript(e.target.value)} placeholder="Paste script..." />
                    <div className="mt-1.5 flex justify-between text-[11px] text-white/40">
                      <span>{scriptWords} words | {scriptLength}/{maxChars} chars{estMinutes > 0 ? ` | ~${estMinutes} min` : ""}</span>
                      <span className={scriptOverLimit ? "text-red-400" : ""}>{credits} video{credits > 1 ? "s" : ""} max</span>
                    </div>
                    {scriptOverLimit && <p className="text-[11px] text-red-400 mt-1">{requiredCredits <= availableCredits ? `Auto-uses ${requiredCredits} videos.` : "Script too long. Shorten it."}</p>}
                    <div className="h-1 rounded-full bg-white/[0.03] overflow-hidden mt-1.5">
                      <div className={"h-full rounded-full transition-all " + (scriptOverLimit ? "bg-red-500" : charPct > 80 ? "bg-amber-500" : "bg-violet-500")} style={{ width: Math.min(charPct, 100) + "%" }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Voice selection (2 cols) */}
        <div className="col-span-2 glass-card p-5">
          <h3 className="text-[13px] font-bold text-white/80 uppercase tracking-wider mb-1">Narrator</h3>
          <p className="text-[11px] text-white/40 mb-4">Tap to select, click play to preview</p>

          {/* Selected voice preview */}
          {selectedVoice && (
            <div className="mb-4 p-3 rounded-lg" style={{ background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.15)" }}>
              <div className="text-[12px] font-bold text-violet-400">{selectedVoice.name}</div>
              <div className="text-[11px] text-white/50 mt-0.5">{selectedVoice.desc}</div>
            </div>
          )}

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
            {/* Male */}
            <div className="text-[10px] font-bold text-white/45 uppercase tracking-wider">Male</div>
            <div className="grid grid-cols-2 gap-1.5">
              {maleVoices.map(v => {
                const playing = playingVoice === v.id;
                const sel = voice === v.id;
                return (
                  <button key={v.id} onClick={() => setVoice(voice === v.id ? "" : v.id)} className="relative px-2.5 py-2 rounded-lg text-left transition-all duration-200 cursor-pointer" style={sel ? { background: "rgba(139,92,246,.1)", border: "1px solid rgba(139,92,246,.4)", boxShadow: "0 0 15px -4px rgba(139,92,246,.2)" } : { background: "rgba(255,255,255,.015)", border: "1px solid rgba(255,255,255,.05)" }}>
                    <div className="flex items-center justify-between">
                      <span className={"text-[11px] font-semibold truncate " + (sel ? "text-violet-400" : "text-white/70")}>{v.name}</span>
                      {VOICE_SAMPLES[v.id] && (
                        <span onClick={(e) => playVoiceSample(v.id, e)} className={"flex items-center justify-center w-4 h-4 rounded-full shrink-0 cursor-pointer transition-all ml-1 " + (playing ? "bg-violet-500 text-white" : "bg-white/[0.06] text-white/40 hover:bg-white/[0.1]")}>
                          {playing ? <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> : <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                        </span>
                      )}
                    </div>
                    {playing && <div className="absolute bottom-0 left-1.5 right-1.5 h-[2px] rounded-full bg-violet-500" style={{ boxShadow: "0 0 6px rgba(139,92,246,.5)" }} />}
                  </button>
                );
              })}
            </div>

            {/* Female */}
            <div className="text-[10px] font-bold text-white/45 uppercase tracking-wider pt-1">Female</div>
            <div className="grid grid-cols-2 gap-1.5">
              {femaleVoices.map(v => {
                const playing = playingVoice === v.id;
                const sel = voice === v.id;
                return (
                  <button key={v.id} onClick={() => setVoice(voice === v.id ? "" : v.id)} className="relative px-2.5 py-2 rounded-lg text-left transition-all duration-200 cursor-pointer" style={sel ? { background: "rgba(139,92,246,.1)", border: "1px solid rgba(139,92,246,.4)", boxShadow: "0 0 15px -4px rgba(139,92,246,.2)" } : { background: "rgba(255,255,255,.015)", border: "1px solid rgba(255,255,255,.05)" }}>
                    <div className="flex items-center justify-between">
                      <span className={"text-[11px] font-semibold truncate " + (sel ? "text-violet-400" : "text-white/70")}>{v.name}</span>
                      {VOICE_SAMPLES[v.id] && (
                        <span onClick={(e) => playVoiceSample(v.id, e)} className={"flex items-center justify-center w-4 h-4 rounded-full shrink-0 cursor-pointer transition-all ml-1 " + (playing ? "bg-violet-500 text-white" : "bg-white/[0.06] text-white/40 hover:bg-white/[0.1]")}>
                          {playing ? <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> : <svg width="6" height="6" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                        </span>
                      )}
                    </div>
                    {playing && <div className="absolute bottom-0 left-1.5 right-1.5 h-[2px] rounded-full bg-violet-500" style={{ boxShadow: "0 0 6px rgba(139,92,246,.5)" }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {!voice && <p className="text-[11px] text-amber-400/70 mt-3">Select a narrator to continue</p>}
        </div>
      </div>

      {/* ═══ GENERATE BUTTON ═══ */}
      <div className="a2">
        {error && (
          <div className="mb-4 flex items-start gap-3 p-3.5 rounded-lg" style={{ background: "rgba(239,68,68,.06)", border: "1px solid rgba(239,68,68,.15)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <span className="text-[13px] text-red-400">{error}</span>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || !voice || !topic || !niche || !tone || (useOwnScript && scriptOverLimit && requiredCredits > availableCredits)}
          className="w-full py-4.5 rounded-xl text-[15px] font-bold text-white transition-all duration-300 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
          style={{
            padding: "18px",
            background: loading ? "rgba(139,92,246,.3)" : "linear-gradient(135deg, #7C3AED, #6D28D9, #5B21B6)",
            boxShadow: loading ? "none" : "0 0 40px -8px rgba(139,92,246,.35), 0 0 0 1px rgba(139,92,246,.25)",
            animation: !loading && voice && topic ? "cta-pulse 3s ease-in-out infinite" : "none",
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2.5">
              <svg className="animate-spin" width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="rgba(255,255,255,.3)" strokeWidth="2"/><path d="M9 2a7 7 0 0 1 7 7" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
              Creating your video...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2.5">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3l1.5 3.2 3.5.5-2.5 2.5.6 3.5L12 11l-3.1 1.7.6-3.5L7 6.7l3.5-.5L12 3z" fill="white" opacity="0.9"/></svg>
              Generate Video{eff > 1 ? ` (${eff} videos)` : ""}
            </span>
          )}
        </button>

        <p className="text-center text-[11px] text-white/30 mt-3">
          Studio-grade production powered by proprietary AI
        </p>
      </div>
    </div>
  );
}
