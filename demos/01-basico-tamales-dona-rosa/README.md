# Tamales Doña Rosa — Demo del Paquete Básico

Sitio de demostración para un negocio ficticio de tamales por encargo en la Ciudad de Guatemala.

> **Paquete representado:** Básico (Q1,500)
> **Leyenda del pie:** “Demo ilustrativo – Paquete Básico”

## Qué incluye esta demo

- Sitio **one-page** con las secciones: portada, sobre nosotros, menú, galería, ubicación y redes sociales.
- Portada con botón **“Pedir por WhatsApp”**.
- Menú con **5 tipos de tamal** y precios en quetzales.
- **Galería básica** de 6 fotos en cuadrícula simple, sin ampliación.
- Ubicación con **mapa simulado** hecho con HTML/CSS (no requiere internet).
- **Botón flotante de WhatsApp** con mensaje inicial predefinido.
- Enlaces a redes sociales (cuentas genéricas de demostración).
- **Certificado SSL:** incluido en el paquete real. En esta demo local no aplica porque se abre con `file://`; al publicarse en hosting se activa HTTPS/SSL. Se menciona solo aquí, como pide el catálogo, no dentro de la página.
- Diseño responsive mobile-first (probado a 360 px, 768 px y 1280 px).
- HTML semántico, navegación con teclado, `alt` descriptivo en todas las imágenes y contraste cuidado.

## Qué NO incluye (a propósito)

Para que se note la diferencia con los otros planes, esta demo **no** tiene:

- Formulario de contacto.
- SEO avanzado (meta description, Open Graph, sitemap ni robots.txt).
- Tienda en línea, carrito ni pagos.
- Varias páginas ni versión en inglés.
- Galería con lightbox.

## Cómo abrirla

1. Entra a la carpeta `01-basico-tamales-dona-rosa`.
2. Haz doble clic en `index.html` (funciona directamente con `file://`).
3. También puedes abrirla con un servidor local si lo prefieres:
   ```bash
   python -m http.server 8000
   ```
   y visitar `http://localhost:8000/01-basico-tamales-dona-rosa/`.

## Estructura

```
01-basico-tamales-dona-rosa/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── img/
│   ├── hero-tamales.svg
│   ├── nosotros.svg
│   └── galeria-1.svg … galeria-6.svg
└── README.md
```

## Notas y supuestos

- Todos los datos son ficticios: teléfono `+502 0000 0000`, correo `hola@ejemplo.com`, dirección inventada.
- El mapa se dibujó con CSS para que la demo se vea completa incluso sin conexión. En el proyecto real se sustituiría por Google Maps.
- Los placeholders de imagen son SVG propios con degradados y emojis; no hay enlaces externos rotos.
- Las tipografías vienen de Google Fonts, con fuentes de respaldo del sistema si no hay internet.
- Los enlaces de redes sociales apuntan a las páginas principales de cada plataforma porque las cuentas del negocio son ficticias.
