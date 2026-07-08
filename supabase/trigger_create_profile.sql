-- Run this in your Supabase SQL editor
-- It auto-creates a profiles row whenever a new auth.users row is inserted.
-- This runs as the DB owner so it bypasses RLS entirely — no timing issue.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'client')::user_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Drop if exists then recreate
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
