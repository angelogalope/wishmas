-- Raise the maximum room capacity from 50 to 200.

alter table public.rooms drop constraint if exists rooms_max_participants_check;
alter table public.rooms
  add constraint rooms_max_participants_check check (max_participants between 2 and 200);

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
  if p_max_participants is null or p_max_participants not between 2 and 200 then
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
  if p_max_participants is null or p_max_participants not between 2 and 200 then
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
