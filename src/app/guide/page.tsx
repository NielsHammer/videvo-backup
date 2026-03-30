"use client";
import { useState } from "react";

// Mini UI components that mirror the real dashboard
const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    "In Queue": "bg-slate-800 text-slate-300 border border-slate-700",
    "In Production": "bg-blue-900/60 text-blue-300 border border-blue-700",
    "Action Required": "bg-violet-900/60 text-violet-300 border border-violet-500 animate-pulse",
    "Ready to Download": "bg-emerald-900/60 text-emerald-300 border border-emerald-700",
  };
  return (
    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${styles[status] || "bg-slate-800 text-slate-400"}`}>
      {status}
    </span>
  );
};

const MiniReviewBanner = () => (
  <div className="rounded-xl bg-gradient-to-r from-violet-900/80 to-purple-900/80 border border-violet-600/50 px-5 py-4 flex items-center justify-between gap-4 shadow-lg shadow-violet-900/20">
    <div className="flex items-center gap-3">
      <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
      <div>
        <p className="text-white text-sm font-semibold">Your video is ready for review</p>
        <p className="text-violet-300 text-xs mt-0.5">Why Most People Stay Broke — Finance · 10 mins</p>
      </div>
    </div>
    <button className="bg-white text-violet-900 text-xs font-bold px-4 py-2 rounded-lg whitespace-nowrap hover:bg-violet-100 transition-colors">
      Review Now →
    </button>
  </div>
);

const MiniVideoRow = ({ title, status, niche, date }: { title: string; status: string; niche: string; date: string }) => (
  <div className="flex items-center gap-4 px-4 py-3 rounded-lg bg-slate-800/40 border border-slate-700/30 hover:bg-slate-800/70 transition-colors">
    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center flex-shrink-0">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-white text-sm font-semibold truncate">{title}</p>
      <p className="text-slate-400 text-xs">{niche} · {date}</p>
    </div>
    <StatusBadge status={status} />
  </div>
);

const MiniOrderForm = () => {
  const [selectedVoice, setSelectedVoice] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Video Topic *</label>
        <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white text-sm">Why Most People Stay Broke</div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Tone *</label>
          <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white text-sm flex items-center justify-between">
            <span>Engaging</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-400"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Video Length *</label>
          <div className="flex gap-1.5">
            {[1,2,3].map(n => (
              <div key={n} className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold cursor-pointer transition-all ${n === 1 ? "bg-violet-600 text-white" : "bg-slate-800 border border-slate-700 text-slate-400"}`}>{n}</div>
            ))}
            <div className="text-slate-500 text-xs self-center">…</div>
          </div>
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">Choose Narrator *</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: "Heisenberg", desc: "Finance, Business" },
            { name: "Frederick", desc: "Documentary" },
            { name: "Cedric", desc: "Horror, Mystery" },
            { name: "Aaron", desc: "Tech, Science" },
          ].map(v => (
            <div
              key={v.name}
              onClick={() => setSelectedVoice(v.name)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer transition-all border ${
                selectedVoice === v.name
                  ? "bg-violet-600/20 border-violet-500 text-white"
                  : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-500"
              }`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${selectedVoice === v.name ? "bg-violet-600" : "bg-slate-700"}`}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
              </div>
              <div>
                <p className="text-xs font-semibold">{v.name}</p>
                <p className="text-xs text-slate-500">{v.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <button className={`w-full py-3 rounded-xl text-sm font-bold transition-all ${selectedVoice ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:opacity-90 shadow-lg shadow-violet-900/30" : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"}`}>
        {selectedVoice ? "Submit Order (1 credit)" : "Select a narrator to continue"}
      </button>
    </div>
  );
};

const MiniReviewPanel = () => {
  const [state, setState] = useState<"idle"|"approved"|"revision">("idle");
  const [revisionText, setRevisionText] = useState("");
  return (
    <div className="space-y-4">
      <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
        <div className="relative aspect-video bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 to-blue-900/20" />
          <div className="relative text-center">
            <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-2 cursor-pointer hover:bg-white/20 transition-colors">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <p className="text-white/60 text-xs">Click to watch your video</p>
          </div>
          <div className="absolute top-3 left-3 bg-black/60 rounded-md px-2 py-1 text-white/80 text-xs font-mono">10:24</div>
        </div>
        <div className="px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-white text-sm font-semibold">Why Most People Stay Broke</p>
            <p className="text-slate-400 text-xs">Finance · Heisenberg · Ready for review</p>
          </div>
        </div>
      </div>
      {state === "idle" && (
        <div className="flex gap-3">
          <button onClick={() => setState("approved")} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            Approve
          </button>
          <button onClick={() => setState("revision")} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl text-sm transition-all border border-slate-600">
            Request Revision
          </button>
        </div>
      )}
      {state === "approved" && (
        <div className="bg-emerald-900/30 border border-emerald-700/50 rounded-xl px-4 py-4 text-center">
          <div className="text-2xl mb-1">✅</div>
          <p className="text-emerald-300 font-semibold text-sm">Video approved!</p>
          <p className="text-emerald-400/70 text-xs mt-1">Your download links are now ready.</p>
        </div>
      )}
      {state === "revision" && (
        <div className="space-y-3">
          <textarea
            value={revisionText}
            onChange={e => setRevisionText(e.target.value)}
            placeholder="Describe what needs changing… e.g. 'The intro is too slow, can we make it more energetic?'"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white text-sm resize-none h-24 focus:outline-none focus:border-violet-500 placeholder:text-slate-500"
          />
          <button onClick={() => setState("idle")} className="w-full bg-violet-600 hover:bg-violet-500 text-white font-bold py-2.5 rounded-xl text-sm transition-all">
            Send Revision Request
          </button>
        </div>
      )}
    </div>
  );
};

const MiniDownloadPanel = () => (
  <div className="space-y-3">
    <div className="flex items-center gap-3 bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 hover:border-slate-600 transition-all cursor-pointer group">
      <div className="w-11 h-11 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600/30 transition-colors">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </div>
      <div className="flex-1">
        <p className="text-white font-semibold text-sm">Download Video (MP4)</p>
        <p className="text-slate-400 text-xs">The finished video file for YouTube</p>
      </div>
      <span className="text-blue-400 text-xs font-semibold">↓ MP4</span>
    </div>
    <div className="flex items-center gap-3 bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 hover:border-slate-600 transition-all cursor-pointer group">
      <div className="w-11 h-11 rounded-xl bg-pink-600/20 border border-pink-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-pink-600/30 transition-colors">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f472b6" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
      </div>
      <div className="flex-1">
        <p className="text-white font-semibold text-sm">Download Thumbnail (PNG)</p>
        <p className="text-slate-400 text-xs">Upload this as your YouTube cover image</p>
      </div>
      <span className="text-pink-400 text-xs font-semibold">↓ PNG</span>
    </div>
    <div className="flex items-center gap-3 bg-slate-800/60 border border-emerald-700/40 rounded-xl p-4 hover:border-emerald-600/60 transition-all cursor-pointer group">
      <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-600/30 transition-colors">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      </div>
      <div className="flex-1">
        <p className="text-white font-semibold text-sm">Open Upload Guide</p>
        <p className="text-slate-400 text-xs">Title, description & tags — all ready to copy</p>
      </div>
      <span className="text-emerald-400 text-xs font-semibold">→ Open</span>
    </div>
  </div>
);

// Section data
const steps = [
  {
    id: 1,
    icon: "🔐",
    title: "Log In to Your Account",
    subtitle: "First time? Check your email for a 'Set My Password' link",
    color: "from-blue-600 to-cyan-600",
    accentColor: "text-blue-400",
    borderColor: "border-blue-500/20",
    bgGlow: "bg-blue-600/5",
    content: (
      <div className="space-y-4">
        <div className="rounded-2xl overflow-hidden border border-slate-700/50 bg-slate-900">
          <div className="bg-slate-800/80 px-4 py-3 flex items-center gap-2 border-b border-slate-700/50">
            <div className="flex gap-1.5"><div className="w-3 h-3 rounded-full bg-red-500/70"/><div className="w-3 h-3 rounded-full bg-yellow-500/70"/><div className="w-3 h-3 rounded-full bg-green-500/70"/></div>
            <div className="flex-1 bg-slate-700/50 rounded-md px-3 py-1 text-slate-400 text-xs text-center">videvo.com/login</div>
          </div>
          <div className="p-6">
            <div className="max-w-xs mx-auto space-y-4">
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-3 text-white font-black text-lg shadow-lg shadow-violet-900/40">T</div>
                <p className="text-white font-bold text-lg">Welcome back</p>
                <p className="text-slate-400 text-sm">Sign in to your Videvo account</p>
              </div>
              <div className="space-y-3">
                <div className="bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-slate-400 text-sm">you@example.com</div>
                <div className="bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-slate-400 text-sm">••••••••</div>
                <div className="bg-gradient-to-r from-violet-600 to-blue-600 rounded-xl py-3 text-center text-white font-bold text-sm">Sign In</div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-amber-900/20 border border-amber-700/40 rounded-xl px-4 py-3 flex gap-3">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="text-amber-300 font-semibold text-sm">First time logging in?</p>
            <p className="text-amber-200/70 text-sm mt-0.5">Check your inbox for an email from <strong className="text-amber-300">noreply@videvo.com</strong> with the subject "Welcome to Videvo". Click the button in that email to set your password first.</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 2,
    icon: "📊",
    title: "Your Dashboard",
    subtitle: "Everything you need at a glance — credits, status, and your videos",
    color: "from-violet-600 to-purple-600",
    accentColor: "text-violet-400",
    borderColor: "border-violet-500/20",
    bgGlow: "bg-violet-600/5",
    content: (
      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Credits", value: "5", sub: "videos remaining", color: "text-violet-400" },
            { label: "Completed", value: "3", sub: "ready to download", color: "text-emerald-400" },
            { label: "In Progress", value: "1", sub: "being produced", color: "text-blue-400" },
            { label: "Total Orders", value: "4", sub: "all time", color: "text-slate-300" },
          ].map(s => (
            <div key={s.label} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-3 text-center">
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-white text-xs font-semibold mt-0.5">{s.label}</div>
              <div className="text-slate-500 text-xs">{s.sub}</div>
            </div>
          ))}
        </div>
        <MiniReviewBanner />
        <div className="space-y-2">
          <MiniVideoRow title="Why Most People Stay Broke" status="Action Required" niche="Finance" date="Today" />
          <MiniVideoRow title="The Dark Truth About Social Media" status="Ready to Download" niche="Psychology" date="Yesterday" />
          <MiniVideoRow title="10 Signs You're Smarter Than Average" status="In Queue" niche="Self-Improvement" date="2 days ago" />
        </div>
        <div className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-4 space-y-2">
          <p className="text-white text-sm font-bold">What do the statuses mean?</p>
          <div className="space-y-1.5">
            {[
              { s: "In Queue", d: "Received and waiting to start production" },
              { s: "In Production", d: "Actively being created by our team" },
              { s: "Action Required", d: "Done — waiting for you to review it" },
              { s: "Ready to Download", d: "Approved and your files are ready" },
            ].map(({ s, d }) => (
              <div key={s} className="flex items-center gap-3">
                <StatusBadge status={s} />
                <span className="text-slate-400 text-xs">{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 3,
    icon: "🎬",
    title: "Order Your Video",
    subtitle: "Fill in the form — the more detail you give, the better the result",
    color: "from-blue-600 to-indigo-600",
    accentColor: "text-blue-400",
    borderColor: "border-blue-500/20",
    bgGlow: "bg-blue-600/5",
    content: (
      <div className="space-y-4">
        <div className="bg-blue-900/20 border border-blue-700/30 rounded-xl px-4 py-3 flex gap-3">
          <span>💡</span>
          <p className="text-blue-200 text-sm">Click <strong className="text-blue-300">+ Order Video</strong> in the top right of your dashboard to open the order form.</p>
        </div>
        <MiniOrderForm />
        <div className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-4 space-y-3">
          <p className="text-white text-sm font-bold">Field guide</p>
          <div className="space-y-2">
            {[
              { f: "Video Topic", r: true, d: 'Be specific. "Why Most People Stay Broke" → great. "Finance" → too vague.' },
              { f: "Channel Niche", r: true, d: 'What your YouTube channel is about. Helps match the style to your audience.' },
              { f: "Tone", r: true, d: '"Engaging" works for most. "Dramatic" for horror/crime. "Professional" for finance.' },
              { f: "Video Length", r: true, d: 'Each number = 1 credit = ~10 min video. Start with 1 if unsure.' },
              { f: "Key Points", r: false, d: 'Specific facts or angles to include. Leave blank to let our team research it.' },
              { f: "Background Style", r: false, d: 'Leave on Auto-detect — the system picks the best visual match automatically.' },
              { f: "Choose Narrator", r: true, d: 'Click ▶ to preview any voice. Click the card to select it — it turns blue.' },
            ].map(({ f, r, d }) => (
              <div key={f} className="flex gap-2">
                <div className="flex-shrink-0 mt-0.5">
                  {r ? <span className="text-xs bg-red-900/40 text-red-400 border border-red-800/50 px-1.5 py-0.5 rounded font-semibold">Required</span>
                     : <span className="text-xs bg-slate-700/50 text-slate-500 border border-slate-600/30 px-1.5 py-0.5 rounded font-semibold">Optional</span>}
                </div>
                <div>
                  <span className="text-white text-xs font-semibold">{f}: </span>
                  <span className="text-slate-400 text-xs">{d}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 4,
    icon: "⏳",
    title: "While You Wait",
    subtitle: "Your video is being produced — here's what happens behind the scenes",
    color: "from-amber-600 to-orange-600",
    accentColor: "text-amber-400",
    borderColor: "border-amber-500/20",
    bgGlow: "bg-amber-600/5",
    content: (
      <div className="space-y-4">
        <div className="relative">
          <div className="absolute left-5 top-10 bottom-10 w-0.5 bg-gradient-to-b from-violet-500 via-blue-500 to-emerald-500 opacity-30" />
          <div className="space-y-3">
            {[
              { icon: "✅", color: "bg-emerald-600", label: "Order submitted", time: "0 min", desc: "Your order is received and queued instantly." },
              { icon: "⚙️", color: "bg-blue-600", label: "Production starts", time: "~5 min", desc: "Our system begins researching, scripting, and building your video." },
              { icon: "🎙️", color: "bg-violet-600", label: "Narration recorded", time: "~20 min", desc: "The script is voiced with the narrator you selected." },
              { icon: "🎞️", color: "bg-pink-600", label: "Video rendered", time: "~45 min", desc: "Visuals, animations, and music are combined into a finished MP4." },
              { icon: "🔔", color: "bg-amber-600", label: "Ready to review", time: "Up to 48 hrs", desc: "A purple banner appears on your dashboard when it's ready." },
            ].map((step, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className={`w-10 h-10 rounded-xl ${step.color} flex items-center justify-center text-lg flex-shrink-0 z-10 shadow-lg`}>
                  {step.icon}
                </div>
                <div className="flex-1 bg-slate-800/40 border border-slate-700/30 rounded-xl px-4 py-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-white text-sm font-semibold">{step.label}</p>
                    <span className="text-slate-500 text-xs">{step.time}</span>
                  </div>
                  <p className="text-slate-400 text-sm">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-emerald-900/20 border border-emerald-700/30 rounded-xl px-4 py-3 flex gap-3">
          <span>✅</span>
          <p className="text-emerald-200 text-sm">You don't need to stay logged in while waiting. Just come back when you get the purple banner notification.</p>
        </div>
      </div>
    ),
  },
  {
    id: 5,
    icon: "👀",
    title: "Review Your Video",
    subtitle: "Watch it, approve it, or request a revision — it's up to you",
    color: "from-violet-600 to-pink-600",
    accentColor: "text-violet-400",
    borderColor: "border-violet-500/20",
    bgGlow: "bg-violet-600/5",
    content: (
      <div className="space-y-4">
        <div className="bg-violet-900/20 border border-violet-700/30 rounded-xl px-4 py-3 flex gap-3">
          <span>👆</span>
          <p className="text-violet-200 text-sm">Click <strong className="text-violet-300">"Review Now →"</strong> on the purple banner to reach your video review panel.</p>
        </div>
        <MiniReviewPanel />
        <div className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-4">
          <p className="text-white text-sm font-bold mb-2">Tips for a good review</p>
          <ul className="space-y-1.5 text-sm text-slate-400">
            <li className="flex gap-2"><span className="text-violet-400">→</span>Watch the full video before deciding anything</li>
            <li className="flex gap-2"><span className="text-violet-400">→</span>Check the narrator's voice matches what you selected</li>
            <li className="flex gap-2"><span className="text-violet-400">→</span>If requesting a revision, be as specific as possible — the more detail, the better the result</li>
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: 6,
    icon: "⬇️",
    title: "Download & Upload to YouTube",
    subtitle: "Get your files and publish in under 5 minutes",
    color: "from-emerald-600 to-teal-600",
    accentColor: "text-emerald-400",
    borderColor: "border-emerald-500/20",
    bgGlow: "bg-emerald-600/5",
    content: (
      <div className="space-y-4">
        <MiniDownloadPanel />
        <div className="bg-red-900/20 border border-red-700/30 rounded-xl px-4 py-3 flex gap-3">
          <span>⚠️</span>
          <p className="text-red-200 text-sm"><strong className="text-red-300">Download your files promptly.</strong> Links are available for 7 days after delivery. If they expire, message us with your order number and we'll restore access.</p>
        </div>
        <div className="bg-slate-800/40 border border-slate-700/30 rounded-xl p-4 space-y-3">
          <p className="text-white text-sm font-bold">📋 Upload Guide — use it every time</p>
          <p className="text-slate-400 text-sm">When you click <strong className="text-white">Open Upload Guide</strong>, a page opens with three things ready to copy straight into YouTube:</p>
          <div className="space-y-2">
            {[
              { icon: "📝", label: "Title", desc: "SEO-optimised title for your video" },
              { icon: "📄", label: "Description", desc: "Full description packed with keywords" },
              { icon: "🏷️", label: "Tags", desc: "Comma-separated tags for discovery" },
            ].map(({ icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3 bg-slate-700/30 rounded-lg px-3 py-2.5">
                <span className="text-lg">{icon}</span>
                <div className="flex-1">
                  <span className="text-white text-sm font-semibold">{label}: </span>
                  <span className="text-slate-400 text-sm">{desc}</span>
                </div>
                <div className="bg-slate-600/50 border border-slate-600 rounded-md px-2.5 py-1 text-slate-300 text-xs font-semibold">Copy</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
];

const faqItems = [
  { q: "I haven't received my welcome email", a: "Check your spam or junk folder for an email from noreply@videvo.com. If it's not there, message us through the platform and we'll resend it immediately." },
  { q: "My video has been 'In Production' for over 48 hours", a: "This is rare. Contact us through Messages with your order number (e.g. TA-81845) and we'll investigate right away." },
  { q: "My download links have expired", a: "Links are available for 7 days after delivery. Contact us with your order number and we will restore access to your files." },
  { q: "I made a mistake on my order", a: "Contact us as soon as possible through Messages. If production hasn't started yet, we may be able to make changes. Include your order number and describe what needs correcting." },
  { q: "How do I buy more credits?", a: 'When your credits run low, a "+ Get More" link appears on your dashboard. Click it to visit the pricing page and purchase more credits securely.' },
  { q: "Credits not added after purchase?", a: "Credits are added automatically when your payment is confirmed. If they haven't appeared within 10 minutes of purchase, contact us through Messages with your order confirmation email." },
];

export default function GuidePage() {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-[#080b12] text-white">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/6 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-indigo-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto px-4 py-16 sm:px-6">

        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-violet-900/30 border border-violet-700/40 rounded-full px-4 py-1.5 text-violet-300 text-sm font-semibold mb-6">
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            How It Works
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Your video in{" "}
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              6 simple steps
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
            From ordering to uploading on YouTube — here's exactly what to do, with the actual buttons and screens you'll see.
          </p>
          <div className="flex items-center justify-center gap-6 mt-8">
            {[
              { icon: "🎬", label: "Order in 2 mins" },
              { icon: "⏱️", label: "Delivered in 48hrs" },
              { icon: "📤", label: "Upload-ready files" },
            ].map(({ icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-slate-400 text-sm">
                <span>{icon}</span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-4 mb-16">
          {steps.map((step) => {
            const isOpen = activeStep === step.id;
            return (
              <div
                key={step.id}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? `${step.borderColor} ${step.bgGlow} bg-slate-900/80`
                    : "border-slate-800/60 bg-slate-900/40 hover:bg-slate-900/60 hover:border-slate-700/60"
                }`}
              >
                <button
                  onClick={() => setActiveStep(isOpen ? null : step.id)}
                  className="w-full flex items-center gap-5 px-6 py-5 text-left"
                >
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-2xl flex-shrink-0 shadow-lg`}>
                    {step.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-xs font-bold uppercase tracking-widest ${step.accentColor}`}>Step {step.id}</span>
                    </div>
                    <p className="text-white font-bold text-lg leading-tight">{step.title}</p>
                    <p className="text-slate-400 text-sm mt-0.5">{step.subtitle}</p>
                  </div>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${isOpen ? `bg-gradient-to-br ${step.color}` : "bg-slate-800 border border-slate-700"}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </div>
                </button>
                {isOpen && (
                  <div className="px-6 pb-6">
                    <div className="border-t border-slate-700/40 pt-5">
                      {step.content}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* FAQ */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black tracking-tight">Common Questions</h2>
            <p className="text-slate-400 mt-2">Quick answers to things customers often ask</p>
          </div>
          <div className="space-y-3">
            {faqItems.map((item, i) => (
              <div key={i} className="rounded-xl border border-slate-800/60 bg-slate-900/40 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <p className="text-white text-sm font-semibold">{item.q}</p>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" className={`flex-shrink-0 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4">
                    <p className="text-slate-400 text-sm leading-relaxed">{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Help CTA */}
        <div className="rounded-2xl bg-gradient-to-br from-violet-900/40 to-blue-900/30 border border-violet-700/30 p-8 text-center">
          <div className="text-4xl mb-3">💬</div>
          <h3 className="text-xl font-bold text-white mb-2">Still need help?</h3>
          <p className="text-slate-400 text-sm mb-5 max-w-sm mx-auto">Log in and click <strong className="text-white">Messages</strong> in the left-hand menu. Our team responds quickly.</p>
          <a
            href="/login"
            className="inline-flex items-center gap-2 bg-white text-slate-900 font-bold px-6 py-3 rounded-xl text-sm hover:bg-slate-100 transition-colors shadow-lg"
          >
            Go to Dashboard
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </a>
        </div>

        {/* Footer note */}
        <p className="text-center text-slate-600 text-xs mt-10">
          Videvo — Professional faceless YouTube videos
        </p>

      </div>
    </div>
  );
}
