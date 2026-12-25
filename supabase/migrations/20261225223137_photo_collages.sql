create table public.collage_photos (
  id uuid primary key,
  photo_id uuid not null,
  couple_id uuid not null,
  storage_path text not null unique,
  position smallint not null check (position between 1 and 8),
  constraint collage_photos_photo_fkey foreign key (photo_id, couple_id)
    references public.photos (id, couple_id) on delete cascade,
  constraint collage_photos_position_key unique (photo_id, position),
  constraint collage_photos_storage_path_matches
    check (storage_path = couple_id::text || '/' || id::text || '.jpg')
);

create index collage_photos_couple_id_idx on public.collage_photos (couple_id);
create index collage_photos_photo_id_couple_id_idx on public.collage_photos (photo_id, couple_id);

alter table public.collage_photos enable row level security;

revoke all on public.collage_photos from anon, authenticated;
grant select on public.collage_photos to authenticated;
grant insert (id, photo_id, couple_id, storage_path, position)
  on public.collage_photos to authenticated;

create policy "Ver fotos de los collages de la pareja"
on public.collage_photos for select
to authenticated
using ((select private.is_couple_member(couple_id)));

create policy "Agregar fotos a los collages de la pareja"
on public.collage_photos for insert
to authenticated
with check ((select private.is_couple_member(couple_id)));

alter publication supabase_realtime add table public.collage_photos;

create function public.share_photos(
  target_couple_id uuid,
  photo_ids uuid[],
  photo_caption text,
  cover_width integer,
  cover_height integer
)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.photos (id, couple_id, storage_path, caption, width, height)
  values (
    photo_ids[1],
    target_couple_id,
    target_couple_id::text || '/' || photo_ids[1]::text || '.jpg',
    nullif(btrim(photo_caption), ''),
    cover_width,
    cover_height
  );

  insert into public.collage_photos (id, photo_id, couple_id, storage_path, position)
  select
    extra.id,
    photo_ids[1],
    target_couple_id,
    target_couple_id::text || '/' || extra.id::text || '.jpg',
    extra.position
  from unnest(photo_ids[2:]) with ordinality as extra(id, position);
$$;

revoke execute on function public.share_photos(uuid, uuid[], text, integer, integer)
  from public, anon;
grant execute on function public.share_photos(uuid, uuid[], text, integer, integer)
  to authenticated;
