import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

// POST /api/lawyers/apply
// Body: { bar_council_state, enrollment_number, enrollment_year, practice_areas,
//         courts_practiced, years_experience, bio, city, languages, documents: [{doc_type, storage_path}] }
export async function POST(req: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const {
    bar_council_state,
    enrollment_number,
    enrollment_year,
    practice_areas = [],
    courts_practiced = [],
    years_experience,
    bio,
    city,
    languages = [],
    documents = [],
  } = body;

  if (!bar_council_state || !enrollment_number) {
    return NextResponse.json(
      { error: "Bar council state and enrollment number are required." },
      { status: 400 }
    );
  }
  if (!documents.length) {
    return NextResponse.json(
      { error: "At least one verification document (Bar Certificate) is required." },
      { status: 400 }
    );
  }

  // Mark this profile as a lawyer
  await supabase.from("profiles").update({ role: "lawyer" }).eq("id", user.id);

  // Upsert the lawyer record — always reset to 'pending' on (re)submission,
  // never let the client set verification_status directly.
  const { error: upsertError } = await supabase.from("lawyers").upsert({
    id: user.id,
    bar_council_state,
    enrollment_number,
    enrollment_year,
    practice_areas,
    courts_practiced,
    years_experience,
    bio,
    city,
    languages,
    verification_status: "pending",
    verification_notes: null,
    verified_by: null,
    verified_at: null,
    updated_at: new Date().toISOString(),
  });

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 400 });
  }

  // Attach uploaded document references
  const docRows = documents.map((d: { doc_type: string; storage_path: string }) => ({
    lawyer_id: user.id,
    doc_type: d.doc_type,
    storage_path: d.storage_path,
  }));
  const { error: docError } = await supabase.from("verification_documents").insert(docRows);
  if (docError) {
    return NextResponse.json({ error: docError.message }, { status: 400 });
  }

  await supabase.from("verification_audit_log").insert({
    lawyer_id: user.id,
    actor_id: user.id,
    action: "submitted",
    notes: "Lawyer submitted application for verification.",
  });

  return NextResponse.json({ status: "pending" });
}
