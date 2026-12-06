# Canela, ficha de personaje

Canela es la gatita que acompaña a Mili en el marketing de Vínculo. Dentro de la app cada pareja elige la especie y le pone nombre, así que Canela es solo el nombre del personaje de marca.

Comparte el estilo de render de [Mili](mili.md), no sus poses. El bloque de estilo para la IA está en esa ficha. Canela es más independiente y gatuna: se reconoce al instante por el color, las orejas, la cola y las posturas.

## Imágenes de referencia

- `docs/brand/canela-turnaround-puppy.png`: la cachorra de frente, en tres cuartos, de perfil y de espalda.
- Las imágenes de la app van en `assets/pet/cat/` como WebP de 512 px, con los mismos nombres que las de Mili (`<etapa>-<estado>.webp`). Igual que en Mili, cada imagen llena el cuadro (máximo 473 px de alto y de ancho) con las patas en y=501, centrada. La app achica la bebé y la cachorra con `PET_SCALE`, no la imagen.
- Los originales en PNG de 1024 px quedan fuera del repositorio, en `/home/kael/vinculo-art/canela-png/`.

## Quién es Canela

Una gatita naranjo caramelo, redonda y esponjosa, de la misma familia visual que Mili. No es una calca con orejas de gato: tiene poses y props propios.

### Rasgos que no cambian

- El mismo cuerpo de pelota, las mismas patas cortas y gorditas y los mismos ojos negros brillantes que Mili.
- Pelaje naranjo caramelo suave, con rayitas sutiles en la frente y rayas marcadas en el lomo y la cola.
- Hocico, pecho, panza y patas blanco crema. Panza con un toque rosado.
- Nariz pequeña rosada y bigotes finos y blancos.
- Orejas triangulares redondeadas, con el interior rosado.
- Cola esponjosa con rayas.

### Encuadre en la app

La mascota llena el bloque superior de la pantalla. Al generar arte:

- Cachorra y adulta ocupan cerca del 70-80% del cuadrado 1024x1024.
- Bebé ocupa cerca del 60% del cuadrado, con más margen, para que el salto a cachorra se note.
- Los props van solo en el tercio inferior, pastel, sin piso ni sombra de suelo.
- Sin props en `happy`, `calm` y `hungry` (solo pose). En `hungry` se mantiene el plato azul pastel, más chico si hace falta.
- En `lonely` y `sleepy` el prop es compacto. Canela sigue dominando el frame.

### Cómo cambia al crecer

| Etapa | Archivo | Rasgos |
| --- | --- | --- |
| Bebé | `baby-*` | Más pequeña en el cuadro (~60%). Casi una bolita, cabeza grande respecto al cuerpo. Orejas diminutas y redondeadas. Ojos más pequeños y algo entrecerrados. Pelo corto y suave, sin la esponjosidad de la cachorra. Cola corta. Mismo caramelo pastel de la hoja de referencia. |
| Cachorra | `puppy-*` | Como en la hoja de referencia. Identidad de marca. ~70-80% del cuadro. |
| Adulta | `adult-*` | Pelo largo y muy esponjoso, con una melena abundante en el pecho. Orejas más grandes con mechones en las puntas. Cola larga y muy peluda. |

### Fondo al generar

Generar siempre sobre fondo liso verde menta `#B8F0D8`. Nunca negro ni blanco: al quitarlos se borran ojos o bigotes. Después se elimina el menta para dejar PNG transparente y se limpia el borde. El interior del personaje debe quedar totalmente opaco: si el recorte deja sombras o rayas semitransparentes, se componen sobre negro en vez de rellenarlas con un color plano. Revisar siempre el resultado sobre crema `#FFFAF7` y sobre gris oscuro `#3A3A3A`, porque sobre crema los huecos no se notan.

### Estados (identidad gatuna)

| Estado | Pose | Prop |
| --- | --- | --- |
| `happy` | Tres cuartos o de frente, sentada con una patita delantera levantada (saludo), cola alta en S | ninguno |
| `calm` | El mismo cuerpo y escala que `happy` de esa etapa, sin patita en saludo. Sonrisa suave y mirada serena. No convertirla en una esfera sin forma | ninguno |
| `hungry` | Agachada frente al plato, se lame el hocico, mirada al plato | plato azul pastel con comida |
| `lonely` | Encogida, orejas bajas, mirada triste, medio metida en una cajita | cajita de cartón crema o rosa claro, pequeña |
| `sleepy` | Ovillo dormido sobre hamaca gatuna, cola colgando | hamaca pastel (tela crema, soporte redondo suave) |

La cajita de cartón se elige a propósito: se lee ternura y “cosa de gatos”. Un arenero suena utilitario.

## Prompt para regenerar las imágenes

Adjuntar `docs/brand/canela-turnaround-puppy.png` y, si ayuda la luz, una imagen de Mili del mismo estado (solo como referencia de estilo, no de pose).

```text
ESTILO OBLIGATORIO
- Render 3D suave, igual al de las imágenes de referencia adjuntas.
- Personaje tierno y esponjoso, como un peluche. Formas redondas y proporciones de bebé.
- Paleta pastel cálida.
- Luz de estudio difusa desde arriba y al frente, oclusión ambiental sutil.
- Texturas mate y aterciopeladas. Sin contornos, sin texto, sin marcas de agua.
- Fondo liso verde menta (#B8F0D8). Nunca negro ni blanco.
- Formato cuadrado de 1024x1024. Bebé ~60% del frame; cachorra y adulta ~70-80%.
- Nunca realista, nunca delgada, nunca con colores saturados.

Crea a Canela, la gatita de mi app. Te adjunto su hoja de referencia. Así es Canela.
NO copies la pose sentada de frente de Mili. Canela tiene poses de gata propias.

Rasgos fijos: pelaje naranjo caramelo muy esponjoso, rayitas sutiles en la frente y rayas
en el lomo y la cola, hocico pecho panza y patas blanco crema con toque rosado en la panza,
nariz rosada, bigotes blancos finos, orejas triangulares redondeadas con interior rosado,
ojos negros brillantes.

Etapa: <ETAPA>. Estado: <ESTADO>.
Pose y prop según la tabla de estados de esta ficha. Props solo abajo, compactos.
Genera UNA imagen.
```

Orden sugerido: primero las 5 de `puppy`, luego `baby-*` y `adult-*`.
