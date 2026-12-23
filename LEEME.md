# Centro de Video Endoscopía Digestiva del Norte

Sitio web estático, listo para Vercel.

| Carpeta o archivo | Contenido |
|---|---|
| `index.html` | Página completa y textos legales |
| `js/datos.js` | Teléfono, dirección, horario, RUC y demás datos del centro |
| `js/app.js` | Funcionamiento del sitio |
| `css/estilos.css` | Estilos generados. No se edita a mano |
| `img/` y `fonts/` | Imágenes y tipografía |
| `fuente/` | Estilos editables. No se publica |
| `vercel.json` | Direcciones cortas: /servicios, /contacto, etc. |

## Cambiar datos o textos
Edita `js/datos.js` o `index.html` y vuelve a subir la carpeta.

## Cambiar el diseño
Si agregas clases de Tailwind o editas `fuente/estilos.css`, ejecuta dentro de `fuente`:

    npm install
    npm run estilos

## Pendiente antes de publicar
- Completar los datos vacíos de `js/datos.js`.
- Reemplazar los testimonios de ejemplo.
- Revisión de un abogado (textos legales) y del especialista (contenido médico).
