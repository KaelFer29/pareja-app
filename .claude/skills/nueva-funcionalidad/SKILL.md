---
name: nueva-funcionalidad
description: Agregar una funcionalidad, una tabla, una pantalla, un formulario o un widget combinando las piezas que ya existen. Usar al crear una carpeta en src/features, una ruta nueva o cualquier dato que comparta la pareja.
---

# Nueva funcionalidad

Agregar algo es sobre todo elegir piezas. Lo que se escribe es lo propio de la funcionalidad: sus columnas, sus campos y sus textos.

## Antes de escribir

1. Leer la tabla "Necesito | Ya existe" de `CLAUDE.md` y decir qué piezas se van a usar y cuál falta.
2. Abrir la feature más parecida y seguir su forma: `places` para crear, editar, eliminar y listar. `todos` si tiene dueño y se marca. `photos` si sube imágenes. `pet` si tiene cálculos y animaciones.
3. Si toca varias features o la base de datos, escribir el plan en `odd/tasks/<feature>.md`.

## Orden de trabajo

1. **Base de datos.** Migración con RLS, permisos y publicación de Realtime, según `.claude/rules/supabase.md`. Después `npm run db:types`.
2. **`types.ts`.** La fila sale de `Tables<'tabla'>`. El borrador (`<Item>Draft`) tiene los campos del formulario, y de ahí salen `New<Item>Input` con `coupleId` y `<Item>Changes` con `id`.
3. **`api.ts`.** `toColumns(draft)` recorta los textos y sirve para crear y editar. Cada consulta va en `unwrap`. La suscripción usa `subscribeToCoupleTables`.
4. **`hooks.ts`.** `createItemKeys`, `useCoupleQuery`, `useItem`, `useSaveItem` y `useRemoveItem`.
5. **`realtime.ts`.** `useRealtimeRefresh` con `<feature>Keys.all`, y su llamada en `useLiveChanges` de `src/app/(app)/_layout.tsx`.
6. **`components/`.** El formulario usa `EditForm` con `useSaveDraft`. La lista usa `QueryState` y `EmptyState`. Una pieza por zona, y los cálculos fuera del dibujo.
7. **Rutas.** `new.tsx` y `[id].tsx` con `ItemState`, declaradas en el `Stack`. La ruta pide los datos y pasa `people` o `partnerName` como props.
8. **Widget o TRMNL**, si corresponde: `.claude/rules/widgets-y-trmnl.md`.

## Pruebas

- Una fila de ejemplo en `tests/support/database.ts`.
- `tests/screens/<feature>.test.tsx`: lista con datos y vacía, falla al cargar, crear, editar, eliminar y falla al guardar.
- La suscripción en `tests/realtime/subscriptions.test.tsx` y las mutaciones en `tests/cache/mutations.test.tsx`.

## Está lista cuando

- `npm run check` pasa. Si avisa de un bloque copiado, se extrae la pieza en vez de disimular la copia.
- Las capturas de las demás pantallas no cambiaron.
- Una pieza nueva de `shared/` está en la tabla de `CLAUDE.md`.
- Se revisó en el emulador si usa algo nativo, gestos o animaciones (skill `emulador-android`).
