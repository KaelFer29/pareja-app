# Widget de pendientes con la mascota

## Spec

- Widget de Android "Pendientes", basado en el prototipo del lienzo "Pareja App: propuestas de pendientes" (fila "Widget de pendientes").
- Tamaño de referencia: unos 340 × 190 dp, proporción 1,8 a 1. El contenido se adapta al tamaño que entrega el launcher.
- Con pendientes: a la izquierda la mascota con su libreta y un globo "¡Les quedan N!". A la derecha una tarjeta blanca con una lista deslizable vertical (`ListWidget`) de todos los pendientes, compartidos y de cada persona, del más urgente al menos urgente, con un tope de 30.
- Cada fila: check en el color del dueño, texto centrado de una línea con "…" y chip de fecha a la derecha (rojo vencido, rosado hoy o mañana, café después).
- El check tacha el pendiente desde el widget sin abrir la app y vuelve a dibujar el widget.
- Sin pendientes: "¡Todo listo!" con lo tachado en el mes, o "¿Anotamos algo?" si nunca tacharon nada. Botón "+ Agregar pendiente" que abre el formulario.
- La imagen sigue la etapa de la mascota (`baby`, `puppy`, `adult`): `{etapa}-todo.webp` con pendientes y `{etapa}-todo-done.webp` sin pendientes.
- Producción: al cerrar, merge a `main` y build de producción con EAS, pedido por la persona.

## Tareas

- [x] Arte de pendientes en `shared/lib/pet-art.ts`.
- [x] `describeDue` y colores de fecha a `shared/`, porque los usan pendientes y widget.
- [x] Tachar pendiente en `shared/lib`, porque lo usan pendientes y widget.
- [x] Datos del widget en `widget/api.ts` y componente `todos-widget.tsx`.
- [x] Registro en `names.ts`, `render.tsx`, `task-handler.tsx`, `app.json` e imagen de vista previa.
- [x] Refrescar widgets cuando cambian los pendientes.
- [x] Prebuild, build del emulador y revisión con cuentas de prueba.
- [ ] Commit, PR, merge y build de producción.

## Log

- 2026-12-20: la persona elige mostrar todos los pendientes, no solo los propios, porque es una app de pareja.
- 2026-12-20: 4x2 en el Pixel 7 del emulador mide 360 × 224 dp (celda 78 × 104 dp, 16 dp entre celdas). El widget de la persona en su teléfono tiene proporción 1,8.
- 2026-12-20: probado en el emulador con cuentas de prueba (borradas): lista deslizable, tachar desde el widget, contador en singular y plural, "¡Todo listo!" y pendiente nuevo de la pareja por Realtime. Con la app cerrada, lo de la pareja llega al abrir la app o en la actualización de 30 minutos.
