# Taller Nodo

Sitio web de **Taller Nodo**: catálogo con pedidos por WhatsApp, citas y
reservas, inventario y ventas, menú QR, páginas web y automatización con
ESP32. La inteligencia artificial, la robótica y la videovigilancia se
cotizan como proyectos especiales.

El proyecto lo lleva **Alan Monterroso**, desarrollador individual en
Guatemala. Taller Nodo es la marca con la que, con el tiempo, se quiere
construir una red de especialistas aliados; hoy esa red todavía no existe.

Incluye una **tienda de productos personalizados** con carrito y panel
de administración, construida con **HTML + CSS + JavaScript puro**
(sin frameworks) y **Firebase** (Firestore + Auth).

---

## Estructura del proyecto

```
index.html                     → Página principal del sitio
style.css                      → Estilos generales (tema oscuro/azul)

pages/
  nosotros.html                → Quién está detrás y qué es el proyecto
  tienda.html                  → Catálogo de productos personalizados
  servicios/                   → webs, automatizacion, videovigilancia, ia, proyectos
  productos/                   → robot, asistenciaqr (con imágenes)

tienda/
  carrito.html                 → "Mi carrito"
  checkout.html                → Finalizar pedido

css/
  tienda.css                   → Estilos de la tienda (ligero, sin Bootstrap)

js/
  tienda.js                    → Carga el catálogo desde Firestore (con caché)
  productos.js                 → Acceso a productos + caché local
  carrito.js                   → Carrito (localStorage, funciona sin internet)
  ver_carrito.js               → Lógica de la página "Mi carrito"
  checkout.js                  → Guarda el pedido en el panel y arma el WhatsApp
  auth-cliente.js              → Login con Google (opcional)
  comun.js                     → Avisos (toast), precios, utilidades

firebase/
  firebase-config.js           → Configuración de Firebase (ya conectado)

admin/
  login.html                   → Login del administrador
  dashboard.html + js/         → Resumen general
  productos.html + js/         → Alta, edición y baja de productos
  inventario.html + js/        → Control de inventario
  ventas.html + js/            → Historial de pedidos
  clientes.html + js/          → Clientes registrados
  css/admin.css                → Estilos del panel

GUIA_FIREBASE.md               → Paso a paso para conectar Firebase
```

---

## Antes de usarlo

1. **Este proyecto ya está conectado** a Firebase (proyecto
   `atmgt-5d3a9`). Si necesitas crear otro desde cero, sigue
   **`GUIA_FIREBASE.md`**.
2. Aplica las **reglas seguras** de Firestore (sección *Seguridad* de
   la guía). Es lo más urgente: con reglas abiertas, cualquiera puede
   leer y borrar tus datos.
3. Sube tus productos desde `admin/login.html`.

---

## Cómo funciona la tienda

1. El cliente entra a `pages/tienda.html` y ve el catálogo por categorías.
2. Agrega productos al carrito (no necesita iniciar sesión para esto).
3. En **Finalizar pedido** debe **iniciar sesión con Google** — si no,
   el botón *Confirmar pedido* queda bloqueado. Sus datos de contacto se
   rellenan solos y el pedido queda asociado a su correo.
4. Al confirmar: se vuelven a leer los **precios y el stock reales**
   desde Firestore (no se confía en la caché del celular) y el pedido
   queda guardado en el panel de administración. En la pantalla de
   agradecimiento el cliente puede **enviar su pedido por WhatsApp**
   desde su propio celular con un botón, para agilizar la confirmación.
   No se envía ningún aviso automático ni se descuenta stock.

### Secciones y productos destacados (noviembre 2026)

La tienda se divide en dos secciones:

- **Productos personalizados**: llaveros, pegatinas, colgantes, accesorios
  y personalizables.
- **Videovigilancia**: cámaras, grabadores, kits e instalación.

Cada producto guarda dos campos nuevos, que se eligen en
`admin/productos.html`:

- `seccion`: `personalizados` (por defecto) o `videovigilancia`. Los
  productos viejos, sin el campo, cuentan como personalizados.
- `destacado`: si está marcado, sale en **«Productos destacados»** al
  inicio de `/pages/tienda`.

Al entrar a la tienda se ven primero los destacados, luego las dos
tarjetas de sección y, dentro de cada sección, las tarjetas de
categorías. La sección también se puede abrir directo con
`/pages/tienda?seccion=videovigilancia`.

En el panel, **Productos** e **Inventario** tienen pestañas para ver
**Todos**, solo **Productos personalizados** o solo
**Videovigilancia**, con el conteo de cada sección.

### Subida múltiple de imágenes (noviembre 2026)

En `admin/productos.html` el campo **Imagen** ahora acepta **varias fotos a la vez**:

- Seleccionás varias imágenes (Ctrl+clic o Shift+clic).
- Cada foto se recorta automáticamente a **1:1 (cuadrado, 600×600)** para
  las tarjetas de la tienda y a **4:3 (900×675)** para el modal de detalle.
- Se muestra una galería de previas con botón para quitar cada una.
- Al guardar:
  - Si subís **una foto**: crea/actualiza un producto normal.
  - Si subís **varias fotos**: crea **un producto por foto** con los mismos
    datos del formulario (nombre, precio, stock, categoría, sección, etc.).
    El nombre se numerado automáticamente: “Producto 1”, “Producto 2”…
- En edición: solo se maneja una imagen (la existente o la primera nueva).

Las dos versiones de cada imagen se guardan en Firestore:
- `imagen` → versión cuadrada (1:1) para tarjetas.
- `imagenDetalle` → versión 4:3 para el modal de detalle.

Los nombres de categoría se muestran en plural y con mayúscula
(Llaveros, Pegatinas, Colgantes, Accesorios, Personalizables), pero en
Firestore se guarda el valor original: los filtros siguen funcionando.

### Rendimiento en conexiones lentas

Pensado para celulares con internet lento:

- **Sin Bootstrap ni fuentes de iconos** (ahorra ~300 KB frente a otras tiendas).
- Los productos se **guardan en caché** en el propio celular: el catálogo
  aparece al instante en visitas siguientes, incluso sin buena señal.
- Imágenes con **carga diferida** (`loading="lazy"`) y tamaño fijo.
- Avisos tipo *toast* en lugar de `alert()` (no bloquean el navegador).
- El carrito funciona **sin internet** (se guarda en el celular).

---

## Panel de administración

Entra por `admin/login.html` con el usuario que creaste en
**Firebase Authentication > Users**. Desde ahí puedes:

- Dar de alta productos con foto, categoría, precio, stock y descripción.
- Crear categorías nuevas escribiéndolas con el teclado (el campo
  **Categoría** no está limitado a una lista fija) y administrarlas desde
  el gestor de **Categorías**: renombrar (actualiza todos sus productos) o
  eliminar (sus productos pasan a la categoría que elijas). No hace falta
  crear ninguna colección nueva en Firestore.
- Ver el inventario y ajustar cantidades.
- Ver y actualizar el estado de cada pedido. Los estados son:
  **Pendiente** (sin comenzar) → **Trabajado** (en proceso) →
  **Entregado** (completado), y **Cancelado** (anulado).
- Ver los clientes registrados con su **correo y teléfono** (el teléfono
  se guarda solo cuando el cliente hace su primer pedido).

---

## Seguridad

Las reglas de Firestore deben impedir que extraños lean los pedidos y
los datos de los clientes. En **`GUIA_FIREBASE.md`**, sección
*Seguridad*, están las reglas listas para pegar (solo el administrador
escribe productos y lee pedidos; cualquiera puede leer el catálogo y
crear un pedido).

Con esas reglas activas, el descuento de stock desde el navegador deja
de funcionar (no es seguro permitirlo), así que hay que borrar el bloque
*"2. Descontar inventario"* de `js/checkout.js` y ajustar el stock desde
el panel.

---

## Ampliaciones (2026)

Se agregaron servicios, precios y una demo **sin cambiar** el estilo ni
la estructura existente:

```
(los precios están escritos directamente en index.html)
pages/servicios/
  catalogo-whatsapp.html        → Catálogo con pedidos por WhatsApp
  citas-reservas.html           → Sistema de citas y reservas
  inventario-ventas.html        → Inventario y ventas
  menu-qr.html                  → Menú digital con QR
pages/demo-catalogo.html        → Catálogo de ejemplo (negocio ficticio)
js/demo-catalogo.js             → Productos y lógica de la demo
pages/demo-citas.html           → Citas y reservas de ejemplo (negocio ficticio)
js/demo-citas.js                → Disponibilidad, reserva y agenda de la demo
css/demo-citas.css              → Estilos propios de la demo de citas
pages/demo-inventario.html      → Inventario y ventas de ejemplo (negocio ficticio)
js/demo-inventario.js           → Productos, ventas y cierre de caja de la demo
css/demo-inventario.css         → Estilos propios de la demo de inventario
pages/productos/marcador-cancha.html
                                → Marcador y temporizador inalámbrico
```

### Precios

Todos los paquetes y sus valores están escritos directamente en
**`index.html`**, dentro de la sección "Paquetes y precios". El HTML
incluye precios, características y botones de WhatsApp, así que la
sección se ve completa aunque JavaScript esté desactivado.

### Pedido por WhatsApp

- Al terminar el pedido en **`tienda/checkout.html`**, la pantalla de
  agradecimiento muestra el botón *"Enviar mi pedido por WhatsApp"*: el
  mensaje (nombre, teléfono, dirección, productos, notas y total) sale
  desde el celular del cliente hacia el WhatsApp del negocio. Antes de
  eso, el pedido ya quedó guardado en el panel de administración.
- En **`tienda/carrito.html`** hay un botón *"Enviar pedido por WhatsApp"*
  que arma el mensaje con los productos, cantidades, subtotales y total.
  El nombre del cliente es opcional.
- En **`pages/demo-catalogo.html`** el pedido de ejemplo también se envía
  por WhatsApp (lleva la nota de que es una demostración).
- El **botón flotante de WhatsApp** aparece en todas las páginas públicas.

### Pendiente de completar

- Fotos reales para la demo y para el marcador (hoy son marcadores de
  posición con emoji).
- Video real del marcador en `pages/productos/marcador-cancha.html`
  (reemplazar el recuadro "Video próximamente").
- Revisar los textos genéricos del marcador y los tiempos de entrega de
  cada servicio.

---

## Despliegue en Cloudflare Pages

El sitio se movió de Vercel a **Cloudflare Pages** porque el plan gratuito
de Cloudflare sí permite uso comercial (Vercel Hobby es solo personal).

### Estado actual

- **Sitio publicado:** [PENDIENTE: dominio nuevo]
- **Proyecto en Cloudflare:** `[PENDIENTE: proyecto en Cloudflare]`
- **Cuenta:** alanmonterroso02@gmail.com
- **Rama de producción:** `main`

La primera publicación ya se hizo desde esta computadora con Wrangler.
Para subir cambios nuevos hay dos caminos: la Opción A (automática, hay
que activarla una sola vez) o la Opción B (manual, ya funciona hoy).

### Opción A: conexión con GitHub (recomendada, pendiente de activar)

1. Entra a <https://dash.cloudflare.com> → **Workers & Pages** → **Create**
   → **Pages** → **Connect to Git**.
2. Autoriza GitHub y elige el repositorio
   `alanmonterroso02-cmd/desarrolladora`, rama `main`.
3. Configura:
   - **Framework preset:** None
   - **Build command:** (vacío)
   - **Build output directory:** `/`
4. Guarda y despliega. Cada `git push` a `main` publica solo.

### Opción B: desde la computadora (Wrangler)

El proyecto ya está creado, así que para publicar cambios basta con:

```bash
npx wrangler login
npx wrangler pages deploy . --project-name=[PENDIENTE: proyecto en Cloudflare] --branch=main
```

Nota: en la primera creación del proyecto hubo que usar `--force`, porque
la versión nueva de Wrangler intenta delegar a Workers. Para publicar
normalmente **no** se usa `--force`.

### Importante después de migrar

1. **Firebase Authentication → Settings → Authorized domains:** agrega el
   dominio nuevo (`[PENDIENTE: dominio nuevo]` y, si usas dominio
   propio, ese también). Sin esto, el login con Google falla con
   `auth/unauthorized-domain`.
2. **Reglas de Firestore:** antes de vender de verdad, aplica las reglas
   seguras de `GUIA_FIREBASE.md`.
3. **Dominio propio:** en Cloudflare Pages → **Custom domains** → agrega
   tu dominio y sigue el DNS que te indique.
4. Cuando todo funcione, desconecta el proyecto de Vercel para no
   mantener dos despliegues.

### Archivos de configuración

- `_headers`: cabeceras de seguridad y caché para Cloudflare Pages.
- `wrangler.jsonc`: nombre del proyecto y carpeta publicada (la raíz).

### Detalle de las URLs

Cloudflare Pages quita el `.html` de las direcciones (URLs limpias):

- `/pages/demo-catalogo.html` redirige a `/pages/demo-catalogo`
- `/tienda/carrito.html` redirige a `/tienda/carrito`

Los enlaces internos del sitio siguen usando `.html` y funcionan igual,
porque la redirección es automática. Si compartes un enlace, es mejor
usar la versión sin `.html`.

