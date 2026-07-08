"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

const PRACTICE_AREAS = [
  "Criminal","Family","Corporate","Property","Civil",
  "Labour & Employment","Tax","Intellectual Property","Consumer","Immigration",
];

export default function LawyerOnboardingPage() {
  const supabase = createClient();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState("");
  const [barCertFile, setBarCertFile] = useState<File | null>(null);
  const [idFile, setIdFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    bar_council_state: "",
    enrollment_number: "",
    enrollment_year: "",
    years_experience: "",
    city: "",
    bio: "",
    consultation_fee: "",
    practice_areas: [] as string[],
  });

  function toggleArea(area: string) {
    setForm((f) => ({
      ...f,
      practice_areas: f.practice_areas.includes(area)
        ? f.practice_areas.filter((a) => a !== area)
        : [...f.practice_areas, area],
    }));
  }

  async function uploadDoc(file: File, docType: string, userId: string): Promise<string> {
    const ext = file.name.split(".").pop();
    const path = `${userId}/${docType}-${Date.now()}.${ext}`;
    setUploadProgress(`Uploading ${docType.replace("_", " ")}…`);
    const { error } = await supabase.storage
      .from("verification-docs")
      .upload(path, file, { upsert: true });
    if (error) {
      // Give a clear message if the bucket is missing
      if (error.message?.includes("Bucket not found") || error.message?.includes("bucket")) {
        throw new Error(
          'Storage bucket "verification-docs" not found. Please create it in your Supabase dashboard under Storage → New Bucket (set it to private).'
        );
      }
      throw new Error(`File upload failed: ${error.message}`);
    }
    return path;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setUploadProgress("");

    if (!barCertFile) {
      setError("Please upload your Bar Council enrollment certificate.");
      return;
    }
    if (!form.bar_council_state || !form.enrollment_number) {
      setError("Bar Council state and enrollment number are required.");
      return;
    }
    if (form.practice_areas.length === 0) {
      setError("Please select at least one practice area.");
      return;
    }

    setSubmitting(true);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Session expired — please sign in again.");

      const documents: { doc_type: string; storage_path: string }[] = [];

      documents.push({
        doc_type: "bar_certificate",
        storage_path: await uploadDoc(barCertFile, "bar_certificate", user.id),
      });

      if (idFile) {
        documents.push({
          doc_type: "id_proof",
          storage_path: await uploadDoc(idFile, "id_proof", user.id),
        });
      }

      setUploadProgress("Submitting application…");

      const res = await fetch("/api/lawyers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bar_council_state: form.bar_council_state,
          enrollment_number: form.enrollment_number,
          enrollment_year: form.enrollment_year ? parseInt(form.enrollment_year) : null,
          years_experience: form.years_experience ? parseInt(form.years_experience) : 0,
          city: form.city,
          bio: form.bio,
          consultation_fee: form.consultation_fee ? parseFloat(form.consultation_fee) : null,
          practice_areas: form.practice_areas,
          documents,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? `Server error ${res.status}`);

      router.push("/dashboard/lawyer");
    } catch (err: any) {
      setError(err.message ?? "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
      setUploadProgress("");
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1">Get verified to practice on the platform</h1>
        <p className="text-stone-500 text-sm">
          Our team checks every profile against Bar Council records before it goes live.
          This usually takes 1–2 business days.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bar council details */}
        <div className="border rounded-xl p-5 space-y-4">
          <h2 className="font-medium text-sm text-stone-500 uppercase tracking-wide">Bar Council details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Bar Council (state) *</label>
              <input
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                placeholder="e.g. Bar Council of Maharashtra"
                value={form.bar_council_state}
                onChange={(e) => setForm({ ...form, bar_council_state: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Enrollment number *</label>
              <input
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                placeholder="e.g. MAH/1234/2015"
                value={form.enrollment_number}
                onChange={(e) => setForm({ ...form, enrollment_number: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Enrollment year</label>
              <input
                type="number"
                min="1950" max={new Date().getFullYear()}
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                placeholder="2015"
                value={form.enrollment_year}
                onChange={(e) => setForm({ ...form, enrollment_year: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Years of experience</label>
              <input
                type="number" min="0"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                placeholder="8"
                value={form.years_experience}
                onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Consultation fee (₹)</label>
              <input
                type="number" min="0"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                placeholder="1500"
                value={form.consultation_fee}
                onChange={(e) => setForm({ ...form, consultation_fee: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">City</label>
            <input
              className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
              placeholder="Mumbai"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
        </div>

        {/* Practice areas */}
        <div className="border rounded-xl p-5">
          <h2 className="font-medium text-sm text-stone-500 uppercase tracking-wide mb-3">Practice areas *</h2>
          <div className="flex flex-wrap gap-2">
            {PRACTICE_AREAS.map((area) => (
              <button
                type="button"
                key={area}
                onClick={() => toggleArea(area)}
                className={`px-3 py-1.5 rounded-full text-sm border transition ${
                  form.practice_areas.includes(area)
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-700 border-stone-300 hover:border-stone-500"
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div className="border rounded-xl p-5">
          <h2 className="font-medium text-sm text-stone-500 uppercase tracking-wide mb-3">Short bio</h2>
          <textarea
            className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
            rows={4}
            placeholder="Tell clients about your background, specialisation, and approach..."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>

        {/* Documents */}
        <div className="border rounded-xl p-5 bg-stone-50 space-y-4">
          <h2 className="font-medium text-sm text-stone-500 uppercase tracking-wide">Verification documents</h2>

          <div>
            <label className="block text-sm font-medium mb-1">
              Bar Council enrollment certificate <span className="text-red-500">*</span>
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="text-sm"
              onChange={(e) => setBarCertFile(e.target.files?.[0] ?? null)}
              required
            />
            <p className="text-xs text-stone-400 mt-1">PDF, JPG or PNG</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Government ID proof <span className="text-stone-400">(optional — speeds up review)</span>
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="text-sm"
              onChange={(e) => setIdFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <p className="text-xs text-stone-400">
            🔒 Documents are stored privately and are only visible to you and our verification team.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-stone-900 text-white rounded-lg py-3 font-medium text-sm disabled:opacity-50 transition"
        >
          {submitting ? (uploadProgress || "Submitting…") : "Submit for verification"}
        </button>
      </form>
    </main>
  );
}
