# Web de Senda · Centro de Psicología (demostración)

Web estática (HTML + CSS + JS), sin dependencias ni compilación. Se adapta a escritorio y móvil.

**Todos los datos son ficticios**: teléfono, correo, dirección, datos legales, números de colegiada, formación y presentaciones del equipo, cifras, opiniones y fechas de talleres. Los nombres del equipo son reales, pero sus retratos están generados por IA (no son sus fotos). Antes de usar la web para un centro real hay que sustituirlos y revisar los textos legales con una asesoría.

## Páginas
- `index.html`: portada
- `terapia-adultos.html`, `terapia-infantojuvenil.html`, `terapia-pareja-familia.html`, `talleres.html`
- `equipo.html`
- `reservar.html`: formulario de cita y contacto (+ `gracias.html`)
- `aviso-legal.html`, `privacidad.html`, `cookies.html`, `404.html`
- `assets/`: estilos, script, fotos y favicon

## Formulario
En GitHub Pages no hay servidor que reciba el formulario: muestra el mensaje de confirmación pero **no envía nada**. Publicada en Netlify, el formulario funciona solo (`data-netlify="true"`).
