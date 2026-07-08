# Vakeel360 — "Practo for Lawyers"

A marketplace where clients book verified lawyers, modeled on Practo's doctor-verification flow.
Stack: **Next.js (App Router) + Supabase (Postgres, Auth, Storage) + Tailwind**.

## How lawyer verification works

1. **Sign up** → user picks role `lawyer`.
2. **Onboarding form** (`/lawyer/onboarding`) → lawyer enters Bar Council state, enrollment
   number, practice areas, and uploads their Bar Council enrollment certificate (required) +
   optional ID proof. Files go to a **private** Supabase Storage bucket (`verification-docs`) —
   never public.
3. Submitting calls `POST /api/lawyers/apply`, which upserts a row in `lawyers` with
   `verification_status = 'pending'`. The client can never set this status directly — RLS only
   lets a lawyer write their own profile fields, and the verification API route itself always
   forces `pending` on submission.
4. **Admin queue** (`/admin/verifications`) lists all `pending` applications, lets an admin open
   each document via a short-lived signed URL, and Approve/Reject.
5. Decisions go through `POST /api/admin/verify`, a **service-role** route that: (a) re-checks the
   caller's `profiles.role === 'admin'` using the normal RLS-bound client (so a non-admin can't
   forge the request), then (b) uses the Supabase service-role key to update
   `verification_status` and write an immutable row to `verification_audit_log`.
6. Only lawyers with `verification_status = 'approved'` are ever selectable by the public
   `/lawyers` search page — enforced both by an `is_listed` generated column and by RLS itself
   (`lawyers_public_read_approved` policy), so even a buggy frontend query can't leak unverified
   profiles.

This two-layer design (RLS as the floor, the `/api/admin/verify` route as the only door that can
change status) means verification can't be bypassed by a compromised browser session — only a
real admin account, server-side, can approve someone.

## Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor — creates tables, enums, RLS policies, and the
   private `verification-docs` storage bucket.
3. Manually promote your own user to admin once, e.g.:
   ```sql
   update profiles set role = 'admin' where id = '<your-auth-uid>';
   ```
4. Copy `.env.example` to `.env.local` and fill in your Supabase URL, anon key, and
   **service role key** (Project Settings → API). The service role key must stay server-only.
5. `npm install && npm run dev`.

## What's scaffolded vs. what's left for you

Included: schema + RLS, lawyer onboarding + document upload, admin verification queue, public
verified-lawyer search, appointment/review tables (schema only).

Not yet built (natural next steps): auth pages (`/auth/login`, `/auth/signup` — Supabase Auth UI
or your own form), lawyer detail/booking page (`/lawyers/[id]`), appointment booking flow + video
call integration, payments, automated Bar Council registry lookup (most Indian state Bar Councils
don't expose a public verification API, so manual document review is the realistic MVP — some
platforms add OCR to pre-fill the form from the uploaded certificate as a nice-to-have).
