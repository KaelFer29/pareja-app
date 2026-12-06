# Lanzamiento en Play Store

Objetivo: publicar la app gratis en Play Store el 14 de febrero de 2027 y mantenerla gratuita durante 1 año, como proyecto personal que se pague solo y que reciba inversión si crece.
Incluye identidad, producto, legal, infraestructura, ficha de la tienda, marketing y operación. Las funcionalidades con código se planifican aparte, cada una en su propio `odd/tasks/<feature>.md`.
Hoy: 5 de diciembre de 2026. Supuesto: una sola persona trabajando y con menos tiempo en las fiestas de fin de año.

## Specs

- **S1. Objetivo del proyecto.** "Este proyecto lo veo como uno personal que se pague solo, y si crece, invertir."
- **S2. Gratis por 1 año.** "suponiendo que la dejaremos gratuita por 1 año". La monetización se prepara durante ese año y se activa después.
- **S3. Lanzamiento de prueba con calidad.** "primero me gustaría lanzarlo como una prueba, ojalá en lo posible errores ni bugs". Orden acordado: prueba cerrada, lanzamiento suave y lanzamiento público.
- **S4. Fecha.** Lanzamiento público el 14 de febrero de 2027 (San Valentín).
- **S5. Identidad completa.** "un nombre único de la aplicacion y descriptivo para la Play Store, una identidad total de la aplicación, como un estilo, ya sea de animales esponjosos o similar, un logo o logos, estilo y diseño, funcionalidades core".
- **S6. Legal y seguridad.** "las politicas de privacidad", "la opcion de reportar abusos, notificar a soporte", "¿Que pasa si suben fotos raras".
- **S7. Marketing.** "la publicidad o marketing de la aplicación, ya que nadie la conocería, entonces, ¿Cómo la descargarían?"
  Condición: "El marketing únicamente debería de comenzar con la aplicación ya desplegada en la Play Store, no antes según yo, ya que la gente debería de poder probarla de forma segura". Acordado: nada de marketing en diciembre. Empieza a fines de enero con la prueba cerrada abierta por enlace, para que quien vea el contenido pueda instalar la app desde Play Store.
- **S8. Costos.** Todo en planes gratuitos hasta que haya ingresos o se acerque al 70-80% de los límites. Único gasto previsto: US$25 de la cuenta de Play Console, más una revisión legal opcional.

## Decisiones pendientes

Se responden en este orden porque cada una condiciona la siguiente.

1. ~~¿La perrita es el centro de la identidad?~~ Decidido (L5): la perrita es la identidad y se llama Mili. Podrá haber más mascotas.
   - 1b. Decidido (L6): Mili es solo el personaje de la marca. Cada pareja elige especie (perrita, gato, iguana, loro, etc.) y tiene que escribir un nombre, sin nombre por defecto.
   - 1c. Decidido (L7): la v1 sale con perrita y gato. Iguana, loro y otras llegan como actualizaciones después del lanzamiento. Dato: Cada especie necesita 15 imágenes base (3 etapas por 5 estados) y otras 15 si tiene escena navideña. Las casitas solo existen en la escena navideña y se comparten.
2. Público objetivo principal: parejas jóvenes en general, parejas a distancia u otro.
3. Nombre de la app y título en Play Store (máximo 30 caracteres). Restricción (L8): no puede ser Mili, que es solo el personaje. Decidido (L11): Vínculo, con un título como "Vínculo: app de parejas" (24 caracteres). INAPI revisado: no hay "Vínculo" solo y vigente en las clases 9, 42 o 45, pero registrar la marca es incierto. Falta revisar Play Store desde el teléfono y redes.
4. Package name definitivo. `com.kaelfernandez.pareja` no se puede cambiar después de publicar.
5. Quién hace el logo y las ilustraciones: tú, una ilustradora pagada o IA con retoque.
6. Alcance exacto de la v1 (qué entra y qué queda para después).
7. Límites del plan gratuito, visibles desde el día 1 (por ejemplo, cantidad de fotos).
8. Criterios de retención para pasar del lanzamiento suave al público.

## Calendario

| Fase | Fechas | Resultado |
| --- | --- | --- |
| 0. Trámites que demoran | 5 al 13 dic | Cuenta de Play Console verificada, nombre elegido y reservado |
| 1. Identidad | 7 al 20 dic | Nombre, mascota, estilo, logo, ícono y tono definidos |
| 2. Alcance de la v1 | 14 al 20 dic | Lista cerrada de qué entra en la v1 |
| 3. Construcción y pulido | 21 dic al 11 ene | v1 lista para la prueba cerrada |
| 4. Legal | 14 dic al 10 ene, en paralelo | Política, términos y sitio web publicados |
| 5. Infraestructura | 21 dic al 11 ene, en paralelo | SMTP, errores, staging y respaldos funcionando |
| 6. Ficha de Play Store | 5 al 12 ene | Ficha completa y formularios enviados |
| 7. Prueba cerrada | 12 al 26 ene | 14 días seguidos con al menos 12 testers |
| 8. Acceso a producción y lanzamiento suave | 27 ene al 13 feb | App aprobada y publicada sin promoción fuerte |
| 9. Lanzamiento público | 14 feb | Campaña de San Valentín |
| 10. Año gratuito | feb 2027 a feb 2028 | Métricas, soporte, mejoras y preparación de la monetización |
| M. Marketing | desde fines de enero, con la prueba cerrada | Primeros videos con enlace a la prueba y algo de audiencia para el 14 de febrero |

La fecha crítica es el inicio de la prueba cerrada. Si empieza después del 15 de enero, el 14 de febrero queda en riesgo, porque después de los 14 días Google revisa la solicitud de acceso a producción, lo que puede tardar hasta una semana, y luego revisa la app.

## Tasks

### Fase 0. Trámites que demoran

- [ ] T0.1 (S8) Crear la cuenta personal de Play Console, pagar US$25 y completar la verificación de identidad. Puede tardar días.
- [ ] T0.2 (S5) Buscar el nombre candidato en Play Store, en INAPI (marcas en Chile) y en redes sociales.
- [ ] T0.3 (S7) Una vez elegido el nombre, reservarlo en TikTok, Instagram y un correo de soporte (por ejemplo, Gmail). Solo reservar, sin publicar.
- [ ] T0.4 (S5) Decidir el package name definitivo (decisión pendiente 4).
- [ ] T0.5 (S3) Empezar a reclutar testers: 15 a 20 parejas conocidas, para tener margen sobre los 12 obligatorios.

### Fase 1. Identidad

- [ ] T1.1 (S5) Definir público objetivo y propuesta de valor en una frase.
- [x] T1.2 (S5) Decidir el rol de la perrita. La perrita Mili es la identidad (L5). Pendiente la decisión 1b.
- [x] T1.3 (S5) Elegir nombre corto para el teléfono y título para Play Store. Vínculo (L11).
- [ ] T1.4 (S5) Definir el estilo visual: ilustración, paleta, tipografía y cómo se ve la perrita en todas sus etapas. Decidido (L12): se mantiene el estilo 3D esponjoso actual, tipo peluche, y se formaliza.
  - [x] T1.4a Ficha de personaje de Mili: imagen de referencia fija (frente, perfil y proporciones) para todo el arte nuevo. Texto listo en `docs/brand/mili.md`. Vistas de referencia en `docs/brand/mili-turnaround-puppy.png` (L16).
  - [x] T1.4b Gato con el mismo estilo, luz y proporciones: 15 imágenes base. Diseño aprobado (L17): Canela, ficha en `docs/brand/canela.md` y hoja en `docs/brand/canela-turnaround-puppy.png`. Las 15 imágenes están en `assets/pet/cat/` (L18).
  - [ ] T1.4d Pulir la escena navideña. El usuario la eligió como siguiente tarea (L19): no le convencen Mili adentro de la casa, la casa ni el árbol.
  - [ ] T1.4c Afinar paleta y tipografía de la app (hoy crema #FFFAF7, rosa #D0668A y café #7A5242).
- [ ] T1.5 (S5) Diseñar el logo y el ícono adaptativo de Android (capa frontal, fondo y versión monocromática). El ícono usa una versión simplificada de la cara de Mili, legible a 48 px.
- [ ] T1.6 (S5) Definir el tono de los textos de la app, la ficha y las redes.
- [ ] T1.7 (S5) Llevar la paleta y la tipografía a `src/shared/theme` y actualizar el ícono y el splash en `app.json`. Es código y va en su propio plan.

### Fase 2. Alcance de la v1

- [ ] T2.1 (S5) Hacer el inventario de las funcionalidades actuales y marcar cuáles entran en la v1.
- [ ] T2.2 (S6) Confirmar los requisitos obligatorios para publicar: eliminar la cuenta en la app y por web, desvincularse de la pareja, reportar abusos y contactar a soporte, aceptar términos y declarar 18 años o más al registrarse.
- [ ] T2.3 (S5) Revisar los supuestos de "app para dos conocidos": onboarding para gente nueva, textos, pantallas vacías y qué ve alguien sin pareja vinculada.
- [ ] T2.4 (S2) Definir los límites del plan gratuito y cómo se muestran (decisión pendiente 7).
- [ ] T2.5 (S7) Decidir si las tarjetas para compartir y el pedido de reseña entran en la v1 o justo después.
- [ ] T2.7 (S5) Planificar la elección de especie y nombre obligatorio: columna de especie en `pets`, arte por especie y textos que hoy asumen "perrita" en femenino (4 archivos en `src` y migraciones, más el respaldo 'Su perrito' de los triggers).
- [ ] T2.6 (S3) Crear un `odd/tasks/<feature>.md` por cada funcionalidad con código.

### Fase 3. Construcción y pulido

- [ ] T3.1 (S6) Eliminar la cuenta y sus datos (Storage, filas y qué pasa con la pareja que se queda). Alto riesgo.
- [ ] T3.2 (S6) Desvincularse de la pareja.
- [ ] T3.3 (S6) Reportar abusos y contactar a soporte desde la app.
- [ ] T3.4 (S6) Registro con aceptación de términos y declaración de edad.
- [ ] T3.5 (S5) Onboarding para personas nuevas.
- [ ] T3.6 (S2) Límites del plan gratuito.
- [ ] T3.7 (S3) Cambiar el perfil `production` de `eas.json` de APK a AAB, o crear un perfil nuevo para la tienda.
- [ ] T3.8 (S3) Revisión completa en el emulador y en los dos teléfonos, con una lista de bugs priorizada.
- [ ] T3.9 (S3) Corregir los bugs que bloquean y dejar anotados los menores.

### Fase 4. Legal

- [ ] T4.1 (S6) Verificar la vigencia de la Ley 21.719 de datos personales y lo que exige a una app como esta.
- [ ] T4.2 (S6) Redactar la política de privacidad: qué datos se guardan, dónde (Supabase en São Paulo, Expo, Google), para qué, cuánto tiempo y cómo eliminarlos.
- [ ] T4.3 (S6) Redactar los términos de uso: 18 años o más, contenido prohibido, tolerancia cero con material de abuso infantil, y suspensión de cuentas.
- [ ] T4.4 (S6) Escribir el procedimiento interno ante un reporte: revisar, borrar, suspender y denunciar si es ilegal.
- [ ] T4.5 (S6) Revisión puntual con un abogado (opcional pero recomendada).
- [ ] T4.6 (S6) Publicar el sitio legal en GitHub Pages: privacidad, términos, eliminación de cuenta y contacto.

### Fase 5. Infraestructura

- [ ] T5.1 (S8) Configurar un SMTP propio para los correos de Auth (por ejemplo, Resend gratis).
- [ ] T5.2 (S3) Agregar reporte de errores (por ejemplo, Sentry gratis) y declararlo en la política.
- [ ] T5.3 (S3) Usar el segundo proyecto gratis de Supabase como staging, para probar sin tocar datos reales.
- [ ] T5.4 (S8) Definir respaldos periódicos de la base, porque el plan gratuito no los ofrece descargables.
- [ ] T5.5 (S8) Revisar Nominatim: sin autocompletado mientras se escribe, con User-Agent propio y máximo 1 petición por segundo.
- [ ] T5.6 (S8) Anotar los límites gratuitos que hay que vigilar: 1 GB de Storage, 200 conexiones de Realtime, 5 GB de egress y 500 MB de base de datos.

### Fase 6. Ficha de Play Store

- [ ] T6.1 (S5) Escribir el título (30), la descripción corta (80) y la descripción larga (4.000) con palabras clave en español.
- [ ] T6.2 (S5) Preparar el ícono de 512 px, el gráfico destacado de 1024x500 y de 4 a 8 capturas.
- [ ] T6.3 (S6) Completar el formulario de Seguridad de Datos, coherente con la política de privacidad.
- [ ] T6.4 (S6) Completar la clasificación de contenido y el público objetivo (18 años o más).
- [ ] T6.5 (S6) Cargar las URL de privacidad y de eliminación de cuenta.
- [ ] T6.6 (S3) Crear una pareja de prueba y dar sus credenciales a Google en "Acceso a la app" para que puedan revisarla.

### Fase 7. Prueba cerrada

- [ ] T7.1 (S3) Subir el primer AAB a la pista de prueba cerrada antes del 12 de enero.
- [ ] T7.2 (S3) Invitar a los testers conocidos y confirmar que al menos 12 sigan inscritos los 14 días.
- [ ] T7.5 (S7) Habilitar un enlace de inscripción a la prueba cerrada para compartirlo en el contenido de marketing.
- [ ] T7.3 (S3) Preparar un formulario corto de comentarios y revisarlo cada pocos días.
- [ ] T7.4 (S3) Publicar correcciones durante la prueba.

### Fase 8. Acceso a producción y lanzamiento suave

- [ ] T8.1 (S3) Solicitar el acceso a producción y responder el cuestionario de Google sobre la prueba.
- [ ] T8.2 (S3) Publicar en producción con lanzamiento escalonado.
- [ ] T8.3 (S3) Medir la retención inicial y corregir lo urgente antes del 14 de febrero.

### Fase 9. Lanzamiento público

- [ ] T9.1 (S7) Campaña de San Valentín en TikTok e Instagram.
- [ ] T9.2 (S7) Publicar en comunidades: Reddit de países de Latinoamérica y grupos de parejas a distancia.
- [ ] T9.3 (S7) Contactar a microinfluencers de parejas.

### Fase 10. Año gratuito

- [ ] T10.1 (S3) Medir cada mes la retención a 30 días por pareja y las parejas activas por semana.
- [ ] T10.2 (S8) Revisar cada mes el uso de los límites de Supabase.
- [ ] T10.3 (S6) Rutina de soporte y reportes, por ejemplo dos veces por semana.
- [ ] T10.4 (S7) Pedir reseñas en momentos felices y responder todas.
- [ ] T10.5 (S2) Diseñar la monetización: cosméticos de la perrita primero y suscripción Plus por pareja después, con precios por país.
- [ ] T10.6 (S2) Integrar los pagos (por ejemplo, RevenueCat) hacia el final del año gratuito.
- [ ] T10.7 (S1) Iniciar actividades en el SII antes de recibir el primer pago.
- [ ] T10.8 (S1) Decidir si se invierte (Supabase Pro, anuncios pagados) según las métricas.
- [ ] T10.9 (S5) Parpadeo de la mascota: una imagen con ojos cerrados por estado que se alterna cada pocos segundos en `pet-avatar.tsx`. Sin librerías nuevas ni build nativo.
- [ ] T10.10 (S5) Evaluar Rive para animación real (cola, orejas, ojos y transiciones por estado). Requiere separar el arte en piezas, animarlo en el editor de Rive y un development build nuevo. Solo si la app crece.

### Marketing, desde fines de enero

Diciembre sin marketing: primero identidad y construcción.

- [ ] TM.1 (S7) Preparar en enero los primeros videos, sin publicarlos: la mascota, la app en uso y la historia de "estoy creando una app para mi pareja".
- [ ] TM.2 (S7) Con la prueba cerrada activa, publicar 1 o 2 videos por semana con el enlace de inscripción.
- [ ] TM.3 (S7) Crear una página simple con el enlace a la prueba y, después del lanzamiento, a Play Store.
- [ ] TM.4 (S7) Preparar el contenido de la campaña del 14 de febrero.
- [ ] TM.5 (S7) Video promocional de 20 a 30 segundos con Mili y Canela animadas en su estilo, generado con Higgsfield (MCP oficial `https://mcp.higgsfield.ai/mcp`, gasta créditos) desde sus hojas de personaje. Varias tomas cortas unidas, con textos, logo y música con licencia agregados en un editor. Sirve también como video de la ficha de Play Store.

## Log

- **L1** (5 dic 2026). "Bueno, me parece perfecto, póngamonos manos a la obra. Quiero que primero armemos una planificación o roadmap realista, de todo lo que hemos hablado, toda la planificación, no solamente lo que involucre código. Quiero que creemos un mapa sensato, como primero pensar en la identidad de la app, el diseño, funcionalidades, publicidad, despliegue, etc., todo lo que hemos hablado."
- **L2** (5 dic 2026). Contexto acordado en la conversación previa: proyecto personal que se pague solo, gratis por 1 año, sin anuncios, monetización futura con cosméticos y suscripción por pareja, lanzamiento por etapas y meta del 14 de febrero.
- **L3** (5 dic 2026). Hallazgos del código: no existe la eliminación de cuenta, el perfil `production` genera APK, Firebase solo se usa para FCM, el SMTP de Auth es el de por defecto y el package name es `com.kaelfernandez.pareja`.
- **L4** (5 dic 2026). "El marketing únicamente debería de comenzar con la aplicación ya desplegada en la Play Store, no antes según yo, ya que la gente debería de poder probarla de forma segura de una manera, si lo hace este mes no tendría manera. Además, aun no tengo la identidad de la aplicación. No tengo un nombre, logo original, etc." Respuesta a la propuesta intermedia: "Esta nueva planificación me parece mejor, ajústalo." Se ajustaron S7, el calendario, T0.3, T7.2, T7.5 y la sección de marketing.
- **L5** (5 dic 2026). "Definamos a la perrita como la identidad de la aplicación. Igual pienso que habrá más mascotas además de ella, pero la perrita será la identidad, y tendrá el nombre de Mili, que es el nombre que le pusimos ahora mismo con mi pareja." Hallazgo: cada pareja puede renombrar su mascota (`renamePet` en `src/features/pet/api.ts`) y los triggers usan 'Su perrito' como respaldo.
- **L6** (5 dic 2026). "La primera idea es la mejor, pero como te mencioné, la idea sería desplegar la aplicación con mas de una mascota, en el caso de la Mili, que es un perrito, los usuarios igualmente podrían escoger el perrito, pero sin nombre Mili por defecto, sino que tengan que elegir uno. Lo mismo para las otras mascotas como gatos, iguanas, loros, etc."
- **L7** (5 dic 2026). "Me parece una idea perfecta." Respuesta a lanzar con perrita y gato y dejar el resto para actualizaciones.
- **L8** (5 dic 2026). "no te preocupes por la cuenta de Play Store de momento, los testers ni los textos legales, de esto me encargo yo." T0.1, T0.5 y la Fase 4 quedan a cargo de Kael. "No quiero que Mili sea el nombre, Mili solo será el personaje, no la marca como tal." Orden acordado para la identidad: nombre, estilo visual, logo y rediseño pantalla por pantalla sobre el código actual, sin reescribir la app.
- **L9** (5 dic 2026). "Vínculo es una palabra muy simple, pero creo que me parece la mejor, ya que se entiende y es intuitiva. Ahora bien, habría que confirmar que no existe otra aplicación con este nombre en la Play Store, aunque ya sabemos que nosotros la usariamos con un descriptivo, como "Vinculo: una aplicación de parejas."" Búsqueda web: no apareció ninguna app de parejas llamada Vínculo. La búsqueda web no cubre todo Play Store. "Vínculo: una aplicación de parejas" tiene 34 caracteres y supera el límite de 30.
- **L10** (6 dic 2026). Dudas sobre la saturación del mercado. Decisión: "También me gustó esto de probar primero con nuestra aplicación e ir probando más o menos como es el flujo en la Play Store." El lanzamiento sigue, ahora también como experimento para aprender el ciclo completo. La idea de gastos y tareas entre compañeros de departamento queda como posible próximo proyecto, fuera de este plan.
- **L11** (6 dic 2026). Búsqueda en INAPI con "Contenga" (58 resultados). Vigentes en clases relevantes: ViFami VINCULO FAMILIAR (9, registrada), Vínculo laboral Asesorías jurídicas (45, en trámite), VINCULO MAYOR (45, registrada), PROVínculo Consultores (42), graama vínculo creativo (42) e HIPERVINCULOS (42). Muchas solicitudes de "Vínculo" solo fueron denegadas, así que registrar la marca es incierto. Decisión: "Yo digo que sigamos con "Vínculo". En Play Store claramente habría que registrarla como "Vínculo: app de parejas" o similar, pero yo creo que estaría bien."
- **L12** (6 dic 2026). "Mantengamos este estilo 3D esponjoso. Estoy de acuerdo con lo que mencionas." Se acepta formalizar el estilo actual: ficha de Mili, gato en el mismo estilo, ícono simplificado y ajuste de paleta y tipografía.
- **L13** (6 dic 2026). "Las hice con IA, específicamente con Cursor. Las imagenes de Mili sin la temática navideña están perfectas como referencia, pero las de ambiente navideño es algo que todavía me gustaría pulir".
- **L14** (6 dic 2026). No existen los prompts originales de las imágenes base. Se redactó `docs/brand/mili.md` a partir de las imágenes base y del prompt navideño del usuario: rasgos, etapas, estados, bloque de estilo, prompt de vistas de referencia y prompt base para especies nuevas.
- **L15** (6 dic 2026). "Me parece perfecta tu decisión, yo igual me inclinó por usar a Mili cachorrita." La Mili de la marca es la cachorrita.
- **L16** (6 dic 2026). Vistas de referencia de la cachorrita generadas en Cursor y revisadas: coherentes con `puppy-calm`. Detalles menores aceptados: cabeza algo más pequeña en el perfil y sombra leve en el piso.
- **L17** (6 dic 2026). Ante la pregunta por el gato, el usuario respondió "Sorpréndeme." Se propuso a Canela, una gatita naranjo caramelo con patas blancas y nariz rosada, y se generó su hoja de referencia. Diferencias aceptadas: la cola queda a un costado en vez de rodear las patas, y la panza tiene un toque rosado como la de Mili.
- **L18** (6 dic 2026). Las 15 imágenes de Canela quedaron en `assets/pet/cat/` después de tres pasadas con Cursor y una final por script. Problemas encontrados: el recorte del fondo había convertido los tonos oscuros en transparencia (ojos vacíos, sombras y rayas semitransparentes), la bebé era igual a la cachorra y había halo y manchas negras en las adultas. Se regeneraron las 5 bebés sobre fondo menta y en las otras 10 se recuperaron las sombras componiéndolas sobre negro. Verificado: PNG RGBA de 1024x1024, sin huecos internos y con el mismo aspecto sobre crema y sobre gris oscuro. Respaldo previo en `/home/kael/canela-cat-fix4-backup/`. Después, a pedido del usuario, se suavizaron los bordes pixelados de los ojos en las 10 imágenes de cachorra y adulta, y en `adult-calm`, `adult-hungry` y `adult-lonely` se redibujó el delineado como un trazo limpio que se afina hacia la punta. Respaldo en `/home/kael/canela-cat-fix5-backup/`. En una segunda vuelta el delineado de esas 3 se ajustó para seguir la curva de la sombra café del pelaje, se rellenó el pelaje borrado con textura y se quitó la mancha de la punta en `adult-calm`. Respaldo en `/home/kael/canela-cat-fix6-backup/`. Tercera vuelta: los 6 delineados usan una misma forma tomada del ojo izquierdo de `adult-calm` (largo de 1,5 veces el alto del ojo, arco suave), espejada y escalada a cada ojo, mezclada con la curva de la sombra café. Más grosor en `adult-lonely` y `adult-hungry`. Respaldo en `/home/kael/canela-cat-fix7-backup/`. Cuarta vuelta: delineado derecho de `adult-calm` menos arqueado y más bajo, los de `adult-hungry` y `adult-lonely` más bajos, y el blanco y el contorno del ojo izquierdo de `adult-hungry` protegidos. Respaldo en `/home/kael/canela-cat-fix8-backup/`. El delineado derecho de `adult-calm` ahora sigue un trazado manual sobre la marca café del pelaje. Respaldo en `/home/kael/canela-cat-fix9-backup/`. Formato final: WebP de 512 px con el mismo encuadre que Mili (patas en y=501, la app escala por etapa con `PET_SCALE`), 512 KB en total en vez de 8,6 MB. Los PNG originales se movieron a `/home/kael/vinculo-art/canela-png/`. Conectarlas en `pet-art.ts` depende de la columna de especie (T2.7).
- **L19** (6 dic 2026). El usuario decidió no corregir las orejas caídas de `adult-lonely` de Mili. Las imágenes de Mili base quedan como están. Canela se dejó lista para la app en WebP de 512 px. Siguiente tarea elegida por el usuario: "quiero que sea pulir las vistas de navidad en la aplicación, ya que me sigue sin convencer como se ve Mili adentro, la casa y el árbol". Hallazgos previos: los PNG fuente de la casa tienen 13-17% del interior semitransparente (mismo problema que Canela), el árbol y la corona se ven grises en vez de verdes, 14 de 15 Mili navideñas tienen un triángulo transparente entre el gorro y el pompón, y `adult-hungry` y `adult-lonely` navideñas muestran la panza rosada como cachorra.
- **L20** (6 dic 2026). Se conversó sobre marketing y animación. Higgsfield tiene MCP oficial y se puede usar para el video promocional. Para la app se evaluaron tres caminos: parpadeo con imagen alterna, Rive y secuencias de video. Se descartó Lottie por no calzar con el estilo 3D. Recomendación aceptada: lanzar con la animación actual, después parpadeo, y Rive solo si la app crece. El usuario respondió "Bien, hazlo." Se agregaron TM.5, T10.9 y T10.10.
- **L21** (6 dic 2026). T1.4d: se revisó la escena actual sobre crema y gris oscuro. El árbol y la corona cambian de gris a casi negro según el fondo (semitransparencia), la casa parece inflable y dormida Mili aparece sentada o cortada en la puerta. Decisión aceptada por el usuario: despierta, un set de casa y árbol en una sola imagen quieta con Mili aparte, para no perder respiración, balanceo ni salto. Dormida, una escena completa por etapa con Mili acostada adentro (3 imágenes), quieta y con las "z" encima. Regla: un objeto chico apoyado en el piso puede ir en la imagen del personaje (como la caja y la cama de Canela), la escenografía grande va aparte. El arte nuevo lo genera el usuario con Cursor sobre fondo menta #B8F0D8. Por script se rellenó el hueco entre el gorro y el pompón en las 14 Mili navideñas que lo tenían (WebP y PNG), verificado sin huecos con umbrales 20, 128 y 240. Respaldo en `/home/kael/mili-xmas-fix1-backup/`.
- **L22** (6 dic 2026). T1.4d implementada, falta la aprobación del usuario. Arte nuevo generado en Cursor en dos vueltas: casa de madera frontal y simétrica con tejas, nieve y corona, árbol verde pino detrás. El usuario eligió la composición "fila 4": despierta, el set de casa y árbol de fondo (`scene-awake.webp`) con Mili delante y corrida a la derecha, mismo ancho de escena que antes. Dormida, una escena completa por etapa (`scene-asleep-<etapa>.webp`) con Mili acostada adentro. Escenografía en WebP de 1024 px de ancho (428 KB en total). Las "z" y los corazones pasaron a `pet-effects.tsx` para usarlos sin la imagen del personaje. En la escena dormida las "z" son blancas para que se lean sobre la madera. Nuevas `adult-hungry` y `adult-lonely` navideñas con la melena tapando la panza, encuadre de 512 px con patas en y=501. Recorte: con fondo menta plano basta un umbral de distancia estrecho (8 a 34). Con un fondo que no es plano, detectar el fondo por conexión con el exterior y suavizar solo una franja de 3 px, porque el render deja sombras de pelaje con tinte verde. Verificado en el emulador forzando localmente cada estado, sin tocar datos: despierta feliz, hungry y lonely adultas, y dormida en las 3 etapas. Lint y typecheck pasan. Se eliminó `house-outside.webp`. Borradores y PNG de la casa vieja movidos a `/home/kael/vinculo-art/christmas/`.
- **Siguiente paso**: T1.4d, pulir la escena navideña (en otro chat). Después T1.5, el ícono y el logo.
