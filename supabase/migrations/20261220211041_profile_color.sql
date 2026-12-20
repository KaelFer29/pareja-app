alter table public.profiles
add column color text
check (color in ('brown', 'pink', 'sage', 'sky', 'lilac', 'mustard'));

grant update (color) on public.profiles to authenticated;
