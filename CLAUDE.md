# Videvo.io — Complete Claude Code Reference


## What This Is
Videvo.io is a premium AI video generation SaaS. Users enter a topic/prompt and receive a complete, publish-ready faceless YouTube video. Same VideoForge engine as TubeAutomate but framed as an independent AI SaaS (like InVideo/Pictory but higher quality). Fully automated -- no team review, no manual delivery.

Domain: videvo.io
Positioning: Best AI video tool on market. Premium, cutting-edge.
Fully independent -- no Matt Par, no TubeAutomate connection.

## Critical Rules -- NEVER BREAK
1. Text animations PERMANENTLY BANNED: kinetic_text, typewriter_reveal, neon_sign, glitch_text, news_breaking, word_scatter, news_headline, bold_claim, text_flash, overlay_caption
2. Subtitles are ASS karaoke format -- NEVER switch to SRT
3. Subtitle position fixed -- MarginV=120, 4 words/phrase, yellow highlight on current word
4. craftAIPrompt receives full context: videoBible, clipIndex, totalClips, videoTopic, surrounding sentences, position
5. Image style: documentary/candid/realistic -- NOT clickbait, NOT fitness models, NOT luxury stock
6. Auto-requeue permanently disabled -- failed orders stay failed, manual requeue only
7. Never include package.json in any archive -- Remotion 4.0.0 breaks npm install
8. Always restart PM2 after code changes: pm2 restart videvo-worker
9. Always commit after changes: git add -A && git commit -m "..." && git push
10. Fix root causes not symptoms -- no niche-specific regex rules
11. Read current file state before editing -- never assume
12. File expiry is 10 days -- never shorten
13. Credit changes ALWAYS logged in credit_logs table
14. Context over regex -- video bible gives Claude full context, Claude reasons correctly

## Infrastructure
VPS: 157.180.124.232 (Hetzner CPX42, Helsinki, Ubuntu 24.04)
Code: /opt/videvo/src/
PM2 process: videvo-worker
Supabase: zddrgpbcethmoevjorlo.supabase.co (East US Virginia)
Frontend: Next.js on Vercel (videvo.io) -- TBD
Payments: Whop (new account, Niels as owner) -- TBD
Repo: NielsHammer/videvo on GitHub -- TBD

## Pipeline Flow
Order in Supabase (status: queued) -> Worker polls every 30s (2 concurrent jobs) -> script-generator.js: Claude writes YouTube script -> elevenlabs.js: ElevenLabs voiceover + word timestamps -> video-bible.js: Claude analyzes script -> visual rules JSON -> director.js Pass 1: classify clips (stock/animation/infographic/split) -> director.js Pass 2: assign visual_type, search_query, animation_data -> pipeline.js: fetch assets (Brave -> Pexels -> Fal.ai) -> craftAIPrompt: Claude generates Fal.ai prompt with full context -> remotion-renderer.js: React renders 1080p 30fps silent MP4 -> FFmpeg: merge video + voiceover -> ASS subtitle burn via FFmpeg -> Thumbnail: Fal.ai person + Puppeteer text -> Order complete

## Key Source Files
worker.js -- Job queue processor (polls Supabase)
pipeline.js -- Main orchestrator (craftAIPrompt, image pipeline, subtitle burn)
director.js -- Two-pass storyboard system
video-bible.js -- Script analysis -> visual rules JSON
script-generator.js -- AI script writing (Claude)
elevenlabs.js -- Voiceover + word timestamps
fal.js -- AI image generation (Flux Pro)
pexels.js -- Stock image fallback
web-images.js -- Brave image search (primary)
themes.js -- 20 visual theme configs
remotion-renderer.js -- Remotion render orchestration
remotion/components/ -- 142 animation components

## Video Bible System
Claude reads full script and produces visual rules JSON: era, era_specific, setting, visual_tone, required_visual_style, target_audience, emotional_arc, banned_visuals, image_search_prefix, key_visual_moments, preferred_components, infographic_opportunities. This context flows into EVERY image generation call.

## craftAIPrompt -- Image Generation
Every AI image goes through craftAIPrompt which receives: videoTopic (full title), videoBible (setting, era, tone, audience, arc, banned visuals), narratedSentence (exact words at timestamp), sentenceBefore/sentenceAfter (surrounding context), position (HOOK/SETUP/MAIN CONTENT/CLIMAX/CONCLUSION), clipIndex + totalClips. Philosophy: Full context, no rules. Claude reasons from context naturally.

## Director System
Pass 1: clip windows from word timestamps (2.0s min, 7.5s max), Claude classifies each as stock/animation/infographic/split. Pass 2: 20 clips per API call, assigns visual_type + search_query + animation_data. Post-processing: banned types -> stock, variety enforcement (max 3 same type), timing sync, hook pacing, interrupt cards every 90s.

## Subtitle System
Format: ASS karaoke (NOT SRT). 4 words per phrase, current word highlights yellow. Position: bottom center, MarginV=120, fixed. Font: Arial 48px, white, black outline, bold. Burned via FFmpeg ass filter. NEVER switch to SRT.

## Image Pipeline Priority
1. Brave Search (primary)
2. Pexels (fallback, skipped for historical)
3. Fal.ai Flux Pro (AI generation)
4. Emergency fallback
Style: documentary, photojournalism, candid, real. NOT clickbait.

## Animation Components (142 total)
Data/stats: spotlight_stat, count_up, percent_fill, trend_arrow, big_number, money_counter, stat_comparison
Comparisons: before_after, compare_reveal, highlight_build, checkmark_build, pro_con, myth_fact
Lists/process: bullet_list, step_reveal, three_points, rule_card, process_flow, checklist
Charts: line_chart, donut_chart, horizontal_bar, vertical_bar, leaderboard, ranking_cards, growth_curve, funnel_chart, stacked_bar, candlestick_chart
Niche: stock_ticker, roi_calculator, wealth_ladder, tweet_card, phone_screen, social_counter, youtube_progress, timeline, era_timeline, cold_open_date, evidence_board, crime_timeline, classified_stamp
Layout: split_comparison, side_by_side, person_profile, pull_quote, stat_card, quote_card
Variety rule: max 2 same type per chunk in prompt, max 3 in code.

## 20 Visual Themes
blue_grid, red_impact, dark_minimal, gold_luxury, green_matrix, blue_tech, cyber_purple, orange_fire, warm_sunset, blue_minimal, creator_pink, blood_red, midnight_blue, dark_horror, default + 5 more. Theme = visual styling. Topic drives animation selection.

## Voice Library (ElevenLabs)
16 voices. Default: Charles (voice ID: S9GPGBaMND8XWwwzxQXp). Multilingual v2 model.

## Business Model
Pricing Monthly: Starter 3 credits $97, Creator 7 credits $197, Growth 15 credits $347, Studio 35 credits $597
Annual: ~17% off (2 months free): $80/$164/$289/$497 per month
First Month: 50% off + bonus credits (3/5/8/15 by tier)
Top-up: $35/$30/$27/$25 per credit by tier
Credits stack while subscribed. Cancel = all credits lost.

## Implementation Call System
Every signup -> prompted to book free call (Calendly embed). Can use platform before attending. Supabase tags: implementation_call_booked, implementation_call_attended, converted_to_high_ticket. Booking box shows everywhere until converted. High ticket: DWY $3k, DFY $10k (never shown on platform).

## Affiliate Program
20% recurring commission. Unique link: videvo.io/ref/[username]. Tracked in affiliates table.

## Branding
Background: #0A0A0F, Primary: #7C3AED (violet) -> #4F46E5 (indigo), CTA: #F59E0B (amber), Cards: #111118, Borders: rgba(124,58,237,0.2). Headings: Geist/Cal Sans. Body: Inter. Feel: Vercel meets media company.

## Database Tables (Supabase)
profiles: id, email, full_name, subscription_tier, credits_remaining, subscription_status, referred_by, affiliate_code, implementation_call_booked/attended, converted_to_high_ticket
orders: id, user_id, topic, niche, tone, duration, voice, cta, special_instructions, status, output_path, expires_at, admin_notes, delivered_at
credit_logs: id, user_id, amount, type, description
affiliates: id, user_id, referral_code, custom_page_slug, total_clicks/signups/revenue/commission

## Differences from TubeAutomate
No team review, fully automated delivery. Subscription credits not per-video. Implementation call funnel. Affiliate program. Independent brand. 10-20 min max. AI prompt order form.

## Working Conventions
Niels is non-technical -- baby steps always. Fix root causes. Read files before editing. Always restart PM2. Always commit.
