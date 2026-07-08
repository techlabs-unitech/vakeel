import { createClient } from "@/lib/supabase-server";
import Link from "next/link";

export default async function LawyersPage({
  searchParams,
}: {
  searchParams: { area?: string; city?: string };
}) {
  const supabase = createClient();

  let query = supabase
    .from("lawyers")
    .select("id, city, practice_areas, years_experience, consultation_fee, rating, review_count, profiles!lawyers_id_fkey(full_name, avatar_url)")
    .eq("verification_status", "approved")
    .order("rating", { ascending: false });

  if (searchParams.area) query = query.contains("practice_areas", [searchParams.area]);
  if (searchParams.city) query = query.eq("city", searchParams.city);

  const { data: lawyers } = await query;

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-semibold mb-1">Find a verified lawyer</h1>
      <p className="text-stone-600 mb-8">
        Every lawyer listed here has passed Bar Council verification.
      </p>

      <div className="grid sm:grid-cols-2 gap-4">
        {(lawyers ?? []).map((l: any) => (
          <Link
            key={l.id}
            href={`/lawyers/${l.id}`}
            className="border rounded-lg p-4 hover:border-stone-400 transition"
          >
            <div className="flex items-center gap-2">
              <h2 className="font-medium">{l.profiles?.full_name}</h2>
              <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                ✓ Verified
              </span>
            </div>
            <p className="text-sm text-stone-600 mt-1">
              {l.city} · {l.years_experience ?? 0} yrs experience
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(l.practice_areas ?? []).slice(0, 3).map((a: string) => (
                <span key={a} className="text-xs bg-stone-100 px-2 py-1 rounded-full">
                  {a}
                </span>
              ))}
            </div>
            <p className="text-sm mt-2">
              ★ {l.rating || "New"} {l.review_count ? `(${l.review_count})` : ""} ·{" "}
              {l.consultation_fee ? `₹${l.consultation_fee}/consult` : "Fee on request"}
            </p>
          </Link>
        ))}
        {(!lawyers || lawyers.length === 0) && (
          <p className="text-stone-500 text-sm">No verified lawyers match yet.</p>
        )}
      </div>
    </main>
  );
}
