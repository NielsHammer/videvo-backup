export const VOICES = [
  // ── Male voices ───────────────────────────────────────────────────────────
  { id: "heisenberg",   voiceId: "iEBOK9alpKauGRvBSsFi", name: "Heisenberg",         desc: "Polished, cinematic. Deep authority.",                   style: "Finance, Business, Luxury",       accent: "American",   gender: "male"   },
  { id: "charles",      voiceId: "S9GPGBaMND8XWwwzxQXp", name: "Charles",            desc: "Bold, charismatic, energetic.",                          style: "Social Media, Commercial",        accent: "American",   gender: "male"   },
  { id: "frank",        voiceId: "V2bPluzT7MuirpucVAKH", name: "Frank",              desc: "Wise, deep, motivational.",                              style: "Motivational, Self-Improvement",  accent: "American",   gender: "male"   },
  { id: "archer",       voiceId: "oQV06a7Gn8pbCJh5DXcO", name: "Archer",            desc: "Smooth storytelling voice.",                             style: "Narration, Storytelling",         accent: "American",   gender: "male"   },
  { id: "brian_nguyen", voiceId: "bP8FJDHmWVEgXJDitdQd", name: "Brian Nguyen",       desc: "Balanced, wise, calm.",                                  style: "Entertainment, Lifestyle",        accent: "American",   gender: "male"   },
  { id: "drew",         voiceId: "q0IMILNRPxOgtBTS4taI", name: "Drew",              desc: "Casual, curious, fun.",                                  style: "Food, Travel, Lifestyle",         accent: "American",   gender: "male"   },
  { id: "aaron",        voiceId: "3DR8c2yd30eztg65o4jV", name: "Aaron",             desc: "Clear, tech-focused, modern.",                           style: "AI, Tech, Science",               accent: "American",   gender: "male"   },
  { id: "daniel",       voiceId: "9fHP3GqJWwJmIbYQwQ1V", name: "Daniel",            desc: "Calm, natural, instructional.",                          style: "Education, Tutorials",            accent: "American",   gender: "male"   },
  { id: "king_chuku",   voiceId: "XALcFq0WF65uNKzmpcZW", name: "King Chuku",        desc: "Deep, powerful, stoic.",                                 style: "Speeches, Motivation",            accent: "American",   gender: "male"   },
  { id: "carters_edge", voiceId: "pSfivq1mIHnYTVwluxnz", name: "Carter's Edge",     desc: "Rugged, commanding.",                                    style: "Action, Authority",               accent: "American",   gender: "male"   },
  { id: "casey",        voiceId: "mKoqwDP2laxTdq1gEgU6", name: "Countdown Casey",   desc: "Radio DJ energy. Fun.",                                  style: "Top 10s, Entertainment",          accent: "American",   gender: "male"   },
  { id: "australian",   voiceId: "KmnvDXRA0HU55Q0aqkPG", name: "Australian Baritone", desc: "Soft, slow, calming.",                                 style: "Meditation, Documentary",         accent: "Australian", gender: "male"   },
  { id: "frederick",    voiceId: "j9jfwdrw7BRfcR43Qohk", name: "Frederick Surrey",  desc: "Professional British narrator.",                         style: "Documentary, History, Science",   accent: "British",    gender: "male"   },
  { id: "cedric",       voiceId: "BQOei2tk6QCBMHQWPhbj", name: "Cedric",            desc: "Slow-burn storyteller. Eerie.",                          style: "Horror, Mystery, Thriller",       accent: "American",   gender: "male"   },
  { id: "ray",          voiceId: "Uh6UEmMIUnnL0GOOUghh", name: "Ray",               desc: "Grunge, breathy horror.",                                style: "Scary Stories, True Crime",       accent: "American",   gender: "male"   },
  // ── Female voices ─────────────────────────────────────────────────────────
  { id: "christina",    voiceId: "BuaKXS4Sv1Mccaw3flfU", name: "Christina",         desc: "Energetic, upbeat, commercial.",                         style: "Lifestyle, Business, Motivation", accent: "American",   gender: "female" },
  { id: "tanya",        voiceId: "Bwff1jnzl1s94AEcntUq", name: "Tanya",             desc: "Upbeat, expressive, energetic.",                         style: "Entertainment, Social Media",     accent: "American",   gender: "female" },
  { id: "belle",        voiceId: "cNYrMw9glwJZXR8RwbuR", name: "Belle",             desc: "Warm, empathetic, friendly.",                            style: "Health, Wellness, Parenting",     accent: "American",   gender: "female" },
  { id: "casey_female", voiceId: "WzsP0bfiCpSDfNgLrUuN", name: "Casey (Female)",    desc: "Clean, crisp, friendly.",                                style: "Education, Tutorials, General",   accent: "American",   gender: "female" },
];

export const TONES = ["Professional", "Entertaining", "Dramatic", "Casual", "Mysterious", "Motivational", "Humorous"];

// Videvo subscription credit system
// Monthly: Starter $97/3cr, Creator $197/7cr, Growth $347/15cr, Studio $597/35cr
// First month 50% off + bonus credits
export const SUBSCRIPTION_TIERS = [
  { id: "starter",  name: "Starter",  credits: 3,  price: 97,  annualPrice: 80,  firstMonthPrice: 49,  firstMonthBonus: 3,  topUpPerCredit: 35, whopUrl: "" },
  { id: "creator",  name: "Creator",  credits: 7,  price: 197, annualPrice: 164, firstMonthPrice: 99,  firstMonthBonus: 5,  topUpPerCredit: 30, whopUrl: "" },
  { id: "growth",   name: "Growth",   credits: 15, price: 347, annualPrice: 289, firstMonthPrice: 174, firstMonthBonus: 8,  topUpPerCredit: 27, whopUrl: "" },
  { id: "studio",   name: "Studio",   credits: 35, price: 597, annualPrice: 497, firstMonthPrice: 299, firstMonthBonus: 15, topUpPerCredit: 25, whopUrl: "" },
];
