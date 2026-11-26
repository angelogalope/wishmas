-- Wishmas: private storage bucket for wishlist images.
-- Object path layout: {room_id}/{participant_id}/{uuid}.{ext}

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wishlists',
  'wishlists',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.storage_room_id(p_object_name text)
returns uuid
language plpgsql
stable
set search_path = public, storage
as $$
begin
  return (storage.foldername(p_object_name))[1]::uuid;
exception when others then
  return null;
end;
$$;

create or replace function public.storage_participant_id(p_object_name text)
returns uuid
language plpgsql
stable
set search_path = public, storage
as $$
begin
  return (storage.foldername(p_object_name))[2]::uuid;
exception when others then
  return null;
end;
$$;

drop policy if exists wishlists_objects_upload_own on storage.objects;
drop policy if exists wishlists_objects_read_room on storage.objects;
drop policy if exists wishlists_objects_update_own on storage.objects;
drop policy if exists wishlists_objects_delete_own_or_organizer on storage.objects;

-- Only the owning participant can upload, and only while the room is open.
create policy wishlists_objects_upload_own
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'wishlists'
    and public.is_own_participant_in_room(public.storage_room_id(name), public.storage_participant_id(name))
    and public.is_room_editable(public.storage_room_id(name))
  );

-- Every member of the room can view that room's images.
create policy wishlists_objects_read_room
  on storage.objects for select to authenticated
  using (
    bucket_id = 'wishlists'
    and public.is_room_member(public.storage_room_id(name))
  );

create policy wishlists_objects_update_own
  on storage.objects for update to authenticated
  using (
    bucket_id = 'wishlists'
    and public.is_own_participant_in_room(public.storage_room_id(name), public.storage_participant_id(name))
  )
  with check (
    bucket_id = 'wishlists'
    and public.is_own_participant_in_room(public.storage_room_id(name), public.storage_participant_id(name))
  );

-- Owners can delete their images. The organizer may also delete them, which
-- lets removed participants' files be cleaned up.
create policy wishlists_objects_delete_own_or_organizer
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'wishlists'
    and (
      public.is_own_participant_in_room(public.storage_room_id(name), public.storage_participant_id(name))
      or public.is_room_organizer(public.storage_room_id(name))
    )
  );
