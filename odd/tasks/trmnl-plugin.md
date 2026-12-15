# Plugin privado de TRMNL X con Mili

Objetivo: mostrar a Mili, la racha, los días juntos y las próximas fechas en el TRMNL X. Rama `feat/trmnl-plugin`.
Entrega: sin commits hasta que se pidan (regla del proyecto). Pruebas: `deno test` en Docker para la función, trmnlp para la vista.

## Specs

- S1. Estrategia Polling: TRMNL consulta una Edge Function `trmnl-feed` por HTTPS con GET. JSON de menos de 100 KB. "Las claves o tokens NO van en la URL: se guardan en un campo de tipo password del plugin y se referencian como {{ nombre_campo }} en la URL o en los headers."
- S2. Contrato JSON liviano, fechas en ISO 8601, solo los campos de la vista D: Mili (nombre, etapa, nivel, ánimo, llenura, felicidad, racha, imagen), último cuidado (quién, qué y cuándo), días juntos, las 3 próximas fechas del calendario (planes de `events` y fechas importantes de los próximos 60 días, igual que el widget "Próximos planes"), nombres de la pareja y hora de generación. Casos vacíos como `null` o `[]`.
- S3. Vista `full.liquid` igual al prototipo D aprobado (artefacto 4bd01ba7-68cc-4e11-98b6-5497b924a839, `project/Mili.dc.html`), escalada de 936×702 a 1040×780. Reglas del pedido: "Raíz con `position: absolute; inset: 0;` y estilos en un bloque <style> propio (clases con prefijo propio para no chocar con el framework de TRMNL)", fuente Inter, texto #000 y secundario #555, separadores de 2px negros y punteadas #999, padding lateral ~30–35 px, títulos de sección en mayúsculas de 13–14 px, números grandes en peso 800, "Barra inferior de 48 px con borde superior de 2px negro: ícono SVG de trazo simple, el nombre del plugin en negrita, un subtítulo gris y "actualizado HH:MM" alineado a la derecha."
- S4. "Fechas como "Miércoles 09 de diciembre" (nombres en español con split de cadenas, porque los filtros date de Liquid salen en inglés)." "Los textos largos se cortan con ellipsis en una sola línea; nada debe desbordar la pantalla." "Maneja el caso de datos vacíos o faltantes."
- S5. Mili en versión navideña en diciembre, igual que en la app, convertida a 16 grises. El último cuidado en tercera persona: "Ana le dio de comer a Mili", "hoy a las 13:20".
- S6. Vista previa local con trmnlp en Docker (`localhost:4567`) y PNG con `trmnlp build --png --width 1872 --height 1404 --color-depth 4`.
- S7. Sin URLs ni secretos en el código: token y pareja en secretos de Supabase. Instrucciones exactas de configuración en TRMNL (estrategia, URL, headers, YAML de Form Fields, refresco).

## Tasks

- [x] T1 · S1 S2 S5 S7 · inline · Edge Function `trmnl-feed`: feed JSON con token, arte de Mili servido por la función, pruebas Deno. RED: módulos ausentes. GREEN: 20 pruebas, `deno check index.ts` ok. Sin commit.
- [x] T2 · S3 S4 S5 S6 · inline · Proyecto `trmnl/` con `full.liquid`, `settings.yml`, datos de ejemplo y PNG de vista previa. PNG 1872x1404 revisados: caso completo, vacío, textos largos y sin mascota. Sin commit.
- [x] T3 · S7 · inline · Guía de configuración en `trmnl/README.md` y regla en CLAUDE.md sobre la lógica repetida de la mascota. Sin commit.
- [x] T4 · S1 S7 · inline · Desplegar la función y crear los secretos en el Supabase real. Desplegada 2,9 MB. Prueba real: 401 sin token, 200 con token (705 bytes), arte 200, ruta inválida 404.
- [x] T5 · S7 · inline · Crear el Private Plugin en trmnl.com, pegar el token y agregarlo a la Playlist. Hecho por Chrome: plugin "Pareja" (id 570426), Polling GET, header, Form Fields, sin margen, refresco cada hora, plantilla guardada (v1) y agregado a la Playlist. El usuario pegó el token. Vista previa con datos reales confirmada.
- [x] T6 · S2 · inline · Próximas fechas desde la agenda del calendario: planes más fechas importantes en 60 días, orden de `buildAgenda`. RED: tipos `EventRow` y `events` ausentes. GREEN: 24 pruebas, `deno check` ok. Redesplegada: el feed real muestra "4 meses con mi papota", "🍦 Salir por un helado" y "Licenciatura Elii". Sin commit.

Ruta: todo inline, ninguna unidad tiene razón para un escritor delegado. Riesgo: item 2 (token y acceso con la secret key a datos de la pareja).

## Log

- L1 (2026-12-14): "Quiero mostrar en mi dispositivo TRMNL X (pantalla e-ink) la información de algunos widgets que tenemos en esta aplicación móvil. Necesito que analices el proyecto y me ayudes a crear un "Private Plugin" de TRMNL." (pedido completo con pasos 1 a 6 en la conversación).
- L2 (2026-12-14): elige el prototipo D. "en lugar de Mili bebé la representes en grande con el tono de navidad", "bajo el texto de la racha salga en grande igualmente la cantidad de días juntos", "debajo en pequeño ... colocar las próximas fechas, las mas cercanas".
- L3 (2026-12-14): "solo agregaría el apartado que informa quien le dio atención a Mili por última vez."
- L4 (2026-12-14): "Perfecto, está increíble. Pasémoslo al TRMNL."
- L5: decisión. Deno no puede importar `src/` (imports sin extensión y alias `@/`), así que la función repite el cálculo de `src/shared/utils/pet.ts` y `occurrence.ts`. Se calcula con la hora de Santiago armada desde `Intl`, sin depender de la zona horaria del servidor. La imagen la sirve la misma función como archivo estático, porque en base64 pasaría los 100 KB.
- L6: verificación. `npm run lint`, `npm run typecheck`, eslint y prettier de la función sin errores. `gentle-ai review assess`: riesgo alto por el ítem 2, `review_due` verdadero. Verificador independiente lanzado. Siguiente paso: veredicto del verificador, revisión nativa con consentimiento y permiso para desplegar (T4).
- L7: verificador independiente sin bloqueos, S1 a S7 cumplidos, paridad con pet.ts y occurrence.ts en miles de casos. Se agregó `console.error` al 502. Revisión nativa (riesgo y fiabilidad) aprobada y acusada, con avisos informativos: URL del proyecto fija en settings.yml, lectura de arte sin manejo de error propio, clave secreta leída de `SUPABASE_SECRET_KEYS`. Falta T4: desplegar y crear secretos con permiso.
- L8 (2026-12-14): "necesito que lo despliegues y crees el pluging en mi TRMNL, mi cuenta ya está iniciada". Secretos creados (pareja "Kael y Elii"), token guardado en ~/.config/pareja/trmnl-token (600, fuera del repo). Función desplegada y probada contra la URL real, PNG con datos reales correcto. La sesión no tiene herramienta de navegador: T5 queda por trmnlp push con API key o por la extensión de Chrome.
- L9 (2026-12-14): Claude in Chrome conectó desde WSL. Plugin creado y configurado en trmnl.com. El token no se escribe desde el agente: lo pega el usuario en "Token de Pareja".
- L10 (2026-12-14): "Realiza commit y push de lo que realizamos." El hook de pre-commit pidió acotar el `JSON.parse` de `SUPABASE_SECRET_KEYS` a `unknown` y actualizar el Stack de CLAUDE.md. Corregido y redesplegado. Docker estaba apagado: el despliegue sin Docker sí incluyó las imágenes (hash idéntico al local), así que se quitó la advertencia de `--use-api` del README. Las pruebas de Deno no se pudieron correr de nuevo sin Docker. El feed real respondió 200.
- L11 (2026-12-14): "el apartado de fechas próximas no es que quería, y no me refiero a su formato, sino a las fechas que muestra, debieran ser las mas recientes del calendario, que en este caso veo que son "4 meses con mi papota", "Salir por un helado", "Licenciatura Elii", etc." Esos títulos son filas de `events`. S2 reescrito, T6 abierto.
- L12: la plantilla no cambió porque el contrato de `next_dates` es el mismo. El emoji del título se ve como ícono gris en el render de trmnlp.
