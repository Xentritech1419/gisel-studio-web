# Gisel Studio de Belleza

Web estática de Gisel Studio de Belleza.

## Estructura
- `index.html`: página principal tipo link-in-bio.
- `styles.css`: estilos de la página principal.
- `assets/`: logo y favicons.
- `landings/catalogo-servicios.html`: catálogo informativo.
- `landings/combos-promos.html`: combos y promociones.
- `landings/styles.css`: estilos de las páginas internas.
- `landings/config.js`: configuración de WhatsApp y enlaces internos de las landings.

## Publicación
El sitio puede publicarse directamente como sitio estático en GitHub Pages o copiarse al hosting.

## Optimización móvil
- El inicio utiliza un fondo WebP HD de 1024 × 1536 y una zona ornamental recortada del mismo diseño, con altura adaptable al área visible del teléfono. Los botones ahora usan texto y símbolos escalables para conservar su nitidez, en lugar del sprite de baja resolución. Los archivos originales se conservan como respaldo.
- Portadas y flyers usan `srcset`, carga diferida cuando corresponde y decodificación asíncrona. Los flyers con texto conservan variantes de 480 y 768 píxeles.
- Las imágenes administrables pueden solicitar variantes mediante `api/media.php?f=...&w=480` (160, 320, 480, 768 o 1200). PHP GD con soporte WebP permite generarlas una sola vez y guardarlas en `runtime/image-cache/`; si no está disponible o no hay permisos de escritura, se entrega el original. No se modifican los archivos de `runtime/uploads/`.
