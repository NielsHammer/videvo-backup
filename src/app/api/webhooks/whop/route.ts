import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Videvo subscription plan IDs -> monthly credits
// These will be populated when Whop plans are created
const PLAN_CREDITS: Record<string, number> = {
  // plan_xxx: 3,   // Starter
  // plan_xxx: 7,   // Creator
  // plan_xxx: 15,  // Growth
  // plan_xxx: 35,  // Studio
};

async function log(event: string, email: string, planId: string, credits: number, status: string, error: string, raw: string) {
  await supabase.from("webhook_logs").insert({
    event, email, plan_id: planId, credits, status, error, raw_payload: raw
  });
}

async function sendWelcomeEmail(email: string, setupLink: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Videvo <noreply@videvo.io>",
      to: email,
      subject: "Welcome to Videvo — Set Your Password",
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;background:#0A0A0F;color:#e2e8f0;border-radius:12px;">
          <h1 style="font-size:24px;font-weight:800;margin-bottom:8px;color:#fff;">Welcome to Videvo</h1>
          <p style="color:#94a3b8;margin-bottom:24px;">Your account has been created. Click below to set your password and access your dashboard.</p>
          <a href="${setupLink}" style="display:inline-block;background:linear-gradient(135deg,#7C3AED,#4F46E5);color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:16px;">Set My Password</a>
          <p style="color:#64748b;font-size:13px;margin-top:24px;">Or copy this link into your browser:<br/><span style="color:#94a3b8;word-break:break-all;">${setupLink}</span></p>
          <p style="color:#64748b;font-size:12px;margin-top:32px;">This link expires in 24 hours. If you didn't expect this email, you can ignore it.</p>
        </div>
      `,
    }),
  });
  return res.ok;
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  let parsed: any = {};

  try {
    parsed = JSON.parse(rawBody);
  } catch (e) {
    await log("parse_error", "", "", 0, "error", "Could not parse JSON body", rawBody.slice(0, 500));
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = parsed.type || parsed.action || parsed.event || "unknown";
  await log(event, "", "", 0, "received", "", JSON.stringify(parsed).slice(0, 1000));

  if (event !== "payment.succeeded") {
    return NextResponse.json({ received: true });
  }

  const payment = parsed.data || parsed;
  const planId: string = payment?.plan_id || payment?.plan?.id || "";
  const amount: number = payment?.final_amount || payment?.amount || 97;
  const whopUserId: string = payment?.user_id || payment?.user?.id || "";
  let email: string = payment?.user?.email || payment?.email || "";

  await log(event, email, planId, 0, "processing", "", `userId=${whopUserId} planId=${planId} amount=${amount}`);

  if (!email && whopUserId) {
    try {
      const resp = await fetch(`https://api.whop.com/v5/users/${whopUserId}`, {
        headers: { Authorization: `Bearer ${process.env.WHOP_API_KEY}` }
      });
      const userData = await resp.json();
      email = userData?.email || userData?.data?.email || "";
      await log(event, email, planId, 0, "email_lookup", "", `Whop API response: ${JSON.stringify(userData).slice(0, 300)}`);
    } catch (err: any) {
      await log(event, "", planId, 0, "email_lookup_failed", err.message, "");
    }
  }

  if (!email) {
    await log(event, "", planId, 0, "error", "No email found after all attempts", JSON.stringify(payment).slice(0, 500));
    return NextResponse.json({ error: "No email" }, { status: 400 });
  }

  const totalCredits: number = PLAN_CREDITS[planId] ?? 3; // Default to starter
  await log(event, email, planId, totalCredits, "credits_calculated", "", "");

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id, credits_remaining")
    .eq("email", email)
    .single();

  let userId: string;

  if (existingProfile) {
    userId = existingProfile.id;
    const newBalance = (existingProfile.credits_remaining || 0) + totalCredits;
    await supabase.from("profiles").update({ credits_remaining: newBalance }).eq("id", userId);
    await log(event, email, planId, totalCredits, "credits_added", "", `userId=${userId} newBalance=${newBalance}`);
  } else {
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      email_confirm: true,
      password: Math.random().toString(36).slice(-12),
    });

    if (authError || !authData?.user) {
      await log(event, email, planId, totalCredits, "error", `Auth create error: ${authError?.message}`, "");
      return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
    }

    userId = authData.user.id;
    await log(event, email, planId, totalCredits, "auth_user_created", "", `userId=${userId}`);

    await new Promise(resolve => setTimeout(resolve, 1000));

    const { error: upsertError } = await supabase.from("profiles").upsert({
      id: userId,
      email,
      credits_remaining: totalCredits,
      subscription_tier: Object.entries(PLAN_CREDITS).find(([k]) => k === planId)?.[1] === 3 ? "starter" :
                          Object.entries(PLAN_CREDITS).find(([k]) => k === planId)?.[1] === 7 ? "creator" :
                          Object.entries(PLAN_CREDITS).find(([k]) => k === planId)?.[1] === 15 ? "growth" : "studio",
      subscription_status: "active",
    }, { onConflict: "id" });

    if (upsertError) {
      await log(event, email, planId, totalCredits, "error", `Profile upsert error: ${upsertError.message}`, "");
      return NextResponse.json({ error: upsertError.message }, { status: 500 });
    }

    await log(event, email, planId, totalCredits, "profile_created", "", `userId=${userId}`);

    const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: "https://videvo.io/auth/set-password" },
    });

    if (linkError || !linkData?.properties?.action_link) {
      await log(event, email, planId, totalCredits, "email_warning", `generateLink error: ${linkError?.message}`, "");
    } else {
      const setupLink = linkData.properties.action_link;
      const emailSent = await sendWelcomeEmail(email, setupLink);
      if (emailSent) {
        await log(event, email, planId, totalCredits, "setup_email_sent", "", "");
      } else {
        await log(event, email, planId, totalCredits, "email_warning", "Resend API call failed", "");
      }
    }
  }

  await supabase.from("credit_logs").insert({
    user_id: userId,
    amount: totalCredits,
    type: "subscription",
    description: `Whop subscription - plan ${planId || "unknown"} - $${amount}`,
  });

  await log(event, email, planId, totalCredits, "success", "", "");
  return NextResponse.json({ success: true, credits: totalCredits });
}
