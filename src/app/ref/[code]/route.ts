import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * GET /ref/[code]
 * Tracks affiliate click, sets a 30-day cookie, redirects to homepage.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://videvo.io";

  // Look up affiliate
  const { data: affiliate } = await supabase
    .from("affiliates")
    .select("id, total_clicks")
    .eq("referral_code", code)
    .eq("status", "approved")
    .single();

  if (affiliate) {
    // Increment clicks
    await supabase
      .from("affiliates")
      .update({ total_clicks: (affiliate.total_clicks || 0) + 1 })
      .eq("id", affiliate.id);
  }

  // Set cookie and redirect (even if affiliate not found — no error leaked)
  const res = NextResponse.redirect(siteUrl, 302);
  res.cookies.set("ref", code, {
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    httpOnly: false, // needs to be readable client-side on signup
    sameSite: "lax",
  });
  return res;
}
