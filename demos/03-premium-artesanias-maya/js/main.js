/* =========================================================
   Artesanías Maya — JavaScript principal (Demo Premium)
   Idioma, catálogo, carrito, checkout, galería y formularios.
   Todo funciona del lado del cliente, sin servidor.
   ========================================================= */
(function () {
  "use strict";

  var CLAVE_IDIOMA = "maya_idioma";
  var CLAVE_CARRITO = "maya_carrito";
  var WHATSAPP = "50200000000";
  var PAGINA = document.body.getAttribute("data-pagina") || "index";
  var idioma = "es";
  var carritoMemoria = [];
  var productoActual = null;
  var cantidadDetalle = 1;
  var filtroCategoria = "todas";
  var filtroGaleria = "todas";
  var pedidoConfirmado = false;
  var pedidoDatos = null;
  var contactoConfirmado = null;
  var temporizadorToast = null;

  /* ---------------------------------------------------------
     Utilidades generales
     --------------------------------------------------------- */
  function leerLS(clave, respaldo) {
    try {
      var valor = localStorage.getItem(clave);
      return valor === null ? respaldo : valor;
    } catch (error) {
      return respaldo;
    }
  }

  function guardarLS(clave, valor) {
    try { localStorage.setItem(clave, valor); } catch (error) { /* modo privado */ }
  }

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, function (caracter) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[caracter];
    });
  }

  function normalizar(texto) {
    return String(texto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function t(clave, variables) {
    var paquete = window.TRADUCCIONES[idioma];
    var texto = paquete && paquete.textos ? paquete.textos[clave] : null;
    if (!texto) return null;
    if (variables) {
      Object.keys(variables).forEach(function (nombre) {
        texto = texto.replace(new RegExp("\\{" + nombre + "\\}", "g"), variables[nombre]);
      });
    }
    return texto;
  }

  function formatearQ(valor) {
    return "Q" + Number(valor).toLocaleString("es-GT");
  }

  function categoriaLabel(categoria) {
    return t("categoria." + categoria) || categoria;
  }

  function irA(url) {
    window.location.href = url;
  }

  /* ---------------------------------------------------------
     Carrito en localStorage
     --------------------------------------------------------- */
  function leerCarrito() {
    var crudo = leerLS(CLAVE_CARRITO, "[]");
    var datos;
    try { datos = JSON.parse(crudo); } catch (error) { datos = []; }
    if (!Array.isArray(datos)) return carritoMemoria.slice();
    return datos.filter(function (item) {
      return item && window.buscarProducto(item.id) && Number(item.cantidad) > 0;
    }).map(function (item) {
      return { id: Number(item.id), cantidad: Math.min(99, Math.max(1, Number(item.cantidad))) };
    });
  }

  function guardarCarrito(carrito) {
    carritoMemoria = carrito.slice();
    guardarLS(CLAVE_CARRITO, JSON.stringify(carrito));
    actualizarContadorCarrito();
  }

  function agregarAlCarrito(id, cantidad) {
    var producto = window.buscarProducto(id);
    if (!producto) return;
    var carrito = leerCarrito();
    var existente = carrito.find(function (item) { return item.id === Number(id); });
    if (existente) {
      existente.cantidad = Math.min(99, existente.cantidad + (cantidad || 1));
    } else {
      carrito.push({ id: Number(id), cantidad: Math.min(99, Math.max(1, cantidad || 1)) });
    }
    guardarCarrito(carrito);
    mostrarToast(t("general.agregado") || "Agregado al carrito");
  }

  function cambiarCantidad(id, delta) {
    var carrito = leerCarrito();
    var item = carrito.find(function (elemento) { return elemento.id === Number(id); });
    if (!item) return;
    item.cantidad = item.cantidad + delta;
    if (item.cantidad < 1) item.cantidad = 1;
    if (item.cantidad > 99) item.cantidad = 99;
    guardarCarrito(carrito);
  }

  function quitarDelCarrito(id) {
    var carrito = leerCarrito().filter(function (item) { return item.id !== Number(id); });
    guardarCarrito(carrito);
  }

  function totalesCarrito() {
    var carrito = leerCarrito();
    var subtotal = carrito.reduce(function (suma, item) {
      var producto = window.buscarProducto(item.id);
      return suma + (producto ? producto.precio * item.cantidad : 0);
    }, 0);
    var envio = subtotal === 0 ? 0 : (subtotal >= 500 ? 0 : 40);
    return { subtotal: subtotal, envio: envio, total: subtotal + envio, carrito: carrito };
  }

  function actualizarContadorCarrito() {
    var total = leerCarrito().reduce(function (suma, item) { return suma + item.cantidad; }, 0);
    var contador = document.getElementById("carrito-contador");
    if (contador) contador.textContent = total;
    var boton = document.querySelector(".carrito-boton");
    if (boton) {
      var etiqueta = t("carrito.aria", { n: total });
      if (etiqueta) boton.setAttribute("aria-label", etiqueta);
    }
  }

  function mostrarToast(mensaje) {
    var toast = document.getElementById("toast");
    if (!toast || !mensaje) return;
    toast.innerHTML = esc(mensaje) + ' · <a href="carrito.html">' + esc(t("nav.carrito") || "Carrito") + "</a>";
    toast.classList.add("visible");
    window.clearTimeout(temporizadorToast);
    temporizadorToast = window.setTimeout(function () {
      toast.classList.remove("visible");
    }, 2800);
  }

  /* ---------------------------------------------------------
     Idioma y SEO
     --------------------------------------------------------- */
  function aplicarSEO() {
    if (PAGINA === "producto") return; // el detalle lo actualiza al renderizar
    var seo = window.TRADUCCIONES[idioma].seo[PAGINA];
    if (!seo) return;
    document.title = seo.titulo;
    actualizarMeta("description", seo.descripcion);
    actualizarMeta("og:title", seo.titulo, "property");
    actualizarMeta("og:description", seo.descripcion, "property");
    actualizarMeta("og:locale", idioma === "es" ? "es_GT" : "en_US", "property");
  }

  function actualizarMeta(nombre, contenido, atributo) {
    var selector = "meta[" + (atributo || "name") + '="' + nombre + '"]';
    var etiqueta = document.head.querySelector(selector);
    if (!etiqueta) {
      etiqueta = document.createElement("meta");
      etiqueta.setAttribute(atributo || "name", nombre);
      document.head.appendChild(etiqueta);
    }
    etiqueta.setAttribute("content", contenido);
  }

  function aplicarIdioma(nuevo, persistir) {
    idioma = nuevo === "en" ? "en" : "es";
    if (persistir !== false) guardarLS(CLAVE_IDIOMA, idioma);
    document.documentElement.lang = idioma === "es" ? "es-GT" : "en";

    document.querySelectorAll("[data-i18n]").forEach(function (elemento) {
      var clave = elemento.getAttribute("data-i18n");
      var n = elemento.getAttribute("data-reemplazar-n");
      var valor = t(clave, n ? { n: n } : null);
      if (valor !== null) elemento.textContent = valor;
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (elemento) {
      var valor = t(elemento.getAttribute("data-i18n-html"));
      if (valor !== null) elemento.innerHTML = valor;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (elemento) {
      var valor = t(elemento.getAttribute("data-i18n-placeholder"));
      if (valor !== null) elemento.setAttribute("placeholder", valor);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (elemento) {
      var valor = t(elemento.getAttribute("data-i18n-aria"));
      if (valor !== null) elemento.setAttribute("aria-label", valor);
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (elemento) {
      var valor = t(elemento.getAttribute("data-i18n-title"));
      if (valor !== null) elemento.setAttribute("title", valor);
    });

    var selector = document.getElementById("selector-idioma");
    if (selector) selector.value = idioma;

    aplicarSEO();
    actualizarContadorCarrito();
    actualizarTextoMenu();
    actualizarURLIdioma();
    document.dispatchEvent(new CustomEvent("idiomaCambiado", { detail: { idioma: idioma } }));
  }

  function actualizarURLIdioma() {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("lang", idioma);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (error) { /* file:// puede bloquearlo; no es crítico */ }
  }

  function idiomaInicial() {
    var parametro = null;
    try { parametro = new URLSearchParams(window.location.search).get("lang"); } catch (error) { parametro = null; }
    if (parametro === "es" || parametro === "en") return parametro;
    var guardado = leerLS(CLAVE_IDIOMA, null);
    return guardado === "en" ? "en" : "es";
  }

  /* ---------------------------------------------------------
     Menú móvil
     --------------------------------------------------------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu-principal");

  function actualizarTextoMenu() {
    if (!toggle) return;
    var texto = toggle.querySelector(".menu-toggle-texto");
    if (!texto) return;
    var abierto = toggle.getAttribute("aria-expanded") === "true";
    texto.textContent = abierto ? (t("nav.cerrar") || "Cerrar menú") : (t("nav.abrir") || "Abrir menú");
  }

  function cerrarMenu() {
    if (!toggle || !nav) return;
    nav.classList.remove("abierto");
    toggle.setAttribute("aria-expanded", "false");
    actualizarTextoMenu();
  }

  function abrirMenu() {
    if (!toggle || !nav) return;
    nav.classList.add("abierto");
    toggle.setAttribute("aria-expanded", "true");
    actualizarTextoMenu();
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      if (toggle.getAttribute("aria-expanded") === "true") cerrarMenu();
      else abrirMenu();
    });
    nav.querySelectorAll("a").forEach(function (enlace) {
      enlace.addEventListener("click", cerrarMenu);
    });
    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape") cerrarMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960) cerrarMenu();
    });
  }

  var selectorIdioma = document.getElementById("selector-idioma");
  if (selectorIdioma) {
    selectorIdioma.addEventListener("change", function () {
      aplicarIdioma(selectorIdioma.value, true);
    });
  }

  /* ---------------------------------------------------------
     Tarjetas de producto
     --------------------------------------------------------- */
  function tarjetaProducto(producto) {
    var nombre = producto.nombre[idioma] || producto.nombre.es;
    var categoria = categoriaLabel(producto.categoria);
    var url = "producto.html?id=" + producto.id;
    return '<article class="producto-card">' +
      '<a class="producto-imagen" href="' + url + '" aria-label="' + esc((t("general.verProducto") || "Ver detalle") + ": " + nombre) + '">' +
        '<img src="' + producto.imagen + '" alt="' + esc(nombre + " — " + categoria) + '" width="600" height="600" loading="lazy">' +
        '<span class="producto-cat">' + esc(categoria) + "</span>" +
      "</a>" +
      '<div class="producto-info">' +
        "<h3><a href=\"" + url + "\">" + esc(nombre) + "</a></h3>" +
        '<p class="producto-origen">' + esc(producto.origen) + "</p>" +
        '<div class="producto-pie">' +
          '<span class="precio-producto">' + formatearQ(producto.precio) + "</span>" +
          '<button class="btn-agregar" type="button" data-agregar="' + producto.id + '" aria-label="' + esc((t("general.agregar") || "Agregar") + ": " + nombre) + '">+</button>' +
        "</div>" +
      "</div>" +
    "</article>";
  }

  function renderDestacados() {
    var contenedor = document.getElementById("productos-destacados");
    if (!contenedor) return;
    var destacados = window.PRODUCTOS.filter(function (producto) { return producto.destacado; }).slice(0, 4);
    contenedor.innerHTML = destacados.map(tarjetaProducto).join("");
  }

  /* ---------------------------------------------------------
     Tienda: filtros, búsqueda y orden
     --------------------------------------------------------- */
  function renderCatalogo() {
    var contenedor = document.getElementById("productos-grid");
    if (!contenedor) return;

    var busqueda = document.getElementById("busqueda");
    var orden = document.getElementById("orden");
    var termino = busqueda ? normalizar(busqueda.value.trim()) : "";
    var criterio = orden ? orden.value : "destacado";

    var lista = window.PRODUCTOS.filter(function (producto) {
      var coincideCategoria = filtroCategoria === "todas" || producto.categoria === filtroCategoria;
      if (!coincideCategoria) return false;
      if (!termino) return true;
      var texto = normalizar(
        producto.nombre[idioma] + " " + producto.descripcion[idioma] + " " +
        producto.origen + " " + categoriaLabel(producto.categoria)
      );
      return texto.indexOf(termino) !== -1;
    });

    if (criterio === "precio-asc") lista.sort(function (a, b) { return a.precio - b.precio; });
    else if (criterio === "precio-desc") lista.sort(function (a, b) { return b.precio - a.precio; });
    else if (criterio === "nombre") lista.sort(function (a, b) {
      return a.nombre[idioma].localeCompare(b.nombre[idioma], "es");
    });
    else lista.sort(function (a, b) { return (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || a.id - b.id; });

    contenedor.innerHTML = lista.map(tarjetaProducto).join("");

    var resultados = document.getElementById("resultados");
    if (resultados) {
      var texto = t("tienda.resultados", { n: lista.length });
      resultados.textContent = texto || lista.length + " productos";
    }
    var vacia = document.getElementById("tienda-vacia");
    if (vacia) vacia.hidden = lista.length !== 0;
    var limpiar = document.getElementById("limpiar-filtros");
    if (limpiar) limpiar.hidden = !(termino || filtroCategoria !== "todas" || criterio !== "destacado");
  }

  function configurarTienda() {
    var chips = document.querySelectorAll("#filtros-categoria [data-categoria]");
    var busqueda = document.getElementById("busqueda");
    var orden = document.getElementById("orden");
    var limpiar = document.getElementById("limpiar-filtros");
    var vaciar = document.getElementById("vaciar-busqueda");

    // Categoría inicial desde la URL (?categoria=textiles)
    var categoriaURL = null;
    try { categoriaURL = new URLSearchParams(window.location.search).get("categoria"); } catch (error) { categoriaURL = null; }
    if (categoriaURL && ["textiles", "ceramica", "joyeria"].indexOf(categoriaURL) !== -1) {
      filtroCategoria = categoriaURL;
    }

    function sincronizarChips() {
      chips.forEach(function (chip) {
        var activo = chip.getAttribute("data-categoria") === filtroCategoria;
        chip.classList.toggle("activo", activo);
        chip.setAttribute("aria-pressed", activo ? "true" : "false");
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        filtroCategoria = chip.getAttribute("data-categoria");
        sincronizarChips();
        renderCatalogo();
      });
    });

    if (busqueda) busqueda.addEventListener("input", renderCatalogo);
    if (orden) orden.addEventListener("change", renderCatalogo);

    function limpiarTodo() {
      filtroCategoria = "todas";
      if (busqueda) busqueda.value = "";
      if (orden) orden.value = "destacado";
      sincronizarChips();
      renderCatalogo();
    }

    if (limpiar) limpiar.addEventListener("click", limpiarTodo);
    if (vaciar) vaciar.addEventListener("click", limpiarTodo);
    sincronizarChips();
  }

  /* ---------------------------------------------------------
     Detalle de producto
     --------------------------------------------------------- */
  function idDesdeURL() {
    try {
      var id = new URLSearchParams(window.location.search).get("id");
      return id || "1";
    } catch (error) {
      return "1";
    }
  }

  function actualizarJSONLDProducto(producto) {
    var nombre = producto.nombre[idioma];
    var datos = {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": nombre,
      "image": "https://artesaniasmaya.example.com/" + producto.imagen,
      "description": producto.descripcion[idioma],
      "sku": "AM-" + String(producto.id).padStart(3, "0"),
      "brand": { "@type": "Brand", "name": "Artesanías Maya" },
      "offers": {
        "@type": "Offer",
        "url": "https://artesaniasmaya.example.com/producto.html?id=" + producto.id,
        "priceCurrency": "GTQ",
        "price": producto.precio,
        "availability": "https://schema.org/InStock"
      }
    };
    var script = document.getElementById("jsonld-producto");
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "jsonld-producto";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(datos);
  }

  function renderProducto() {
    var contenedor = document.getElementById("producto-detalle");
    if (!contenedor) return;

    var producto = window.buscarProducto(idDesdeURL());
    var error = document.getElementById("producto-error");
    var relacionados = document.getElementById("relacionados");

    if (!producto) {
      contenedor.hidden = true;
      if (error) error.hidden = false;
      if (relacionados) relacionados.hidden = true;
      document.title = (t("producto.noEncontrado") || "Producto no encontrado") + " | Artesanías Maya";
      return;
    }

    productoActual = producto;
    contenedor.hidden = false;
    if (error) error.hidden = true;

    var nombre = producto.nombre[idioma];
    var categoria = categoriaLabel(producto.categoria);
    var referencia = "AM-" + String(producto.id).padStart(3, "0");

    contenedor.innerHTML =
      '<div class="producto-detalle">' +
        '<div class="producto-detalle-imagen"><img src="' + producto.imagen + '" alt="' + esc(nombre) + '" width="600" height="600"></div>' +
        '<div class="producto-detalle-info">' +
          '<p class="eyebrow">' + esc(categoria) + "</p>" +
          '<h1 id="titulo-producto">' + esc(nombre) + "</h1>" +
          '<p class="producto-detalle-precio">' + formatearQ(producto.precio) + "</p>" +
          '<p>' + esc(producto.descripcion[idioma]) + "</p>" +
          '<dl class="detalle-meta">' +
            "<div><dt>" + esc(t("producto.origen") || "Origen") + "</dt><dd>" + esc(producto.origen) + "</dd></div>" +
            "<div><dt>" + esc(t("producto.categoria") || "Categoría") + "</dt><dd>" + esc(categoria) + "</dd></div>" +
            "<div><dt>" + esc(t("producto.referencia") || "Referencia") + "</dt><dd>" + referencia + "</dd></div>" +
            "<div><dt>" + esc(t("producto.tecnica") || "Técnica") + "</dt><dd>" + esc(t("producto.hecho") || "Hecho a mano") + "</dd></div>" +
          "</dl>" +
          '<div class="compra-controles">' +
            '<div class="cantidad-control">' +
              '<button type="button" id="detalle-menos" aria-label="' + esc(t("carrito.disminuir") || "Disminuir") + '">−</button>' +
              '<span id="detalle-cantidad" aria-live="polite">1</span>' +
              '<button type="button" id="detalle-mas" aria-label="' + esc(t("carrito.aumentar") || "Aumentar") + '">+</button>' +
            "</div>" +
            '<button class="btn btn-primario" type="button" id="detalle-agregar">' + esc(t("producto.agregar") || "Agregar al carrito") + "</button>" +
            '<button class="btn btn-terracota" type="button" id="detalle-comprar">' + esc(t("producto.comprarAhora") || "Comprar ahora") + "</button>" +
          "</div>" +
          '<ul class="producto-beneficios">' +
            "<li>" + esc(t("producto.hecho") || "Hecho a mano en Guatemala") + "</li>" +
            "<li>" + esc(t("producto.envio") || "Envío protegido a todo el país") + "</li>" +
            "<li>" + esc(t("producto.unico") || "Pieza única") + "</li>" +
          "</ul>" +
        "</div>" +
      "</div>";

    cantidadDetalle = 1;
    var cantidadNodo = document.getElementById("detalle-cantidad");
    document.getElementById("detalle-menos").addEventListener("click", function () {
      cantidadDetalle = Math.max(1, cantidadDetalle - 1);
      cantidadNodo.textContent = cantidadDetalle;
    });
    document.getElementById("detalle-mas").addEventListener("click", function () {
      cantidadDetalle = Math.min(99, cantidadDetalle + 1);
      cantidadNodo.textContent = cantidadDetalle;
    });
    document.getElementById("detalle-agregar").addEventListener("click", function () {
      agregarAlCarrito(producto.id, cantidadDetalle);
    });
    document.getElementById("detalle-comprar").addEventListener("click", function () {
      agregarAlCarrito(producto.id, cantidadDetalle);
      window.setTimeout(function () { irA("carrito.html"); }, 350);
    });

    // Productos relacionados de la misma categoría
    if (relacionados) {
      var lista = window.PRODUCTOS.filter(function (item) {
        return item.categoria === producto.categoria && item.id !== producto.id;
      }).slice(0, 4);
      var grid = document.getElementById("productos-relacionados");
      if (grid) grid.innerHTML = lista.map(tarjetaProducto).join("");
      relacionados.hidden = lista.length === 0;
    }

    // SEO y Open Graph del producto
    document.title = nombre + " | Artesanías Maya";
    var descripcion = producto.descripcion[idioma];
    actualizarMeta("description", descripcion);
    actualizarMeta("og:title", nombre + " | Artesanías Maya", "property");
    actualizarMeta("og:description", descripcion, "property");
    actualizarMeta("og:image", "https://artesaniasmaya.example.com/" + producto.imagen, "property");
    actualizarMeta("og:locale", idioma === "es" ? "es_GT" : "en_US", "property");
    actualizarJSONLDProducto(producto);
  }

  /* ---------------------------------------------------------
     Carrito: página
     --------------------------------------------------------- */
  function renderCarritoPagina() {
    var contenedor = document.getElementById("carrito-contenido");
    if (!contenedor) return;
    var datos = totalesCarrito();

    if (datos.carrito.length === 0) {
      contenedor.innerHTML =
        '<div class="vacio">' +
          "<h3>" + esc(t("carrito.vacio") || "Tu carrito está vacío") + "</h3>" +
          "<p>" + esc(t("carrito.vacioTexto") || "") + "</p>" +
          '<a class="btn btn-primario" href="tienda.html">' + esc(t("carrito.irTienda") || "Explorar la tienda") + "</a>" +
        "</div>";
      return;
    }

    var items = datos.carrito.map(function (item) {
      var producto = window.buscarProducto(item.id);
      var nombre = producto.nombre[idioma];
      var subtotal = producto.precio * item.cantidad;
      return '<article class="carrito-item" data-id="' + producto.id + '">' +
        '<img src="' + producto.imagen + '" alt="' + esc(nombre) + '" width="96" height="96" loading="lazy">' +
        '<div class="carrito-datos">' +
          '<h3><a href="producto.html?id=' + producto.id + '">' + esc(nombre) + "</a></h3>" +
          '<span class="cat">' + esc(categoriaLabel(producto.categoria)) + "</span>" +
          '<p class="precio-unitario">' + formatearQ(producto.precio) + " c/u</p>" +
        "</div>" +
        '<div class="carrito-acciones">' +
          '<div class="cantidad-control">' +
            '<button type="button" data-menos="' + producto.id + '" aria-label="' + esc(t("carrito.disminuir") || "Disminuir") + '">−</button>' +
            "<span>" + item.cantidad + "</span>" +
            '<button type="button" data-mas="' + producto.id + '" aria-label="' + esc(t("carrito.aumentar") || "Aumentar") + '">+</button>' +
          "</div>" +
          '<p class="carrito-subtotal">' + formatearQ(subtotal) + "</p>" +
          '<button class="carrito-quitar" type="button" data-quitar="' + producto.id + '">' + esc(t("carrito.quitar") || "Quitar") + "</button>" +
        "</div>" +
      "</article>";
    }).join("");

    contenedor.innerHTML =
      '<div class="carrito-layout">' +
        '<div class="carrito-items">' + items + "</div>" +
        '<aside class="resumen-carrito" aria-labelledby="resumen-titulo">' +
          '<h2 id="resumen-titulo">' + esc(t("carrito.resumen") || "Resumen del pedido") + "</h2>" +
          '<div class="resumen-linea"><span>' + esc(t("carrito.subtotal") || "Subtotal") + "</span><span>" + formatearQ(datos.subtotal) + "</span></div>" +
          '<div class="resumen-linea"><span>' + esc(t("carrito.envio") || "Envío") + "</span><span>" + (datos.envio === 0 ? esc(t("carrito.envioGratis") || "Gratis") : formatearQ(datos.envio)) + "</span></div>" +
          '<p class="nota">' + esc(t("carrito.envioNota") || "") + "</p>" +
          '<div class="resumen-linea total"><span>' + esc(t("carrito.total") || "Total") + "</span><strong>" + formatearQ(datos.total) + "</strong></div>" +
          '<a class="btn btn-terracota btn-bloque" href="checkout.html">' + esc(t("carrito.checkout") || "Continuar al checkout") + "</a>" +
          '<a class="btn btn-contorno btn-bloque" href="tienda.html">' + esc(t("carrito.seguir") || "Seguir comprando") + "</a>" +
        "</aside>" +
      "</div>";
  }

  function configurarCarritoPagina() {
    var contenedor = document.getElementById("carrito-contenido");
    if (!contenedor) return;
    contenedor.addEventListener("click", function (evento) {
      var boton = evento.target.closest("button");
      if (!boton) return;
      if (boton.hasAttribute("data-menos")) {
        cambiarCantidad(boton.getAttribute("data-menos"), -1);
        renderCarritoPagina();
      } else if (boton.hasAttribute("data-mas")) {
        cambiarCantidad(boton.getAttribute("data-mas"), 1);
        renderCarritoPagina();
      } else if (boton.hasAttribute("data-quitar")) {
        quitarDelCarrito(boton.getAttribute("data-quitar"));
        renderCarritoPagina();
      }
    });
  }

  /* ---------------------------------------------------------
     Checkout simulado
     --------------------------------------------------------- */
  function renderResumenCheckout() {
    var items = document.getElementById("checkout-items");
    var totales = document.getElementById("checkout-totales");
    var layout = document.getElementById("checkout-layout");
    var vacio = document.getElementById("checkout-vacio");
    if (!items || !totales || !layout) return;

    var datos = totalesCarrito();
    if (datos.carrito.length === 0 && !pedidoConfirmado) {
      layout.hidden = true;
      if (vacio) vacio.hidden = false;
      return;
    }
    if (pedidoConfirmado) return;

    layout.hidden = false;
    if (vacio) vacio.hidden = true;

    items.innerHTML = datos.carrito.map(function (item) {
      var producto = window.buscarProducto(item.id);
      return '<div class="checkout-item">' +
        '<img src="' + producto.imagen + '" alt="' + esc(producto.nombre[idioma]) + '" width="52" height="52" loading="lazy">' +
        "<div><strong>" + esc(producto.nombre[idioma]) + "</strong><span>" + item.cantidad + " × " + formatearQ(producto.precio) + "</span></div>" +
        '<span class="importe">' + formatearQ(producto.precio * item.cantidad) + "</span>" +
      "</div>";
    }).join("");

    totales.innerHTML =
      '<div class="resumen-linea" style="margin-top:.8rem;"><span>' + esc(t("carrito.subtotal") || "Subtotal") + "</span><span>" + formatearQ(datos.subtotal) + "</span></div>" +
      '<div class="resumen-linea"><span>' + esc(t("carrito.envio") || "Envío") + "</span><span>" + (datos.envio === 0 ? esc(t("carrito.envioGratis") || "Gratis") : formatearQ(datos.envio)) + "</span></div>" +
      '<div class="resumen-linea total"><span>' + esc(t("carrito.total") || "Total") + "</span><strong>" + formatearQ(datos.total) + "</strong></div>";
  }

  function validarCheckout() {
    var nombre = document.getElementById("checkout-nombre");
    var correo = document.getElementById("checkout-correo");
    var telefono = document.getElementById("checkout-telefono");
    var direccion = document.getElementById("checkout-direccion");
    var municipio = document.getElementById("checkout-municipio");
    var pago = document.getElementById("checkout-pago");
    var terminos = document.getElementById("checkout-terminos");
    var valido = true;

    valido = validarCampo(nombre, nombre.value.trim().length >= 2 ? null : "form.error.nombre") && valido;
    valido = validarCampo(correo, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.value.trim()) ? null : "form.error.correo") && valido;
    valido = validarCampo(telefono, telefono.value.replace(/\D/g, "").length >= 8 ? null : "form.error.telefono") && valido;
    valido = validarCampo(direccion, direccion.value.trim().length >= 5 ? null : "form.error.direccion") && valido;
    valido = validarCampo(municipio, municipio.value.trim().length >= 2 ? null : "form.error.municipio") && valido;
    valido = validarCampo(pago, pago.value !== "" ? null : "form.error.pago") && valido;
    valido = validarCampo(terminos, terminos.checked ? null : "form.error.terminos") && valido;

    if (!valido) {
      var primero = document.querySelector("#form-checkout [aria-invalid='true']");
      if (primero) primero.focus();
      return false;
    }
    return true;
  }

  function configurarCheckout() {
    var form = document.getElementById("form-checkout");
    if (!form) return;

    form.querySelectorAll("input, select, textarea").forEach(function (campo) {
      campo.addEventListener("input", function () { limpiarError(campo); });
      campo.addEventListener("change", function () { limpiarError(campo); });
    });

    form.addEventListener("submit", function (evento) {
      evento.preventDefault();
      if (!validarCheckout()) return;

      var datos = totalesCarrito();
      var nombre = document.getElementById("checkout-nombre").value.trim();
      var numero = "AM-" + String(Date.now()).slice(-6);
      var texto = t("checkout.exito.texto", {
        nombre: nombre.split(" ")[0],
        numero: numero,
        total: formatearQ(datos.total)
      });

      var exito = document.getElementById("exito-checkout");
      var layout = document.getElementById("checkout-layout");
      pedidoDatos = { nombre: nombre.split(" ")[0], numero: numero, total: formatearQ(datos.total) };
      document.getElementById("checkout-exito-texto").textContent = texto;
      layout.hidden = true;
      exito.hidden = false;
      exito.focus();
      pedidoConfirmado = true;

      // Vacía el carrito solo después de confirmar (simulación)
      guardarCarrito([]);
      var vacio = document.getElementById("checkout-vacio");
      if (vacio) vacio.hidden = true;
    });
  }

  /* ---------------------------------------------------------
     Galería con filtros y lightbox
     --------------------------------------------------------- */
  var FOTOS_GALERIA = [
    { img: "img/galeria-1.svg", cat: "textiles", es: "Telar de cintura", en: "Backstrap loom" },
    { img: "img/galeria-2.svg", cat: "ceramica", es: "Barro de Chinautla", en: "Chinautla clay" },
    { img: "img/galeria-3.svg", cat: "joyeria", es: "Jade y plata", en: "Jade and silver" },
    { img: "img/galeria-4.svg", cat: "textiles", es: "Huipiles bordados", en: "Embroidered huipiles" },
    { img: "img/galeria-5.svg", cat: "ceramica", es: "Tazas pintadas", en: "Painted mugs" },
    { img: "img/galeria-6.svg", cat: "joyeria", es: "Anillos mayas", en: "Maya rings" },
    { img: "img/galeria-7.svg", cat: "textiles", es: "Bolsas tzute", en: "Tzute bags" },
    { img: "img/galeria-8.svg", cat: "ceramica", es: "Cerámica vidriada", en: "Glazed ceramics" },
    { img: "img/galeria-9.svg", cat: "joyeria", es: "Obsidiana tallada", en: "Carved obsidian" }
  ];
  var fotosVisibles = FOTOS_GALERIA.slice();
  var indiceFoto = 0;
  var focoAntesLightbox = null;

  function renderGaleria() {
    var grid = document.getElementById("galeria-grid");
    if (!grid) return;
    fotosVisibles = FOTOS_GALERIA.filter(function (foto) {
      return filtroGaleria === "todas" || foto.cat === filtroGaleria;
    });
    grid.innerHTML = fotosVisibles.map(function (foto, indice) {
      var titulo = foto[idioma];
      return '<button class="galeria-item" type="button" data-indice="' + indice + '" aria-label="' + esc((t("general.verProducto") || "Ver") + ": " + titulo) + '">' +
        '<img src="' + foto.img + '" alt="' + esc(titulo + " — " + categoriaLabel(foto.cat)) + '" width="640" height="480" loading="lazy">' +
      "</button>";
    }).join("");

    var ayudas = document.querySelectorAll("[data-i18n-aria]");
    ayudas.forEach(function (elemento) {
      var clave = elemento.getAttribute("data-i18n-aria");
      var valor = t(clave);
      if (valor) elemento.setAttribute("aria-label", valor);
    });
  }

  function abrirLightbox(indice, disparador) {
    var lightbox = document.getElementById("lightbox");
    if (!lightbox || !fotosVisibles.length) return;
    indiceFoto = (indice + fotosVisibles.length) % fotosVisibles.length;
    focoAntesLightbox = disparador || document.activeElement;
    actualizarLightbox();
    lightbox.hidden = false;
    document.body.classList.add("con-lightbox");
    var cerrar = lightbox.querySelector(".lightbox-cerrar");
    if (cerrar) cerrar.focus();
  }

  function actualizarLightbox() {
    var foto = fotosVisibles[indiceFoto];
    if (!foto) return;
    var img = document.getElementById("lightbox-img");
    var titulo = document.getElementById("lightbox-titulo");
    var contador = document.getElementById("lightbox-contador");
    if (img) {
      img.src = foto.img;
      img.alt = foto[idioma] + " — " + categoriaLabel(foto.cat);
    }
    if (titulo) titulo.textContent = foto[idioma];
    if (contador) contador.textContent = (indiceFoto + 1) + " / " + fotosVisibles.length;
  }

  function cerrarLightbox() {
    var lightbox = document.getElementById("lightbox");
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("con-lightbox");
    if (focoAntesLightbox && typeof focoAntesLightbox.focus === "function") focoAntesLightbox.focus();
  }

  function configurarGaleria() {
    var chips = document.querySelectorAll("#filtros-galeria [data-galeria-filtro]");
    var grid = document.getElementById("galeria-grid");
    var lightbox = document.getElementById("lightbox");
    if (!grid) return;

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        filtroGaleria = chip.getAttribute("data-galeria-filtro");
        chips.forEach(function (otro) {
          var activo = otro === chip;
          otro.classList.toggle("activo", activo);
          otro.setAttribute("aria-pressed", activo ? "true" : "false");
        });
        renderGaleria();
      });
    });

    grid.addEventListener("click", function (evento) {
      var boton = evento.target.closest(".galeria-item");
      if (!boton) return;
      abrirLightbox(Number(boton.getAttribute("data-indice")), boton);
    });

    if (lightbox) {
      lightbox.querySelectorAll("[data-cerrar]").forEach(function (elemento) {
        elemento.addEventListener("click", cerrarLightbox);
      });
      var anterior = document.getElementById("lightbox-anterior");
      var siguiente = document.getElementById("lightbox-siguiente");
      if (anterior) anterior.addEventListener("click", function () {
        indiceFoto = (indiceFoto - 1 + fotosVisibles.length) % fotosVisibles.length;
        actualizarLightbox();
      });
      if (siguiente) siguiente.addEventListener("click", function () {
        indiceFoto = (indiceFoto + 1) % fotosVisibles.length;
        actualizarLightbox();
      });
      document.addEventListener("keydown", function (evento) {
        if (lightbox.hidden) return;
        if (evento.key === "Escape") { evento.preventDefault(); cerrarLightbox(); }
        else if (evento.key === "ArrowLeft") {
          evento.preventDefault();
          indiceFoto = (indiceFoto - 1 + fotosVisibles.length) % fotosVisibles.length;
          actualizarLightbox();
        } else if (evento.key === "ArrowRight") {
          evento.preventDefault();
          indiceFoto = (indiceFoto + 1) % fotosVisibles.length;
          actualizarLightbox();
        } else if (evento.key === "Tab") {
          var enfocables = Array.prototype.slice.call(lightbox.querySelectorAll("button"));
          if (!enfocables.length) return;
          var primero = enfocables[0];
          var ultimo = enfocables[enfocables.length - 1];
          if (evento.shiftKey && document.activeElement === primero) {
            evento.preventDefault();
            ultimo.focus();
          } else if (!evento.shiftKey && document.activeElement === ultimo) {
            evento.preventDefault();
            primero.focus();
          }
        }
      });
    }
  }

  /* ---------------------------------------------------------
     Formularios: utilidades y contacto
     --------------------------------------------------------- */
  function validarCampo(campo, claveError) {
    var caja = document.getElementById(campo.id + "-error");
    if (claveError) {
      campo.setAttribute("aria-invalid", "true");
      if (caja) caja.textContent = t(claveError) || "Revisá este campo.";
      return false;
    }
    campo.removeAttribute("aria-invalid");
    if (caja) caja.textContent = "";
    return true;
  }

  function limpiarError(campo) {
    campo.removeAttribute("aria-invalid");
    var caja = document.getElementById(campo.id + "-error");
    if (caja) caja.textContent = "";
  }

  function configurarContacto() {
    var form = document.getElementById("form-contacto");
    if (!form) return;
    var exito = document.getElementById("exito-contacto");
    var textoExito = document.getElementById("exito-contacto-texto");

    form.querySelectorAll("input, select, textarea").forEach(function (campo) {
      campo.addEventListener("input", function () { limpiarError(campo); });
      campo.addEventListener("change", function () { limpiarError(campo); });
    });

    form.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var nombre = document.getElementById("contacto-nombre");
      var correo = document.getElementById("contacto-correo");
      var telefono = document.getElementById("contacto-telefono");
      var asunto = document.getElementById("contacto-asunto");
      var mensaje = document.getElementById("contacto-mensaje");
      var valido = true;

      valido = validarCampo(nombre, nombre.value.trim().length >= 2 ? null : "form.error.nombre") && valido;
      valido = validarCampo(correo, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.value.trim()) ? null : "form.error.correo") && valido;
      if (telefono.value.trim() !== "") {
        valido = validarCampo(telefono, telefono.value.replace(/\D/g, "").length >= 8 ? null : "form.error.telefono") && valido;
      } else {
        limpiarError(telefono);
      }
      valido = validarCampo(asunto, asunto.value !== "" ? null : "form.error.asunto") && valido;
      valido = validarCampo(mensaje, mensaje.value.trim().length >= 10 ? null : "form.error.mensaje") && valido;

      if (!valido) {
        var primero = form.querySelector('[aria-invalid="true"]');
        if (primero) primero.focus();
        return;
      }

      textoExito.textContent = t("contacto.exito.texto", {
        nombre: nombre.value.trim().split(" ")[0],
        correo: correo.value.trim()
      }) || "";
      contactoConfirmado = {
        nombre: nombre.value.trim().split(" ")[0],
        correo: correo.value.trim()
      };
      form.hidden = true;
      exito.hidden = false;
      exito.focus();
    });

    var reiniciar = document.getElementById("reiniciar-contacto");
    if (reiniciar) reiniciar.addEventListener("click", function () {
      form.reset();
      contactoConfirmado = null;
      form.querySelectorAll(".campo-error").forEach(function (caja) { caja.textContent = ""; });
      form.querySelectorAll("[aria-invalid]").forEach(function (campo) { campo.removeAttribute("aria-invalid"); });
      exito.hidden = true;
      form.hidden = false;
      document.getElementById("contacto-nombre").focus();
    });
  }

  /* ---------------------------------------------------------
     Acciones globales de "agregar al carrito"
     --------------------------------------------------------- */
  document.addEventListener("click", function (evento) {
    var boton = evento.target.closest("[data-agregar]");
    if (!boton) return;
    agregarAlCarrito(boton.getAttribute("data-agregar"), 1);
  });

  /* ---------------------------------------------------------
     Render según la página y cambio de idioma
     --------------------------------------------------------- */
  function renderPagina() {
    switch (PAGINA) {
      case "index": renderDestacados(); break;
      case "tienda": renderCatalogo(); break;
      case "producto": renderProducto(); break;
      case "carrito": renderCarritoPagina(); break;
      case "checkout": renderResumenCheckout(); break;
      case "galeria": renderGaleria(); break;
    }
  }

  function actualizarTextosConfirmacion() {
    if (contactoConfirmado) {
      var textoContacto = document.getElementById("exito-contacto-texto");
      if (textoContacto && !document.getElementById("exito-contacto").hidden) {
        textoContacto.textContent = t("contacto.exito.texto", contactoConfirmado) || "";
      }
    }
    if (pedidoDatos) {
      var textoPedido = document.getElementById("checkout-exito-texto");
      var exitoPedido = document.getElementById("exito-checkout");
      if (textoPedido && exitoPedido && !exitoPedido.hidden) {
        textoPedido.textContent = t("checkout.exito.texto", pedidoDatos) || "";
      }
    }
  }

  document.addEventListener("idiomaCambiado", function () {
    cerrarLightbox();
    renderPagina();
    actualizarTextosConfirmacion();
  });

  // Inicialización
  if (PAGINA === "tienda") configurarTienda();
  if (PAGINA === "carrito") configurarCarritoPagina();
  if (PAGINA === "checkout") configurarCheckout();
  if (PAGINA === "galeria") configurarGaleria();
  if (PAGINA === "contacto") configurarContacto();
  actualizarContadorCarrito();
  aplicarIdioma(idiomaInicial(), false);
})();
