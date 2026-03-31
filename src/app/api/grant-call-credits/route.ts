import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * POST /api/grant-call-credits
 * Body: { user_id: string }
 * Called by admin after a strategy call to grant 2 free videos.
 * Sets implementation_call_attended = true, adds 2 credits, logs it.
 * Idempotent: if already attended, returns 200 with no changes.
 */
export async function POST(req: NextRequest) {
  const { user_id } = await req.json();
  if (!user_id) return NextResponse.json({ error: "Missing user_id" }, { status: 400 });

  // Verify caller is admin
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const token = authHeader.slice(7);
  const { data: { user: caller } } = await supabase.auth.getUser(token);
  if (!caller) return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  const { data: callerProfile } = await supabase.from("profiles").select("role").eq("id", caller.id).single();
  if (callerProfile?.role !== "admin") return NextResponse.json({ error: "Admin only" }, { status: 403 });

  // Get target user
  const { data: profile } = await supabase.from("profiles").select("credits_remaining, implementation_call_attended").eq("id", user_id).single();
  if (!profile) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Idempotent: already attended
  if (profile.implementation_call_attended) {
    return NextResponse.json({ message: "Already attended, no changes" });
  }

  // Grant 2 credits
  const newCredits = (profile.credits_remaining || 0) + 2;
  await supabase.from("profiles").update({
    credits_remaining: newCredits,
    implementation_call_attended: true,
  }).eq("id", user_id);

  // Log it
  await supabase.from("credit_logs").insert({
    user_id,
    amount: 2,
    type: "strategy_call_bonus",
    description: "2 free videos for attending strategy call",
  });

  return NextResponse.json({ message: "Granted 2 credits", new_balance: newCredits });
}
