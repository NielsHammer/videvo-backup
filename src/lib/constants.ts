export const VOICES = [
  // ── Male voices ───────────────────────────────────────────────────────────
  { id: "matt_par",     voiceId: "yr43K8H5LoTp6S1QFSGg", name: "Matt Par",            desc: "Bold, natural, high-energy. Best performing voice.",       style: "All-rounder, Best Performer",     accent: "American",   gender: "male"   },
  { id: "heisenberg",   voiceId: "iEBOK9alpKauGRvBSsFi", name: "Heisenberg",          desc: "Polished, cinematic. Deep authority.",                     style: "Finance, Business, Luxury",       accent: "American",   gender: "male"   },
  { id: "charles",      voiceId: "S9GPGBaMND8XWwwzxQXp", name: "Charles",             desc: "Bold, charismatic, energetic.",                            style: "Social Media, Commercial",        accent: "American",   gender: "male"   },
  { id: "frank",        voiceId: "V2bPluzT7MuirpucVAKH", name: "Frank",               desc: "Wise, deep, motivational.",                                style: "Motivational, Self-Improvement",  accent: "American",   gender: "male"   },
  { id: "archer",       voiceId: "oQV06a7Gn8pbCJh5DXcO", name: "Archer",              desc: "Smooth storytelling voice.",                               style: "Narration, Storytelling",         accent: "American",   gender: "male"   },
  { id: "brian_nguyen", voiceId: "bP8FJDHmWVEgXJDitdQd", name: "Brian Nguyen",        desc: "Balanced, wise, calm.",                                    style: "Entertainment, Lifestyle",        accent: "American",   gender: "male"   },
  { id: "drew",         voiceId: "q0IMILNRPxOgtBTS4taI", name: "Drew",                desc: "Casual, curious, fun.",                                    style: "Food, Travel, Lifestyle",         accent: "American",   gender: "male"   },
  { id: "aaron",        voiceId: "3DR8c2yd30eztg65o4jV", name: "Aaron",               desc: "Clear, tech-focused, modern.",                             style: "AI, Tech, Science",               accent: "American",   gender: "male"   },
  { id: "daniel",       voiceId: "9fHP3GqJWwJmIbYQwQ1V", name: "Daniel",              desc: "Calm, natural, instructional.",                            style: "Education, Tutorials",            accent: "American",   gender: "male"   },
  { id: "carters_edge", voiceId: "pSfivq1mIHnYTVwluxnz", name: "Carter's Edge",      desc: "Rugged, commanding.",                                      style: "Action, Authority",               accent: "American",   gender: "male"   },
  { id: "casey",        voiceId: "mKoqwDP2laxTdq1gEgU6", name: "Countdown Casey",    desc: "Radio DJ energy. Fun.",                                    style: "Top 10s, Entertainment",          accent: "American",   gender: "male"   },
  { id: "australian",   voiceId: "KmnvDXRA0HU55Q0aqkPG", name: "Australian Baritone", desc: "Soft, slow, calming.",                                     style: "Meditation, Documentary",         accent: "Australian", gender: "male"   },
  { id: "frederick",    voiceId: "j9jfwdrw7BRfcR43Qohk", name: "Frederick Surrey",   desc: "Professional British narrator.",                           style: "Documentary, History, Science",   accent: "British",    gender: "male"   },
  { id: "ray",          voiceId: "Uh6UEmMIUnnL0GOOUghh", name: "Ray",                desc: "Grunge, breathy horror.",                                  style: "Scary Stories, True Crime",       accent: "American",   gender: "male"   },
  // ── Female voices ─────────────────────────────────────────────────────────
  { id: "christina",    voiceId: "BuaKXS4Sv1Mccaw3flfU", name: "Christina",          desc: "Energetic, upbeat, commercial.",                           style: "Lifestyle, Business, Motivation", accent: "American",   gender: "female" },
  { id: "tanya",        voiceId: "Bwff1jnzl1s94AEcntUq", name: "Tanya",              desc: "Upbeat, expressive, energetic.",                           style: "Entertainment, Social Media",     accent: "American",   gender: "female" },
  { id: "belle",        voiceId: "cNYrMw9glwJZXR8RwbuR", name: "Belle",              desc: "Warm, empathetic, friendly.",                              style: "Health, Wellness, Parenting",     accent: "American",   gender: "female" },
  { id: "casey_female", voiceId: "WzsP0bfiCpSDfNgLrUuN", name: "Casey (Female)",     desc: "Clean, crisp, friendly.",                                  style: "Education, Tutorials, General",   accent: "American",   gender: "female" },
  { id: "jessica",      voiceId: "cgSgspJ2msm6clMCkdW9", name: "Jessica",            desc: "Warm, expressive, conversational.",                        style: "Lifestyle, Wellness",             accent: "American",   gender: "female" },
  { id: "charlotte",    voiceId: "XB0fDUnXU5powFXDhCwa", name: "Charlotte",          desc: "Seductive, confident, clear.",                             style: "Luxury, Fashion, Premium",        accent: "British",    gender: "female" },
  { id: "alice",        voiceId: "Xb7hH8MSUJpSbSDYk0k2", name: "Alice",              desc: "Professional, authoritative, news anchor.",                style: "Finance, Business, News",         accent: "British",    gender: "female" },
  { id: "sarah",        voiceId: "EXAVITQu4vr4xnSDxMaL", name: "Sarah",              desc: "Soft, friendly, approachable.",                            style: "Health, Parenting, Education",    accent: "American",   gender: "female" },
];

export const TONES = ["Professional", "Entertaining", "Dramatic", "Casual", "Mysterious", "Motivational", "Humorous"];

// Videvo subscription tiers
// "videos" everywhere on frontend, "credits" internally
export const SUBSCRIPTION_TIERS = [
  { id: "starter", name: "Starter", videos: 6,  price: 97,  annualPrice: 80,  firstMonthPrice: 49,  firstMonthBonus: 4,  firstMonthTotal: 10, topUp: 25, whopUrl: "" },
  { id: "creator", name: "Creator", videos: 14, price: 227, annualPrice: 189, firstMonthPrice: 114, firstMonthBonus: 8,  firstMonthTotal: 22, topUp: 25, whopUrl: "" },
  { id: "growth",  name: "Growth",  videos: 28, price: 447, annualPrice: 372, firstMonthPrice: 224, firstMonthBonus: 14, firstMonthTotal: 42, topUp: 25, whopUrl: "" },
  { id: "studio",  name: "Studio",  videos: 60, price: 897, annualPrice: 747, firstMonthPrice: 449, firstMonthBonus: 25, firstMonthTotal: 85, topUp: 25, whopUrl: "" },
];

// ROI data for landing page
export const ROI_DATA = [
  { tier: "Starter", price: 97,  videos: 6,  viewsToBreakEven: 9700,  viewsPerVideo: 1617 },
  { tier: "Creator", price: 227, videos: 14, viewsToBreakEven: 22700, viewsPerVideo: 1621 },
  { tier: "Growth",  price: 447, videos: 28, viewsToBreakEven: 44700, viewsPerVideo: 1596 },
  { tier: "Studio",  price: 897, videos: 60, viewsToBreakEven: 89700, viewsPerVideo: 1495 },
];
