-- ============================================================
-- PATCH — run this in Supabase SQL editor
-- Fixes two RLS bugs that caused admin queue to appear empty
-- ============================================================

-- FIX 1: Audit log insert was blocked for lawyers.
-- The original policy only allowed admins to insert, but lawyers
-- need to insert a 'submitted' row when they apply.
-- Drop the old policy and replace with a proper one.

drop policy if exists "audit_admin_insert" on verification_audit_log;

-- Admins can insert any action; lawyers can only insert 'submitted'/'resubmitted'
create policy "audit_insert" on verification_audit_log
  for insert with check (
    is_admin()
    or (
      actor_id = auth.uid()
      and action in ('submitted', 'resubmitted')
    )
  );

-- FIX 2: Audit log read — allow lawyers to see their own history
drop policy if exists "audit_admin_read" on verification_audit_log;

create policy "audit_read" on verification_audit_log
  for select using (
    is_admin()
    or lawyer_id = auth.uid()
  );

-- FIX 3: Ensure lawyers can update their own row
-- (needed for resubmission via upsert)
drop policy if exists "lawyers_self_update" on lawyers;

create policy "lawyers_self_update" on lawyers
  for update using (id = auth.uid() or is_admin());

-- Verify the is_admin() function exists and is correct
create or replace function is_admin() returns boolean as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$ language sql stable security definer set search_path = public;
