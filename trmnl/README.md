# Plugin de Pareja para TRMNL X

Muestra a la mascota, la racha, los días juntos y los 3 próximos planes del calendario en un TRMNL X.

## Cómo funciona

- TRMNL consulta cada 60 minutos la Edge Function `trmnl-feed` (estrategia Polling, GET).
- La función valida el header `authorization: Bearer <token>` contra el secreto `TRMNL_TOKEN`, lee los datos de la pareja `TRMNL_COUPLE_ID` con la secret key y responde un JSON de menos de 1 KB.
- Las imágenes de la mascota están en 16 grises y las sirve la misma función en `/trmnl-feed/art/<archivo>.png`, sin token. Son el mismo arte de la app.
- Fechas y horas se calculan en `America/Santiago`. En diciembre se usa el arte navideño, igual que en la app.

## Contrato JSON

```json
{
  "generated_at": "2026-12-14T15:42:00-03:00",
  "couple": { "names": "Kael y Ana", "started_on": "2023-02-14", "days_together": 1399 },
  "pet": {
    "name": "Mili",
    "stage": "adult",
    "stage_label": "Perrita adulta",
    "level": 9,
    "mood": "happy",
    "mood_label": "Feliz",
    "fullness": 82,
    "happiness": 76,
    "streak": 12,
    "cared_today": true,
    "image_url": "https://apbjqfkereibpanqppdu.supabase.co/functions/v1/trmnl-feed/art/christmas-adult-happy.png",
    "last_care": { "actor": "Ana", "action": "feed", "at": "2026-12-14T13:20:00-03:00", "days_ago": 0 }
  },
  "next_dates": [
    { "title": "4 meses juntos", "date": "2026-12-14", "days_left": 0 },
    { "title": "Salir por un helado", "date": "2026-12-14", "days_left": 0 },
    { "title": "Cumpleaños de Ana", "date": "2026-12-22", "days_left": 8 }
  ]
}
```

- `couple.names`, `couple.started_on` y `couple.days_together` pueden venir en `null`.
- `pet` es `null` si la pareja no tiene mascota. `pet.last_care` es `null` si nadie la ha cuidado.
- `last_care.action` es `feed`, `pet` o `play`.
- `next_dates` trae hasta 3 entradas de la agenda de los próximos 60 días: planes del calendario (`events`) y fechas importantes, en el mismo orden que el widget "Próximos planes". Un plan de varios días que ya empezó aparece con la fecha de hoy. Puede venir vacío.
- Errores: `401 {"error":"unauthorized"}` con un token incorrecto, `500 {"error":"not_configured"}` sin secretos y `502 {"error":"unavailable"}` si falla la lectura.

## 1. Desplegar la función

Elige la pareja que verá el TRMNL:

```bash
npx supabase db query --linked "select c.id, string_agg(p.display_name, ' y ') as nombres from couples c join couple_members m on m.couple_id = c.id join profiles p on p.id = m.user_id group by c.id"
```

Crea los secretos. Guarda el token que se imprime, porque lo vas a pegar en TRMNL:

```bash
TRMNL_TOKEN=$(openssl rand -hex 32)
echo "$TRMNL_TOKEN"
npx supabase secrets set TRMNL_TOKEN="$TRMNL_TOKEN" TRMNL_COUPLE_ID=<id de la pareja>
```

Despliega. Las imágenes van incluidas porque `supabase/config.toml` las declara como `static_files` de la función:

```bash
npx supabase functions deploy trmnl-feed
```

Prueba la respuesta:

```bash
curl -s -H "authorization: Bearer $TRMNL_TOKEN" https://apbjqfkereibpanqppdu.supabase.co/functions/v1/trmnl-feed
```

## 2. Configurar el plugin en TRMNL

En https://trmnl.com, entra a Plugins, busca Private Plugin y crea uno nuevo:

| Campo | Valor |
| --- | --- |
| Name | `Pareja` |
| Strategy | `Polling` |
| Polling URL | `https://apbjqfkereibpanqppdu.supabase.co/functions/v1/trmnl-feed` |
| Polling Verb | `GET` |
| Polling Headers | `authorization=Bearer {{ trmnl_token }}` |
| Refresh rate | Cada hora |
| Sin margen de pantalla (`no_screen_padding`) | Sí |

En Form Fields pega este YAML y guarda:

```yaml
- keyname: trmnl_token
  field_type: password
  name: Token de Pareja
  description: El valor del secreto TRMNL_TOKEN de la Edge Function trmnl-feed.
  placeholder: 64 caracteres hexadecimales
```

Después, en la configuración del plugin, pega el token en "Token de Pareja". En Edit Markup, pega `src/full.liquid` en la vista Full. Agrega el plugin a la Playlist del TRMNL X.

Otra opción es subirlo desde esta carpeta con `trmnlp login` y `trmnlp push`, que toma `src/settings.yml` y las plantillas. El token se pega igual a mano en TRMNL.

## Vista previa local

Desde la raíz del repositorio, con Docker:

```bash
docker run --rm --publish 4567:4567 --volume "$(pwd):/repo" trmnl/trmnlp serve --dir /repo/trmnl --bind 0.0.0.0
```

Abre http://localhost:4567. La vista usa los datos de ejemplo de `variables` en `.trmnlp.yml`, y `asset_overrides` sirve las imágenes desde `supabase/functions/trmnl-feed/art`. Para ver datos reales, borra `variables` y exporta `TRMNL_TOKEN` antes de correr el comando, agregando `--env TRMNL_TOKEN`.

PNG al tamaño real del TRMNL X, en `trmnl/_build/full.png`:

```bash
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp --volume "$(pwd):/repo" trmnl/trmnlp build --dir /repo/trmnl --png --width 1872 --height 1404 --color-depth 4
```

## Pruebas de la función

```bash
docker run --rm -v "$(pwd)/supabase/functions/trmnl-feed:/app" -w /app denoland/deno:latest test --allow-read
```

## Regenerar el arte

Si cambia el arte de `assets/pet`, regenera las imágenes en 16 grises (necesita Pillow) y vuelve a desplegar:

```bash
python3 scripts/build-trmnl-art.py
```
