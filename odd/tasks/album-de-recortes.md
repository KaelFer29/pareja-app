# Álbum de recortes

Objetivo: que Fotos y Notas se vean como el álbum de recortes que ya insinúan sus polaroids y post-its, sin datos nuevos ni migraciones.
Prototipo aprobado el 25 de diciembre de 2026: https://claude.ai/artifact/FSUCPxasNVjBJMxdU7a2MC

## Specs

- **S1. Más identidad.** "la vista de fotos podría tener una mejor identidad acorde al estilo de la aplicación, lo mismo con las notas".
- **S2. Contraste.** El marco blanco de la polaroid tenía 1.04 a 1 contra el fondo y la cinta de las notas 1.02 a 1. El papel tiene que verse sobre lo que lo sostiene.
- **S3. La cinta dice quién lo pegó.** Usa el color que cada persona eligió en su perfil. Lleva rayas si es mío y puntos si es de mi pareja, para no depender solo del color.
- **S4. Sin perder funciones.** Filtros, páginas, collage, edición, descarga, borrado y reacciones siguen iguales.
- **S5. Alcance.** Pendientes, Calendario y Ajustes no cambian. Fechas importantes y Lugares se conversan después.

## Tareas

### Rama 1: `feat/album-de-recortes` (Fotos)

- [x] T1. Hoja de álbum, etiqueta de mes y filtros con cinta.
- [x] T2. Tamaños según la forma de la foto: una ancha destacada y al menos dos filas de pares antes de la siguiente.
- [x] T3. Collage como montón de fotos con su cantidad.
- [x] T4. Foto abierta sobre la hoja, con reacciones pegadas y acciones con texto.
- [x] T5. Álbum vacío con la perrita.
- [x] T6. Pruebas y capturas revisadas.
- [x] T6b. Revisado en Android: sombras, cinta, stickers, collage, teclado y vacío.

### Rama 2: `feat/notas-de-papel` (Notas)

- [ ] T7. Post-its con sombra, esquina curva como en el editor y cinta por persona.
- [ ] T8. Notas fijadas a todo el ancho, en su propia grilla. Cambia el orden al arrastrar: cada grupo se ordena por separado.
- [ ] T9. Pie de la nota legible (hoy 11 px con cerca de 3 a 1 de contraste).
- [ ] T10. Notas vacías con la perrita y su libreta.

## Log

- **L1.** Parte por Fotos. Notas va en otra rama porque cambia cómo se reordena.
- **L2.** Al editar la descripción se ocultan las reacciones, y Guardar queda sobre el campo. En el emulador se vio que debajo lo tapaba el teclado.
- **L3.** "Compartida por" pasó a "La pegó" o "La pegaste tú". El collage usa "Lo".
- **L4.** El resumen de reacciones se mantiene aunque estén los stickers, porque es el que dice quién reaccionó.
- **L5.** `WashiTape` y `personTape` quedaron en `shared/` porque Notas los usa en la rama 2.
- **L6.** Revisado en web y en el emulador con datos inventados.
