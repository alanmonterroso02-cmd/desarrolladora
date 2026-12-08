# Café La Cumbre — Demo del Paquete Profesional

Sitio de demostración para una cafetería y panadería artesanal ficticia en el Centro Histórico de la Ciudad de Guatemala.

> **Paquete representado:** Profesional (Q3,500)
> **Leyenda del pie:** “Demo ilustrativo – Paquete Profesional”

## Qué incluye esta demo

- **6 páginas** enlazadas entre sí:
  1. `index.html` — Inicio (con testimonios y destacados del menú).
  2. `nosotros.html` — Historia, valores y equipo.
  3. `menu.html` — Carta dividida en café, panadería y pasteles.
  4. `galeria.html` — Galería completa con 9 fotos.
  5. `pasteles.html` — Formulario de pedido de pasteles.
  6. `contacto.html` — Datos, formulario y mapa.
- **Navegación con menú hamburguesa** en celular, con cierre por `Esc` y al elegir un enlace.
- **Botón flotante de WhatsApp** con mensaje inicial.
- **Formulario de contacto** con validación en JavaScript y confirmación simulada.
- **Formulario de pedido de pasteles** con nombre, teléfono, fecha (mínimo 48 horas), tamaño, sabor, dedicatoria y notas. Valida en JavaScript, muestra un resumen y genera un enlace de WhatsApp con todo el pedido.
- **Galería con lightbox**: se abre en grande, se navega con flechas del teclado o botones y se cierra con `Esc`. El foco se mantiene dentro del diálogo y regresa al botón que lo abrió.
- **Mapa de Google con iframe** y redes sociales en el pie de todas las páginas.
- **SEO básico**:
  - `<title>` y `meta description` únicos por página.
  - Etiquetas Open Graph por página.
  - Un único `<h1>` por página.
  - `alt` descriptivo en imágenes y `loading="lazy"` donde corresponde.
  - `sitemap.xml` y `robots.txt`.
- Diseño responsive mobile-first (360 px, 768 px y 1280 px).
- HTML semántico, enlaces de salto, foco visible, contraste y etiquetas asociadas en formularios.

## Qué NO incluye (a propósito)

Para mantener clara la diferencia con el plan Premium:

- Tienda en línea, carrito o pagos.
- Versión en inglés o selector de idioma.
- Filtros de catálogo, búsqueda de productos ni fichas de producto.
- Blog, preguntas frecuentes o testimonios en páginas separadas (los testimonios viven dentro de Inicio, como indica el paquete).
- SEO avanzado con JSON-LD, hreflang o URLs reescritas.

## Cómo abrirla

1. Entra a `02-profesional-cafe-la-cumbre`.
2. Haz doble clic en `index.html`. Todo funciona con `file://`.
3. Opcionalmente, levanta un servidor local:
   ```bash
   python -m http.server 8000
   ```
   y abre `http://localhost:8000/02-profesional-cafe-la-cumbre/`.

## Estructura

```
02-profesional-cafe-la-cumbre/
├── index.html
├── nosotros.html
├── menu.html
├── galeria.html
├── pasteles.html
├── contacto.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── img/
│   ├── hero-cafe.svg
│   ├── nosotros.svg
│   ├── equipo-*.svg
│   ├── galeria-1.svg … galeria-9.svg
│   └── og-cafe.svg
├── sitemap.xml
├── robots.txt
└── README.md
```

## Notas y supuestos

- Todos los datos son ficticios: teléfono `+502 0000 0000`, correo `hola@ejemplo.com`, dirección inventada y dominio de ejemplo `cafelacumbre.example.com`.
- El **iframe de Google Maps** requiere conexión a internet. Sin conexión, el resto del sitio se ve igual y el iframe queda vacío con su `title` descriptivo.
- Las **imágenes son SVG propios** con degradados y emojis; no hay enlaces externos rotos. Para Open Graph se usa un SVG, pero al publicar conviene exportarlo como JPG/PNG (1200 × 630 px), porque algunas redes sociales no muestran SVG.
- El **menú hamburguesa** sólo se muestra por debajo de 960 px. En escritorio la navegación es horizontal.
- Los formularios **no envían datos** a ningún servidor: la confirmación es simulada, tal como pide el portafolio. El botón de WhatsApp sí abre un chat real con el número ficticio.
- `sitemap.xml` y `robots.txt` usan un dominio de ejemplo; deben actualizarse al publicar.
- Las tipografías vienen de Google Fonts, con respaldos locales (`Georgia` y `Segoe UI`).
