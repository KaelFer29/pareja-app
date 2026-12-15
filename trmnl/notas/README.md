# Plugin de notas y fotos para TRMNL X

Muestra la última nota de la app con su última respuesta, y las 3 últimas fotos subidas.

## Cómo funciona

- TRMNL consulta como máximo cada 15 minutos `/trmnl-feed/notes-photos`, una ruta de la misma Edge Function del plugin Pareja. Usa el mismo token y la misma pareja (ver `../README.md`).
- La última nota es la de creación más reciente, aunque haya otra fijada.
- Las fotos salen del bucket privado `photos` con URLs firmadas que vencen a las 2 horas.
- `note-layout.ts` decide el tamaño de la letra. Hasta 250 caracteres la nota va centrada. Más larga, va a la izquierda y la letra baja de 32 a 20 px. Si ni así entra, se corta con "…" y aparece "Sigue en la app".
- Las medidas de `note-layout.ts` (ancho de columna, alto del área y pie) corresponden a `src/full.liquid`. Si cambia una, se cambia la otra.

## Contrato JSON

```json
{
  "generated_at": "2026-12-15T14:00:00-03:00",
  "names": "Kael y Ana",
  "note": {
    "title": "Buenos días",
    "content": "Que tengas un día muy lindo.",
    "author": "Ana",
    "at": "2026-12-15T08:37:00-03:00",
    "days_ago": 0,
    "title_size": 96,
    "text_size": 32,
    "centered": true,
    "more_in_app": false,
    "reply_count": 1,
    "last_reply": { "author": "Kael", "content": "Yo invito", "at": "2026-12-15T08:45:00-03:00", "days_ago": 0 }
  },
  "photos": [{ "url": "https://...", "caption": "En el cerro", "date": "2026-12-14" }]
}
```

- `note` es `null` si no hay notas. `title` o `content` pueden venir vacíos, nunca los dos.
- `last_reply` y `caption` pueden ser `null`. `photos` puede venir vacío.
- Los errores son los mismos de `/trmnl-feed`.

## Configurar en TRMNL

1. Despliega la función: `npx supabase functions deploy trmnl-feed`.
2. Crea un Private Plugin igual al de Pareja, con Name `Notas y fotos` y esta Polling URL: `https://apbjqfkereibpanqppdu.supabase.co/functions/v1/trmnl-feed/notes-photos`.
3. Usa el mismo header y Form Fields, refresco de 15 minutos y `no_screen_padding`. Pega el mismo token en "Token de Pareja".
4. En Edit Markup, pega `src/full.liquid` en la vista Full y agrega el plugin a la Playlist.

## Vista previa local

Desde la raíz del repositorio, con Docker. Usa los datos de ejemplo de `.trmnlp.yml` y las fotos de `../fotos/photos`, que no están en git:

```bash
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$(pwd)/trmnl:/work" trmnl/trmnlp build --dir /work/notas --png --width 1872 --height 1404 --color-depth 4
```

El resultado queda en `trmnl/notas/_build/full.png`.
