# Collage de fotos para TRMNL X

Collage fijo de 5 recuerdos que se sube como imagen al plugin "Foto" (Webhook Image) de TRMNL.

## Archivos

- `src/full.liquid`: el diseño, igual al prototipo B. Los textos y fechas de cada foto están aquí.
- `photos/`: las fotos en grises (`cafe`, `cerro`, `mall`, `sala`, `chiapanecos`). No se suben a git porque son personales.
- `.trmnlp.yml`: `asset_overrides` apunta `https://fotos.pareja.local/` a `photos/`, así la plantilla no depende de ninguna URL pública.

## Generar la imagen

Desde esta carpeta, con Docker:

```bash
docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$(pwd):/work" trmnl/trmnlp build --dir /work --png --bundle-assets --width 1872 --height 1404 --color-depth 4
```

El resultado queda en `_build/full.png`: 1872×1404, escala de grises de 4 bits. TRMNL acepta hasta 732 KB para el TRMNL X.

## Cambiar una foto

1. Pasa la foto a grises y déjala en `photos/` con el mismo nombre. Se usó contraste automático con corte de 1 % y luego contraste 1,1 en Pillow.
2. Si cambia el encuadre, ajusta `object-position` de esa foto en `src/full.liquid`.
3. Genera la imagen de nuevo.

## Subirla a TRMNL

En trmnl.com, abre Plugins, Webhook Image, "Foto" y arrastra `_build/full.png` a "Upload Image". También se puede enviar con un POST de la imagen en bruto a la "Webhook URL" de esa página. Esa URL funciona como contraseña: no la guardes en el repositorio.
