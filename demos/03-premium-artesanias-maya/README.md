# Artesanías Maya — Demo del Paquete Premium

Sitio de demostración para una tienda ficticia de textiles, cerámica y joyería guatemalteca en Antigua Guatemala.

> **Paquete representado:** Premium (Q7,500)
> **Leyenda del pie:** “Demo ilustrativo – Paquete Premium”

## Qué incluye esta demo

- **12 páginas** enlazadas entre sí:
  1. `index.html` — Inicio con categorías, productos destacados, historia y testimonio.
  2. `nosotros.html` — Historia, valores y proceso de trabajo.
  3. `tienda.html` — Catálogo completo de 40 productos.
  4. `producto.html` — Detalle de producto dinámico con `?id=`.
  5. `carrito.html` — Carrito funcional con cantidades y totales.
  6. `checkout.html` — Checkout simulado con validación y confirmación.
  7. `categorias.html` — Textiles, cerámica y joyería.
  8. `galeria.html` — Galería filtrable con lightbox.
  9. `blog.html` — Blog con 2 artículos completos.
  10. `testimonios.html` — Seis testimonios de clientes.
  11. `faq.html` — Preguntas frecuentes con acordeón nativo (`<details>`).
  12. `contacto.html` — Datos, formulario validado, mapa y redes.
- **Selector de idioma Español / English** en todas las páginas.
  - Textos centralizados en `js/translations.js`.
  - La elección se recuerda con `localStorage` y también se puede fijar con `?lang=es` o `?lang=en`.
  - Al cambiar de idioma se actualizan textos, `title`, `meta description`, Open Graph y el contenido generado por JavaScript.
- **Tienda en línea**:
  - Catálogo de **40 productos ficticios** generados desde `js/products.js` (14 textiles, 13 cerámicas y 13 joyas).
  - Filtro por categoría, búsqueda por nombre/descripción/origen y orden por precio o nombre.
  - Carrito con agregar, quitar, cambiar cantidad y total en quetzales; se guarda en `localStorage`.
  - Envío de Q40 y gratis desde Q500.
- **Checkout simulado**: valida nombre, correo, teléfono, municipio, dirección, método de pago y aceptación del aviso. Muestra un número de pedido y vacía el carrito. **No procesa pagos reales.**
- **Galería completa con filtros** por categoría y **lightbox** con flechas, `Esc`, foco atrapado y retorno del foco.
- **Botón flotante de WhatsApp**, formulario de contacto validado, mapa de Google y redes sociales.
- **SEO avanzado**:
  - `title` y `meta description` únicos por página e idioma.
  - Open Graph por página e idioma.
  - JSON-LD `LocalBusiness` en Inicio y `Product` en cada detalle.
  - `sitemap.xml` y `robots.txt`.
  - `alt` descriptivo, `loading="lazy"` y dimensiones declaradas en imágenes.
  - URLs descriptivas con `.html` y parámetros `?id=` / `?categoria=` / `?lang=`.
- **Microinteracciones suaves**: hover en tarjetas, transiciones, toast al agregar al carrito y animaciones de menú.
- Diseño responsive mobile-first (360 px, 768 px y 1280 px).
- HTML semántico, enlace de salto, foco visible, contraste y etiquetas asociadas en formularios.

## Qué NO incluye (a propósito)

- Pasarela de pago real, cuentas de usuario, facturación electrónica ni inventario en servidor.
- Backend, base de datos o envío real de correos: todo es del lado del cliente.
- Panel administrativo o gestión de pedidos.
- Contenido real de las redes sociales (los enlaces apuntan a las plataformas).

## Cómo abrirla

1. Entra a `03-premium-artesanias-maya`.
2. Haz doble clic en `index.html`. Todo funciona con `file://` porque no hay backend ni módulos ES.
3. También puedes usar un servidor local:
   ```bash
   python -m http.server 8000
   ```
   y abrir `http://localhost:8000/03-premium-artesanias-maya/`.

> **Importante:** el carrito y el idioma usan `localStorage`. Si abres el sitio con `file://`, algunos navegadores aíslan el almacenamiento por archivo; el carrito funciona igual dentro de la misma sesión y navegador.

## Estructura

```
03-premium-artesanias-maya/
├── index.html
├── nosotros.html
├── tienda.html
├── producto.html
├── carrito.html
├── checkout.html
├── categorias.html
├── galeria.html
├── blog.html
├── testimonios.html
├── faq.html
├── contacto.html
├── css/
│   └── styles.css
├── js/
│   ├── translations.js
│   ├── products.js
│   └── main.js
├── img/
│   ├── hero-artesanias.svg
│   ├── nosotros.svg
│   ├── textil-1.svg … textil-4.svg
│   ├── ceramica-1.svg … ceramica-4.svg
│   ├── joyeria-1.svg … joyeria-4.svg
│   ├── categoria-*.svg
│   ├── galeria-1.svg … galeria-9.svg
│   ├── blog-*.svg
│   └── og-artesanias.svg
├── sitemap.xml
├── robots.txt
└── README.md
```

## Cómo probar las funciones principales

- **Idioma:** usa el selector `ES / EN` del encabezado. Recarga la página: la elección se mantiene.
- **Catálogo:** en `tienda.html` prueba los filtros, la búsqueda y el orden. También puedes entrar con `tienda.html?categoria=joyeria`.
- **Producto:** abre `producto.html?id=28` (collar de jade). Sin `id` se muestra el producto 1; con un `id` inválido aparece el estado “no encontrado”.
- **Carrito:** agrega piezas y revisa `carrito.html`. Cambia cantidades o quita productos.
- **Checkout:** completa el formulario y confirma. Verás el mensaje de pedido recibido y el carrito quedará vacío.
- **Galería:** filtra por categoría y abre una foto. Navega con las flechas y cierra con `Esc`.
- **Contacto:** envía el formulario vacío para ver la validación y luego complétalo para ver la confirmación simulada.

## Notas y supuestos

- Todos los datos son ficticios: teléfono `+502 0000 0000`, correo `hola@ejemplo.com`, dirección inventada y dominio de ejemplo `artesaniasmaya.example.com`.
- **“URLs limpias”**: como el sitio debe abrirse con doble clic (`file://`), no se puede depender de reglas de reescritura del servidor. Se usan nombres descriptivos (`tienda.html`, `producto.html`) y parámetros (`?id=`, `?categoria=`, `?lang=`) que funcionan sin configuración. En un hosting real se pueden reescribir a `/tienda`, `/producto/28`, etc.
- **El blog tiene 2 artículos dentro de `blog.html`** para respetar exactamente las 12 páginas del paquete.
- **El detalle de producto es una sola plantilla** que se llena desde `products.js`; así los 40 productos no generan 40 archivos distintos.
- **Imágenes**: son SVG propios con degradados, patrones y emojis. No hay imágenes externas ni enlaces rotos. Para Open Graph conviene exportar `og-artesanias.svg` a JPG/PNG de 1200 × 630 px al publicar, porque algunas redes no muestran SVG.
- **Google Maps** requiere internet. Sin conexión, el iframe queda vacío pero el resto del sitio funciona.
- **Los formularios y el checkout no envían datos** a ningún servidor. La confirmación es simulada. El botón de WhatsApp abre un chat real con el número ficticio.
- **Tipografías**: Google Fonts (`Marcellus` y `Manrope`) con respaldos `Georgia` y `Segoe UI`.
- **Accesibilidad**: un solo `H1` visible por página, foco visible, `aria-label` en controles icónicos, `aria-live` en resultados y mensajes, y soporte de `prefers-reduced-motion`.

## Pruebas realizadas

Se validó con Node y con un navegador headless (Edge/Chromium):

- Sintaxis de `translations.js`, `products.js` y `main.js`.
- 12 páginas HTML, sin enlaces locales rotos.
- 40 productos con IDs únicos y categorías 14 / 13 / 13.
- Filtros, búsqueda, orden y estado vacío del catálogo.
- Agregar al carrito, cambiar cantidades, totales y persistencia en `localStorage`.
- Cambio ES/EN, `title` y textos del menú.
- Detalle de producto, JSON-LD y estado “no encontrado”.
- Checkout completo con carrito vaciado y número de pedido.
- Galería con filtros, lightbox y contador.
- Validación y confirmación del formulario de contacto.
- Sin errores ni excepciones en la consola del navegador.
