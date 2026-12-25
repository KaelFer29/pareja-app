---
name: nueva-funcionalidad
description: Agregar una funcionalidad, una tabla, una pantalla, un formulario o un widget combinando las piezas que ya existen. Usar al crear una carpeta en src/features, una ruta nueva o cualquier dato que comparta la pareja.
---

# Nueva funcionalidad

Agregar algo es sobre todo elegir piezas. Lo que se escribe es lo propio de la funcionalidad: sus columnas, sus campos y sus textos.

## Antes de escribir

1. Correr `npm run shared` y decir qué piezas se van a usar y cuál falta.
2. Abrir la feature más parecida y seguir su forma. `dates` es el modelo simple: lista, crear, editar y eliminar. `todos` agrega dueño y se marca, `photos` sube imágenes, `places` usa el mapa y `pet` tiene cálculos y animaciones.
3. Si toca varias features o la base de datos, escribir el plan en `odd/tasks/<feature>.md`.

## Orden de trabajo

1. **Base de datos.** Migración con RLS, permisos y publicación de Realtime, según `.claude/rules/supabase.md`. Después `npm run db:types`.
2. **`types.ts`.** La fila sale de `Tables<'tabla'>`. El borrador (`<Item>Draft`) tiene los campos del formulario, y de ahí salen `New<Item>Input` con `coupleId` y `<Item>Changes` con `id`.
3. **`api.ts`.** `toColumns(draft)` recorta los textos y sirve para crear y editar. Cada consulta va en `unwrap`. La suscripción usa `subscribeToCoupleTables`.
4. **`hooks.ts`.** `createItemKeys`, `useCoupleQuery`, `useItem`, `useSaveItem` y `useRemoveItem`.
5. **`realtime.ts`.** `useRealtimeRefresh` con `<feature>Keys.all`, y su llamada en `useLiveChanges` de `src/app/(app)/_layout.tsx`.
6. **`components/`.** El formulario usa `EditForm` con `useItemForm`. La lista usa `QueryState` y `EmptyState`. Una pieza por zona, y los cálculos fuera del dibujo.
7. **Rutas.** `new.tsx` y `[id].tsx`, con `ItemState`. La lista va en `index.tsx` con su entrada desde Ajustes, o en una pestaña de `(tabs)/`. Todas se declaran en su `_layout.tsx`. La ruta pide los datos y pasa `people` o `partnerName` como props. Después se regeneran los tipos de las rutas con `npx expo customize tsconfig.json`.
8. **Avisos**, si la pareja debe enterarse: el trigger que envía la notificación, su clave en `profile/notification-prefs.ts` y `useDismissNotificationsForPath` en la ruta que la abre.
9. **Widget o TRMNL**, si corresponde: `.claude/rules/widgets-y-trmnl.md`.

## Pruebas

- Una fila de ejemplo en `tests/support/database.ts`.
- `tests/screens/<feature>.test.tsx`: lista con datos y vacía, falla al cargar, crear, editar, eliminar y falla al guardar.
- El formulario nuevo en `tests/screens/double-tap.test.tsx`. Si un widget, un aviso o un correo abre la pantalla, su enlace en `tests/navigation/opening-link.test.tsx`.
- La suscripción en `tests/realtime/subscriptions.test.tsx` y las mutaciones en `tests/cache/mutations.test.tsx`.

## Está lista cuando

- `npm run check` pasa. Si avisa de un bloque copiado, se extrae la pieza en vez de disimular la copia.
- Solo cambiaron las capturas esperadas: las nuevas y las de `tests/screens/layouts.test.tsx`, que listan todas las rutas y suscripciones. Ninguna otra.
- Se revisó en el emulador si usa algo nativo, gestos o animaciones (skill `emulador-android`).
