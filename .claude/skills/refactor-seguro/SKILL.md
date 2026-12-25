---
name: refactor-seguro
description: Mover, partir o unir código sin cambiar lo que se ve ni lo que hace la app. Usar al partir un componente o archivo grande, extraer una pieza a shared, unir código repetido, renombrar o reordenar módulos.
---

# Refactor seguro

La regla es una sola: las capturas y las llamadas a Supabase quedan idénticas.

## Pasos

1. **Partir limpio.** Rama propia y `npm run check` en verde antes de tocar nada.
2. **Mirar qué protege la zona.** `npm test -- <zona> --coverage --collectCoverageFrom='<archivo>'`. Si el trozo que se va a mover no está cubierto, primero se agrega la prueba y se confirma que pasa con el código actual. Va en su propio commit.
3. **Buscar la pieza.** Revisar la tabla de `CLAUDE.md` y buscar con `rg`. Si existe, se usa o se amplía.
4. **Comparar las copias antes de unirlas.** Anotar en qué difieren: textos, tamaños, orden de llamadas, claves de caché. Cada diferencia pasa a ser una prop o es motivo para no unirlas.
5. **Mover sin mejorar.** Nada de arreglar de paso. Un error que aparezca se anota y se corrige en otro commit, con su prueba.
6. **Comprobar.** `npm run check` con cero capturas cambiadas. Si una cambia, se corrige el código, no la captura.
7. **Achicar la línea base.** `npm run lint:baseline` si desapareció un exceso antiguo.
8. **Releer el diff.** Buscar estilos sin uso, imports huérfanos, exportaciones que nadie importa y piezas que quedaron con un solo uso sin motivo.

## Señales de que la pieza está mal cortada

- Recibe más de 8 props o varias banderas que solo usa un llamador.
- Su nombre necesita una "y".
- Para entender al llamador hay que abrir la pieza.
- Quedó más código que antes y ninguna regla vive en un solo lugar.

## Lo que las capturas no ven

Animaciones, gestos, el mapa real, el teclado y cómo Android dibuja los widgets. Si el cambio toca algo de eso, se revisa en el emulador (skill `emulador-android`).
