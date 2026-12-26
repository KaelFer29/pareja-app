# Pareja App

App móvil privada para dos personas. Cada una crea su cuenta, se vinculan como pareja con un código de invitación y todo lo que comparte una aparece al instante en el teléfono de la otra. La interfaz está solo en español.

Este archivo guarda las reglas que valen siempre. El detalle de cada zona está en `.claude/rules/` y se carga al tocar sus archivos. Los procedimientos largos son skills en `.claude/skills/`. Las funcionalidades, planes e historial no van aquí (ver Planificación).

## Stack

- Expo SDK 57 con Expo Router y TypeScript estricto. Node 22.13 o superior.
- Supabase: Auth, Postgres con RLS, Storage, Realtime y Edge Functions (`auth-redirect` y `trmnl-feed`).
- TanStack Query para el estado del servidor.
- StyleSheet de React Native con tokens de `src/shared/theme`.
- Jest con `jest-expo` y Testing Library. Deno solo para `trmnl-feed`.
- Todo debe caber en planes gratuitos.

Expo y Supabase cambian en cada versión. No confiar en la memoria: antes de usar una API, consultar `https://docs.expo.dev/versions/v57.0.0/` o la documentación vigente de Supabase.

## Comandos

```bash
npm run check                # lint, typecheck y pruebas, antes de dar una tarea por terminada
npm test -- tests/screens/notes   # pruebas de una sola zona
npm run test:trmnl           # pruebas de la función trmnl-feed
npm run shared               # lo que ya existe en src/shared, antes de escribir algo nuevo
npm run format
npx expo install <paquete>   # siempre así para agregar dependencias
npm run web                  # revisar pantallas en el navegador
npm run start:emulator       # emulador Android más Metro (skill emulador-android)
npm run start:demo           # lo mismo con datos inventados, sin tocar el Supabase real
npm run start:tunnel         # development build en teléfonos físicos, que no llegan a la IP de WSL
npm run db:push -- --yes
npm run db:types
npx expo-doctor              # si se tocó algo nativo o de Expo
```

## En la nube y en el computador

- Una sesión en la nube parte de un clon de GitHub, instala las dependencias sola y puede correr `npm run check` completo. Sirve para cualquier cambio de código.
- Solo en el computador están el emulador, EAS, las credenciales de Supabase (`db:push`, `db:types`) y la revisión del pre-commit (GGA). En la nube se corre `npm run check` antes de cada commit.
- Una tabla nueva necesita su migración aplicada y sus tipos generados antes del código que la usa. Si se parte en la nube, la sesión deja escrita la migración y avisa qué falta correr en el computador.
- La memoria del agente, Engram y las reglas personales no viajan a la nube. Lo que deba recordarse va a este archivo, a `.claude/rules/` o a un skill.

## Arquitectura

```
src/
  app/          solo rutas. Cada pantalla compone componentes y hooks de una o más features
  features/     una carpeta por funcionalidad
  shared/       ui/, theme/, lib/, hooks/, utils/
supabase/       migrations/ y functions/
tests/          pantallas, navegación, widgets, caché, Realtime y el Supabase simulado
plugins/        config plugins locales
```

- Una feature puede importar de `shared/`. Nunca importa de otra feature. Si dos features necesitan lo mismo, va a `shared/`. `shared/` no importa de `features/` ni de `app/`.
- Entre carpetas distintas, importar con el alias `@/`, que apunta a `src/`. Dentro de una misma feature se usan imports relativos (`./types`, `../hooks`).
- Anatomía de una feature: `api.ts` (llamadas a Supabase, o un `<tema>-api.ts` por tema si son varios), `hooks.ts` (`useQuery`, `useMutation` y el objeto `<feature>Keys`), `realtime.ts`, `errors.ts`, `types.ts` y `components/`. El estado con efectos va en `use-<acción>.ts` y cada cálculo puro en su módulo, junto a su prueba.
- Flujo de datos: la pantalla usa un hook, el hook llama a `api.ts` con TanStack Query, `realtime.ts` escucha la tabla y actualiza la caché, y las mutaciones invalidan sus claves al terminar.
- Solo `api.ts`, los `*-api.ts` y `src/shared/lib/` llaman a Supabase. Los tipos salen de `src/shared/lib/database.types.ts`, que se genera con `npm run db:types` y nunca se edita a mano.
- Al confirmarse una suscripción de Realtime se vuelven a consultar los datos, para no perder cambios ocurridos durante la reconexión.
- Un día sin hora se lee con `parseDay`, para no correrse un día. Las fechas y horas se muestran en `America/Santiago`.
- La app usa solo la publishable key. La secret key y la service_role nunca salen de las Edge Functions.

## Reutilizar antes de escribir

Antes de crear un componente, un hook o una función, correr `npm run shared`, que lista desde el código lo que ya existe en `src/shared`, y buscar en la feature.

- El índice es el código. Ningún documento lleva una lista de funciones compartidas, porque habría que editarla con cada una. Por eso el nombre del archivo y el de la función dicen para qué sirven.
- Si existe y cubre casi todo, se le agrega una prop o un parámetro. Si está encerrado en otra feature, se mueve a `shared/` y ambas lo usan. Nunca se escribe una segunda versión.
- La segunda vez que aparece el mismo bloque, se extrae. Cuenta como el mismo bloque aunque cambien los nombres, los textos o la tabla.
- No se une lo que solo se parece. Si al unirlo hace falta una bandera para cada caso, son dos piezas.
- `api.ts`, `hooks.ts`, `realtime.ts` y las rutas repiten su esqueleto a propósito: solo nombran la tabla, sus columnas y sus piezas. Si una de sus funciones crece con lógica propia, esa lógica se extrae.
- `tests/quality` falla si dos archivos comparten un bloque de unas 20 líneas aunque cambien los nombres, o si se exporta algo que nadie usa. Se arregla extrayendo o borrando, no subiendo el límite. No ve copias más cortas ni dentro de un mismo archivo: esas dependen de quien escribe.

## Tamaño y responsabilidad

| Tipo | Meta | Tope |
|---|---:|---:|
| Ruta de `src/app` | 60 | 120 |
| Componente o widget | 150 | 250 |
| `api.ts`, `hooks.ts`, Edge Function | 150 | 250 |
| Lógica pura en `utils` | 120 | 200 |
| Prueba | 250 | 400 |
| Función o componente | 40 | 80 |
| Complejidad | 10 | 15 |
| Anidación | 3 | 4 |

- La meta es el objetivo y el tope es el límite. ESLint aplica los topes, los imports prohibidos y que los colores, la letra, los espacios y los radios salgan del theme.
- No hay excepciones: no se usa `eslint-disable` ni un archivo de excesos. Si algo no cabe en su tope, se parte por responsabilidad.
- Si el archivo ya supera su meta, la lógica nueva con responsabilidad propia va a un módulo nuevo.
- Un archivo tiene una responsabilidad y su nombre la dice. Si hace falta una "y" para describirlo, se parte. Sin nombres genéricos (`utils.ts`, `helpers.ts`, `common.ts`).
- La cohesión va antes que las líneas. No se parte un módulo solo para cumplir un número.
- Un componente dibuja. Los cálculos van a una función pura con su prueba, y el estado con efectos va a un hook.

## Alcance de un cambio

- Lo pedido para una pantalla no cambia las demás. Se acota con una prop. Si un cambio compartido es inevitable, se avisa con la lista de pantallas afectadas, que sale de las capturas que cambian.
- Eliminar una funcionalidad es eliminarla entera: rutas, componentes, hooks, estilos, textos, pruebas y documentación.
- Un cambio de comportamiento y un refactor no van en el mismo commit.
- Los scripts y archivos temporales viven fuera del repositorio.

## Pruebas

- El comportamiento nuevo lleva su prueba. Un error corregido lleva una que falla sin el arreglo.
- Un refactor no cambia ninguna captura. Si una cambia, hay un error o es un cambio de comportamiento.
- Nunca actualizar capturas sin leer el diff de cada una.

## Estilo de código

- Sin comentarios, tampoco una frase inicial por módulo. En este proyecto esta regla manda sobre las globales. Si algo necesita explicación, mejorar los nombres o extraer una función.
- Nombres de código y archivos en inglés. Textos visibles en español.
- Prettier: punto y coma, comillas simples, 2 espacios, ancho 100.
- TypeScript estricto. Prohibido `any`, usar `unknown` y acotar.
- Archivos en kebab-case. Componentes en PascalCase y como `function`, no como flecha. Hooks con prefijo `use`.
- Exportaciones nombradas. La única excepción son las rutas de `src/app/` (`export default`). Solo se exporta lo que otro archivo usa.
- `StyleSheet.create` al final del archivo, salvo en los widgets de Android, que solo aceptan estilos en línea. Colores, espaciados, radios y tipografía siempre desde `@/shared/theme`, nunca valores escritos a mano.

## Redacción

Aplica a la app, la documentación, los mensajes de error, los commits y las respuestas del agente.

- Español neutro de "tú". Sin voseo: "puedes", "sube", nunca "podés", "subí".
- Sin punto y coma. Sin guiones largos (—) ni medios (–), solo el guion corto.
- Frases cortas y directas. En la interfaz, mayúscula solo al inicio.
- Los errores dicen qué pasó y qué puede hacer la persona: "No se pudo guardar la nota. Revisa tu conexión e inténtalo de nuevo."
- La mascota es una perrita. Los textos sobre ella van en femenino.
- El agente responde corto, hace una sola pregunta a la vez y verifica antes de dar la razón.

## Git

- `main` es estable. El trabajo va en ramas `tipo/slug-en-kebab` (sin tildes) y llega a `main` por PR. Una funcionalidad por rama.
- Commits solo cuando el usuario lo pida. Conventional Commits, solo el asunto: `tipo(ámbito): resumen en español`. Ámbito en inglés (`photos`, `db`, `widget`).
- Nunca agregar `Co-authored-by` ni atribución de la IA en commits ni PRs. Verificar con `git log -1 --format=%B` después de cada commit.
- No usar `--no-verify` ni enmendar commits publicados salvo pedido explícito.

## Planificación

- Una funcionalidad que necesita plan va en `odd/tasks/<feature>.md`, con specs, tareas y log. Al cerrarla se elimina, git guarda el historial.
- Engram (proyecto `pareja-app`) guarda decisiones y hallazgos duraderos.
- Una regla nueva va aquí solo si vale para todo el código. Si es de una zona, va a su archivo de `.claude/rules/`. Las que juzgan código `.ts` o `.tsx` se quedan aquí, porque la revisión del pre-commit (GGA) lee solo este archivo.
