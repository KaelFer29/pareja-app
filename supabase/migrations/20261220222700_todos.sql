create table public.todos (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  owner_id uuid references public.profiles (id) on delete set null,
  content text not null check (btrim(content) <> '' and char_length(content) <= 200),
  due_on date,
  done boolean not null default false,
  done_by uuid references public.profiles (id) on delete set null,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint todos_done_at_matches_done check ((done_at is not null) = done),
  constraint todos_done_by_only_when_done check (done or done_by is null)
);

create index todos_couple_id_pending_idx on public.todos (couple_id) where not done;
create index todos_couple_id_done_at_idx on public.todos (couple_id, done_at) where done;
create index todos_created_by_idx on public.todos (created_by);
create index todos_owner_id_idx on public.todos (owner_id);
create index todos_done_by_idx on public.todos (done_by);

create trigger todos_set_updated_at
before update on public.todos
for each row execute function private.set_updated_at();

create function private.set_todo_completion()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.done_at = case when new.done then now() end;
  new.done_by = case when new.done then (select auth.uid()) end;
  return new;
end;
$$;

create trigger todos_set_completion
before update of done on public.todos
for each row
when (old.done is distinct from new.done)
execute function private.set_todo_completion();

revoke execute on function private.set_todo_completion() from public, anon, authenticated;

alter table public.todos enable row level security;

revoke all on public.todos from anon, authenticated;
grant select, delete on public.todos to authenticated;
grant insert (couple_id, owner_id, content, due_on) on public.todos to authenticated;
grant update (owner_id, content, due_on, done) on public.todos to authenticated;

create policy "Ver pendientes de la pareja"
on public.todos for select
to authenticated
using ((select private.is_couple_member(couple_id)));

create policy "Crear pendientes en la pareja"
on public.todos for insert
to authenticated
with check (
  (select private.is_couple_member(couple_id))
  and created_by = (select auth.uid())
  and (owner_id is null or private.is_member_of(couple_id, owner_id))
);

create policy "Editar pendientes de la pareja"
on public.todos for update
to authenticated
using ((select private.is_couple_member(couple_id)))
with check (
  (select private.is_couple_member(couple_id))
  and (owner_id is null or private.is_member_of(couple_id, owner_id))
);

create policy "Eliminar pendientes de la pareja"
on public.todos for delete
to authenticated
using ((select private.is_couple_member(couple_id)));

alter publication supabase_realtime add table public.todos;

create function private.notify_new_todo()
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
      when new.owner_id is null then ' agregó un pendiente'
      when new.owner_id = new.created_by then ' anotó un pendiente suyo'
      else ' te dejó un pendiente'
    end,
    new.content,
    '/todos',
    'todos'
  );
  return null;
end;
$$;

create trigger todos_notify_partner
after insert on public.todos
for each row execute function private.notify_new_todo();

revoke execute on function private.notify_new_todo() from public, anon, authenticated;

create function private.notify_todo_done()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.push_to_partner(
    new.couple_id,
    new.done_by,
    private.sender_name(new.done_by) || ' tachó un pendiente',
    new.content,
    '/todos',
    'todos'
  );
  return null;
end;
$$;

create trigger todos_notify_partner_done
after update of done on public.todos
for each row
when (new.done and not old.done and new.owner_id is distinct from new.done_by)
execute function private.notify_todo_done();

revoke execute on function private.notify_todo_done() from public, anon, authenticated;

alter table public.profiles
alter column notification_prefs
set default '{
  "photos": true,
  "notes": true,
  "nudges": true,
  "edits": true,
  "events": true,
  "places": true,
  "pet": true,
  "reactions": true,
  "todos": true
}'::jsonb;
