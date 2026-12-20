# Pendientes

## Spec

- Nueva pestaña "Pendientes" en la barra inferior. "Ajustes" sale de la barra y se abre con un engranaje en el encabezado de Inicio. La barra queda con 6 pestañas fijas, sin deslizar.
- Diseño elegido: propuesta C del lienzo "Pareja App: propuestas de pendientes", sin la tarjeta de la mascota y sin borde de color en las tarjetas.
- Una sola lista agrupada por dueño: "De los dos", la persona y su pareja. Cada grupo con contador, color de la persona y "Ver más" o "Ver menos".
- Un pendiente tiene texto (hasta 200 caracteres), dueño opcional y fecha límite opcional. Se marca con un check que guarda quién lo hizo y cuándo.
- Lo hecho pasa a "Historial", con el mismo selector de mes del calendario (‹ Diciembre de 2026 ›), filtrado según cuándo se marcó, con "Ver más" o "Ver menos". Se puede desmarcar. Las flechas se desactivan antes del primer mes con algo tachado y después del mes actual.
- Textos largos: una línea con "...". Al tocar el texto se abre en una franja deslizable horizontal para leerlo entero. Al mantenerlo presionado se edita.
- Push a la pareja cuando se agrega un pendiente y cuando se marca uno que no es solo de quien lo marca. Categoría `todos` en las preferencias.
- La lógica de personas (`calendar/people.ts`) y el selector de dueño pasan a `shared/`, porque los usan calendario y pendientes.
- Widget y arte de la mascota: fase siguiente, con prototipo previo.

## Tareas

- [x] Migración `todos` con RLS, permisos por columna, trigger de `done_by` y `done_at`, Realtime y push.
- [x] Probar políticas con bloque revertido, advisors y `db:types`.
- [x] Mover personas y selector de dueño a `shared/`.
- [x] Ajustes fuera de la barra, engranaje en Inicio, barra de 6 pestañas.
- [x] Feature `todos`: api, hooks, realtime, tipos, componentes y rutas.
- [x] Preferencia de notificación `todos`.
- [x] Lint y typecheck.
- [x] Revisión en el emulador con datos de cuentas de prueba: textos largos, muchos pendientes, historial y meses.

## Log

- 2026-12-20: las tablas `lists` y `list_items` se eliminaron en la fase 11 porque el calendario ocupó su pestaña. No fue por un problema técnico.
- 2026-12-20: migración aplicada. 18 casos de RLS y permisos probados en bloque revertido. Advisors sin avisos nuevos.
- 2026-12-20: revisado en el emulador con la cuenta real, solo mirando: barra de 6 pestañas, vista vacía, formulario y Ajustes como pantalla aparte.
- 2026-12-20: revisado con dos cuentas de prueba (borradas al terminar): grupos por dueño, chips de fecha, Ver más, franja deslizable del texto largo, tachar, edición con presión larga, historial de octubre a diciembre con flechas limitadas y preferencia de notificación.
