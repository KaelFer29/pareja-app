# Plugin de TRMNL X con la última nota y las últimas fotos

Objetivo: mostrar la última nota con su detalle y las 3 últimas fotos de la app en el TRMNL X. Rama `feat/trmnl-notes-photos`.
Entrega: sin commits hasta que se pidan (regla del proyecto). Pruebas: `deno test` en Docker para la función, trmnlp para la vista.

## Specs

- S1. Datos: "mostrar la última nota con su detalle de la aplicación, y las últimas fotos que subimos en la aplicación". "Las fotos deben ser las que subimos a la app". Última nota por `created_at`, con autor, fecha y última respuesta. 3 últimas fotos por `created_at`.
- S2. Ruta `/trmnl-feed/notes-photos` en la función existente, con el mismo token. Las fotos salen del bucket privado con URLs firmadas que vencen. `/trmnl-feed` no cambia.
- S3. Vista del prototipo A (artefacto 80cca00e-d675-496e-8967-9961846a6ccc): notas cortas centradas (A2) y largas a la izquierda (A3), con cambio automático cerca de los 250 caracteres.
- S4. Texto largo: primero se achica la letra. Si ni así entra, se corta con "…" y aparece "Sigue en la app" (A4). Nada desborda la pantalla.
- S5. Casos vacíos: sin nota, sin título, sin texto, sin respuesta, sin fotos, con 1 o 2 fotos, foto sin descripción, autor eliminado.

## Tasks

- [x] T1 · S1 S2 S4 S5 · inline · Ruta nueva y cálculo del texto, con pruebas Deno. RED: módulos ausentes. GREEN: 44 pruebas, `deno check` ok. Sin commit.
- [x] T2 · S3 S4 S5 · inline · Plantilla `trmnl/notas/`. PNG 1872x1404 revisados: corta, larga, larguísima, mayúsculas, HTML, solo título, 1 y 2 fotos, vacío. Sin commit.
- [x] T3 · S2 · inline · Guía en `trmnl/notas/README.md`. CLAUDE.md no cambia. Sin commit.
- [x] T4 · S2 · inline · Función desplegada y probada: 401 sin token, 200 con token, 3 fotos firmadas 200, `/trmnl-feed` igual. Plugin "Notas y fotos" creado (id 570968), plantilla guardada, refresco de 15 minutos, Playlist todo el día los 7 días. El usuario pegó el token y la pantalla generada en TRMNL muestra la nota y las 3 fotos reales.

Riesgo: item 2 (acceso con la secret key a notas y fotos privadas).

## Log

- L1 (2026-12-15): "Quiero que trabajemos en un nuevo pluging, para mostrar la última nota con su detalle de la aplicación, y las últimas fotos que subimos en la aplicación. Propónme prototipos."
- L2 (2026-12-15): "Las fotos deben ser las que subimos a la app, tiene un apartado de fotos. Revísalas, además quiero que revises las notas para que muestres las reales."
- L3 (2026-12-15): "Me gusta el prototipo A, pero se me hace incomodo como se ve el texto como a la izquierda, ¿Se vería muy mal justificado? ¿Qué pasa si el texto es demasiado largo? ¿Lo cortas?"
- L4 (2026-12-15): "Bien, perfecto." a centrar las notas cortas y alinear a la izquierda las largas.
- L5 (2026-12-15): "Sí, despliega la función y crea el plugin en TRMNL. Configurala para que se muestre siempre al igual que pluging y los commits."
- L6: verificador independiente sin bloqueos. Avisos menores sin corregir: un título recortado no muestra "Sigue en la app", y cientos de emojis ✨ seguidos pueden cortarse. Revisión nativa no iniciada, necesita consentimiento.
