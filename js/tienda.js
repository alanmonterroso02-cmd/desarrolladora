// ============================================================
//  TIENDA.JS - Catálogo de productos con buscador y filtros
//  Taller Nodo
// ============================================================
//
//  Optimizado para conexiones lentas:
//   1. Muestra primero los productos guardados en el celular
//      (caché), así el catálogo aparece al instante.
//   2. Luego consulta Firestore en segundo plano y actualiza.
//
//  Filtros que se aplican en vivo, sobre lo que ya está cargado
//  (no hacen más consultas a Firestore):
//   · Buscador por nombre, categoría o descripción, con
//     sugerencias mientras se escribe.
//   · Categoría (chips).
//   · Precio mínimo y máximo.
//   · Orden: relevancia, precio o nombre.
// ============================================================

import { firebaseConfigurado } from "../firebase/firebase-config.js";

import {
  leerCacheProductos,
  cargarTodosLosProductos
} from "./productos.js";

import { agregarAlCarrito } from "./carrito.js";
import { precio, escapar, aviso } from "./comun.js";

// ------------------------------------------------------------
//  Elementos de la página
// ------------------------------------------------------------

const lista = document.getElementById("listaProductos");
const estado = document.getElementById("estadoCatalogo");

const buscador = document.getElementById("buscador");
const limpiarBusqueda = document.getElementById("limpiarBusqueda");
const cajaSugerencias = document.getElementById("sugerencias");

const chipsCategorias = document.getElementById("chipsCategorias");
const rangosPrecio = document.getElementById("rangosPrecio");
const inputMin = document.getElementById("precioMin");
const inputMax = document.getElementById("precioMax");
const resumen = document.getElementById("resumenResultados");
const selectorOrden = document.getElementById("ordenar");
const btnLimpiar = document.getElementById("limpiarFiltros");

const panelFiltros = document.getElementById("panelFiltros");
const cuerpoFiltros = document.getElementById("cuerpoFiltros");
const toggleFiltros = document.getElementById("toggleFiltros");

// ------------------------------------------------------------
//  Estado
// ------------------------------------------------------------

// Guarda los datos de cada producto para el detalle (modal).
const datos = {};

// Todos los productos cargados (sin filtrar).
let todos = [];

const filtros = {
  texto: "",
  categoria: "",
  min: null,
  max: null,
  orden: "relevancia"
};

// Índice de la sugerencia seleccionada con el teclado.
let indiceSugerencia = -1;

// ------------------------------------------------------------
//  Utilidades de texto
// ------------------------------------------------------------

// Minúsculas y sin tildes, para que "robotica" encuentre "Robótica".
function normalizar(texto) {
  return String(texto == null ? "" : texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function terminosBusqueda() {
  return normalizar(filtros.texto).split(" ").filter(Boolean);
}

// ------------------------------------------------------------
//  ¿Este producto pasa los filtros?
// ------------------------------------------------------------

function coincideTexto(p) {

  const terminos = terminosBusqueda();
  if (!terminos.length) return true;

  const contenido = normalizar(
    [p.nombre, p.categoria, p.descripcion].join(" ")
  );

  return terminos.every((t) => contenido.includes(t));
}

function coincidePrecio(p) {
  const valor = Number(p.precio) || 0;
  if (filtros.min != null && valor < filtros.min) return false;
  if (filtros.max != null && valor > filtros.max) return false;
  return true;
}

function coincideCategoria(p) {
  if (!filtros.categoria) return true;
  return (p.categoria || "Otros") === filtros.categoria;
}

function filtrar() {
  return todos.filter(
    (p) => coincideTexto(p) && coincidePrecio(p) && coincideCategoria(p)
  );
}

function ordenar(items) {

  const copia = [...items];

  if (filtros.orden === "precio-asc") {
    copia.sort((a, b) => (Number(a.precio) || 0) - (Number(b.precio) || 0));
  } else if (filtros.orden === "precio-desc") {
    copia.sort((a, b) => (Number(b.precio) || 0) - (Number(a.precio) || 0));
  } else if (filtros.orden === "nombre") {
    copia.sort((a, b) =>
      String(a.nombre || "").localeCompare(String(b.nombre || ""), "es")
    );
  }

  return copia;
}

// ------------------------------------------------------------
//  Tarjeta de un producto
// ------------------------------------------------------------

function tarjeta(id, p) {

  datos[id] = p;

  const etiquetaPersonalizable = p.personalizable
    ? `<span class="etiqueta">Personalizable</span>`
    : "";

  const imagen = p.imagen
    ? `<img src="${escapar(p.imagen)}"
            alt="${escapar(p.nombre)}"
            loading="lazy" decoding="async"
            width="400" height="400">`
    : `<span class="producto-sin-imagen" aria-hidden="true">🖼️</span>`;

  return `
    <div class="producto" data-id="${escapar(id)}">
      <div class="producto-imagen">
        ${imagen}
        ${etiquetaPersonalizable}
      </div>
      <div class="producto-cuerpo">
        <span class="producto-categoria">${escapar(p.categoria || "Otros")}</span>
        <h3>${escapar(p.nombre)}</h3>
        <p class="producto-desc">${escapar(p.descripcion || "")}</p>
        <div class="producto-pie">
          <strong class="producto-precio">${precio(p.precio)}</strong>
          <button class="btn btn-chico" data-agregar="${escapar(id)}">Agregar</button>
        </div>
      </div>
    </div>
  `;
}

// ------------------------------------------------------------
//  Dibujo de resultados (cuadrícula continua)
// ------------------------------------------------------------

function dibujar(items) {

  if (!todos.length) {
    lista.innerHTML = "";
    estado.innerHTML =
      `<p class="aviso-vacio">Todavía no hay productos publicados.</p>`;
    resumen.textContent = "";
    return;
  }

  estado.innerHTML = "";

  if (!items.length) {
    lista.innerHTML = `
      <div class="sin-resultados">
        <strong>No encontramos productos</strong>
        Prueba con otra palabra o quita algún filtro.
        <br>
        <button type="button" class="btn btn-chico" id="btnSinResultados">
          Limpiar filtros
        </button>
      </div>`;
    const boton = document.getElementById("btnSinResultados");
    if (boton) boton.onclick = limpiarTodo;
    return;
  }

  // Solo mostramos título cuando hay algo que anunciar:
  // una categoría elegida o una búsqueda escrita.
  let titulo = "";

  if (filtros.categoria) {
    titulo = filtros.categoria;
  } else if (terminosBusqueda().length) {
    titulo = `Resultados para «${filtros.texto.trim()}»`;
  }

  lista.innerHTML = `
    ${titulo ? `<h2 class="catalogo-titulo">${escapar(titulo)}</h2>` : ""}
    <div class="productos">${items.map((p) => tarjeta(p.id, p)).join("")}</div>`;
}

// ------------------------------------------------------------
//  Resumen ("12 productos · en «llavero» · hasta Q20")
// ------------------------------------------------------------

function actualizarResumen(cantidad) {

  if (!todos.length) {
    resumen.textContent = "";
    return;
  }

  // El título de arriba ya dice la categoría o la búsqueda,
  // así que aquí solo va la cuenta y el rango de precio.
  const partes = [];

  partes.push(
    cantidad === 1
      ? "<strong>1 producto</strong>"
      : `<strong>${cantidad} productos</strong>`
  );

  if (filtros.min != null && filtros.max != null) {
    partes.push(`entre ${precio(filtros.min)} y ${precio(filtros.max)}`);
  } else if (filtros.min != null) {
    partes.push(`desde ${precio(filtros.min)}`);
  } else if (filtros.max != null) {
    partes.push(`hasta ${precio(filtros.max)}`);
  }

  resumen.innerHTML = partes.join(" ");
}

// ------------------------------------------------------------
//  Chips de categorías (con su cantidad)
// ------------------------------------------------------------

function dibujarChips() {

  if (!chipsCategorias) return;

  // Para la cuenta se toman en cuenta el texto y el precio,
  // pero NO la categoría: así se ve cuántos hay en cada una.
  const base = todos.filter((p) => coincideTexto(p) && coincidePrecio(p));

  const cuentas = new Map();

  base.forEach((p) => {
    const nombre = p.categoria || "Otros";
    cuentas.set(nombre, (cuentas.get(nombre) || 0) + 1);
  });

  const nombres = [...new Set(todos.map((p) => p.categoria || "Otros"))]
    .sort((a, b) => a.localeCompare(b, "es"));

  const chip = (valor, texto, total, activo) => `
    <button type="button" class="chip${activo ? " activo" : ""}"
            data-categoria="${escapar(valor)}"
            aria-pressed="${activo ? "true" : "false"}"
            ${!total && valor && !activo ? "disabled" : ""}>
      ${escapar(texto)}
      <span class="chip-cuenta">${total}</span>
    </button>`;

  chipsCategorias.innerHTML =
    chip("", "Todas", base.length, !filtros.categoria) +
    nombres
      .map((nombre) =>
        chip(nombre, nombre, cuentas.get(nombre) || 0,
             filtros.categoria === nombre)
      )
      .join("");
}

// ------------------------------------------------------------
//  Aplicar todo (filtros + dibujo + resumen)
// ------------------------------------------------------------

function aplicar() {

  const items = ordenar(filtrar());

  dibujar(items);
  actualizarResumen(items.length);
  dibujarChips();

  if (limpiarBusqueda) {
    limpiarBusqueda.hidden = !buscador.value;
  }
}

// ------------------------------------------------------------
//  Sugerencias del buscador
// ------------------------------------------------------------

function construirSugerencias(texto) {

  const q = normalizar(texto);
  if (!q) return { categorias: [], productos: [] };

  const categorias = [...new Set(todos.map((p) => p.categoria || "Otros"))];

  const categoriasCoinciden = categorias
    .filter((c) => normalizar(c).includes(q))
    .sort((a, b) => a.localeCompare(b, "es"))
    .slice(0, 3);

  // Productos cuyo nombre coincide.
  const porNombre = todos.filter((p) => normalizar(p.nombre).includes(q));

  // Y, si la búsqueda cae en una categoría, también sus productos.
  const deCategoria = todos.filter(
    (p) =>
      categoriasCoinciden.includes(p.categoria || "Otros") &&
      !porNombre.includes(p)
  );

  return {
    categorias: categoriasCoinciden,
    productos: [...porNombre, ...deCategoria].slice(0, 6)
  };
}

function dibujarSugerencias(texto) {

  if (!cajaSugerencias) return;

  const q = texto.trim();

  if (!q) {
    cerrarSugerencias();
    return;
  }

  const { categorias, productos } = construirSugerencias(q);

  if (!categorias.length && !productos.length) {
    cajaSugerencias.innerHTML =
      `<p class="sugerencias-vacio">Sin coincidencias para «${escapar(q)}»</p>`;
    cajaSugerencias.hidden = false;
    indiceSugerencia = -1;
    return;
  }

  let html = "";

  categorias.forEach((nombre) => {
    const total = todos.filter((p) => (p.categoria || "Otros") === nombre).length;
    html += `
      <button type="button" class="sugerencia" data-sug-categoria="${escapar(nombre)}">
        <span class="sugerencia-texto">
          <span class="sugerencia-tipo">Categoría</span>
          ${escapar(nombre)}
        </span>
        <span class="sugerencia-precio">${total}</span>
      </button>`;
  });

  productos.forEach((p) => {
    html += `
      <button type="button" class="sugerencia" data-sug-producto="${escapar(p.id)}">
        ${p.imagen
          ? `<img src="${escapar(p.imagen)}" alt="" loading="lazy" decoding="async">`
          : `<span class="sugerencia-foto-vacia"></span>`}
        <span class="sugerencia-texto">
          <span class="sugerencia-tipo">${escapar(p.categoria || "Otros")}</span>
          ${escapar(p.nombre)}
        </span>
        <span class="sugerencia-precio">${precio(p.precio)}</span>
      </button>`;
  });

  cajaSugerencias.innerHTML = html;
  cajaSugerencias.hidden = false;
  indiceSugerencia = -1;
}

function cerrarSugerencias() {
  if (!cajaSugerencias) return;
  cajaSugerencias.hidden = true;
  cajaSugerencias.innerHTML = "";
  indiceSugerencia = -1;
}

function moverSugerencia(paso) {

  if (!cajaSugerencias || cajaSugerencias.hidden) return;

  const opciones = [...cajaSugerencias.querySelectorAll(".sugerencia")];
  if (!opciones.length) return;

  indiceSugerencia += paso;

  if (indiceSugerencia < 0) indiceSugerencia = opciones.length - 1;
  if (indiceSugerencia >= opciones.length) indiceSugerencia = 0;

  opciones.forEach((o, i) => o.classList.toggle("activa", i === indiceSugerencia));
  opciones[indiceSugerencia].scrollIntoView({ block: "nearest" });
}

function usarSugerencia(indice) {

  if (!cajaSugerencias) return;

  const opciones = [...cajaSugerencias.querySelectorAll(".sugerencia")];
  const opcion = opciones[indice];
  if (!opcion) return;

  const categoria = opcion.dataset.sugCategoria;
  const productoId = opcion.dataset.sugProducto;

  if (categoria) {
    filtros.categoria = categoria;
    buscador.value = "";
    filtros.texto = "";
    cerrarSugerencias();
    aplicar();
    return;
  }

  if (productoId) {
    cerrarSugerencias();
    abrirDetalle(productoId);
  }
}

// ------------------------------------------------------------
//  Limpiar filtros
// ------------------------------------------------------------

function limpiarTodo() {

  filtros.texto = "";
  filtros.categoria = "";
  filtros.min = null;
  filtros.max = null;

  buscador.value = "";
  inputMin.value = "";
  inputMax.value = "";
  selectorOrden.value = "relevancia";
  filtros.orden = "relevancia";

  marcarRango(null);
  cerrarSugerencias();
  aplicar();
}

function marcarRango(valor) {

  if (!rangosPrecio) return;

  [...rangosPrecio.querySelectorAll("[data-rango]")].forEach((b) => {
    b.classList.toggle("activo", b.dataset.rango === valor);
  });
}

// ------------------------------------------------------------
//  Detalle (modal ligero)
// ------------------------------------------------------------

function abrirDetalle(id) {

  const p = datos[id];
  if (!p) return;

  const modal = document.getElementById("modal");
  const contenido = document.getElementById("modalContenido");

  contenido.innerHTML = `
    <button class="modal-cerrar" id="modalCerrar" aria-label="Cerrar">&times;</button>
    <img class="modal-imagen" src="${escapar(p.imagen || "")}"
         alt="${escapar(p.nombre)}" loading="lazy" decoding="async">
    <h3>${escapar(p.nombre)}</h3>
    <p class="modal-precio">${precio(p.precio)}</p>
    <p class="modal-desc">${escapar(p.descripcion || "")}</p>
    ${p.personalizable
      ? `<p class="modal-perso">
           <strong>Personalizable:</strong> al agregarlo al carrito vas a
           poder subir una imagen de referencia y describir cómo lo quieres.
           Si llevas varias unidades, puedes personalizar cada una por
           separado.
         </p>`
      : ""}
    <button class="btn btn-ancho" id="modalAgregar">
      Agregar al carrito
    </button>
  `;

  modal.classList.add("abierto");

  document.getElementById("modalCerrar").onclick = cerrarDetalle;

  const boton = document.getElementById("modalAgregar");
  if (boton) {
    boton.onclick = () => {
      agregarAlCarrito(id, p.nombre);
      cerrarDetalle();
    };
  }
}

function cerrarDetalle() {
  document.getElementById("modal").classList.remove("abierto");
}

// ------------------------------------------------------------
//  Eventos
// ------------------------------------------------------------

// --- Buscador ---

buscador.addEventListener("input", () => {
  filtros.texto = buscador.value;
  aplicar();
  dibujarSugerencias(buscador.value);
});

buscador.addEventListener("focus", () => {
  if (buscador.value.trim()) dibujarSugerencias(buscador.value);
});

buscador.addEventListener("keydown", (e) => {

  if (e.key === "ArrowDown") {
    e.preventDefault();
    if (cajaSugerencias.hidden) dibujarSugerencias(buscador.value);
    moverSugerencia(1);
    return;
  }

  if (e.key === "ArrowUp") {
    e.preventDefault();
    moverSugerencia(-1);
    return;
  }

  if (e.key === "Enter") {
    if (!cajaSugerencias.hidden) {
      e.preventDefault();
      // Sin flechas presionadas, Enter toma la primera sugerencia.
      usarSugerencia(indiceSugerencia >= 0 ? indiceSugerencia : 0);
    }
    return;
  }

  if (e.key === "Escape") {
    cerrarSugerencias();
    buscador.blur();
  }
});

cajaSugerencias.addEventListener("click", (e) => {
  const opcion = e.target.closest(".sugerencia");
  if (!opcion) return;
  usarSugerencia([...cajaSugerencias.querySelectorAll(".sugerencia")].indexOf(opcion));
});

limpiarBusqueda.addEventListener("click", () => {
  buscador.value = "";
  filtros.texto = "";
  cerrarSugerencias();
  aplicar();
  buscador.focus();
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".tienda-buscador")) cerrarSugerencias();
});

// --- Precio ---

function leerPrecio(input) {
  if (input.value.trim() === "") return null;
  const n = Number(input.value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function aplicarPrecio() {

  filtros.min = leerPrecio(inputMin);
  filtros.max = leerPrecio(inputMax);

  // Si escriben al revés, se ordenan solos.
  if (filtros.min != null && filtros.max != null && filtros.min > filtros.max) {
    const cambio = filtros.min;
    filtros.min = filtros.max;
    filtros.max = cambio;
    inputMin.value = filtros.min;
    inputMax.value = filtros.max;
  }

  marcarRango(null);
  aplicar();
}

inputMin.addEventListener("input", aplicarPrecio);
inputMax.addEventListener("input", aplicarPrecio);

rangosPrecio.addEventListener("click", (e) => {

  const boton = e.target.closest("[data-rango]");
  if (!boton) return;

  const valor = boton.dataset.rango;

  if (!valor) {
    inputMin.value = "";
    inputMax.value = "";
  } else {
    const [desde, hasta] = valor.split("-");
    inputMin.value = desde === "" ? "" : desde;
    inputMax.value = hasta === "" ? "" : hasta;
  }

  marcarRango(valor);
  aplicarPrecio();
  marcarRango(valor);
});

// --- Categorías ---

chipsCategorias.addEventListener("click", (e) => {

  const chip = e.target.closest("[data-categoria]");
  if (!chip) return;

  const valor = chip.dataset.categoria;

  // Volver a tocar la categoría activa quita el filtro.
  filtros.categoria = filtros.categoria === valor ? "" : valor;
  aplicar();
});

// --- Orden ---

selectorOrden.addEventListener("change", () => {
  filtros.orden = selectorOrden.value;
  aplicar();
});

// --- Limpiar ---

btnLimpiar.addEventListener("click", limpiarTodo);

// --- Panel de filtros (celular) ---

toggleFiltros.addEventListener("click", () => {
  const abierto = cuerpoFiltros.classList.toggle("abierto");
  toggleFiltros.setAttribute("aria-expanded", abierto ? "true" : "false");
});

// ------------------------------------------------------------
//  Clic en tarjetas y botones (delegación de eventos)
// ------------------------------------------------------------

lista.addEventListener("click", (e) => {

  const boton = e.target.closest("[data-agregar]");
  if (boton) {
    e.stopPropagation();
    const p = datos[boton.dataset.agregar];
    agregarAlCarrito(boton.dataset.agregar, p ? p.nombre : "Producto");
    return;
  }

  const tarjetaEl = e.target.closest(".producto");
  if (tarjetaEl) abrirDetalle(tarjetaEl.dataset.id);
});

document.getElementById("modal").addEventListener("click", (e) => {
  if (e.target.id === "modal") cerrarDetalle();
});

// ------------------------------------------------------------
//  Carga desde Firestore
// ------------------------------------------------------------

function usarProductos(productos) {
  todos = productos;
  aplicar();
}

async function cargarDesdeFirestore() {
  const productos = await cargarTodosLosProductos();
  usarProductos(productos);
}

// ------------------------------------------------------------
//  Inicio
// ------------------------------------------------------------

async function iniciar() {

  // 1. Primero lo que ya tengamos guardado (instantáneo)
  const cache = leerCacheProductos();

  if (cache && cache.length) {
    usarProductos(cache);
  } else {
    estado.innerHTML = `<p class="cargando">Cargando productos…</p>`;
  }

  // 2. Si Firebase no está configurado, avisamos.
  if (!firebaseConfigurado) {
    if (!cache || !cache.length) {
      estado.innerHTML = `
        <div class="aviso-vacio">
          <strong>Falta configurar Firebase.</strong><br>
          Abre <code>firebase/firebase-config.js</code> y pega los datos
          de tu proyecto. Revisa <code>GUIA_FIREBASE.md</code>.
        </div>`;
    }
    return;
  }

  // 3. Actualizamos desde Firestore en segundo plano.
  try {
    await cargarDesdeFirestore();
  } catch (error) {
    console.error("Error cargando productos:", error);
    if (!cache || !cache.length) {
      estado.innerHTML = `
        <div class="aviso-vacio">
          No se pudieron cargar los productos.<br>
          Revisa tu conexión a internet.
        </div>`;
    } else {
      aviso("No se pudo actualizar el catálogo. Mostrando lo guardado.", "info");
    }
  }
}

iniciar();
