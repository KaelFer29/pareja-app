# Cumpleaños de la mascota en el calendario

## Spec

- El día de adopción es el día en que la pareja creó su mascota en la app: `pets.created_at` convertido a fecha de `America/Santiago`. Sin columna nueva.
- Aparece cada año como "Cumpleaños de {nombre}", con el nombre que la pareja le puso. Nunca "Mili" escrito a mano.
- El detalle dice "Día de adopción" el primer año y "Cumple N años" los siguientes.
- Se ve en el calendario (grilla y agenda), en "Próximos planes" del inicio, en el widget de planes y en TRMNL.
- Al tocarlo abre la pantalla de la mascota.
- Si la pareja no tiene mascota, no aparece nada.

## Tareas

- [x] `toChileDay` en `src/shared/utils/date.ts`.
- [x] `petBirthdays` en `src/shared/utils/pet.ts`, que devuelve la fecha como `AgendaSpecial` de tipo `pet`.
- [x] `AgendaItem.kind` suma `pet`. Agenda, grilla y widget lo dibujan con huella y abren `/pet`.
- [x] Rutas de calendario e inicio suman el cumpleaños a las fechas importantes.
- [x] Widget de planes consulta la mascota.
- [x] `trmnl-feed`: lee `created_at` y suma el cumpleaños a `next_dates`, con prueba.
- [x] Lint, typecheck, pruebas de Deno y revisión en el emulador.

## Log

- 2026-12-20: la persona confirma que el día de adopción es `created_at` para toda pareja.
- 2026-12-20: revisado en el emulador. El 12 de octubre aparece "Cumpleaños de Mili · Día de adopción" con huella y abre la mascota.
