create or replace function private.schedule_outing(outing_id uuid, outing_day date)
returns public.events
language plpgsql
security definer
set search_path = ''
as $$
declare
  outing public.pet_outings;
  idea public.outing_ideas;
  pet_name text;
  created public.events;
begin
  select * into outing from public.pet_outings where id = outing_id for update;
  if not found or not private.is_couple_member(outing.couple_id) then
    raise exception 'outing_not_found';
  end if;

  if outing.status <> 'pending' then
    raise exception 'outing_already_answered';
  end if;

  if outing_day is null
    or outing_day <= outing.reached_on
    or outing_day < (now() at time zone 'utc')::date - 1 then
    raise exception 'invalid_outing_day';
  end if;

  select * into idea from public.outing_ideas where key = outing.idea_key;
  select name into pet_name from public.pets where couple_id = outing.couple_id;

  insert into public.events (couple_id, created_by, title, details, starts_on, outing_streak)
  values (
    outing.couple_id,
    (select auth.uid()),
    idea.title,
    coalesce(pet_name, 'Su perrito') || ' lo propuso por sus ' || outing.streak || ' días de racha.',
    outing_day,
    outing.streak
  )
  returning * into created;

  update public.pet_outings
  set status = 'scheduled', event_id = created.id
  where id = outing.id;

  return created;
end;
$$;

alter table public.events disable trigger events_notify_partner_update;

update public.events as events
set title = ideas.title
from public.pet_outings as outings
join public.outing_ideas as ideas on ideas.key = outings.idea_key
where outings.event_id = events.id
  and events.title = ideas.emoji || ' ' || ideas.title;

alter table public.events enable trigger events_notify_partner_update;
