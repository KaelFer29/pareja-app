# Mili, ficha de personaje

Mili es la perrita que representa a Vínculo en el logo, la tienda y las redes. Dentro de la app cada pareja elige su especie y le pone nombre, así que Mili es el personaje de la marca, no el nombre de la mascota de cada pareja.

Esta ficha es la referencia para todo el arte nuevo: otras especies, accesorios, escenas de temporada, el ícono y el material de marketing. Cada vez que se genere una imagen con IA, se adjuntan las imágenes de referencia y se copia el bloque de estilo.

## Imágenes de referencia

Las imágenes base de `assets/pet/` son la referencia oficial. Las de `assets/pet/christmas/` y `assets/pet/new-year/` no, porque son arte de temporada.

- `baby-*.webp`, `puppy-*.webp` y `adult-*.webp`, en los estados `happy`, `calm`, `hungry`, `lonely` y `sleepy`.
- `docs/brand/mili-turnaround-puppy.png`: la cachorrita de frente, en tres cuartos, de perfil y de espalda. En el perfil la cabeza quedó algo más pequeña que en el frente. Ante la duda, manda la vista de frente.

## Quién es Mili

Una perrita blanca, redonda y esponjosa, como un peluche. Transmite ternura, calma y ganas de abrazarla. Nunca se ve realista, delgada, agresiva ni con colores saturados.

La Mili de la marca es la **cachorrita** (`puppy-*`). Es la que aparece en el logo, el ícono y el marketing.

### Rasgos que no cambian

- Cuerpo redondo como una pelota, más ancho abajo. Patas cortas, gorditas y con dedos marcados.
- Pelaje blanco crema, nunca blanco puro ni gris.
- Nariz pequeña café oscuro, ojos negros y brillantes con un punto de luz.
- Hocico corto. Cuando está feliz, sonrisa amplia con la lengua rosada afuera.
- Interior de las orejas rosado.
- Postura principal sentada de frente, con la cámara a la altura de su cara.

### Cómo cambia al crecer

| Etapa | Archivo | Rasgos |
| --- | --- | --- |
| Bebé | `baby-*` | La más redonda, casi una bolita. Pelo corto y suave. Orejas muy pequeñas y redondeadas. Ojos pequeños y entrecerrados. Panza rosada grande y visible. |
| Cachorrita | `puppy-*` | Redonda con algo más de forma. Orejas caídas y suaves. Ojos más grandes y abiertos. Panza rosada visible. Patitas delanteras levantadas sobre la panza. |
| Adulta | `adult-*` | Esponjosa, con melena abundante en el pecho que tapa la panza. Orejas paradas y triangulares con interior rosado. Cola peluda y enroscada a un costado. Sentada erguida. |

### Estados

| Estado | Expresión |
| --- | --- |
| `happy` | Ojos abiertos y brillantes, sonrisa amplia con la lengua afuera. |
| `calm` | Sonrisa suave, mirada tranquila. |
| `hungry` | Se lame la nariz o mira hacia arriba, con un plato azul pastel de comida al frente. |
| `lonely` | Cejas caídas, mirada triste, boca cerrada. |
| `sleepy` | Acostada con la cabeza sobre las patas y los ojos cerrados, con una sonrisa leve. |

## Bloque de estilo para la IA

Copiar tal cual al inicio de cada prompt:

```text
ESTILO OBLIGATORIO
- Render 3D suave, igual al de las imágenes de referencia adjuntas.
- Personaje tierno y esponjoso, como un peluche. Formas redondas y proporciones de bebé.
- Paleta pastel cálida. Pelaje blanco crema, detalles rosados claros, nariz café oscuro.
- Luz de estudio difusa desde arriba y al frente, oclusión ambiental sutil.
- Texturas mate y aterciopeladas. Sin contornos, sin texto, sin marcas de agua.
- Fondo transparente (PNG), sin sombra en el piso y sin otros objetos, salvo que se pidan.
- Formato cuadrado de 1024x1024. El personaje centrado, con los mismos márgenes que las referencias.
- Nunca realista, nunca delgado, nunca con colores saturados.
```

## Prompt para generar las vistas de referencia

Adjuntar las 3 imágenes `*-calm.webp` y generar una imagen por etapa:

```text
[Bloque de estilo]

Te adjunto a Mili, la perrita de mi app, en 3 etapas: bebé, cachorrita y adulta.
Crea una hoja de referencia de personaje de la etapa <ETAPA>, en una sola imagen horizontal
de 2048x1024 con fondo blanco crema liso.

Muestra a la misma perrita 4 veces, en fila y al mismo tamaño: de frente, en tres cuartos,
de perfil y de espalda. La misma pose sentada, la misma expresión tranquila, las mismas
proporciones y los mismos colores de la referencia. No cambies nada de su cuerpo ni de su cara.
Sin texto ni etiquetas.
```

Guardar el resultado como `docs/brand/mili-turnaround-<etapa>.png`.

## Prompt base para una especie nueva

Adjuntar las vistas de referencia y las imágenes base de la misma etapa y estado que se quiere generar:

```text
[Bloque de estilo]

Te adjunto a Mili, la perrita de mi app, como referencia de estilo. Crea un <ESPECIE> que
parezca de la misma familia: el mismo render, la misma luz, las mismas texturas, el mismo
cuerpo redondo como una pelota, las mismas patas cortas y gorditas, la misma escala y el
mismo encuadre. Solo cambian los rasgos propios de la especie: <RASGOS>.

Etapa: <ETAPA>. Estado: <ESTADO>. Usa la misma pose, el mismo ángulo de cámara y la misma
expresión que la imagen de referencia <ARCHIVO>.
```

Una imagen por mensaje. Nombrar los archivos igual que los de Mili (`<etapa>-<estado>.png`) dentro de una carpeta por especie.
