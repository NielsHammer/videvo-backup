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
  belle: "/voices/belle.mp3", casey_female: "/voices/casey-female.mp3",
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

// Unique character avatar per voice — each is a distinct cartoon character
const VOICE_AVATARS: Record<string, { bg: string; icon: (s: number) => React.ReactNode }> = {
  // Matt Par — crown king, gold (best performer)
  matt_par: { bg: "linear-gradient(135deg, #F59E0B, #B45309)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <path d="M7 11l3-5 4 3 4-3 3 5v7H7v-7z" fill="rgba(255,255,255,.85)" />
    <circle cx="11" cy="14" r="1" fill="#B45309" /><circle cx="17" cy="14" r="1" fill="#B45309" />
    <path d="M12 17q2 1.5 4 0" stroke="#B45309" strokeWidth=".8" fill="none" strokeLinecap="round" />
    <path d="M9 8l2-4 3 2.5 3-2.5 2 4" stroke="rgba(255,255,255,.9)" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg> },
  // Heisenberg — fedora hat, shades (authority)
  heisenberg: { bg: "linear-gradient(135deg, #1E3A5F, #0F172A)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <rect x="7" y="16" width="14" height="6" rx="3" fill="rgba(255,255,255,.8)" />
    <rect x="9" y="12" width="4" height="2.5" rx="1" fill="rgba(255,255,255,.7)" /><rect x="15" y="12" width="4" height="2.5" rx="1" fill="rgba(255,255,255,.7)" />
    <line x1="13" y1="13" x2="15" y2="13" stroke="rgba(255,255,255,.5)" strokeWidth=".7" />
    <path d="M12 19.5q2 1 4 0" stroke="#1E3A5F" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M5 11h18l-1-2H6l-1 2z" fill="rgba(255,255,255,.7)" /><rect x="6" y="8" width="16" height="3" rx="1" fill="rgba(255,255,255,.6)" />
  </svg> },
  // Charles — slick mic guy, violet (commercial energy)
  charles: { bg: "linear-gradient(135deg, #7C3AED, #4C1D95)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="6" fill="rgba(255,255,255,.8)" />
    <circle cx="12" cy="13" r=".9" fill="#4C1D95" /><circle cx="16" cy="13" r=".9" fill="#4C1D95" />
    <path d="M12 16q2 1.8 4 0" stroke="#4C1D95" strokeWidth=".8" fill="none" strokeLinecap="round" />
    <path d="M9 9q2-2 5-1" stroke="rgba(255,255,255,.6)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    <line x1="20" y1="17" x2="22" y2="22" stroke="rgba(255,255,255,.5)" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="22" cy="23" r="1.5" stroke="rgba(255,255,255,.5)" strokeWidth=".8" fill="none" />
  </svg> },
  // Frank — wise beard man (mentor)
  frank: { bg: "linear-gradient(135deg, #92400E, #451A03)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="12" r="5.5" fill="rgba(255,255,255,.8)" />
    <circle cx="12" cy="11" r=".8" fill="#451A03" /><circle cx="16" cy="11" r=".8" fill="#451A03" />
    <path d="M12 14q2 1 4 0" stroke="#451A03" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M10 16q1 5 4 5.5q3-.5 4-5.5" fill="rgba(255,255,255,.5)" />
    <line x1="11" y1="9.5" x2="13" y2="10.2" stroke="#451A03" strokeWidth=".6" strokeLinecap="round" />
    <line x1="17" y1="10.2" x2="15" y2="9.5" stroke="#451A03" strokeWidth=".6" strokeLinecap="round" />
  </svg> },
  // Archer — bow tie storyteller
  archer: { bg: "linear-gradient(135deg, #065F46, #022C22)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="13" r="5.5" fill="rgba(255,255,255,.8)" />
    <path d="M11.5 12q.5-1.5 1 0" stroke="#022C22" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M15.5 12q.5-1.5 1 0" stroke="#022C22" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M12.5 15q1.5 1 3 0" stroke="#022C22" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M11 19l3 1.5 3-1.5" fill="rgba(255,255,255,.6)" /><path d="M14 20.5v2" stroke="rgba(255,255,255,.4)" strokeWidth=".8" />
    <path d="M10 8q4-3 8 0" stroke="rgba(255,255,255,.5)" strokeWidth="1" fill="none" strokeLinecap="round" />
  </svg> },
  // Brian — headphones chill guy
  brian_nguyen: { bg: "linear-gradient(135deg, #0E7490, #0C4A6E)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="5" fill="rgba(255,255,255,.8)" />
    <line x1="11.5" y1="13.5" x2="13" y2="13.5" stroke="#0C4A6E" strokeWidth=".8" strokeLinecap="round" />
    <line x1="15" y1="13.5" x2="16.5" y2="13.5" stroke="#0C4A6E" strokeWidth=".8" strokeLinecap="round" />
    <path d="M12.5 16q1.5 1 3 0" stroke="#0C4A6E" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M8 11a6 6 0 0 1 12 0" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <rect x="6" y="11" width="3" height="4" rx="1" fill="rgba(255,255,255,.5)" />
    <rect x="19" y="11" width="3" height="4" rx="1" fill="rgba(255,255,255,.5)" />
  </svg> },
  // Drew — chef hat (food/travel)
  drew: { bg: "linear-gradient(135deg, #EA580C, #7C2D12)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="15" r="5" fill="rgba(255,255,255,.8)" />
    <circle cx="12" cy="14" r=".9" fill="#7C2D12" /><circle cx="16" cy="14" r=".9" fill="#7C2D12" />
    <path d="M11.5 17q2.5 2 5 0" stroke="#7C2D12" strokeWidth=".8" fill="none" strokeLinecap="round" />
    <ellipse cx="14" cy="8" rx="4" ry="3" fill="rgba(255,255,255,.6)" />
    <rect x="10" y="10" width="8" height="1.5" rx=".5" fill="rgba(255,255,255,.5)" />
  </svg> },
  // Aaron — robot/circuit (tech AI)
  aaron: { bg: "linear-gradient(135deg, #2563EB, #1E3A8A)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <rect x="9" y="10" width="10" height="9" rx="2" fill="rgba(255,255,255,.8)" />
    <rect x="11" y="12.5" width="2" height="2" rx=".5" fill="#1E3A8A" /><rect x="15" y="12.5" width="2" height="2" rx=".5" fill="#1E3A8A" />
    <line x1="12" y1="17" x2="16" y2="17" stroke="#1E3A8A" strokeWidth=".8" strokeLinecap="round" />
    <line x1="14" y1="7" x2="14" y2="10" stroke="rgba(255,255,255,.5)" strokeWidth=".8" /><circle cx="14" cy="6.5" r="1" fill="rgba(255,255,255,.5)" />
    <rect x="7" y="13" width="2" height="3" rx=".5" fill="rgba(255,255,255,.4)" />
    <rect x="19" y="13" width="2" height="3" rx=".5" fill="rgba(255,255,255,.4)" />
  </svg> },
  // Daniel — glasses teacher
  daniel: { bg: "linear-gradient(135deg, #0891B2, #164E63)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="5.5" fill="rgba(255,255,255,.8)" />
    <circle cx="11.5" cy="13" r="2" stroke="#164E63" strokeWidth=".8" fill="none" /><circle cx="16.5" cy="13" r="2" stroke="#164E63" strokeWidth=".8" fill="none" />
    <line x1="13.5" y1="13" x2="14.5" y2="13" stroke="#164E63" strokeWidth=".6" />
    <circle cx="11.5" cy="13" r=".6" fill="#164E63" /><circle cx="16.5" cy="13" r=".6" fill="#164E63" />
    <path d="M12.5 16.5q1.5 .8 3 0" stroke="#164E63" strokeWidth=".6" fill="none" strokeLinecap="round" />
  </svg> },
  // Carter — bandana tough guy
  carters_edge: { bg: "linear-gradient(135deg, #991B1B, #450A0A)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="5.5" fill="rgba(255,255,255,.8)" />
    <line x1="10.5" y1="11" x2="12.5" y2="12.5" stroke="#450A0A" strokeWidth=".8" strokeLinecap="round" />
    <line x1="17.5" y1="11" x2="15.5" y2="12.5" stroke="#450A0A" strokeWidth=".8" strokeLinecap="round" />
    <circle cx="12" cy="13.5" r=".8" fill="#450A0A" /><circle cx="16" cy="13.5" r=".8" fill="#450A0A" />
    <line x1="12" y1="16.5" x2="16" y2="16.5" stroke="#450A0A" strokeWidth=".9" strokeLinecap="round" />
    <path d="M8 10.5h12l-.5-1.5H8.5l-.5 1.5z" fill="rgba(255,255,255,.55)" />
  </svg> },
  // Casey — retro mic DJ
  casey: { bg: "linear-gradient(135deg, #DC2626, #7F1D1D)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="13" r="5" fill="rgba(255,255,255,.8)" />
    <circle cx="12" cy="12" r=".8" fill="#7F1D1D" /><circle cx="16" cy="12" r=".8" fill="#7F1D1D" />
    <path d="M11.5 15q2.5 2.5 5 0" stroke="#7F1D1D" strokeWidth=".8" fill="none" strokeLinecap="round" />
    <rect x="8" y="7" width="5" height="3" rx="1" fill="rgba(255,255,255,.5)" />
    <rect x="15" y="7" width="5" height="3" rx="1" fill="rgba(255,255,255,.5)" />
  </svg> },
  // Australian — outback hat
  australian: { bg: "linear-gradient(135deg, #059669, #064E3B)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="15" r="5" fill="rgba(255,255,255,.8)" />
    <line x1="11.5" y1="14.5" x2="13" y2="14.5" stroke="#064E3B" strokeWidth=".7" strokeLinecap="round" />
    <line x1="15" y1="14.5" x2="16.5" y2="14.5" stroke="#064E3B" strokeWidth=".7" strokeLinecap="round" />
    <path d="M12.5 17q1.5 .8 3 0" stroke="#064E3B" strokeWidth=".6" fill="none" strokeLinecap="round" />
    <path d="M6 11h16l-2-1H8l-2 1z" fill="rgba(255,255,255,.5)" />
    <path d="M9 10q5-4 10 0" fill="rgba(255,255,255,.55)" />
  </svg> },
  // Frederick — monocle + mustache (British)
  frederick: { bg: "linear-gradient(135deg, #4338CA, #312E81)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="5.5" fill="rgba(255,255,255,.8)" />
    <circle cx="16" cy="12.5" r="2" stroke="#312E81" strokeWidth=".8" fill="none" />
    <line x1="18" y1="12" x2="20" y2="10" stroke="#312E81" strokeWidth=".6" strokeLinecap="round" />
    <circle cx="11.5" cy="12.5" r=".7" fill="#312E81" />
    <path d="M11 16q1.5.5 3 0q1.5-.5 3 0" stroke="#312E81" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M10 8q4-2 8 0" stroke="rgba(255,255,255,.4)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
  </svg> },
  // Ray — hoodie creepy (horror)
  ray: { bg: "linear-gradient(135deg, #374151, #111827)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <path d="M8 10q6-4 12 0v10q-6 3-12 0v-10z" fill="rgba(255,255,255,.6)" />
    <circle cx="11.5" cy="14" r="1.5" fill="rgba(255,255,255,.9)" /><circle cx="16.5" cy="14" r="1.5" fill="rgba(255,255,255,.9)" />
    <circle cx="11.5" cy="14" r=".5" fill="#111827" /><circle cx="16.5" cy="14" r=".5" fill="#111827" />
    <path d="M12.5 18q1.5-.8 3 0" stroke="rgba(255,255,255,.7)" strokeWidth=".6" fill="none" strokeLinecap="round" />
  </svg> },
  // Christina — sparkle star energy
  christina: { bg: "linear-gradient(135deg, #DB2777, #831843)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="5" fill="rgba(255,255,255,.8)" />
    <path d="M11 12.5q.5-1.5 1.5 0" stroke="#831843" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M15.5 12.5q.5-1.5 1.5 0" stroke="#831843" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M11.5 16q2.5 2 5 0" stroke="#831843" strokeWidth=".8" fill="none" strokeLinecap="round" />
    <path d="M7 8l1 2-2 .5 2 .5-1 2 1.5-1.5 1 2 .5-2 2 1-1.5-1.5z" fill="rgba(255,255,255,.5)" />
    <path d="M20 7l.7 1.3-1.3.3 1.3.4-.7 1.3 1-1 .7 1.3.3-1.3 1.3.7-1-1z" fill="rgba(255,255,255,.4)" />
  </svg> },
  // Tanya — star sunglasses (entertainment)
  tanya: { bg: "linear-gradient(135deg, #E11D48, #881337)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="5" fill="rgba(255,255,255,.8)" />
    <path d="M9 12.5h4l-2-2z" fill="#881337" /><path d="M15 12.5h4l-2-2z" fill="#881337" />
    <path d="M12 16.5q2 1.5 4 0" stroke="#881337" strokeWidth=".8" fill="none" strokeLinecap="round" />
    <path d="M10 8q1-1.5 4-1q3-.5 4 1" stroke="rgba(255,255,255,.45)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
  </svg> },
  // Belle — flower crown (warm/wellness)
  belle: { bg: "linear-gradient(135deg, #D946EF, #701A75)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="15" r="5" fill="rgba(255,255,255,.8)" />
    <circle cx="12.5" cy="14" r=".7" fill="#701A75" /><circle cx="15.5" cy="14" r=".7" fill="#701A75" />
    <path d="M12.5 17q1.5 1 3 0" stroke="#701A75" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <circle cx="10" cy="9" r="1.5" fill="rgba(255,255,255,.45)" /><circle cx="14" cy="8" r="1.5" fill="rgba(255,255,255,.5)" /><circle cx="18" cy="9" r="1.5" fill="rgba(255,255,255,.45)" />
    <circle cx="12" cy="8.5" r="1" fill="rgba(255,255,255,.35)" /><circle cx="16" cy="8.5" r="1" fill="rgba(255,255,255,.35)" />
  </svg> },
  // Casey Female — target/precision (clean & crisp)
  casey_female: { bg: "linear-gradient(135deg, #6366F1, #3730A3)", icon: (s) => <svg width={s} height={s} viewBox="0 0 28 28" fill="none">
    <circle cx="14" cy="14" r="5" fill="rgba(255,255,255,.8)" />
    <circle cx="12" cy="13" r=".7" fill="#3730A3" /><circle cx="16" cy="13" r=".7" fill="#3730A3" />
    <path d="M12 16q2 1.2 4 0" stroke="#3730A3" strokeWidth=".7" fill="none" strokeLinecap="round" />
    <path d="M9 9q2-1 5-1q3 0 5 1" stroke="rgba(255,255,255,.5)" strokeWidth="1" fill="none" strokeLinecap="round" />
    <circle cx="20" cy="8" r="2.5" stroke="rgba(255,255,255,.4)" strokeWidth=".7" fill="none" /><circle cx="20" cy="8" r="1" stroke="rgba(255,255,255,.35)" strokeWidth=".5" fill="none" /><circle cx="20" cy="8" r=".3" fill="rgba(255,255,255,.5)" />
  </svg> },
};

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
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const topicRef = useRef<HTMLInputElement | null>(null);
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
    const m = new Set<string>();
    if (!topic) m.add("topic");
    if (!niche) m.add("niche");
    if (!tone) m.add("tone");
    if (!voice) m.add("voice");
    if (m.size > 0) {
      setMissing(m);
      setTimeout(() => setMissing(new Set()), 2500);
      if (m.has("topic") && topicRef.current) { topicRef.current.focus(); topicRef.current.scrollIntoView({ behavior: "smooth", block: "center" }); }
      return;
    }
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

  if (submitted) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md relative">
        {/* Confetti particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                left: `${15 + Math.random() * 70}%`,
                top: `${10 + Math.random() * 30}%`,
                background: ["#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#60a5fa", "#fb923c"][i % 6],
                animation: `confetti-fall ${1.5 + Math.random() * 1.5}s ease-out ${i * 0.1}s both`,
              }}
            />
          ))}
        </div>

        {/* Star burst behind icon */}
        <div className="relative mx-auto mb-6 w-24 h-24">
          <div className="absolute inset-0 rounded-full" style={{ animation: "star-burst 1.2s ease-out both", background: "radial-gradient(circle, rgba(139,92,246,.3), transparent 70%)" }} />
          <div className="absolute inset-0 rounded-full" style={{ animation: "star-burst 1.5s ease-out .2s both", background: "radial-gradient(circle, rgba(52,211,153,.2), transparent 70%)" }} />
          <div
            className="absolute inset-2 rounded-2xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, rgba(16,185,129,.2), rgba(139,92,246,.15))", border: "1px solid rgba(16,185,129,.25)", animation: "reward-pop .6s cubic-bezier(.16,1,.3,1) .1s both" }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white mb-2" style={{ animation: "reward-pop .5s cubic-bezier(.16,1,.3,1) .3s both" }}>Your video is being created!</h2>
        <p className="text-[14px] text-white/55 mb-8 leading-relaxed" style={{ animation: "reward-pop .5s cubic-bezier(.16,1,.3,1) .4s both" }}>Our AI engine is writing the script, generating voiceover, creating visuals, and assembling your video. This typically takes 8-15 minutes.</p>
        <button onClick={() => router.push("/dashboard")} className="px-8 py-3 rounded-xl text-[14px] font-semibold text-white transition-all cursor-pointer" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)", boxShadow: "0 0 20px -4px rgba(139,92,246,.3)", animation: "reward-pop .5s cubic-bezier(.16,1,.3,1) .5s both" }}>Back to Dashboard</button>
      </div>
    </div>
  );

  if (availableCredits !== null && availableCredits === 0) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md a0">
        <div className="mx-auto mb-5 w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.15)" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h2 className="text-xl font-bold text-white mb-1.5">No Videos Available</h2>
        <p className="text-sm text-white/55 mb-6">Get a plan or earn free videos with a strategy call.</p>
        <div className="flex gap-3 justify-center mb-8">
          <Link href="/pricing" className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white no-underline transition-all" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>View Plans</Link>
          <button onClick={() => router.push("/dashboard")} className="px-5 py-2.5 rounded-lg text-sm font-medium text-white/60 border border-white/[0.08] hover:border-white/[0.12] transition-colors cursor-pointer">Back</button>
        </div>

        {/* Strategy call CTA */}
        <div className="rounded-xl p-5 text-left" style={{ background: "linear-gradient(135deg, rgba(245,158,11,.08), rgba(245,158,11,.03))", border: "1px solid rgba(245,158,11,.2)" }}>
          <div className="flex items-center gap-3">
            <div className="shrink-0 w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "rgba(245,158,11,.15)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M20 12v10H4V12" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
                <path d="M2 7h20v5H2z" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
                <path d="M12 22V7" stroke="#FBBF24" strokeWidth="2" />
                <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" stroke="#FBBF24" strokeWidth="2" />
                <path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" stroke="#FBBF24" strokeWidth="2" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-[14px] font-bold text-white">Get 2 free videos</p>
              <p className="text-[12px] text-white/50">Book a free 30-min strategy call. Show up and we&apos;ll credit 2 videos to your account.</p>
            </div>
            <Link href="/dashboard/call" className="shrink-0 px-4 py-2 rounded-lg text-[12px] font-bold text-black no-underline" style={{ background: "linear-gradient(135deg, #F59E0B, #FBBF24)" }}>
              Book call
            </Link>
          </div>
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

  return (
    <div>
      {/* ═══ HEADER ═══ */}
      <div className="text-center mb-10 a0">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5 text-[12px] font-semibold" style={{ background: "rgba(139,92,246,.1)", border: "1px solid rgba(139,92,246,.15)", color: "#a78bfa" }}>
          <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
          {availableCredits} video{availableCredits !== 1 ? "s" : ""} remaining
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">What video should we create?</h1>
        <p className="text-[15px] text-white/45">Describe your video, pick a voice, and let our AI do the rest.</p>
      </div>

      {/* ═══ TOPIC — HERO INPUT ═══ */}
      <div className="a0 mb-6 max-w-[700px] mx-auto">
        <label className="block text-[12px] font-bold text-white/50 mb-2 ml-1">
          Video Title <span className="text-red-400">*</span>
          <span className="text-white/25 font-medium ml-1">— What should your video be about?</span>
        </label>
        <div className={`relative ${missing.has("topic") ? "field-shake" : ""}`}>
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-violet-400/50">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 3l1.5 3.2 3.5.5-2.5 2.5.6 3.5L12 11l-3.1 1.7.6-3.5L7 6.7l3.5-.5L12 3z" fill="currentColor" opacity="0.7"/></svg>
          </div>
          <input
            ref={topicRef}
            className="w-full pl-14 pr-5 py-5 rounded-2xl text-[17px] font-medium text-white placeholder-white/25 outline-none transition-all duration-300"
            style={{
              background: "rgba(14,14,20,.8)",
              border: missing.has("topic") ? "1px solid rgba(239,68,68,.5)" : topic ? "1px solid rgba(139,92,246,.3)" : "1px solid rgba(255,255,255,.06)",
              boxShadow: missing.has("topic") ? "0 0 30px -8px rgba(239,68,68,.2)" : topic ? "0 0 40px -8px rgba(139,92,246,.12)" : "none",
            }}
            value={topic}
            onChange={(e) => { setTopic(e.target.value); setMissing(prev => { const n = new Set(prev); n.delete("topic"); return n; }); }}
            placeholder="Enter your video title — e.g. Why Most Millionaires Wake Up at 5AM"
          />
          {missing.has("topic") && (
            <p className="absolute -bottom-5 left-2 text-[11px] font-semibold text-red-400">Please enter a video title</p>
          )}
        </div>
      </div>

      {/* ═══ DETAILS ROW ═══ */}
      <div className="a1 glass-card p-5 mb-6 max-w-[700px] mx-auto">
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className={missing.has("niche") ? "field-shake" : ""}>
            <label className={`block text-[11px] font-semibold mb-1.5 ${missing.has("niche") ? "text-red-400" : "text-white/60"}`}>Channel Niche <span className="text-red-400">*</span></label>
            <input className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 placeholder-white/20 outline-none transition-all" style={{ background: "rgba(255,255,255,.03)", border: missing.has("niche") ? "1px solid rgba(239,68,68,.4)" : "1px solid rgba(255,255,255,.06)" }} value={niche} onChange={(e) => { setNiche(e.target.value); setMissing(prev => { const n = new Set(prev); n.delete("niche"); return n; }); }} placeholder="Finance for millennials" />
          </div>
          <div className={missing.has("tone") ? "field-shake" : ""}>
            <label className={`block text-[11px] font-semibold mb-1.5 ${missing.has("tone") ? "text-red-400" : "text-white/60"}`}>Tone <span className="text-red-400">*</span></label>
            <select className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 outline-none appearance-none cursor-pointer transition-all" style={{ background: "rgba(255,255,255,.03)", border: missing.has("tone") ? "1px solid rgba(239,68,68,.4)" : "1px solid rgba(255,255,255,.06)" }} value={tone} onChange={(e) => { setTone(e.target.value); setMissing(prev => { const n = new Set(prev); n.delete("tone"); return n; }); }}>
              <option value="" style={{ background: "#111118" }}>Select...</option>
              {TONES.map(t => <option key={t} value={t} style={{ background: "#111118" }}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-white/60 mb-1.5">Length</label>
            <div className="flex gap-2">
              {lengths.map(l => (
                <button key={l.n} onClick={() => setCredits(l.n)} className="flex-1 py-2.5 rounded-lg text-[13px] font-semibold transition-all duration-200 cursor-pointer" style={credits === l.n ? { background: "rgba(139,92,246,.12)", border: "1px solid rgba(139,92,246,.3)", color: "#a78bfa" } : { background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.06)", color: "rgba(255,255,255,.55)" }}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Advanced toggle */}
        <button onClick={() => setShowAdvanced(!showAdvanced)} className="text-[12px] font-medium text-white/50 hover:text-white/70 transition-colors cursor-pointer bg-transparent border-none flex items-center gap-1.5">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={`transition-transform duration-200 ${showAdvanced ? "rotate-90" : ""}`}><path d="M3 1l4 4-4 4"/></svg>
          {showAdvanced ? "Hide options" : "Add talking points, CTA, visual theme, or your own script"}
          {!showAdvanced && <span className="text-violet-400/60 ml-0.5">(recommended)</span>}
        </button>

        {showAdvanced && (
          <div className="mt-4 pt-4 grid grid-cols-2 gap-3" style={{ borderTop: "1px solid rgba(255,255,255,.04)" }}>
            <div>
              <label className="block text-[11px] font-semibold text-white/60 mb-1.5">Key Points <span className="text-white/30 font-normal">(optional)</span></label>
              <textarea className="w-full px-3 py-2.5 rounded-lg text-[13px] text-white/90 placeholder-white/20 outline-none transition-all min-h-[64px] resize-y" style={{ background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.06)" }} value={keyPoints} onChange={(e) => setKeyPoints(e.target.value)} placeholder="Specific facts or angles..." />
            </div>
            <div className="space-y-3">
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
            </div>
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-2">
                <label className="text-[11px] font-semibold text-white/60">Use own script</label>
                <button onClick={() => setUseOwnScript(!useOwnScript)} className={"relative w-9 h-5 rounded-full transition-colors cursor-pointer " + (useOwnScript ? "bg-violet-500" : "bg-white/[0.1]")}>
                  <div className={"absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform " + (useOwnScript ? "translate-x-[18px]" : "translate-x-0.5")} />
                </button>
              </div>
              {useOwnScript && (
                <div>
                  <textarea className={"w-full px-3 py-2.5 rounded-lg text-[12px] text-white/90 placeholder-white/20 outline-none transition-all min-h-[100px] resize-y font-mono"} style={{ background: "rgba(255,255,255,.03)", border: `1px solid ${scriptOverLimit ? "rgba(239,68,68,.3)" : "rgba(255,255,255,.06)"}` }} value={customScript} onChange={(e) => setCustomScript(e.target.value)} placeholder="Paste script..." />
                  <div className="mt-1.5 flex justify-between text-[11px] text-white/40">
                    <span>{scriptWords} words | {scriptLength}/{maxChars} chars{estMinutes > 0 ? ` | ~${estMinutes} min` : ""}</span>
                    <span className={scriptOverLimit ? "text-red-400" : ""}>{credits} video{credits > 1 ? "s" : ""} max</span>
                  </div>
                  {scriptOverLimit && <p className="text-[11px] text-red-400 mt-1">{requiredCredits <= availableCredits ? `Auto-uses ${requiredCredits} videos.` : "Script too long."}</p>}
                  <div className="h-1 rounded-full bg-white/[0.03] overflow-hidden mt-1.5">
                    <div className={"h-full rounded-full transition-all " + (scriptOverLimit ? "bg-red-500" : charPct > 80 ? "bg-amber-500" : "bg-violet-500")} style={{ width: Math.min(charPct, 100) + "%" }} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ═══ VOICE SELECTION ═══ */}
      <div className="a1 glass-card p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-[15px] font-bold text-white">Who should narrate your video?</h3>
            <p className="text-[12px] text-white/40 mt-0.5">Each voice has its own personality. Hit play to hear them.</p>
          </div>
          {voice && (() => {
            const sv = VOICES.find(v => v.id === voice);
            const av = VOICE_AVATARS[voice];
            return sv && av ? (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg" style={{ background: "rgba(139,92,246,.08)", border: "1px solid rgba(139,92,246,.15)" }}>
                <div className="w-5 h-5 rounded-full flex items-center justify-center overflow-hidden" style={{ background: av.bg }}>
                  {av.icon(20)}
                </div>
                <span className="text-[12px] font-semibold text-violet-400">{sv.name}</span>
              </div>
            ) : null;
          })()}
        </div>

        {/* Male narrators */}
        <div className={`text-[10px] font-bold uppercase tracking-wider mb-3 flex items-center gap-2 ${missing.has("voice") ? "text-red-400" : "text-white/50"}`}>
          <span>Male Narrators {missing.has("voice") && "— Please select a narrator"}</span>
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,.06)" }} />
        </div>
        <div className="grid grid-cols-4 gap-2.5 mb-5">
          {maleVoices.map(v => {
            const sel = voice === v.id;
            const playing = playingVoice === v.id;
            const av = VOICE_AVATARS[v.id];
            return (
              <button key={v.id} onClick={() => { setVoice(voice === v.id ? "" : v.id); setMissing(prev => { const n = new Set(prev); n.delete("voice"); return n; }); }} className={`voice-card group relative rounded-xl text-left transition-all duration-200 cursor-pointer overflow-hidden ${sel ? "selected" : ""}`} style={sel ? { background: "rgba(139,92,246,.06)", border: "2px solid rgba(139,92,246,.45)", boxShadow: "0 0 20px -4px rgba(139,92,246,.2)", padding: "9px" } : { background: "rgba(255,255,255,.015)", border: "1px solid rgba(255,255,255,.06)", padding: "10px" }}>
                <div className="flex items-center gap-2">
                  <div className="voice-avatar shrink-0 rounded-full flex items-center justify-center" style={{ width: 28, height: 28, background: av?.bg || "linear-gradient(135deg,#6B7280,#4B5563)" }}>
                    {av?.icon(28)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className={"text-[12px] font-semibold truncate " + (sel ? "text-violet-400" : "text-white/80 group-hover:text-white")}>{v.name}</span>
                      {v.id === "matt_par" && <span className="text-[8px] px-1 py-px rounded font-bold" style={{ background: "rgba(245,158,11,.12)", color: "#FBBF24", border: "1px solid rgba(245,158,11,.15)" }}>TOP</span>}
                    </div>
                    <div className="text-[10px] text-white/35 truncate">{v.style}</div>
                  </div>
                  <span onClick={(e) => playVoiceSample(v.id, e)} className={"flex items-center justify-center w-6 h-6 rounded-full shrink-0 cursor-pointer transition-all duration-200 " + (playing ? "bg-violet-500 text-white scale-110" : "bg-white/[0.04] text-white/25 hover:bg-white/[0.08] hover:text-white/55")}>
                    {playing ? <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> : <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                  </span>
                </div>
                {playing && <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: "linear-gradient(90deg, transparent, #8b5cf6, transparent)", boxShadow: "0 0 8px rgba(139,92,246,.5)" }} />}
              </button>
            );
          })}
        </div>

        {/* Female narrators */}
        <div className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span>Female Narrators</span>
          <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,.06)" }} />
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {femaleVoices.map(v => {
            const sel = voice === v.id;
            const playing = playingVoice === v.id;
            const av = VOICE_AVATARS[v.id];
            return (
              <button key={v.id} onClick={() => { setVoice(voice === v.id ? "" : v.id); setMissing(prev => { const n = new Set(prev); n.delete("voice"); return n; }); }} className={`voice-card group relative rounded-xl text-left transition-all duration-200 cursor-pointer overflow-hidden ${sel ? "selected" : ""}`} style={sel ? { background: "rgba(139,92,246,.06)", border: "2px solid rgba(139,92,246,.45)", boxShadow: "0 0 20px -4px rgba(139,92,246,.2)", padding: "9px" } : { background: "rgba(255,255,255,.015)", border: "1px solid rgba(255,255,255,.06)", padding: "10px" }}>
                <div className="flex items-center gap-2">
                  <div className="voice-avatar shrink-0 rounded-full flex items-center justify-center" style={{ width: 28, height: 28, background: av?.bg || "linear-gradient(135deg,#6B7280,#4B5563)" }}>
                    {av?.icon(28)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={"text-[12px] font-semibold truncate block " + (sel ? "text-violet-400" : "text-white/80 group-hover:text-white")}>{v.name}</span>
                    <div className="text-[10px] text-white/35 truncate">{v.style}</div>
                  </div>
                  <span onClick={(e) => playVoiceSample(v.id, e)} className={"flex items-center justify-center w-6 h-6 rounded-full shrink-0 cursor-pointer transition-all duration-200 " + (playing ? "bg-violet-500 text-white scale-110" : "bg-white/[0.04] text-white/25 hover:bg-white/[0.08] hover:text-white/55")}>
                    {playing ? <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg> : <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                  </span>
                </div>
                {playing && <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: "linear-gradient(90deg, transparent, #8b5cf6, transparent)", boxShadow: "0 0 8px rgba(139,92,246,.5)" }} />}
              </button>
            );
          })}
        </div>

        {!voice && <p className="text-[12px] text-amber-400/70 mt-5">Select a narrator to continue</p>}
      </div>

      {/* ═══ GENERATE ═══ */}
      <div className="a2 max-w-[700px] mx-auto">
        {error && (
          <div className="mb-4 flex items-start gap-3 p-3.5 rounded-lg" style={{ background: "rgba(239,68,68,.06)", border: "1px solid rgba(239,68,68,.15)" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            <span className="text-[13px] text-red-400">{error}</span>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full rounded-xl text-[15px] font-bold text-white transition-all duration-300 cursor-pointer disabled:cursor-not-allowed"
          style={{
            padding: "18px",
            background: loading ? "rgba(139,92,246,.3)" : "linear-gradient(135deg, #7C3AED, #6D28D9, #5B21B6)",
            boxShadow: loading ? "none" : "0 0 40px -8px rgba(139,92,246,.35), 0 0 0 1px rgba(139,92,246,.25)",
            opacity: loading ? 0.5 : (!topic || !niche || !tone || !voice) ? 0.7 : 1,
            animation: !loading && voice && topic && niche && tone ? "cta-pulse 3s ease-in-out infinite" : "none",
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
