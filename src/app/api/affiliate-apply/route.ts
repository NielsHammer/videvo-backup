import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * POST /api/affiliate-apply
 * Body: { note?: string }
 * Creates a pending affiliate application for the authenticated user.
 */
export async function POST(req: NextRequest) {
  const { note } = await req.json().catch(() => ({ note: "" }));

  // Get authenticated user
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data: { user } } = await supabase.auth.getUser(authHeader.slice(7));
  if (!user) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

  // Check if already applied
  const { data: existing } = await supabase
    .from("affiliates")
    .select("id, status")
    .eq("user_id", user.id)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Already applied", status: existing.status }, { status: 409 });
  }

  // Generate unique referral code
  const code = crypto.randomUUID().slice(0, 8);

  const { data, error } = await supabase.from("affiliates").insert({
    user_id: user.id,
    referral_code: code,
    status: "pending",
    application_note: note || null,
    total_clicks: 0,
    total_signups: 0,
    total_revenue: 0,
    total_commission: 0,
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
