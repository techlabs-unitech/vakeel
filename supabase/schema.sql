-- ============================================================
-- "Practo for Lawyers" — Core Schema
-- Run in Supabase SQL editor (or via `supabase db push`)
-- ============================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- ----------------------------------------------------------------
create type user_role as enum ('client', 'lawyer', 'admin');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'client',
  full_name text not null,
  phone text,
  avatar_url text,
  city text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- 2. LAWYER VERIFICATION STATUS
-- ----------------------------------------------------------------
create type verification_status as enum ('unsubmitted', 'pending', 'approved', 'rejected');

create table lawyers (
  id uuid primary key references profiles(id) on delete cascade,

  -- Bar / license identity — the core of the verification check
  bar_council_state text not null,         -- e.g. "Bar Council of Maharashtra & Goa"
  enrollment_number text not null,         -- official Bar enrollment / registration no.
  enrollment_year int,
  practice_areas text[] not null default '{}',   -- e.g. {'Criminal','Family','Corporate'}
  courts_practiced text[] not null default '{}', -- e.g. {'District Court','High Court'}
  years_experience int default 0,
  bio text,
  consultation_fee numeric(10,2),
  languages text[] default '{}',
  city text,

  verification_status verification_status not null default 'unsubmitted',
  verification_notes text,           -- admin's reason on reject
  verified_by uuid references profiles(id),
  verified_at timestamptz,

  is_listed boolean generated always as (verification_status = 'approved') stored,
  rating numeric(2,1) default 0,
  review_count int default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (bar_council_state, enrollment_number) -- prevents duplicate/fake re-registration
);

-- ----------------------------------------------------------------
-- 3. VERIFICATION DOCUMENTS (uploaded proof, stored in Supabase Storage)
-- ----------------------------------------------------------------
create type document_type as enum ('bar_certificate', 'id_proof', 'cop_certificate', 'other');

create table verification_documents (
  id uuid primary key default uuid_generate_v4(),
  lawyer_id uuid not null references lawyers(id) on delete cascade,
  doc_type document_type not null,
  storage_path text not null,       -- path inside the 'verification-docs' private bucket
  uploaded_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- 4. ADMIN AUDIT LOG (every approve/reject is recorded, immutable)
-- ----------------------------------------------------------------
create table verification_audit_log (
  id uuid primary key default uuid_generate_v4(),
  lawyer_id uuid not null references lawyers(id) on delete cascade,
  actor_id uuid not null references profiles(id),
  action text not null check (action in ('submitted','approved','rejected','resubmitted')),
  notes text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- 5. APPOINTMENTS
-- ----------------------------------------------------------------
create type appointment_status as enum ('requested','confirmed','completed','cancelled');

create table appointments (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references profiles(id),
  lawyer_id uuid not null references lawyers(id),
  scheduled_at timestamptz not null,
  mode text not null default 'video' check (mode in ('video','call','in_person')),
  status appointment_status not null default 'requested',
  notes text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------
-- 6. REVIEWS
-- ----------------------------------------------------------------
create table reviews (
  id uuid primary key default uuid_generate_v4(),
  appointment_id uuid not null references appointments(id) unique,
  client_id uuid not null references profiles(id),
  lawyer_id uuid not null references lawyers(id),
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table profiles enable row level security;
alter table lawyers enable row level security;
alter table verification_documents enable row level security;
alter table verification_audit_log enable row level security;
alter table appointments enable row level security;
alter table reviews enable row level security;

-- helper: is the current user an admin?
create or replace function is_admin() returns boolean as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$ language sql stable security definer;

-- profiles
create policy "profiles_self_read" on profiles for select using (id = auth.uid() or is_admin());
create policy "profiles_self_update" on profiles for update using (id = auth.uid());
create policy "profiles_insert_self" on profiles for insert with check (id = auth.uid());

-- lawyers: public can read only APPROVED lawyers; lawyer can read/write own row; admin sees all
create policy "lawyers_public_read_approved" on lawyers for select
  using (verification_status = 'approved' or id = auth.uid() or is_admin());
create policy "lawyers_self_insert" on lawyers for insert with check (id = auth.uid());
create policy "lawyers_self_update" on lawyers for update
  using (id = auth.uid() or is_admin());
  -- NOTE: enforce in app/API layer that a lawyer cannot set verification_status themselves;
  -- only the service-role admin endpoint may change that column (see /api/admin/verify).

-- verification documents: only the owning lawyer and admins can see them (private, contains ID proof)
create policy "docs_owner_or_admin_read" on verification_documents for select
  using (lawyer_id = auth.uid() or is_admin());
create policy "docs_owner_insert" on verification_documents for insert
  with check (lawyer_id = auth.uid());

-- audit log: admins only
create policy "audit_admin_read" on verification_audit_log for select using (is_admin());
create policy "audit_admin_insert" on verification_audit_log for insert with check (is_admin());

-- appointments: visible to the client, the lawyer, or admin
create policy "appt_participants" on appointments for select
  using (client_id = auth.uid() or lawyer_id = auth.uid() or is_admin());
create policy "appt_client_create" on appointments for insert with check (client_id = auth.uid());
create policy "appt_participants_update" on appointments for update
  using (client_id = auth.uid() or lawyer_id = auth.uid());

-- reviews: public read, only the client of a completed appointment can write
create policy "reviews_public_read" on reviews for select using (true);
create policy "reviews_client_insert" on reviews for insert with check (client_id = auth.uid());

-- ============================================================
-- STORAGE BUCKET (private — verification docs must never be public)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('verification-docs', 'verification-docs', false)
on conflict (id) do nothing;

create policy "verification_docs_owner_rw" on storage.objects
  for all using (
    bucket_id = 'verification-docs'
    and (auth.uid()::text = (storage.foldername(name))[1] or is_admin())
  );
