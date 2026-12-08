/* ============================================================
   Catálogo de pedidos · propuesta
   ------------------------------------------------------------
   PARA PERSONALIZAR, editá solamente el bloque CONFIG y la lista
   PRODUCTOS que están justo abajo. Todo lo demás funciona solo.
   ============================================================ */

"use strict";

/* ------------------------------------------------------------
1. Datos del emprendimiento
   ------------------------------------------------------------ */

const CONFIG = {
  // Nombre del negocio (aparece en el encabezado, el pie y el pedido)
  negocio: "Nombre del emprendimiento",

  // Número de WhatsApp con código de país, solo números.
  // Guatemala = 502. Ejemplo: "50255555555".
  // Mientras esté vacío, el pedido se copia al portapapeles.
  whatsapp: "",

  // Precio de la entrega a domicilio, en quetzales
  costoEntrega: 25,

  // Desde este monto, la entrega a domicilio sale gratis
  entregaGratisDesde: 300
};

/* ------------------------------------------------------------
2. Productos
   ------------------------------------------------------------
   categoria: Peluches | Belleza | Cocina | Tecnología | Hogar
   etiqueta:  opcional ("Más pedido", "Nuevo", "Pocas unidades")
   emoji:     acepta un emoji o una URL / ruta de imagen
   ------------------------------------------------------------ */

const PRODUCTOS = [
  {
    id: "peluche-oso",
    nombre: "Peluche osito 35 cm",
    categoria: "Peluches",
    precio: 95,
    descripcion: "Suave, hipoalergénico, en varios colores.",
    emoji: "https://beary-bears.com/wp-content/uploads/2025/01/teddy-beary-bears-1.webp",
    etiqueta: "Más pedido"
  },
  {
    id: "peluche-conejo",
    nombre: "Peluche conejito 25 cm",
    categoria: "Peluches",
    precio: 75,
    descripcion: "Ideal para regalo o decoración de cuarto.",
    emoji: "https://vermontteddybear.com/cdn/shop/files/vtb-21961-15-15buddybunny-kbkf15013_det2_20181121_1014.jpg?v=1776287731&width=1445"
  },
  {
    id: "peluche-capibara",
    nombre: "Peluche capibara",
    categoria: "Peluches",
    precio: 120,
    descripcion: "El favorito del momento, tamaño mediano.",
    emoji: "https://image.smythstoys.com/zoom/255883.webp",
    etiqueta: "Nuevo"
  },
  {
    id: "peluche-personalizado",
    nombre: "Peluche personalizado",
    categoria: "Peluches",
    precio: 150,
    descripcion: "Con nombre bordado o foto impresa.",
    emoji: "https://www.mamasandpapas.com/cdn/shop/files/mamas-papas-gift-boxes-babyplay-soft-toy-gift-box-1259465544.jpg?v=1790672620"
  },

  {
    id: "plancha-ceramica",
    nombre: "Plancha para cabello de cerámica",
    categoria: "Belleza",
    precio: 185,
    descripcion: "Placas flotantes, calor regulable hasta 230 °C.",
    emoji: "https://www.paulmitchell.com/cdn/shop/files/NeuroSmoothPlus-1-1.jpg?v=1751179066&width=1199",
    etiqueta: "Más pedido"
  },
  {
    id: "secadora",
    nombre: "Secadora de cabello 1800 W",
    categoria: "Belleza",
    precio: 240,
    descripcion: "Dos velocidades y tres niveles de temperatura.",
    emoji: "https://wavytalk.com/cdn/shop/files/5917BDC-I_Blown_Away_Ionic_Hair_Dryer_Rose_Gold_1_1000.png?v=1770108412&width=750"
  },
  {
    id: "rizador",
    nombre: "Rizador automático",
    categoria: "Belleza",
    precio: 210,
    descripcion: "Rizos definidos sin quemar el cabello.",
    emoji: "https://www.gamaprofessional.us/wp-content/uploads/2024/10/108.jpg"
  },
  {
    id: "espejo-led",
    nombre: "Espejo de maquillaje con LED",
    categoria: "Belleza",
    precio: 165,
    descripcion: "Luz fría y cálida, con base ajustable.",
    emoji: "https://i5.walmartimages.com/asr/378c455b-95ad-41d7-881b-f1663ab2f3a3.867737943b43fab2861d3b87005309a7.png?odnHeight=768&odnWidth=768&odnBg=FFFFFF"
  },

  {
    id: "cafetera-goteo",
    nombre: "Cafetera de goteo 12 tazas",
    categoria: "Cocina",
    precio: 275,
    descripcion: "Jarra de vidrio, filtro permanente y apagado automático.",
    emoji: "https://assets.wsimgs.com/wsimgs/rk/images/dp/wcm/202643/0006/img63c.jpg",
    etiqueta: "Más pedido"
  },
  {
    id: "cafetera-espresso",
    nombre: "Cafetera espresso manual",
    categoria: "Cocina",
    precio: 340,
    descripcion: "Para espresso y capuchino en casa.",
    emoji: "https://assets.wsimgs.com/wsimgs/ab/images/dp/wcm/202638/0212/img2o.jpg"
  },
  {
    id: "termo-1l",
    nombre: "Termo de acero 1 litro",
    categoria: "Cocina",
    precio: 135,
    descripcion: "Mantiene frío o caliente hasta 12 horas.",
    emoji: "https://thermos.com/cdn/shop/products/IS2102MS_ICON_40oz_HotBev_MatteSS_PRES_PDP.jpg?v=1674156309&width=1080"
  },
  {
    id: "termo-500",
    nombre: "Termo pequeño 500 ml",
    categoria: "Cocina",
    precio: 95,
    descripcion: "Cabe en la mochila, tapa antiderrame.",
    emoji: "https://www.whiteteak.com/media/catalog/product/d/c/dc48-10048_3_.jpg"
  },
  {
    id: "licuadora",
    nombre: "Licuadora personal",
    categoria: "Cocina",
    precio: 210,
    descripcion: "Vaso portátil para smoothies y batidos.",
    emoji: "https://beautifulbydrew.com/cdn/shop/files/19484_BTFL_PortableToGoBlender_Porcini_12_1800x1800.jpg?v=1710965796"
  },
  {
    id: "tazas",
    nombre: "Set de 4 tazas de cerámica",
    categoria: "Cocina",
    precio: 110,
    descripcion: "Diseño minimalista, aptas para microondas.",
    emoji: "https://img.pacifiko.com/PROD/resize/1/1000x1000/MmY2OThhOG_2.jpg"
  },

  {
    id: "reloj",
    nombre: "Reloj inteligente",
    categoria: "Tecnología",
    precio: 320,
    descripcion: "Notificaciones, pasos, ritmo cardíaco y batería de 7 días.",
    emoji: "https://garminguatemala.com/wp-content/uploads/2026/03/82715-Sporty.webp",
    etiqueta: "Más pedido"
  },
  {
    id: "audifonos",
    nombre: "Audífonos inalámbricos",
    categoria: "Tecnología",
    precio: 165,
    descripcion: "Bluetooth 5.3, estuche de carga y micrófono.",
    emoji: "https://i5.walmartimages.com/seo/Wireless-Earbuds-Bluetooth-Headphone-60H-Deep-Bass-Loud-Sound-4-Mic-Clear-Call-Ear-Buds-Noise-Cancelling-IP7-in-Ear-Headphones-Wireless-Charging-Case_2dbbb49c-46eb-450c-8839-6b3a587dfb44.b3d2f3daad24d4c8245ff5f43d5d3110.jpeg?odnHeight=768&odnWidth=768&odnBg=FFFFFF"
  },
  {
    id: "parlante",
    nombre: "Parlante Bluetooth portátil",
    categoria: "Tecnología",
    precio: 190,
    descripcion: "Resistente al agua, hasta 8 horas de música.",
    emoji: "https://cdn.shopify.com/s/files/1/0516/3761/6830/files/main-image-composed_1.png?v=1784198663"
  },
  {
    id: "powerbank",
    nombre: "Power bank 10.000 mAh",
    categoria: "Tecnología",
    precio: 140,
    descripcion: "Carga dos dispositivos a la vez, entrada USB-C.",
    emoji: "https://i5.walmartimages.com/seo/20000-mAh-Portable-Charger-Power-Bank-Dual-USB-Battery-Pack-for-iPhone-iPad-Galaxy-Android-Pixel-and-Tablet-Black_c01c4471-00f5-4b3f-90f6-c150e8a26d25.5b7f8365592d758bda90de260ddf7dbd.jpeg"
  },
  {
    id: "lampara",
    nombre: "Lámpara LED de escritorio",
    categoria: "Tecnología",
    precio: 125,
    descripcion: "Tres tonos de luz y brazo ajustable.",
    emoji: "https://oakywood.shop/cdn/shop/files/archivedeskorganizerwithcompartmentsoak3.jpg?height=1920&v=1776577640"
  },

  {
    id: "organizador",
    nombre: "Organizador de escritorio",
    categoria: "Hogar",
    precio: 85,
    descripcion: "Varios compartimentos para lápices y documentos.",
    emoji: "https://i.etsystatic.com/36710056/r/il/ecbd8e/4741981928/il_1080xN.4741981928_d9pj.jpg"
  },
  {
    id: "toallas",
    nombre: "Set de 3 toallas",
    categoria: "Hogar",
    precio: 155,
    descripcion: "Algodón suave, varios colores disponibles.",
    emoji: "https://cdn.shopify.com/s/files/1/2114/3697/files/3_Clay_Completenantucketbathbundle.jpg?v=1736810861"
  },
  {
    id: "botella",
    nombre: "Botella térmica deportiva",
    categoria: "Hogar",
    precio: 115,
    descripcion: "750 ml, libre de BPA, tapa con asa.",
    emoji: "https://www.purastainless.com/cdn/shop/files/22oz_Insulated_Sport_Bottle_Mint_1200x.png?v=1789661279"
  },
  {
    id: "neceser",
    nombre: "Neceser de viaje",
    categoria: "Hogar",
    precio: 90,
    descripcion: "Impermeable, con división interna y gancho.",
    emoji: "https://sidebysidegear.com/cdn/shop/files/Slim_Toiletry_Bag_for_Travel_Flat_Hanging_Dopp_Kit_for_Men_TSA-Approved_Shaving_Organizer_with_Leak-Proof_Detachable_Pouches_Waterproof_Compact_cdb74387-39a9-4b35-9284-5107d39983d8.png?v=1779605234",
    etiqueta: "Nuevo"
  }
];

/* ------------------------------------------------------------
3. Utilidades
   ------------------------------------------------------------ */

const CLAVE_GUARDADO = "propuestas-pedido-v1";

const $ = (selector) => document.querySelector(selector);

const formato = (valor) =>
  "Q" + Number(valor).toLocaleString("es-GT", { maximumFractionDigits: 0 });

const normalizar = (texto) =>
  String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[caracter]));

const productoPorId = (id) => PRODUCTOS.find((p) => p.id === id);

const renderizarFigura = (valor, alt = "") => {
  const limpio = String(valor || "").trim();
  const esImagen = /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i.test(limpio);

  if (esImagen) {
    return `<img src="${escapar(limpio)}" alt="${escapar(alt)}" loading="lazy" style="width:100%; height:100%; object-fit:cover; display:block;">`;
  }

  return `<span>${escapar(limpio)}</span>`;
};

/* ------------------------------------------------------------
4. Estado
   ------------------------------------------------------------ */

let carrito = {};
let categoriaActiva = "Todos";
let textoBusqueda = "";

const elementos = {
  rejilla: $("#rejilla"),
  chips: $("#chips"),
  buscar: $("#buscar"),
  resultado: $("#resultado"),
  sinResultados: $("#sinResultados"),
  btnLimpiar: $("#btnLimpiar"),

  contador: $("#contadorCarrito"),
  estadoCarrito: $("#estadoCarrito"),

  panel: $("#panelCarrito"),
  fondo: $("#fondo"),
  btnCarrito: $("#btnCarrito"),
  btnCerrar: $("#btnCerrar"),
  btnVerProductos: $("#btnVerProductos"),

  carritoVacio: $("#carritoVacio"),
  contenidoPedido: $("#contenidoPedido"),
  itemsCarrito: $("#itemsCarrito"),
  panelPie: $("#panelPie"),

  subtotal: $("#subtotal"),
  envio: $("#envio"),
  total: $("#total"),
  textoEnvio: $("#textoEnvio"),

  nombre: $("#nombre"),
  telefono: $("#telefono"),
  nota: $("#nota"),

  btnPedido: $("#btnPedido"),
  aviso: $("#aviso")
};

/* ------------------------------------------------------------
5. Guardado local
   ------------------------------------------------------------ */

function cargarCarrito() {
  try {
    const guardado = localStorage.getItem(CLAVE_GUARDADO);
    if (!guardado) return;
    const datos = JSON.parse(guardado);
    if (!datos || typeof datos !== "object") return;

    carrito = {};
    for (const [id, cantidad] of Object.entries(datos)) {
      const numero = Number(cantidad);
      if (productoPorId(id) && Number.isFinite(numero) && numero > 0) {
        carrito[id] = Math.min(Math.floor(numero), 99);
      }
    }
  } catch (error) {
    carrito = {};
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(carrito));
  } catch (error) {
    /* Si el navegador bloquea el almacenamiento, seguimos sin guardar. */
  }
}

/* ------------------------------------------------------------
6. Catálogo
   ------------------------------------------------------------ */

function categorias() {
  return ["Todos", ...new Set(PRODUCTOS.map((p) => p.categoria))];
}

function pintarChips() {
  elementos.chips.innerHTML = categorias()
    .map(
      (categoria) => `
        <button class="chip" type="button" data-categoria="${escapar(categoria)}"
                aria-pressed="${categoria === categoriaActiva}">
          ${escapar(categoria)}
        </button>
      `
    )
    .join("");
}

function productosFiltrados() {
  const busqueda = normalizar(textoBusqueda);

  return PRODUCTOS.filter((producto) => {
    const coincideCategoria =
      categoriaActiva === "Todos" || producto.categoria === categoriaActiva;

    if (!coincideCategoria) return false;
    if (!busqueda) return true;

    const texto = normalizar(
      `${producto.nombre} ${producto.descripcion} ${producto.categoria}`
    );
    return texto.includes(busqueda);
  });
}

function pintarProductos() {
  const lista = productosFiltrados();

  elementos.rejilla.innerHTML = lista
    .map((producto) => {
      const enCarrito = carrito[producto.id] || 0;
      const etiqueta = producto.etiqueta
        ? `<span class="etiqueta-producto" data-tipo="${
            producto.etiqueta.toLowerCase() === "nuevo" ? "nuevo" : "normal"
          }">${escapar(producto.etiqueta)}</span>`
        : "";

      return `
        <article class="tarjeta">
          <div class="tarjeta-figura" data-cat="${escapar(producto.categoria)}" aria-hidden="true">
            ${etiqueta}
            ${renderizarFigura(producto.emoji, producto.nombre)}
          </div>

          <div class="tarjeta-cuerpo">
            <span class="tarjeta-cat">${escapar(producto.categoria)}</span>
            <h3 class="tarjeta-nombre">${escapar(producto.nombre)}</h3>
            <p class="tarjeta-desc">${escapar(producto.descripcion)}</p>

            <div class="tarjeta-pie">
              <p class="precio">
                ${formato(producto.precio)}
                <small>cada uno</small>
              </p>

              <button class="btn-agregar" type="button"
                      data-agregar="${producto.id}"
                      data-en-carrito="${enCarrito > 0}"
                      aria-label="Agregar ${escapar(producto.nombre)} al pedido">
                ${enCarrito > 0 ? "Agregar otro" : "Agregar"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  const hayResultados = lista.length > 0;
  elementos.rejilla.hidden = !hayResultados;
  elementos.sinResultados.hidden = hayResultados;

  let mensaje;
  if (!hayResultados) {
    mensaje = "";
  } else if (categoriaActiva === "Todos" && !textoBusqueda) {
    mensaje = `${lista.length} productos disponibles`;
  } else if (textoBusqueda) {
    mensaje = `${lista.length} ${
      lista.length === 1 ? "producto encontrado" : "productos encontrados"
    } para “${textoBusqueda}”`;
  } else {
    mensaje = `${lista.length} ${
      lista.length === 1 ? "producto" : "productos"
    } en ${categoriaActiva}`;
  }
  elementos.resultado.textContent = mensaje;
}

/* ------------------------------------------------------------
7. Carrito
   ------------------------------------------------------------ */

function unidadesEnCarrito() {
  return Object.values(carrito).reduce((suma, cantidad) => suma + cantidad, 0);
}

function subtotalCarrito() {
  return Object.entries(carrito).reduce((suma, [id, cantidad]) => {
    const producto = productoPorId(id);
    return producto ? suma + producto.precio * cantidad : suma;
  }, 0);
}

function tipoEntrega() {
  const seleccionado = document.querySelector('input[name="entrega"]:checked');
  return seleccionado ? seleccionado.value : "retiro";
}

function costoEnvio() {
  if (tipoEntrega() === "retiro") return 0;
  const subtotal = subtotalCarrito();
  if (subtotal === 0) return 0;
  return subtotal >= CONFIG.entregaGratisDesde ? 0 : CONFIG.costoEntrega;
}

function totalCarrito() {
  return subtotalCarrito() + costoEnvio();
}

function actualizarContador() {
  const unidades = unidadesEnCarrito();
  elementos.contador.textContent = String(unidades);
  elementos.contador.dataset.vacio = unidades === 0 ? "true" : "false";
  elementos.estadoCarrito.textContent =
    unidades === 0
      ? "El carrito está vacío"
      : `${unidades} ${unidades === 1 ? "producto" : "productos"} en el pedido`;
}

function pintarCarrito() {
  const ids = Object.keys(carrito).filter((id) => carrito[id] > 0);
  const hayProductos = ids.length > 0;

  elementos.carritoVacio.hidden = hayProductos;
  elementos.contenidoPedido.hidden = !hayProductos;
  elementos.panelPie.hidden = !hayProductos;

  if (!hayProductos) {
    actualizarContador();
    actualizarTotales();
    return;
  }

  elementos.itemsCarrito.innerHTML = ids
    .map((id) => {
      const producto = productoPorId(id);
      const cantidad = carrito[id];

      return `
        <li class="item">
          <div class="item-figura" aria-hidden="true">${renderizarFigura(producto.emoji, producto.nombre)}</div>

          <div class="item-info">
            <p class="item-nombre">${escapar(producto.nombre)}</p>
            <p class="item-precio">
              ${
                cantidad === 1
                  ? formato(producto.precio)
                  : `${formato(producto.precio)} c/u · ${formato(
                      producto.precio * cantidad
                    )}`
              }
            </p>
          </div>

          <div class="item-acciones">
            <div class="cantidad">
              <button type="button" data-menos="${id}"
                      aria-label="Quitar una unidad de ${escapar(producto.nombre)}">−</button>
              <span aria-live="polite">${cantidad}</span>
              <button type="button" data-mas="${id}"
                      aria-label="Agregar una unidad de ${escapar(producto.nombre)}">+</button>
            </div>

            <button class="btn-quitar" type="button" data-quitar="${id}">
              Quitar
            </button>
          </div>
        </li>
      `;
    })
    .join("");

  actualizarContador();
  actualizarTotales();
}

function actualizarTotales() {
  const subtotal = subtotalCarrito();
  const envio = costoEnvio();
  const total = subtotal + envio;

  elementos.subtotal.textContent = formato(subtotal);
  elementos.envio.textContent = envio === 0 ? "Gratis" : formato(envio);
  elementos.total.textContent = formato(total);

  const texto = elementos.textoEnvio;
  if (texto) {
    texto.textContent =
      subtotal >= CONFIG.entregaGratisDesde
        ? "Gratis en pedidos desde " + formato(CONFIG.entregaGratisDesde)
        : formato(CONFIG.costoEntrega) + " · en el área metropolitana";
  }
}

function agregar(id, cantidad = 1) {
  if (!productoPorId(id)) return;

  carrito[id] = Math.min((carrito[id] || 0) + cantidad, 99);
  guardarCarrito();
  pintarCarrito();
  pintarProductos();

  const producto = productoPorId(id);
  mostrarAviso(`${producto.nombre} agregado al pedido`);
}

function cambiarCantidad(id, delta) {
  if (!carrito[id]) return;

  carrito[id] += delta;

  if (carrito[id] <= 0) {
    delete carrito[id];
  } else {
    carrito[id] = Math.min(carrito[id], 99);
  }

  guardarCarrito();
  pintarCarrito();
  pintarProductos();
}

function quitar(id) {
  delete carrito[id];
  guardarCarrito();
  pintarCarrito();
  pintarProductos();
  mostrarAviso("Producto quitado del pedido");
}

/* ------------------------------------------------------------
8. Panel del carrito
   ------------------------------------------------------------ */

let ultimoFoco = null;

function abrirCarrito() {
  ultimoFoco = document.activeElement;
  elementos.panel.classList.add("abierto");
  elementos.fondo.classList.add("abierto");
  elementos.panel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  const primerFoco = elementos.panel.querySelector(
    "button, input, textarea, a[href]"
  );
  if (primerFoco) primerFoco.focus();
}

function cerrarCarrito() {
  elementos.panel.classList.remove("abierto");
  elementos.fondo.classList.remove("abierto");
  elementos.panel.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  if (ultimoFoco && typeof ultimoFoco.focus === "function") {
    ultimoFoco.focus();
  }
}

function mantenerFoco(evento) {
  if (evento.key !== "Tab") return;

  const enfocables = elementos.panel.querySelectorAll(
    'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href]'
  );
  if (enfocables.length === 0) return;

  const primero = enfocables[0];
  const ultimo = enfocables[enfocables.length - 1];

  if (evento.shiftKey && document.activeElement === primero) {
    evento.preventDefault();
    ultimo.focus();
  } else if (!evento.shiftKey && document.activeElement === ultimo) {
    evento.preventDefault();
    primero.focus();
  }
}

/* ------------------------------------------------------------
9. Aviso flotante
   ------------------------------------------------------------ */

let temporizadorAviso = null;

function mostrarAviso(mensaje) {
  elementos.aviso.textContent = mensaje;
  elementos.aviso.classList.add("visible");

  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => {
    elementos.aviso.classList.remove("visible");
  }, 2400);
}

/* ------------------------------------------------------------
10. Pedido por WhatsApp
   ------------------------------------------------------------ */

function construirMensaje() {
  const ids = Object.keys(carrito).filter((id) => carrito[id] > 0);
  const lineas = [];

  lineas.push(`*Pedido — ${CONFIG.negocio}*`);
  lineas.push("");

  ids.forEach((id, indice) => {
    const producto = productoPorId(id);
    const cantidad = carrito[id];
    lineas.push(
      `${indice + 1}. ${cantidad} × ${producto.nombre} — ${formato(
        producto.precio * cantidad
      )}`
    );
  });

  lineas.push("");
  lineas.push(`Subtotal: ${formato(subtotalCarrito())}`);
  lineas.push(
    `Entrega: ${
      tipoEntrega() === "retiro"
        ? "Retiro (sin costo)"
        : costoEnvio() === 0
        ? "A domicilio (gratis)"
        : "A domicilio (" + formato(costoEnvio()) + ")"
    }`
  );
  lineas.push(`*Total: ${formato(totalCarrito())}*`);
  lineas.push("");
  lineas.push(`Nombre: ${elementos.nombre.value.trim() || "(sin indicar)"}`);
  lineas.push(`Teléfono: ${elementos.telefono.value.trim() || "(sin indicar)"}`);

  const nota = elementos.nota.value.trim();
  if (nota) lineas.push(`Nota: ${nota}`);

  return lineas.join("\n");
}

function marcarError(campo, mensaje) {
  campo.setAttribute("aria-invalid", "true");
  campo.focus();

  let error = campo.parentElement.querySelector(".error-campo");
  if (!error) {
    error = document.createElement("span");
    error.className = "error-campo";
    campo.parentElement.appendChild(error);
  }
  error.textContent = mensaje;
}

function limpiarErrores() {
  document.querySelectorAll('[aria-invalid="true"]').forEach((campo) => {
    campo.removeAttribute("aria-invalid");
  });
  document.querySelectorAll(".error-campo").forEach((error) => error.remove());
}

function validarPedido() {
  limpiarErrores();
  let valido = true;

  const nombre = elementos.nombre.value.trim();
  if (nombre.length < 2) {
    marcarError(elementos.nombre, "Escribí tu nombre para el pedido.");
    valido = false;
  }

  const telefono = elementos.telefono.value.replace(/\D/g, "");
  if (tipoEntrega() === "domicilio" && telefono.length < 8) {
    marcarError(
      elementos.telefono,
      "Para entrega a domicilio necesitamos tu teléfono."
    );
    valido = false;
  }

  return valido;
}

function copiarTexto(texto) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(texto);
  }

  return new Promise((resolver, rechazar) => {
    try {
      const area = document.createElement("textarea");
      area.value = texto;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      resolver();
    } catch (error) {
      rechazar(error);
    }
  });
}

function enviarPedido() {
  if (unidadesEnCarrito() === 0) {
    mostrarAviso("Agregá al menos un producto al pedido.");
    return;
  }

  if (!validarPedido()) return;

  const mensaje = construirMensaje();
  const numero = String(CONFIG.whatsapp || "").replace(/\D/g, "");

  if (numero) {
    window.open(
      `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`,
      "_blank",
      "noopener"
    );
    mostrarAviso("Abriendo WhatsApp con tu pedido…");
    return;
  }

  copiarTexto(mensaje)
    .then(() => {
      mostrarAviso(
        "Número de WhatsApp pendiente: el pedido se copió para enviarlo."
      );
    })
    .catch(() => {
      mostrarAviso("Falta configurar el número de WhatsApp del negocio.");
    });
}

function enlaceWhatsAppGeneral() {
  const numero = String(CONFIG.whatsapp || "").replace(/\D/g, "");
  const texto = `Hola, quiero hacer un pedido a ${CONFIG.negocio}.`;

  if (!numero) {
    mostrarAviso("El número de WhatsApp todavía no está configurado.");
    return;
  }

  window.open(
    `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`,
    "_blank",
    "noopener"
  );
}

/* ------------------------------------------------------------
11. Eventos
   ------------------------------------------------------------ */

function conectarEventos() {
  elementos.chips.addEventListener("click", (evento) => {
    const chip = evento.target.closest("[data-categoria]");
    if (!chip) return;

    categoriaActiva = chip.dataset.categoria;
    pintarChips();
    pintarProductos();
  });

  elementos.buscar.addEventListener("input", (evento) => {
    textoBusqueda = evento.target.value;
    pintarProductos();
  });

  elementos.btnLimpiar.addEventListener("click", () => {
    categoriaActiva = "Todos";
    textoBusqueda = "";
    elementos.buscar.value = "";
    pintarChips();
    pintarProductos();
    elementos.buscar.focus();
  });

  elementos.rejilla.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-agregar]");
    if (!boton) return;
    agregar(boton.dataset.agregar);
  });

  elementos.itemsCarrito.addEventListener("click", (evento) => {
    const mas = evento.target.closest("[data-mas]");
    const menos = evento.target.closest("[data-menos]");
    const quitarBoton = evento.target.closest("[data-quitar]");

    if (mas) cambiarCantidad(mas.dataset.mas, 1);
    if (menos) cambiarCantidad(menos.dataset.menos, -1);
    if (quitarBoton) quitar(quitarBoton.dataset.quitar);
  });

  document.querySelectorAll('input[name="entrega"]').forEach((radio) => {
    radio.addEventListener("change", actualizarTotales);
  });

  elementos.btnCarrito.addEventListener("click", abrirCarrito);
  elementos.btnCerrar.addEventListener("click", cerrarCarrito);
  elementos.fondo.addEventListener("click", cerrarCarrito);

  elementos.btnVerProductos.addEventListener("click", () => {
    cerrarCarrito();
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
  });

  elementos.btnPedido.addEventListener("click", enviarPedido);

  $("#btnWhatsAppGeneral").addEventListener("click", (evento) => {
    evento.preventDefault();
    enlaceWhatsAppGeneral();
  });

  $("#btnWhatsAppPie").addEventListener("click", (evento) => {
    evento.preventDefault();
    enlaceWhatsAppGeneral();
  });

  document.addEventListener("keydown", (evento) => {
    if (elementos.panel.classList.contains("abierto")) {
      if (evento.key === "Escape") {
        cerrarCarrito();
        return;
      }
      mantenerFoco(evento);
    }
  });

  [elementos.nombre, elementos.telefono, elementos.nota].forEach((campo) => {
    campo.addEventListener("input", () => {
      if (campo.getAttribute("aria-invalid") === "true") {
        campo.removeAttribute("aria-invalid");
        const error = campo.parentElement.querySelector(".error-campo");
        if (error) error.remove();
      }
    });
  });
}

/* ------------------------------------------------------------
12. Arranque
   ------------------------------------------------------------ */

function iniciar() {
  document.querySelectorAll("[data-negocio]").forEach((nodo) => {
    nodo.textContent = CONFIG.negocio;
  });

  document.title = `Catálogo de pedidos | ${CONFIG.negocio}`;

  cargarCarrito();
  pintarChips();
  pintarProductos();
  pintarCarrito();
  conectarEventos();
}

document.addEventListener("DOMContentLoaded", iniciar);
