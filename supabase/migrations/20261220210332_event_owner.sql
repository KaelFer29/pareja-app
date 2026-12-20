alter table public.events
add column owner_id uuid references public.profiles (id) on delete set null;

create index events_owner_id_idx on public.events (owner_id);

grant insert (owner_id), update (owner_id) on public.events to authenticated;

create function private.is_member_of(target_couple_id uuid, target_user_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.couple_members
    where couple_id = target_couple_id
      and user_id = target_user_id
  );
$$;

revoke all on function private.is_member_of(uuid, uuid) from public, anon;
grant execute on function private.is_member_of(uuid, uuid) to authenticated;

drop policy "Crear eventos en la pareja" on public.events;

create policy "Crear eventos en la pareja"
on public.events for insert
to authenticated
with check (
  (select private.is_couple_member(couple_id))
  and created_by = (select auth.uid())
  and (owner_id is null or private.is_member_of(couple_id, owner_id))
);

drop policy "Editar eventos de la pareja" on public.events;

create policy "Editar eventos de la pareja"
on public.events for update
to authenticated
using ((select private.is_couple_member(couple_id)))
with check (
  (select private.is_couple_member(couple_id))
  and (owner_id is null or private.is_member_of(couple_id, owner_id))
);

create or replace function private.notify_new_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.push_to_partner(
    new.couple_id,
    new.created_by,
    private.sender_name(new.created_by) || case
      when new.owner_id is null then ' agregó un plan'
      when new.owner_id = new.created_by then ' agregó algo a su agenda'
      else ' agregó algo a tu agenda'
    end,
    new.title || ' · ' || to_char(new.starts_on, 'DD/MM')
      || coalesce(' ' || to_char(new.start_time, 'HH24:MI'), ''),
    '/calendar/' || new.id,
    'events'
  );
  return null;
end;
$$;

drop trigger events_notify_partner_update on public.events;

create trigger events_notify_partner_update
after update of title, details, starts_on, ends_on, start_time, end_time, owner_id
on public.events
for each row
when (
  old.title is distinct from new.title
  or old.details is distinct from new.details
  or old.starts_on is distinct from new.starts_on
  or old.ends_on is distinct from new.ends_on
  or old.start_time is distinct from new.start_time
  or old.end_time is distinct from new.end_time
  or old.owner_id is distinct from new.owner_id
)
execute function private.notify_event_update();
