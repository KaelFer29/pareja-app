---
paths:
  - "src/features/**/api.ts"
  - "src/features/**/*-api.ts"
  - "src/features/**/hooks.ts"
  - "src/features/**/realtime.ts"
  - "src/features/**/types.ts"
  - "src/shared/lib/**/*.ts"
  - "src/shared/hooks/**/*.ts"
---

# Datos, caché y Realtime

## api.ts

- Cada función envuelve su consulta en `unwrap`, que lanza el error de Supabase y devuelve los datos con su tipo.
- Los textos se guardan sin espacios al inicio ni al final. Las reglas que protegen los datos van aquí, aunque el formulario también las aplique.
- Las columnas de crear y editar salen de una misma función (`toColumns`).
- Un valor que se busca por id y puede no existir usa `maybeSingle` y devuelve `null`.

## Caché

- Cada feature tiene su objeto `<feature>Keys`. Si tiene elementos con lista y detalle, sale de `createItemKeys` y se amplía. Si no, como `profile` o `nudges`, se escribe a mano con `all` como raíz.
- Los hooks salen de `shared/hooks/use-couple-items`: `useSaveItem` guarda el detalle y refresca la lista, `useRemoveItem` olvida el detalle y refresca todo, `useRefreshingMutation` solo refresca. Con `busyUntilRefreshed` sigue ocupada hasta tener los datos nuevos, para lo que cambia de pantalla.
- Un aviso de falla pasado a `mutate` se pierde si el componente se desmonta. La mutación vive en el componente que sigue en pantalla, no en el editor que se cierra.
- Un botón que crea algo llama a su mutación dentro de `useSubmitOnce`, porque `isPending` llega tarde para un doble toque. `useSaveDraft` ya lo hace.
- Un cambio optimista cancela la consulta, guarda lo anterior, lo repone si falla e invalida al terminar.
- `tests/cache/mutations.test.tsx` fija qué guarda y qué refresca cada mutación. Una mutación nueva se agrega ahí.

## Realtime

- Una feature escucha sus tablas con `subscribeToCoupleTables` en `api.ts` y refresca con `useRealtimeRefresh(coupleId, <feature>Keys.all, ...)` en `realtime.ts`. No se abren canales a mano.
- Al confirmarse una suscripción, la app vuelve a consultar los datos para no perder cambios ocurridos durante la reconexión.
- Supabase no entrega un `DELETE` filtrado por una columna que no es la clave primaria. Los borrados se escuchan sin filtro.
- Se invalida `<feature>Keys.all`, para que también se refresque un detalle abierto.
- `tests/realtime/subscriptions.test.tsx` comprueba las tres cosas en todas las suscripciones. Una nueva se agrega ahí.

## Imágenes

- Elegir con `requestImage`, comprimir con `compressImage` y guardar con `uploadAndSave`. Fotos a 1600 px y avatares a 512 px, para cuidar el 1 GB gratis.
- `uploadAndSave` sube el archivo, guarda la fila y borra el archivo si la fila falla. Al eliminar, primero el archivo y luego la fila.

## Fechas

- Un día sin hora es un texto `AAAA-MM-DD` y se lee con `parseDay`, para no correrse un día.
- Las fechas y horas se muestran en `America/Santiago`. El día de un instante, como `created_at`, sale de `toChileDate` y no de `new Date`.
