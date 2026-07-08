"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import Link from "next/link";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  unsubmitted: { label: "Not submitted", color: "bg-stone-100 text-stone-600", icon: "📋" },
  pending:     { label: "Under review", color: "bg-amber-100 text-amber-700", icon: "⏳" },
  approved:    { label: "Verified", color: "bg-emerald-100 text-emerald-700", icon: "✅" },
  rejected:    { label: "Rejected", color: "bg-red-100 text-red-700", icon: "❌" },
};

export default function LawyerDashboard() {
  const supabase = createClient();
  const [profile, setProfile] = useState<any>(null);
  const [lawyer, setLawyer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const [{ data: p }, { data: l }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("lawyers").select("*").eq("id", user.id).single(),
      ]);
      setProfile(p);
      setLawyer(l);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <main className="p-8 text-stone-500">Loading…</main>;

  const status = lawyer?.verification_status ?? "unsubmitted";
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.unsubmitted;

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold mb-1">My dashboard</h1>
      <p className="text-stone-500 text-sm mb-8">Welcome back, {profile?.full_name}</p>

      {/* Verification status card */}
      <div className="border rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-medium">Verification status</h2>
          <span className={`text-xs font-medium px-3 py-1 rounded-full ${cfg.color}`}>
            {cfg.icon} {cfg.label}
          </span>
        </div>

        {status === "unsubmitted" && (
          <p className="text-sm text-stone-500 mb-4">You haven't submitted your verification yet.</p>
        )}
        {status === "pending" && (
          <p className="text-sm text-stone-500">
            Your application is being reviewed by our team. This usually takes 1–2 business days.
          </p>
        )}
        {status === "approved" && (
          <p className="text-sm text-stone-500">
            Your profile is live and visible to clients. You can receive bookings now.
          </p>
        )}
        {status === "rejected" && (
          <>
            <p className="text-sm text-red-600 mb-2">
              <strong>Reason:</strong> {lawyer?.verification_notes ?? "No reason provided."}
            </p>
            <p className="text-sm text-stone-500">Please correct the issue and resubmit.</p>
          </>
        )}

        {(status === "unsubmitted" || status === "rejected") && (
          <Link
            href="/lawyer/onboarding"
            className="mt-4 inline-block bg-stone-900 text-white px-4 py-2 rounded-lg text-sm font-medium"
          >
            {status === "rejected" ? "Resubmit application →" : "Submit for verification →"}
          </Link>
        )}
      </div>

      {/* Profile summary (only if submitted) */}
      {lawyer && (
        <div className="border rounded-xl p-5">
          <h2 className="font-medium mb-3">Your profile</h2>
          <dl className="text-sm space-y-2">
            <div className="flex gap-2"><dt className="text-stone-400 w-40">Bar Council</dt><dd>{lawyer.bar_council_state}</dd></div>
            <div className="flex gap-2"><dt className="text-stone-400 w-40">Enrollment no.</dt><dd>{lawyer.enrollment_number}</dd></div>
            <div className="flex gap-2"><dt className="text-stone-400 w-40">City</dt><dd>{lawyer.city ?? "—"}</dd></div>
            <div className="flex gap-2"><dt className="text-stone-400 w-40">Practice areas</dt><dd>{lawyer.practice_areas?.join(", ") ?? "—"}</dd></div>
            <div className="flex gap-2"><dt className="text-stone-400 w-40">Fee</dt><dd>{lawyer.consultation_fee ? `₹${lawyer.consultation_fee}` : "—"}</dd></div>
          </dl>
          <Link href="/lawyer/onboarding" className="mt-4 inline-block text-sm underline text-stone-500">
            Edit profile →
          </Link>
        </div>
      )}
    </main>
  );
}
