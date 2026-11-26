-- Explicit privileges for the guest role. RLS still decides which rows are visible;
-- these grants only allow the role to reach the tables and functions at all.

grant usage on schema public to anon, authenticated;

grant select on public.rooms, public.participants, public.wishlists, public.assignments
  to authenticated;
grant insert, update, delete on public.wishlists to authenticated;

grant execute on all functions in schema public to authenticated;
