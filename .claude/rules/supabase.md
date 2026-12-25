---
paths:
  - "supabase/**"
  - "src/shared/lib/database.types.ts"
---

# Supabase

Proyecto `pareja-app`, id `apbjqfkereibpanqppdu`, región `sa-east-1`. La CLI está vinculada y es el camino principal.

## Seguridad

- RLS activado en todas las tablas de `public`. Las políticas se basan en `private.is_couple_member(couple_id)`, y en `profiles` en `private.shares_couple_with(user_id)`.
- Las tablas nuevas no reciben permisos solas. Revocar todo a `anon` y `authenticated` y otorgar solo lo necesario, por columna cuando aplica.
- Toda política de UPDATE necesita también una de SELECT.
- Las funciones `security definer` van en `private`, nunca en `public`. Las RPC que llama la app viven en `public` como `security invoker` y delegan en una de `private`.
- Las vistas se crean con `security_invoker = true`.
- Nunca usar `user_metadata` para decidir permisos.
- Buckets `photos` y `avatars` privados, solo JPEG, mostrados con URLs firmadas. Rutas `{couple_id}/{photo_id}.jpg` y `{user_id}/{uuid}.jpg`.

## Migraciones

1. `npx supabase migration new <nombre>` y escribir el SQL.
2. `npx supabase db push --dry-run` y luego `npm run db:push -- --yes`.
3. Probar las políticas. En SQL, `npx supabase db query --linked` con un bloque `do` que termine en `raise exception` para no guardar nada. En Storage y Realtime, un script temporal con supabase-js y usuarios de prueba que se eliminan al terminar.
4. `npx supabase db advisors --linked`.
5. `npm run db:types`.

Nunca editar ni borrar una migración ya aplicada. Las tablas nuevas con `couple_id` se agregan a la publicación de Realtime.

## Notificaciones

- Las envían triggers de Postgres con `pg_net` directo a la API de Expo, sin Edge Function. Si el envío falla, el insert no se ve afectado.
