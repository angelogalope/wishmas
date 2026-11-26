-- Wishmas: core schema, integrity constraints, status automation and row level security.

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (room_code ~ '^[A-Z2-9]{6}$'),
  room_name text not null check (char_length(btrim(room_name)) between 2 and 80),
  organizer_id uuid not null references auth.users (id) on delete cascade,
  max_participants integer not null check (max_participants between 2 and 50),
  gift_budget text check (gift_budget is null or char_length(gift_budget) <= 60),
  event_date date,
  description text check (description is null or char_length(description) <= 500),
  instructions text check (instructions is null or char_length(instructions) <= 1000),
  status text not null default 'WAITING'
    check (status in ('WAITING', 'FULL', 'DRAW_READY', 'DRAW_COMPLETED', 'CLOSED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index rooms_organizer_idx on public.rooms (organizer_id);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  joined_at timestamptz not null default now(),
  constraint participants_room_user_key unique (room_id, user_id),
  constraint participants_id_room_key unique (id, room_id)
);

create unique index participants_room_name_key on public.participants (room_id, lower(btrim(name)));
create index participants_user_idx on public.participants (user_id);

create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants (id) on delete cascade,
  item_name text not null check (char_length(btrim(item_name)) between 1 and 120),
  description text check (description is null or char_length(description) <= 1000),
  image_path text check (image_path is null or char_length(image_path) <= 300),
  estimated_price numeric(10, 2)
    check (estimated_price is null or (estimated_price >= 0 and estimated_price <= 100000)),
  product_url text
    check (product_url is null or (char_length(product_url) <= 500 and product_url ~* '^https?://[^\s]+$')),
  priority text not null default 'MEDIUM' check (priority in ('LOW', 'MEDIUM', 'HIGH')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index wishlists_participant_idx on public.wishlists (participant_id);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  giver_id uuid not null,
  recipient_id uuid not null,
  revealed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint assignments_giver_fk foreign key (giver_id, room_id)
    references public.participants (id, room_id) on delete cascade,
  constraint assignments_recipient_fk foreign key (recipient_id, room_id)
    references public.participants (id, room_id) on delete cascade,
  constraint assignments_room_giver_key unique (room_id, giver_id),
  constraint assignments_room_recipient_key unique (room_id, recipient_id),
  constraint assignments_no_self_check check (giver_id <> recipient_id)
);

create index assignments_giver_idx on public.assignments (giver_id);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger rooms_set_updated_at
  before update on public.rooms
  for each row execute function public.set_updated_at();

create trigger wishlists_set_updated_at
  before update on public.wishlists
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Helper functions (security definer so policies never recurse into RLS)
-- ---------------------------------------------------------------------------

create or replace function public.is_room_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.participants p
    where p.room_id = p_room_id and p.user_id = auth.uid()
  );
$$;

create or replace function public.is_room_organizer(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.rooms r
    where r.id = p_room_id and r.organizer_id = auth.uid()
  );
$$;

create or replace function public.is_own_participant(p_participant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.participants p
    where p.id = p_participant_id and p.user_id = auth.uid()
  );
$$;

create or replace function public.is_own_participant_in_room(p_room_id uuid, p_participant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.participants p
    where p.id = p_participant_id
      and p.room_id = p_room_id
      and p.user_id = auth.uid()
  );
$$;

create or replace function public.participant_room_id(p_participant_id uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.room_id from public.participants p where p.id = p_participant_id;
$$;

create or replace function public.is_room_editable(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.rooms r
    where r.id = p_room_id and r.status not in ('CLOSED', 'DRAW_COMPLETED')
  );
$$;

create or replace function public.can_edit_participant_wishlist(p_participant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.participants p
    where p.id = p_participant_id
      and p.user_id = auth.uid()
      and public.is_room_editable(p.room_id)
  );
$$;

-- ---------------------------------------------------------------------------
-- Room status automation: WAITING -> FULL -> DRAW_READY, DRAW_COMPLETED and
-- CLOSED are set by the draw and the organizer respectively.
-- ---------------------------------------------------------------------------

create or replace function public.refresh_room_status(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_max integer;
  v_total integer;
  v_ready integer;
  v_next text;
begin
  select r.status, r.max_participants into v_status, v_max
  from public.rooms r where r.id = p_room_id;

  if not found or v_status in ('CLOSED', 'DRAW_COMPLETED') then
    return;
  end if;

  select count(*) into v_total from public.participants p where p.room_id = p_room_id;

  select count(*) into v_ready
  from public.participants p
  where p.room_id = p_room_id
    and exists (select 1 from public.wishlists w where w.participant_id = p.id);

  v_next := case
    when v_total < v_max then 'WAITING'
    when v_ready < v_total then 'FULL'
    else 'DRAW_READY'
  end;

  if v_next is distinct from v_status then
    update public.rooms set status = v_next where id = p_room_id;
  end if;
end;
$$;

create or replace function public.trg_participants_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_room_status(old.room_id);
  else
    perform public.refresh_room_status(new.room_id);
  end if;
  return null;
end;
$$;

create trigger participants_refresh_room_status
  after insert or delete on public.participants
  for each row execute function public.trg_participants_status();

create or replace function public.trg_wishlists_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room uuid;
begin
  select p.room_id into v_room
  from public.participants p
  where p.id = (case when tg_op = 'DELETE' then old.participant_id else new.participant_id end);

  if v_room is not null then
    perform public.refresh_room_status(v_room);
  end if;
  return null;
end;
$$;

create trigger wishlists_refresh_room_status
  after insert or delete on public.wishlists
  for each row execute function public.trg_wishlists_status();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Writes to rooms, participants and assignments happen only through the
-- security definer RPC functions in the next migration.
-- ---------------------------------------------------------------------------

alter table public.rooms enable row level security;
alter table public.participants enable row level security;
alter table public.wishlists enable row level security;
alter table public.assignments enable row level security;

revoke insert, update, delete on public.rooms, public.participants, public.assignments
  from anon, authenticated;

create policy rooms_select_member_or_organizer
  on public.rooms for select to authenticated
  using (organizer_id = auth.uid() or public.is_room_member(id));

create policy participants_select_room_members
  on public.participants for select to authenticated
  using (public.is_room_member(room_id));

create policy wishlists_select_room_members
  on public.wishlists for select to authenticated
  using (public.is_room_member(public.participant_room_id(participant_id)));

create policy wishlists_insert_own
  on public.wishlists for insert to authenticated
  with check (public.can_edit_participant_wishlist(participant_id));

create policy wishlists_update_own
  on public.wishlists for update to authenticated
  using (public.can_edit_participant_wishlist(participant_id))
  with check (public.can_edit_participant_wishlist(participant_id));

create policy wishlists_delete_own
  on public.wishlists for delete to authenticated
  using (public.can_edit_participant_wishlist(participant_id));

-- Each guest can only read rows where they are the gift giver. The organizer
-- has no policy that exposes the full assignment list.
create policy assignments_select_own_giver
  on public.assignments for select to authenticated
  using (public.is_own_participant(giver_id));

-- ---------------------------------------------------------------------------
-- Realtime: broadcast room, participant and wishlist changes.
-- Assignments are intentionally NOT published.
-- ---------------------------------------------------------------------------

alter table public.rooms replica identity full;
alter table public.participants replica identity full;

alter publication supabase_realtime add table public.rooms, public.participants, public.wishlists;
