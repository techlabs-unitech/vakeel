"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

type LawyerApplication = {
  id: string;
  bar_council_state: string;
  enrollment_number: string;
  enrollment_year: number | null;
  practice_areas: string[];
  city: string | null;
  bio: string | null;
  verification_status: string;
  updated_at: string;
  profiles: { full_name: string } | null;
  verification_documents: { doc_type: string; storage_path: string }[];
};

export default function AdminVerificationsPage() {
  const supabase = createClient();
  const [apps, setApps] = useState<LawyerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [deciding, setDeciding] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/admin/applications");
      const json = await res.json();

      if (!res.ok) {
        setFetchError(json.error ?? `Server error ${res.status}`);
        return;
      }
      setApps(json.data ?? []);
    } catch (err: any) {
      setFetchError(err.message ?? "Failed to load applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function getDocUrl(path: string) {
    const { data, error } = await supabase.storage
      .from("verification-docs")
      .createSignedUrl(path, 60 * 5);
    if (error) {
      alert("Could not open document: " + error.message);
      return;
    }
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  }

  async function decide(lawyer_id: string, action: "approved" | "rejected") {
    const notes = rejectReason[lawyer_id];
    if (action === "rejected" && !notes?.trim()) {
      alert("Please enter a reason before rejecting.");
      return;
    }
    setDeciding(lawyer_id);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lawyer_id, action, notes }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert("Error: " + (json.error ?? "Unknown error"));
        return;
      }
      // Remove from queue on success
      setApps((prev) => prev.filter((a) => a.id !== lawyer_id));
    } catch (err: any) {
      alert("Failed: " + err.message);
    } finally {
      setDeciding(null);
    }
  }

  // ── Loading ──
  if (loading) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-semibold mb-6">Verification queue</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border rounded-xl p-5 animate-pulse">
              <div className="h-4 bg-stone-100 rounded w-1/3 mb-3" />
              <div className="h-3 bg-stone-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </main>
    );
  }

  // ── Error ──
  if (fetchError) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-semibold mb-4">Verification queue</h1>
        <div className="border border-red-200 bg-red-50 rounded-xl px-5 py-4">
          <p className="text-sm font-medium text-red-700 mb-1">Failed to load applications</p>
          <p className="text-sm text-red-600">{fetchError}</p>
          <button
            onClick={load}
            className="mt-3 text-sm underline text-red-700"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  // ── Queue ──
  return (
    <main className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Verification queue</h1>
          <p className="text-stone-500 text-sm mt-0.5">
            {apps.length} application{apps.length !== 1 ? "s" : ""} awaiting review
          </p>
        </div>
        <button
          onClick={load}
          className="text-sm border border-stone-200 rounded-lg px-3 py-1.5 text-stone-500 hover:text-stone-800 transition"
        >
          ↺ Refresh
        </button>
      </div>

      <div className="space-y-5">
        {apps.map((app) => (
          <div key={app.id} className="border rounded-xl p-5">
            {/* Header */}
            <div className="flex justify-between items-start mb-3">
              <div>
                <h2 className="font-semibold text-base">
                  {app.profiles?.full_name ?? "Unnamed lawyer"}
                </h2>
                <p className="text-sm text-stone-500 mt-0.5">
                  {app.bar_council_state} · #{app.enrollment_number}
                  {app.enrollment_year ? ` · enrolled ${app.enrollment_year}` : ""}
                </p>
                {app.city && (
                  <p className="text-sm text-stone-400">{app.city}</p>
                )}
              </div>
              <span className="text-xs bg-amber-100 text-amber-700 font-medium px-2.5 py-1 rounded-full">
                ⏳ Pending
              </span>
            </div>

            {/* Practice areas */}
            {app.practice_areas?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {app.practice_areas.map((a) => (
                  <span
                    key={a}
                    className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full"
                  >
                    {a}
                  </span>
                ))}
              </div>
            )}

            {/* Bio */}
            {app.bio && (
              <p className="text-sm text-stone-600 mb-3 leading-relaxed">{app.bio}</p>
            )}

            {/* Documents */}
            {app.verification_documents?.length > 0 ? (
              <div className="flex flex-wrap gap-3 mb-4">
                {app.verification_documents.map((doc) => (
                  <button
                    key={doc.storage_path}
                    onClick={() => getDocUrl(doc.storage_path)}
                    className="inline-flex items-center gap-1 text-sm text-blue-600 underline hover:text-blue-800"
                  >
                    📄 View {doc.doc_type.replace(/_/g, " ")} ↗
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-400 mb-4">No documents uploaded</p>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
              <input
                placeholder="Reason for rejection (required if rejecting)…"
                className="flex-1 border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-stone-300"
                value={rejectReason[app.id] ?? ""}
                onChange={(e) =>
                  setRejectReason((r) => ({ ...r, [app.id]: e.target.value }))
                }
              />
              <button
                onClick={() => decide(app.id, "rejected")}
                disabled={deciding === app.id}
                className="px-3 py-1.5 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
              >
                Reject
              </button>
              <button
                onClick={() => decide(app.id, "approved")}
                disabled={deciding === app.id}
                className="px-4 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition disabled:opacity-50"
              >
                {deciding === app.id ? "Saving…" : "✓ Approve"}
              </button>
            </div>
          </div>
        ))}

        {apps.length === 0 && (
          <div className="text-center py-16 text-stone-400">
            <p className="text-4xl mb-3">✅</p>
            <p className="font-medium text-stone-600">Queue is empty</p>
            <p className="text-sm mt-1">All applications have been reviewed.</p>
          </div>
        )}
      </div>
    </main>
  );
}
