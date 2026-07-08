import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase-server";

// POST /api/admin/verify
// Body: { lawyer_id, action: 'approved' | 'rejected', notes? }
// This is the ONLY place verification_status is allowed to change.
export async function POST(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Confirm caller is actually an admin (checked against the regular, RLS-bound client)
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden — admin only." }, { status: 403 });
  }

  const { lawyer_id, action, notes } = await req.json();

  if (!lawyer_id || !["approved", "rejected"].includes(action)) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }
  if (action === "rejected" && !notes) {
    return NextResponse.json(
      { error: "A reason is required when rejecting an application." },
      { status: 400 }
    );
  }

  // Use the service-role client to write the privileged status change
  const admin = createAdminClient();

  const { error: updateError } = await admin
    .from("lawyers")
    .update({
      verification_status: action,
      verification_notes: notes ?? null,
      verified_by: user.id,
      verified_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", lawyer_id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 400 });
  }

  await admin.from("verification_audit_log").insert({
    lawyer_id,
    actor_id: user.id,
    action,
    notes: notes ?? null,
  });

  return NextResponse.json({ status: action });
}
