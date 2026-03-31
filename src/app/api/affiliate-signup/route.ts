import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * POST /api/affiliate-signup
 * Body: { referral_code: string, user_id: string }
 * Called after signup to attribute the new user to the referring affiliate.
 */
export async function POST(req: NextRequest) {
  const { referral_code, user_id } = await req.json();
  if (!referral_code || !user_id) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  // Find the affiliate
  const { data: affiliate } = await supabase
    .from("affiliates")
    .select("id, total_signups")
    .eq("referral_code", referral_code)
    .eq("status", "approved")
    .single();

  if (!affiliate) return NextResponse.json({ error: "Affiliate not found" }, { status: 404 });

  // Set referred_by on the new user's profile
  await supabase
    .from("profiles")
    .update({ referred_by: affiliate.id })
    .eq("id", user_id);

  // Increment signups
  await supabase
    .from("affiliates")
    .update({ total_signups: (affiliate.total_signups || 0) + 1 })
    .eq("id", affiliate.id);

  return NextResponse.json({ message: "Attributed" });
}
