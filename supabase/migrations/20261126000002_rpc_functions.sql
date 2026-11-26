-- Wishmas: server-side business logic. Every write goes through these functions,
-- which run with definer rights but check auth.uid() themselves.

-- ---------------------------------------------------------------------------
-- Randomness helpers (pgcrypto CSPRNG)
-- ---------------------------------------------------------------------------

create or replace function public.generate_room_code()
returns text
language plpgsql
volatile
set search_path = public, extensions
as $$
declare
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_bytes bytea := extensions.gen_random_bytes(6);
  v_code text := '';
  i integer;
begin
  for i in 0..5 loop
    v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % char_length(v_alphabet)) + 1, 1);
  end loop;
  return v_code;
end;
$$;

create or replace function public.secure_random_int(p_upper_exclusive integer)
returns integer
language plpgsql
volatile
set search_path = public, extensions
as $$
declare
  v_bytes bytea := extensions.gen_random_bytes(6);
  v_value bigint := 0;
  i integer;
begin
  if p_upper_exclusive < 1 then
    raise exception 'INVALID_RANGE';
  end if;
  for i in 0..5 loop
    v_value := v_value * 256 + get_byte(v_bytes, i);
  end loop;
  return (v_value % p_upper_exclusive)::integer;
end;
$$;

-- ---------------------------------------------------------------------------
-- Create a room (creator becomes organizer and first participant)
-- ---------------------------------------------------------------------------

create or replace function public.create_room(
  p_room_name text,
  p_organizer_name text,
  p_max_participants integer,
  p_gift_budget text default null,
  p_event_date date default null,
  p_description text default null,
  p_instructions text default null
)
returns table (out_room_id uuid, out_room_code text)
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_room_id uuid;
  v_code text;
  v_attempts integer := 0;
  v_room_name text := btrim(coalesce(p_room_name, ''));
  v_organizer text := btrim(coalesce(p_organizer_name, ''));
  v_budget text := nullif(btrim(coalesce(p_gift_budget, '')), '');
  v_description text := nullif(btrim(coalesce(p_description, '')), '');
  v_instructions text := nullif(btrim(coalesce(p_instructions, '')), '');
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  if char_length(v_room_name) not between 2 and 80 then
    raise exception 'INVALID_ROOM_NAME';
  end if;
  if char_length(v_organizer) not between 1 and 40 then
    raise exception 'INVALID_NAME';
  end if;
  if p_max_participants is null or p_max_participants not between 2 and 50 then
    raise exception 'INVALID_CAPACITY';
  end if;
  if char_length(coalesce(v_budget, '')) > 60
     or char_length(coalesce(v_description, '')) > 500
     or char_length(coalesce(v_instructions, '')) > 1000 then
    raise exception 'INVALID_LENGTH';
  end if;

  loop
    v_code := public.generate_room_code();
    exit when not exists (select 1 from public.rooms r where r.room_code = v_code);
    v_attempts := v_attempts + 1;
    if v_attempts >= 10 then
      raise exception 'CODE_GENERATION_FAILED';
    end if;
  end loop;

  insert into public.rooms (room_code, room_name, organizer_id, max_participants,
                            gift_budget, event_date, description, instructions)
  values (v_code, v_room_name, v_uid, p_max_participants,
          v_budget, p_event_date, v_description, v_instructions)
  returning id into v_room_id;

  insert into public.participants (room_id, user_id, name)
  values (v_room_id, v_uid, v_organizer);

  return query select v_room_id, v_code;
end;
$$;

-- ---------------------------------------------------------------------------
-- Join a room. Row lock on the room serialises concurrent joins so capacity
-- can never be exceeded. Re-joining with the same UID returns the existing seat.
-- ---------------------------------------------------------------------------

create or replace function public.join_room(p_room_code text, p_participant_name text)
returns table (out_room_id uuid, out_participant_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_room public.rooms%rowtype;
  v_participant_id uuid;
  v_count integer;
  v_name text := btrim(coalesce(p_participant_name, ''));
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_room
  from public.rooms r
  where r.room_code = upper(btrim(coalesce(p_room_code, '')))
  for update;

  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;

  select p.id into v_participant_id
  from public.participants p
  where p.room_id = v_room.id and p.user_id = v_uid;

  if found then
    return query select v_room.id, v_participant_id;
    return;
  end if;

  if char_length(v_name) not between 1 and 40 then
    raise exception 'INVALID_NAME';
  end if;
  if v_room.status = 'CLOSED' then
    raise exception 'ROOM_CLOSED';
  end if;
  if v_room.status = 'DRAW_COMPLETED' then
    raise exception 'DRAW_STARTED';
  end if;

  select count(*) into v_count from public.participants p where p.room_id = v_room.id;
  if v_count >= v_room.max_participants then
    raise exception 'ROOM_FULL';
  end if;

  if exists (
    select 1 from public.participants p
    where p.room_id = v_room.id and lower(btrim(p.name)) = lower(v_name)
  ) then
    raise exception 'NAME_TAKEN';
  end if;

  insert into public.participants (room_id, user_id, name)
  values (v_room.id, v_uid, v_name)
  returning id into v_participant_id;

  return query select v_room.id, v_participant_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Organizer room settings
-- ---------------------------------------------------------------------------

create or replace function public.update_room(
  p_room_id uuid,
  p_room_name text,
  p_max_participants integer,
  p_gift_budget text default null,
  p_event_date date default null,
  p_description text default null,
  p_instructions text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_room public.rooms%rowtype;
  v_count integer;
  v_name text := btrim(coalesce(p_room_name, ''));
  v_budget text := nullif(btrim(coalesce(p_gift_budget, '')), '');
  v_description text := nullif(btrim(coalesce(p_description, '')), '');
  v_instructions text := nullif(btrim(coalesce(p_instructions, '')), '');
begin
  if not public.is_room_organizer(p_room_id) then
    raise exception 'NOT_ORGANIZER';
  end if;

  select * into v_room from public.rooms r where r.id = p_room_id for update;

  if v_room.status = 'CLOSED' then
    raise exception 'ROOM_CLOSED';
  end if;
  if char_length(v_name) not between 2 and 80 then
    raise exception 'INVALID_ROOM_NAME';
  end if;
  if p_max_participants is null or p_max_participants not between 2 and 50 then
    raise exception 'INVALID_CAPACITY';
  end if;
  if v_room.status = 'DRAW_COMPLETED' and p_max_participants <> v_room.max_participants then
    raise exception 'DRAW_STARTED';
  end if;

  select count(*) into v_count from public.participants p where p.room_id = p_room_id;
  if p_max_participants < v_count then
    raise exception 'CAPACITY_BELOW_PARTICIPANTS';
  end if;
  if char_length(coalesce(v_budget, '')) > 60
     or char_length(coalesce(v_description, '')) > 500
     or char_length(coalesce(v_instructions, '')) > 1000 then
    raise exception 'INVALID_LENGTH';
  end if;

  update public.rooms r
  set room_name = v_name,
      max_participants = p_max_participants,
      gift_budget = v_budget,
      event_date = p_event_date,
      description = v_description,
      instructions = v_instructions
  where r.id = p_room_id;

  perform public.refresh_room_status(p_room_id);
end;
$$;

create or replace function public.close_room(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_room_organizer(p_room_id) then
    raise exception 'NOT_ORGANIZER';
  end if;

  update public.rooms set status = 'CLOSED' where id = p_room_id;
end;
$$;

create or replace function public.remove_participant(p_room_id uuid, p_participant_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_user uuid;
  v_organizer uuid;
begin
  if not public.is_room_organizer(p_room_id) then
    raise exception 'NOT_ORGANIZER';
  end if;

  select r.status, r.organizer_id into v_status, v_organizer
  from public.rooms r where r.id = p_room_id for update;

  if v_status = 'DRAW_COMPLETED' then
    raise exception 'DRAW_STARTED';
  end if;

  select p.user_id into v_user
  from public.participants p
  where p.id = p_participant_id and p.room_id = p_room_id;

  if not found then
    raise exception 'PARTICIPANT_NOT_FOUND';
  end if;
  if v_user = v_organizer then
    raise exception 'CANNOT_REMOVE_ORGANIZER';
  end if;

  delete from public.wishlists w where w.participant_id = p_participant_id;
  delete from public.participants p where p.id = p_participant_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Secret Santa draw
-- Sattolo's algorithm yields a uniformly random single-cycle permutation,
-- which is a derangement: nobody is ever assigned to themselves.
-- The row lock makes concurrent calls serialise; repeat calls are no-ops.
-- ---------------------------------------------------------------------------

create or replace function public.start_secret_santa(p_room_id uuid)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_room public.rooms%rowtype;
  v_ids uuid[];
  v_count integer;
  v_tmp uuid;
  v_j integer;
  i integer;
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_room from public.rooms r where r.id = p_room_id for update;

  if not found then
    raise exception 'ROOM_NOT_FOUND';
  end if;
  if v_room.organizer_id <> auth.uid() then
    raise exception 'NOT_ORGANIZER';
  end if;
  if v_room.status = 'DRAW_COMPLETED' then
    return;
  end if;
  if v_room.status = 'CLOSED' then
    raise exception 'ROOM_CLOSED';
  end if;

  select array_agg(p.id order by p.joined_at, p.id) into v_ids
  from public.participants p where p.room_id = p_room_id;

  v_count := coalesce(array_length(v_ids, 1), 0);

  if v_count <> v_room.max_participants then
    raise exception 'ROOM_NOT_FULL';
  end if;
  if v_count < 2 then
    raise exception 'NOT_ENOUGH_PARTICIPANTS';
  end if;
  if exists (
    select 1 from public.participants p
    where p.room_id = p_room_id
      and not exists (select 1 from public.wishlists w where w.participant_id = p.id)
  ) then
    raise exception 'WISHLISTS_INCOMPLETE';
  end if;

  for i in reverse v_count..2 loop
    v_j := 1 + public.secure_random_int(i - 1);
    v_tmp := v_ids[i];
    v_ids[i] := v_ids[v_j];
    v_ids[v_j] := v_tmp;
  end loop;

  for i in 1..v_count loop
    insert into public.assignments (room_id, giver_id, recipient_id)
    values (p_room_id, v_ids[i], v_ids[case when i = v_count then 1 else i + 1 end]);
  end loop;

  update public.rooms set status = 'DRAW_COMPLETED' where id = p_room_id;
end;
$$;

-- Returns only the caller's own assignment (zero or one row).
create or replace function public.get_my_assignment(p_room_id uuid)
returns table (out_recipient_id uuid, out_recipient_name text, out_revealed_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select rec.id, rec.name, a.revealed_at
  from public.assignments a
  join public.participants g on g.id = a.giver_id
  join public.participants rec on rec.id = a.recipient_id
  where a.room_id = p_room_id
    and g.user_id = auth.uid();
$$;

create or replace function public.mark_assignment_revealed(p_room_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.assignments a
  set revealed_at = now()
  where a.room_id = p_room_id
    and a.revealed_at is null
    and public.is_own_participant(a.giver_id);
$$;

-- Organizer sees only aggregate counts, never who is assigned to whom.
create or replace function public.get_draw_progress(p_room_id uuid)
returns table (out_total integer, out_revealed integer)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_room_organizer(p_room_id) then
    raise exception 'NOT_ORGANIZER';
  end if;

  return query
  select count(*)::integer, count(a.revealed_at)::integer
  from public.assignments a
  where a.room_id = p_room_id;
end;
$$;
