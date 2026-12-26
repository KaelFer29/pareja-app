---
paths:
  - "src/features/widget/**"
  - "src/shared/utils/{agenda,occurrence,pet,pet-season}.ts"
  - "src/shared/lib/pet-art.ts"
  - "supabase/functions/trmnl-feed/**"
  - "trmnl/**"
  - "index.ts"
---

# Mascota, widgets de Android y TRMNL

## Mascota

- El desgaste de la mascota se calcula desde `updated_at`, en la app y en `care_for_pet`, sin `pg_cron`.
- Las fechas de cada temporada están en `src/shared/utils/pet-season.ts`. Una temporada nueva suma ahí sus fechas, su carpeta en `assets/pet`, su arte en `pet-art.ts` y en `build-trmnl-art.py`, y la misma fecha en `season.ts` de `trmnl-feed`.

## Widgets

- Se usa `react-native-android-widget`, porque `expo-widgets` solo cubre iOS. La tarea se registra en `index.ts`, el punto de entrada.
- El widget se dibuja sin la app abierta. No puede usar hooks, contextos, el `QueryClient` ni `expo-router`. Sí puede usar `shared/utils`, `shared/lib` y el theme.
- Todo widget se arma con `WidgetFrame` (tamaño, radio, fondo y toque) y `WidgetText` (letra de `widgetTypography`). Las piezas chicas que ya existen están en la misma carpeta. Su letra y sus medidas salen de `@/shared/theme/widget`, no de `spacing` ni `typography`. Los destinos al tocar están en `links.ts`. La excepción es la foto, que se dibuja sobre `OverlapWidget`.
- Un widget nuevo se registra en cuatro lugares: `app.json` con su imagen de muestra, `names.ts`, `render.tsx` y los datos que lo refrescan en `useFreshWidgets` de `src/app/(app)/_layout.tsx`. Necesita un development build nuevo.
- Un componente de widget no puede devolver `null` ni un fragmento, porque la librería falla al armar el árbol. La condición va en el padre: `{todo.due && <WidgetChip ... />}`.
- Los datos se piden en un `*-api.ts` por tema, dentro de `whenSignedIn`, que devuelve `null` sin sesión.
- Si los datos no cargan, no se dibuja nada y queda el dibujo anterior.
- `tests/widgets` captura cada widget en 3 tamaños, sin datos y sin sesión.

## TRMNL

- El plugin (`trmnl/` y la Edge Function `trmnl-feed`) repite en Deno el desgaste, la etapa y el ánimo de `src/shared/utils/pet.ts`, las temporadas de `pet-season.ts` y la agenda de `occurrence.ts` y `agenda.ts`, porque Deno no puede importar `src/`.
- `tests/parity` compara ambas versiones. Si cambia esa lógica, se actualizan las dos y se despliega la función.
- Si cambia el arte de `assets/pet`, se corre `python3 scripts/build-trmnl-art.py`.
