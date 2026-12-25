# Refactor modular con red de pruebas

Objetivo: que agregar una funcionalidad sea combinar piezas que ya existen, sin cambiar lo que se ve ni lo que hace la app.
Entrega: una rama y un PR por tarea, fusionados a `main` al verificarse. Estado: terminado el 2026-12-25.

## Diagnóstico

Medido el 2026-12-24 con ESLint, jscpd, knip y un comparador propio que ignora nombres y textos. Cada punto se confirmó leyendo el código.

| Medida | Valor |
|---|---|
| Archivo más grande escrito a mano | 312 líneas (`photo-viewer.tsx`) |
| Código repetido literal | 2,3 % |
| Código repetido ignorando nombres | 9,2 % |
| Funciones de más de 80 líneas | 20, y 12 llegan a 100 o más |
| Complejidad sobre 15 | 7 (`EventForm` 41, `HomeScreen` 35, `AppLayout` 26) |
| Imports entre features | 2 (`note-replies.tsx:5`, `notification-prefs-card.tsx:4`) |
| Pruebas en `src/` | 0 |
| Pruebas de `trmnl-feed` | 46, todas pasan |

No hay archivos gigantes. El costo está en componentes que hacen todo, en código copiado con otros nombres y en que ningún control lo frena.

### Fallas encontradas

Confirmadas en el código, no reproducidas en los teléfonos. Las tres vienen de copiar a mano la misma suscripción.

- F1. `src/features/photos/realtime.ts:14` invalida solo la lista. Si la pareja edita o borra una foto que está abierta, esa pantalla no cambia.
- F2. `src/features/notes/api.ts:117` escucha `note_replies` con filtro por `couple_id`. Según la documentación de Supabase, un `DELETE` filtrado por una columna que no es la clave primaria nunca llega, y ninguna migración define `replica identity full`. Una respuesta borrada por la pareja sigue visible con la nota abierta.
- F3. `src/features/reactions/api.ts:56` se suscribe sin volver a consultar al conectar, contra la regla de `CLAUDE.md`. Lo que llega durante un corte no aparece hasta la siguiente recarga.

### Repetición que conviene unir

| Patrón | Dónde | Pieza propuesta |
|---|---|---|
| Suscripción de Realtime y su hook | 9 features | una función en `shared/lib` y un hook que recibe tabla y clave |
| Crear, editar y eliminar con caché | `hooks.ts` de calendar, dates, places, notes y todos | mutaciones compartidas que reciben claves y funciones |
| Confirmar un borrado | 7 componentes | `confirmDelete` |
| Crear o editar, `isSaving`, `saveFailed` | 5 formularios | un hook de guardado |
| Contenedor de formulario con sus botones | 4 formularios | un componente de formulario |
| Campos de fecha y de hora | `date-field.tsx`, `time-field.tsx` | `PickerField` |
| Fila con interruptor | `event-form.tsx`, `date-form.tsx` | `SwitchRow` |
| Cargando, error y "ya no existe" | 6 rutas `[id].tsx` | un contenedor de estados |
| Contenedor de las pantallas de acceso | 4 rutas | una pantalla de acceso compartida |
| Nombres por defecto ("Tú", "Tu pareja", "Alguien") | 18 lugares | `shared/utils/couple-people.ts` |
| Insignia de fecha, píldora y fondo de los widgets | 6 widgets | `widget-ui.tsx` |

No se une lo que se parece pero mide distinto, como los marcos de `photo-viewer.tsx` y `photo-grid.tsx`.

## Resultado

Medido igual antes y después, sin contar pruebas ni tipos generados.

| Medida | Antes | Después |
|---|---:|---:|
| Archivo más largo | 312 líneas | 191 |
| Archivos de más de 150 líneas | 24 | 6 |
| Funciones de más de 80 líneas | 21 | 1 (88 con líneas en blanco) |
| Líneas repetidas al pie de la letra | 327 | 24 |
| Líneas repetidas ignorando nombres | 9,7 % | 4,0 %: tablas del theme y el esqueleto de consultas y rutas |
| Pruebas | 46, solo de `trmnl-feed` | 46 más 555 |

- 323 capturas de pantallas y widgets, y 57 pantallas comparadas en el emulador contra el código original: iguales.
- La revisión final encontró tres diferencias que las pruebas no veían, todas en las notas: la respuesta esperaba la recarga, y se perdían dos avisos de falla. Se corrigieron con pruebas que también pasan con el código original.
- El resto salió igual en unos 30.000 pasos al azar, 121.000 dibujos de widgets y todas las animaciones de la mascota.
- Cambios de comportamiento a propósito: F1, F2 y F3, y que una recarga fallida ya no tape una pantalla de detalle con datos.

## Specs

- S1. Sin cambios visibles. En un PR de refactor, las capturas de pantallas y widgets quedan idénticas. Una captura cambia solo en un PR de comportamiento, con el motivo escrito.
- S2. Mover y cambiar no van en el mismo PR. Las fallas F1 a F3 se corrigen aparte y cada una lleva su prueba de regresión.
- S3. Las pruebas corren sin red, sin el Supabase real y con la fecha fija en hora de Santiago. Simulan Android.
- S4. Topes por archivo y función. La cohesión va primero: no se parte un módulo solo para cumplir un número.

| Tipo | Meta | Tope |
|---|---:|---:|
| Ruta de `src/app` | 60 | 120 |
| Componente o widget | 150 | 250 |
| `api.ts`, `hooks.ts`, Edge Function | 150 | 250 |
| Lógica pura en `utils` | 120 | 200 |
| Función o componente | 40 | 80 |
| Complejidad | 10 | 15 |
| Anidación | 3 | 4 |

- S5. El control es automático. ESLint aplica los topes, los colores fuera del theme y los imports entre features. Los 41 excesos de hoy quedan en `eslint-suppressions.json` y uno nuevo hace fallar `npm run lint`. La lista solo puede achicarse.
- S6. Las reglas de calidad van dentro de `CLAUDE.md`. El hook de GGA lee ese archivo tal cual y no sigue imports, así que una regla movida a otro archivo deja de revisarse en cada commit.
- S7. Lo que solo sirve para una zona se carga cuando se toca esa zona:

| Archivo | Se carga | Contenido |
|---|---|---|
| `CLAUDE.md` | siempre | stack, comandos, arquitectura, reutilización y topes, estilo, redacción, git |
| `.claude/rules/componentes.md` | al tocar `src/**/*.tsx` | índice "necesito X, usa Y" de `shared/ui`, formularios, estados, theme |
| `.claude/rules/datos.md` | al tocar `api.ts`, `hooks.ts`, `realtime.ts`, `shared/lib` | claves, invalidación, suscripción única, borrados |
| `.claude/rules/widgets-y-trmnl.md` | al tocar `widget/`, `trmnl-feed/`, `trmnl/` | qué puede importar un widget, paridad con Deno |
| `.claude/rules/supabase.md` | al tocar `supabase/` | RLS, permisos, migraciones |
| `.claude/rules/rutas.md` | al tocar `src/app/` | qué puede hacer una ruta, orden del `Stack` |
| `.claude/rules/nativo.md` | al tocar `app.json`, `plugins/`, `package.json` | compilación y orden de plugins |
| `.claude/rules/pruebas.md` | al tocar pruebas | arnés, qué congelar, cuándo actualizar una captura |
| Skill `emulador-android` | a pedido | la sección Emulador, hoy el 23 % de `CLAUDE.md` |
| Skill `refactor-seguro` | a pedido | congelar, mover, comparar |

- S8. No se tocan las migraciones aplicadas, los textos visibles ni la copia de lógica en `trmnl-feed`. Esa copia se protege con una prueba de paridad.

## Tasks

- [x] T1 · S1 S3 S8 · `test/red-de-pruebas` · Jest con `jest-expo` 57, Testing Library 13 y Supabase falso. Cubre las 27 rutas, los 6 widgets en 3 tamaños, la lógica pura, lo que cada formulario envía al guardar y borrar, el contrato de Realtime y la paridad con TRMNL. Scripts `test`, `test:trmnl` (con `npx deno@2`, sin Docker) y `check`. Resultado: 454 pruebas y 293 capturas en 13 segundos, 95 % de las líneas cubiertas. De 14 errores típicos introducidos a propósito, los atrapa todos.
- [x] T2 · S4 S5 S6 S7 · `chore/reglas-y-controles` · Reescribir `CLAUDE.md`, crear reglas y skills, activar los topes en ESLint con su línea base. Resultado: `CLAUDE.md` baja de 13,0 a 9,2 KB, 7 reglas por zona, 2 skills, 41 excesos en la línea base y una prueba que exige mantener al día la tabla de piezas compartidas.
- [x] T3 · S2 · `fix/realtime-unificado` · Una sola suscripción compartida que corrige F1, F2 y F3. RED: 7 pruebas. GREEN: arreglo mínimo en un commit y unificación en otro, sin cambiar pruebas. `src` queda con 170 líneas menos.
- [x] T4 · S1 · `refactor/formularios` y `refactor/estados-y-acceso` · Piezas compartidas de formularios, campos, borrado, estados de carga y pantallas de acceso.
- [x] T5 · S1 · `refactor/mutaciones` · Consultas y mutaciones compartidas en `use-couple-items.ts` y un solo manejo de errores en `unwrap.ts`.
- [x] T6 · S1 S4 · un PR por feature · Calendario, fotos, notas, lugares y mascota partidos por zona. Las animaciones de la mascota se fijaron antes con pruebas.
- [x] T7 · S1 S4 · `refactor/rutas` · Las rutas solo componen. `useAuth` entrega `userId` y `useCouple` entrega nombres, colores y nombres por defecto.
- [x] T8 · S1 · `refactor/widgets` · Los seis widgets se arman con piezas comunes y sus datos se cargan por tema.
- [x] T9 · `chore/limpieza` · Sin exportaciones sin uso, sin letra ni espacios escritos a mano, sin línea base de excesos. `tests/quality` impide copiar bloques entre archivos. Skill `nueva-funcionalidad`. Quedan por borrar las ramas ya fusionadas, solo con permiso explícito.

Comportamientos que T1 debe fijar antes de mover código:

- El borrador de una nota no se pierde si llega un cambio de la pareja.
- Al eliminar una foto se borra primero el archivo y después la fila.
- El cuidado de la mascota envía el día local del teléfono.
- Las fechas del 29 de febrero caen el 28 en años no bisiestos.
- Un plan de varios días muestra la hora de inicio solo el primer día y la de término solo el último.
- Una hora de término sin hora de inicio no se guarda.
- Al cerrar sesión se da de baja el teléfono antes de salir.

Fuera del alcance de las pruebas: animaciones, gestos, el mapa real y cómo Android dibuja los widgets. Se revisan en el emulador con cuentas de prueba al cerrar T4, T6 y T8.

## Log

- L1 (2026-12-24): "aplica reglas densas al igual que sensataz como memory files [...] podría ser buena idea crear pruebas ahora de todo lo importante con el fin de asegurarse de que funciona y que luego de la refactorización todo siga funcionando y las vistas se mantengan sin cambios. ¿Que opinas?"
- L2: experimento en un clon fuera del repo. 59 pruebas y 48 capturas en 5 segundos, estables al repetir. Se movieron 4 formularios y los campos de fecha y hora a piezas compartidas y las 30 capturas de pantalla quedaron idénticas. Un margen cambiado de 12 a 16 px hizo fallar justo las 6 pantallas afectadas.
- L3: ajustes que necesitó Jest. El preset `jest-expo/android` pierde `babel-preset-expo` si no hay `babel.config.js`, se declara en `jest.config.js`. `lucide-react-native` se apunta a su versión CommonJS. Los elementos de React 19 se limpian antes de guardar la captura. Los dibujos SVG se guardan como huella para que las capturas no pesen de más.
- L4: la paridad entre `trmnl-feed` y `src/shared/utils` coincide en 4800 combinaciones de la mascota y 400 días de agenda.
- L5: cuatro agentes Haiku exploraron el código. Se descartó lo que no calzaba al verificar, como las tablas `lists`, que ya se eliminaron en una migración posterior.
- L6 (2026-12-24): "Comienza con todo de corrido, y solo detente cuando necesites consultarme algo. Sigue el flujo de gitflow."
- L7: la primera versión de la red dejaba escapar 3 de los 14 errores. Faltaban los límites de los selectores de fecha y qué refresca cada mutación. Se agregaron `tests/cache` y las pruebas de selectores.
- L8 (2026-12-25): la comparación en el emulador usó un Supabase simulado y datos inventados. No se tocó el proyecto real.
- L9 (2026-12-25): la revisión final mostró que el control de copias rechazaba una funcionalidad hecha según el propio skill. Ahora compara las consultas función por función y deja fuera las rutas.
