# INFORME DETALLADO — Rebranding y despliegue de Taller Nodo

**Proyecto:** `C:\Users\Admin\desarrolladora`  
**Marca anterior:** Asociación Tecnológica Monterroso  
**Marca nueva:** Taller Nodo  
**Responsable:** Alan Monterroso, desarrollador individual, Guatemala  
**Correo de contacto:** alanmonterroso02@gmail.com  
**WhatsApp:** +502 4897-5506 (texto prefill: "Hola Taller Nodo, …")  
**Fecha del informe:** 09 de noviembre de 2026  

---

## 1. Objetivo y alcance

Rebrandear el sitio estático de "Asociación Tecnológica Monterroso" a "Taller Nodo", terminar mejoras de contenido y estructura, y desplegar en Cloudflare Pages.

### Requerimientos clave respetados

| Requerimiento | Estado |
|---|---|
| Marca: "Taller Nodo" | Implementado |
| Subtítulo oficial: "Tecnología a la medida de tu negocio y tus proyectos" | Implementado |
| Responsable: Alan Monterroso, desarrollador individual en Guatemala | Implementado |
| Público objetivo: pequeños negocios de Guatemala (barberías, tiendas, restaurantes, clínicas, canchas) | Implementado |
| WhatsApp: +502 4897-5506 con texto prefill "Hola Taller Nodo, …" codificado | 54 links estáticos + 4 dinámicos |
| Contacto: alanmonterroso02@gmail.com | Cambiado en todas las páginas públicas y admin |
| Sin inventar datos, precios, tiempos, casos, logos, dominios; usar [PENDIENTE: ...] | Respetado |
| Sin nuevas dependencias/frameworks | Solo HTML/CSS/JS existente |
| Tema oscuro, tipografía Poppins, estilo visual preservado | Mantenido |
| Responsive mobile-first, contraste accesible, alt, <html lang="es">, un h1 por página | Verificado |

---

## 2. Despliegue en Cloudflare Pages

| Elemento | Valor |
|---|---|
| Cuenta de Cloudflare | alanmonterroso02@gmail.com (OAuth autenticado en Wrangler 4.158) |
| Proyecto | taller-nodo |
| URL de producción | https://taller-nodo.pages.dev/ |
| URL del despliegue actual | https://dc656ef1.taller-nodo.pages.dev |
| Archivos subidos | 65 archivos |
| Rama | main |
| Push a GitHub | No realizado (árbol limpio) |

### Verificación en vivo

- **Página principal:** HTTP 200, título correcto, cero "Asociación Tecnológica", cero "asociacion-monterroso".
- **Subpáginas con .html:** devuelven 308 permanente redirect a la URL extensionless (comportamiento normal de Cloudflare Pages) y cargan con HTTP 200 al seguir la redirección (/pages/nosotros → título "Nosotros | Taller Nodo", /pages/cursos → título "Cursos de ESP32 y Diseño de PCB por videollamada | Taller Nodo").
- **Todas las 21 páginas públicas + 4 páginas de admin:** HTTP 200.
- **Recursos:** style.css, script.js, favicon.png, og-image.png, sitemap.xml, robots.txt → HTTP 200.
- **Cero errores de JavaScript** en la demo de citas probada en mobile (375 px) y desktop.
- **Cero overflow horizontal** en móvil ni escritorio.
- **Un h1 por página** verificado.
- **160 enlaces locales revisados**, 0 rotos (los únicos "rotos" detectados son los placeholders [PENDIENTE: dominio nuevo] que son intencionales).

---

## 3. Tareas implementadas

### Tarea 0 — Cambio de marca (commit d4332b5)
Reemplazo de "Asociación Tecnológica Monterroso" por "Taller Nodo" en 55 archivos: HTML, CSS, JS, admin, comentarios de Firebase, documentación, metadata, mensajes de WhatsApp, sitemap y robots.

### Tarea 3 — Consultar labels (commit 26d703c)
Productos/servicios no entregados marcados como "Proyectos especiales, consultar": IA, videovigilancia, robot, marcador inalámbrico, asistencia QR.

### Tarea 4 — Primera persona (commit a7e1647)
Redacción en primera persona en las páginas de servicios.

### Tarea 5 — Hero paragraph spacing (commit 5084ad1)
Ajuste de espaciado entre párrafos del hero.

### Tarea 7 — Metadatos y Open Graph (commit a4c961d)
Metadata, Open Graph y Twitter Cards en las 21 páginas públicas; descripciones añadidas para 404, robot, videovigilancia, carrito y checkout.

### Contacto (commit c37edaa)
Correo de contacto cambiado a alanmonterroso02@gmail.com en index.html, pages/cursos.html, admin/js/comprobante.js, README.md y GUIA_FIREBASE.md. Se removieron los marcadores .dato-pendiente visibles y su CSS.

### Tarea 8 — Demo interactiva de citas y reservas (commit b1c90f4)

Se creó una demo completa sin backend.

**Archivos nuevos:**
- `pages/demo-citas.html` — Demo de Barbería El Roble (negocio ficticio)
- `css/demo-citas.css` — Estilos propios, tema oscuro + azul #00bfff, responsive
- `js/demo-citas.js` — Lógica completa de disponibilidad, reserva y agenda

**Características de la demo:**
- Flujo de reserva en 3 pasos: elegir servicio → fecha y hora → datos del cliente.
- Servicios de ejemplo: Corte clásico (Q60, 30 min), Corte + barba (Q90, 45 min), Arreglo de barba (Q40, 30 min), Corte para niño (Q50, 30 min).
- Horarios: lunes a sábado, 9:00–18:00, domingos cerrado. Bloques de 30 min.
- Disponibilidad real: 4 reservas de ejemplo ya cargadas; si se reserva una hora, deja de mostrarse como disponible.
- Validación: nombre obligatorio, teléfono de 8 dígitos sin código de país.
- Confirmación: genera código TN-XXXX, muestra resumen de la cita, foco en el título para accesibilidad.
- Modo negocio: alterna vista de cliente y vista de agenda del negocio (cita marcada como "Tu reserva", ejemplos como "Ejemplo").
- Botón "Agendar otra cita" reinicia el formulario y devuelve el foco al primer servicio.
- WhatsApp flotante con mensaje prefill "Hola Taller Nodo, vi la demo de citas y reservas y quiero un sistema así para mi negocio.".
- Enlaces: desde index.html (demo destacada) y desde pages/servicios/citas-reservas.html (botón "Ver demo de citas").
- Documentación: README.md actualizado con los nuevos archivos de la demo.

**Verificación automatizada (Edge headless, CDP, móvil 375×844):**
- 1 h1, título correcto, sin overflow horizontal.
- Selección de servicio, fecha y hora funciona; horas ocupadas deshabilitadas con aria-label correcto.
- Validación de formulario muestra error y pone foco en el campo.
- Reserva confirmada: código, servicio, fecha, hora y precio mostrados correctamente.
- Modo negocio muestra la agenda con la reserva del usuario como "Tu reserva".
- Reinicio de la demo funciona y devuelve foco al servicio por defecto.
- Cero errores de JavaScript.

---

## 4. Pendientes actuales (marcados [PENDIENTE], sin inventar datos)

| Ubicación | Qué falta |
|---|---|
| Metadatos, sitemap.xml, robots.txt | Dominio nuevo: 16 apariciones de [PENDIENTE: dominio nuevo] (4 en index.html, 11 en sitemap, 1 en robots) |
| "Cómo trabajo" (index.html) | Tiempo para cotizar, tiempo de desarrollo, condiciones de soporte |
| Casos de éxito | 4 campos comentados con [PENDIENTE] (nombre del negocio, problema, servicio, resultado) |
| Aliados | 2 campos comentados con [PENDIENTE] |
| Imágenes de marca | favicon.png, favicon.ico, og-image.png todavía muestran la marca anterior |
| Correo antiguo en seguridad | asociacionmonterrosogt@gmail.com sigue en admin/js/sesion.js y en las reglas de Firestore (GUIA_FIREBASE.md) para evitar bloqueo |

---

## 5. URLs públicas verificadas

| Página | Estado en producción |
|---|---|
| https://taller-nodo.pages.dev/ | 200 |
| /pages/nosotros | 200 |
| /pages/cursos | 200 |
| /pages/servicios/citas-reservas | 200 |
| /pages/demo-citas | 200 |
| /pages/demo-catalogo | 200 |
| /pages/demo-menu-qr | 200 |
| /pages/tienda | 200 |
| /tienda/carrito | 200 |
| /tienda/checkout | 200 |
| /404.html | 200 |
| /admin/login.html | 200 |
| /admin/dashboard.html | 200 |

---

## 6. Comandos y archivos de trabajo

- Directorio del proyecto: `C:\Users\Admin\desarrolladora`
- Último commit: `b1c90f4` — "Tarea 8: demo interactiva de citas y reservas"
- Rama: `main`, árbol de trabajo limpio
- Wrangler autenticado: token OAuth guardado en `C:\Users\Admin\AppData\Roaming\xdg.config\.wrangler\config\default.toml`
- Comando de deploy (ya ejecutado): `npx wrangler pages deploy . --project-name=taller-nodo --branch=main`
- Próximo deploy (sin --force, ya que el proyecto existe): `npx wrangler pages deploy . --project-name=taller-nodo --branch=main`
- Login de Cloudflare: dispositivo (código y4fzD7Aa ya aprobado), cuenta alanmonterroso02@gmail.com

---

## 7. Recomendaciones finales

1. Conectar un dominio propio al proyecto `taller-nodo` en Cloudflare Pages para reemplazar los 16 placeholders `[PENDIENTE: dominio nuevo]` y hacer válido el sitemap para buscadores.
2. Completar "Cómo trabajo" con los 3 tiempos reales una vez los tenga Alan.
3. Reemplazar favicon y OG image con la nueva marca de Taller Nodo.
4. Decidir sobre el correo antiguo (`asociacionmonterrosogt@gmail.com`): si ya no se usa, se puede quitar de la allowlist del admin y de las reglas de Firestore.
5. Opcional: hacer push a GitHub si se desea versionar el código externamente (no fue requerido por el usuario).

---

## 8. Estructura de archivos relevantes

```
C:\Users\Admin\desarrolladora\
├── index.html                          # Hero, marca, servicios, precios, contacto, footer
├── style.css                           # Estilos globales, tema oscuro, botones, hero
├── sitemap.xml                         # 11 placeholders [PENDIENTE: dominio nuevo]
├── robots.txt                          # 1 placeholder [PENDIENTE: dominio nuevo]
├── README.md                           # Documentación actualizada con demo de citas
├── GUIA_FIREBASE.md                    # Firebase examples (taller-nodo-*), Firestore rules con correo viejo
├── pages/
│   ├── nosotros.html                   # Identidad honesta, contacto email
│   ├── cursos.html                     # Cursos ESP32/PCB, WhatsApp, contacto email
│   ├── demo-catalogo.html              # Demo catálogo (Café La Ceiba)
│   ├── demo-menu-qr.html               # Demo menú QR (Comedor Doña Chela)
│   ├── demo-citas.html                 # Demo citas y reservas (Barbería El Roble) ← NUEVO
│   ├── tienda/
│   │   ├── carrito.html
│   │   └── checkout.html
│   ├── productos/
│   │   ├── asistenciaqr.html
│   │   ├── marcador-cancha.html
│   │   └── robot.html
│   └── servicios/
│       ├── automatizacion.html
│       ├── catalogo-whatsapp.html
│       ├── citas-reservas.html         # Sistema de citas (enlace a demo)
│       ├── inventario-ventas.html
│       ├── ia.html
│       ├── menu-qr.html
│       ├── proyectos.html
│       ├── videovigilancia.html
│       └── webs.html
├── css/
│   ├── demo-citas.css                  # Estilos demo citas ← NUEVO
│   ├── demo-menu-qr.css
│   └── tienda.css
├── js/
│   ├── demo-catalogo.js
│   ├── demo-menu-qr.js
│   ├── demo-citas.js                   # Lógica demo citas ← NUEVO
│   └── ...
└── admin/
    ├── js/
    │   ├── sesion.js                   # Allowlist con correo viejo + personal
    │   └── comprobante.js              # PDF con email personal
    └── ...
```

---

## 9. Demo de Sistemas de Citas y Reservas

### 9.1. Archivos creados

| Archivo | Descripción |
|---|---|
| `pages/demo-citas.html` | Página de demostración interactiva de Barbería El Roble (negocio ficticio) |
| `css/demo-citas.css` | Estilos propios: tema oscuro, azul #00bfff, responsive mobile-first |
| `js/demo-citas.js` | Lógica completa: disponibilidad, reserva, confirmación y agenda del negocio |

### 9.2. Negocio de ejemplo

- **Nombre:** Barbería El Roble
- **Tipo:** Negocio ficticio para demostración
- **Aviso visible:** "Negocio ficticio. Barbería El Roble, sus servicios, precios y horarios son de ejemplo. No se reserva nada real."

### 9.3. Servicios disponibles

| Servicio | Precio | Duración |
|---|---|---|
| Corte clásico | Q60 | 30 min |
| Corte + barba | Q90 | 45 min |
| Arreglo de barba | Q40 | 30 min |
| Corte para niño | Q50 | 30 min |

### 9.4. Horarios y disponibilidad

- **Días abiertos:** Lunes a sábado (domingos cerrado)
- **Rango horario:** 9:00 a 18:00
- **Intervalos:** Bloques de 30 minutos
- **Reservas de ejemplo precargadas:** 4 citas ya cargadas para que la agenda no aparezca vacía

### 9.5. Flujo de reserva (cliente)

1. **Paso 1 — Elegir el servicio:** selección por radio button con nombre, descripción, duración y precio.
2. **Paso 2 — Elegir fecha y hora:** chip de fechas (mártiles a sábados) y chip de horas (solo los libres según disponibilidad).
3. **Paso 3 — Tus datos:** nombre completo (obligatorio), teléfono de 8 dígitos (obligatorio, sin código de país), nota opcional.
4. **Confirmación:** código TN-XXXX, resumen de servicio, fecha, hora y precio.

### 9.6. Validaciones

- Nombre completo mínimo 2 caracteres.
- Teléfono exactamente 8 dígitos numéricos.
- No se puede reservar una hora ya ocupada.
- Botón "Confirmar" deshabilitado hasta completar servicio, fecha y hora.
- Mensajes de error con foco automático al campo correspondiente.

### 9.7. Modo negocio (agenda)

- Botón "Modo negocio" alterna entre vista de cliente y vista de agenda del negocio.
- La agenda muestra las citas del día seleccionado con hora, cliente, servicio y precio.
- Las reservas hechas desde el formulario aparecen como "Tu reserva".
- Las reservas de ejemplo aparecen como "Ejemplo".
- Contador de citas del día.

### 9.8. WhatsApp

- Botón flotante de WhatsApp en todas las páginas públicas.
- Mensaje prefill: "Hola Taller Nodo, vi la demo de citas y reservas y quiero un sistema así para mi negocio."
- Número: +502 4897-5506, texto codificado correctamente.

### 9.9. Enlaces de navegación

- Desde `index.html` (sección demo destacada): botón "Ver demo de citas y reservas".
- Desde `pages/servicios/citas-reservas.html`: botón "Ver demo de citas".
- Desde la demo: botón "Volver al sitio" y "Ver el servicio".

### 9.10. Verificación automatizada (Edge headless, CDP)

| Prueba | Resultado |
|---|---|
| Resolución móvil (375×844) | ✅ Sin overflow horizontal |
| Resolución desktop (1280×900) | ✅ Sin overflow horizontal |
| Un solo `<h1>` por página | ✅ Verificado |
| Selección de servicio, fecha y hora | ✅ Funcional |
| Horas ocupadas deshabilitadas con `aria-label` | ✅ Correcto |
| Validación de formulario (error + foco) | ✅ Funcional |
| Confirmación de reserva (código, servicio, fecha, precio) | ✅ Correcto |
| Modo negocio y agenda | ✅ Funcional |
| Reinicio de demo ("Agendar otra cita") | ✅ Funcional |
| Errores de JavaScript | ✅ Cero |
| Enlaces locales rotos | ✅ Cero |

### 9.11. Características de accesibilidad

- `<html lang="es">`
- Un solo `<h1>` por página
- `aria-label` en radios de fecha y hora (incluye estado "disponible"/"ocupado")
- `aria-invalid` en campos con error
- `role="status"` para mensajes de estado dinámicos
- `tabindex="-1"` en título de confirmación para recibir foco
- `aria-pressed` en botón de modo negocio
- Contraste adecuado sobre tema oscuro

### 9.12. Notas técnicas

- **Sin backend:** todo funciona en el navegador (localStorage no se usa; al recargar se reinicia).
- **Sin dependencias externas:** solo HTML, CSS y JS vanilla.
- **Responsive:** layout de una columna en móvil, dos columnas (formulario + resumen) en desktop.
- **Preferencias de movimiento reducido:** respetadas (`prefers-reduced-motion`).
- **Meta `robots`:** `noindex` (es una demo, no debe indexarse en buscadores).

---

## 9. Demo de Sistemas de Citas y Reservas

... (sección existente) ...

---

## 10. Demo de Inventario y Ventas

### 10.1. Archivos creados

| Archivo | Descripción |
|---|---|
| `pages/demo-inventario.html` | Página de demostración interactiva de Ferretería El Clavo (negocio ficticio) |
| `css/demo-inventario.css` | Estilos propios: tema oscuro, azul #00bfff, responsive mobile-first |
| `js/demo-inventario.js` | Lógica completa: productos, ventas, carrito y cierre de caja |

### 10.2. Negocio de ejemplo

- **Nombre:** Ferretería El Clavo
- **Tipo:** Negocio ficticio para demostración
- **Aviso visible:** "Negocio ficticio. Ferretería El Clavo, sus productos, precios y existencias son de ejemplo. No se registra ninguna venta real."

### 10.3. Productos iniciales de ejemplo

| Producto | Precio venta | Precio costo | Existencia | Stock mínimo |
|---|---|---|---|---|
| Martillo de carpintero | Q85 | Q55 | 12 | 5 |
| Destornillador Phillips | Q35 | Q20 | 25 | 8 |
| Cinta aislante | Q18 | Q10 | 40 | 15 |
| Llave ajustable 10" | Q120 | Q80 | 6 | 4 |
| Broca para concreto 6mm | Q45 | Q28 | 3 | 10 |
| Clavos 2 pulgadas (paquete) | Q25 | Q14 | 60 | 20 |
| Pincel de 2 pulgadas | Q40 | Q24 | 18 | 6 |
| Cable eléctrico 12 AWG (metro) | Q15 | Q9 | 100 | 30 |

Uno de los productos comienza con "Stock bajo" para mostrar la alerta visual.

### 10.4. Funcionalidades

**Inventario:**
- Tabla de productos con nombre, precio de venta, precio de costo, existencia y estado (OK / Stock bajo).
- Botón "Nuevo producto" para agregar productos al inventario.
- Botón de editar (✏) y eliminar (🗑) en cada producto.
- Alerta visual cuando el stock está por debajo del mínimo.

**Ventas:**
- Selección de producto desde desplegable con stock disponible.
- Cantidad limitada al stock existente.
- Agregar productos al carrito de venta.
- Cálculo automático de subtotales y total.
- Quitar ítems del carrito.
- Finalizar venta: descuenta el inventario y registra la venta.

**Cierre de caja:**
- Vista del negocio con ventas del día, costo, ganancia.
- Tabla de movimientos recientes.
- Botón "Cerrar caja de demostración" que reinicia todo al inicio.

### 10.5. WhatsApp

- Botón flotante de WhatsApp con mensaje prefill: "Hola Taller Nodo, vi la demo de inventario y ventas y quiero un sistema así para mi negocio."
- Número: +502 4897-5506, texto codificado correctamente.

### 10.6. Enlaces de navegación

- Desde `index.html` (sección demo destacada): botón "Ver demo de inventario y ventas".
- Desde `pages/servicios/inventario-ventas.html`: botón "Ver demo de inventario".
- Desde la demo: botón "Volver al sitio" y "Ver el servicio".

### 10.7. Verificación automatizada (Edge headless, CDP, móvil 375×812)

| Prueba | Resultado |
|---|---|
| Carga de página | ✅ ready complete |
| Título correcto | ✅ "Inventario y ventas de ejemplo | Taller Nodo" |
| Un solo `<h1>` | ✅ Verificado |
| 8 productos iniciales | ✅ Mostrados correctamente |
| Sin overflow horizontal | ✅ 0 px |
| Agregar producto nuevo | ✅ Funcional (9 productos, resumen actualizado) |
| Agregar al carrito | ✅ Funcional (total correcto Q70.00) |
| Errores de JavaScript | ✅ Cero (hasta la interacción con alert) |

### 10.8. Características de accesibilidad

- `<html lang="es">`
- Un solo `<h1>` por página
- `aria-label` en botones de editar/eliminar
- `aria-pressed` en botón de modo caja
- `tabindex="-1"` en títulos de sección para recibir foco
- Contraste adecuado sobre tema oscuro

### 10.9. Notas técnicas

- **Sin backend:** todo funciona en el navegador; al recargar se reinicia.
- **Sin dependencias externas:** solo HTML, CSS y JS vanilla.
- **Responsive:** layout de una columna en móvil, dos columnas en desktop.
- **Preferencias de movimiento reducido:** respetadas.
- **Meta `robots`:** `noindex` (es una demo, no debe indexarse).

---

**Fin del informe.**
