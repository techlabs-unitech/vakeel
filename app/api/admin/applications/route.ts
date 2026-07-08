import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase-server";

// GET /api/admin/applications
// Returns all pending lawyer applications.
// Uses service-role client so RLS never blocks the join.
export async function GET() {
  // 1. Verify the caller is an admin using the normal (RLS-bound) client
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden — admin only." }, { status: 403 });
  }

  // 2. Fetch data with service-role client — bypasses all RLS
  const admin = createAdminClient();

  // "profiles!lawyers_id_fkey" tells PostgREST to use lawyers.id → profiles.id
  // (not lawyers.verified_by → profiles.id, which is the other FK on the same table)
  const { data, error } = await admin
    .from("lawyers")
    .select(
      `id, bar_council_state, enrollment_number, enrollment_year,
       practice_areas, city, bio, verification_status, updated_at,
       profiles!lawyers_id_fkey ( full_name ),
       verification_documents ( doc_type, storage_path )`
    )
    .eq("verification_status", "pending")
    .order("updated_at", { ascending: true });

  if (error) {
    console.error("Admin applications fetch error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}
