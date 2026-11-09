// ============================================================
//  DEMO-INVENTARIO.JS - Inventario y ventas (demostración)
//  Taller Nodo
// ============================================================
//
//  Todo pasa en el navegador: no hay servidor, base de datos ni
//  mensajes reales. Al recargar la página, la demo vuelve al inicio.
//
//  Para un negocio real se cambian los productos iniciales y se
//  conecta a una base de datos. El flujo de venta es el mismo.
// ============================================================

(function () {

  "use strict";

  // ----------------------------------------------------------
  //  Datos de ejemplo (Ferretería El Clavo, negocio ficticio)
  // ----------------------------------------------------------

  const productosIniciales = [
    { id: "p1", nombre: "Martillo de carpintero", precioVenta: 85, precioCosto: 55, existencia: 12, stockMinimo: 5 },
    { id: "p2", nombre: "Destornillador Phillips", precioVenta: 35, precioCosto: 20, existencia: 25, stockMinimo: 8 },
    { id: "p3", nombre: "Cinta aislante", precioVenta: 18, precioCosto: 10, existencia: 40, stockMinimo: 15 },
    { id: "p4", nombre: "Llave ajustable 10\"", precioVenta: 120, precioCosto: 80, existencia: 6, stockMinimo: 4 },
    { id: "p5", nombre: "Broca para concreto 6mm", precioVenta: 45, precioCosto: 28, existencia: 3, stockMinimo: 10 },
    { id: "p6", nombre: "Clavos 2 pulgadas (paquete)", precioVenta: 25, precioCosto: 14, existencia: 60, stockMinimo: 20 },
    { id: "p7", nombre: "Pincel de 2 pulgadas", precioVenta: 40, precioCosto: 24, existencia: 18, stockMinimo: 6 },
    { id: "p8", nombre: "Cable eléctrico 12 AWG (metro)", precioVenta: 15, precioCosto: 9, existencia: 100, stockMinimo: 30 }
  ];

  // ----------------------------------------------------------
  //  Estado
  // ----------------------------------------------------------

  let productos = productosIniciales.map(p => ({ ...p }));
  let ventas = []; // { id, hora, productos: [{id, nombre, cantidad, precioVenta, precioCosto}] }

  let modoCaja = false;
  let productoEnEdicion = null;
  let carrito = []; // { id, nombre, cantidad, precioVenta, precioCosto, stock }

  // ----------------------------------------------------------
  //  Elementos
  // ----------------------------------------------------------

  const btnNuevoProducto = document.getElementById("btnNuevoProducto");
  const btnCancelarProducto = document.getElementById("btnCancelarProducto");
  const formProducto = document.getElementById("formProducto");
  const panelProducto = document.getElementById("panelProducto");
  const cuerpoInventario = document.getElementById("cuerpoInventario");
  const vacioInventario = document.getElementById("vacioInventario");

  const panelVentas = document.getElementById("panelVentas");
  const selectProducto = document.getElementById("productoVenta");
  const inputCantidad = document.getElementById("cantidadVenta");
  const disponibilidadEl = document.getElementById("disponibilidad");
  const btnAgregarVenta = document.getElementById("btnAgregarVenta");
  const carritoVenta = document.getElementById("carritoVenta");
  const cuerpoCarrito = document.getElementById("cuerpoCarrito");
  const totalVentaEl = document.getElementById("totalVenta");
  const btnVaciarVenta = document.getElementById("btnVaciarVenta");
  const btnFinalizarVenta = document.getElementById("btnFinalizarVenta");
  const errorVenta = document.getElementById("errorVenta");

  const btnCaja = document.getElementById("btnCaja");
  const panelCaja = document.getElementById("panelCaja");
  const cajaVentas = document.getElementById("cajaVentas");
  const cajaCosto = document.getElementById("cajaCosto");
  const cajaGanancia = document.getElementById("cajaGanancia");
  const cuerpoMovimientos = document.getElementById("cuerpoMovimientos");
  const vacioMovimientos = document.getElementById("vacioMovimientos");
  const btnCerrarCaja = document.getElementById("btnCerrarCaja");

  // Resumen rápido
  const resumenVentas = document.getElementById("resumenVentas");
  const resumenGanancia = document.getElementById("resumenGanancia");
  const resumenProductos = document.getElementById("resumenProductos");
  const resumenStockBajo = document.getElementById("resumenStockBajo");

  // ----------------------------------------------------------
  //  Utilidades
  // ----------------------------------------------------------

  function fmtMoneda(n) {
    return "Q" + n.toFixed(2);
  }

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function ahora() {
    const now = new Date();
    return now.toLocaleTimeString("es-GT", { hour: "2-digit", minute: "2-digit" });
  }

  function stockBajo(p) {
    return p.existencia <= p.stockMinimo;
  }

  // ----------------------------------------------------------
  //  Renderizado general
  // ----------------------------------------------------------

  function renderInventario() {
    cuerpoInventario.innerHTML = "";

    if (!productos.length) {
      vacioInventario.hidden = false;
      return;
    }
    vacioInventario.hidden = true;

    productos.forEach(function (p) {
      const bajo = stockBajo(p);
      const fila = document.createElement("tr");
      fila.innerHTML =
        '<td>' + esc(p.nombre) + '</td>' +
        '<td>' + fmtMoneda(p.precioVenta) + '</td>' +
        '<td>' + fmtMoneda(p.precioCosto) + '</td>' +
        '<td class="' + (bajo ? "alerta" : "") + '">' + p.existencia + '</td>' +
        '<td>' + (bajo ? '<span class="tag-alerta">Stock bajo</span>' : '<span class="tag-ok">OK</span>') + '</td>' +
        '<td class="accion">' +
          '<button class="btn-mini" type="button" aria-label="Editar ' + esc(p.nombre) + '" data-id="' + p.id + '">✏</button>' +
          '<button class="btn-mini btn-eliminar" type="button" aria-label="Eliminar ' + esc(p.nombre) + '" data-id="' + p.id + '">🗑</button>' +
        '</td>';
      cuerpoInventario.appendChild(fila);
    });

    // Eventos de editar / eliminar
    cuerpoInventario.querySelectorAll("button[data-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-id");
        const producto = productos.find(p => p.id === id);

        if (btn.classList.contains("btn-eliminar")) {
          if (confirm("¿Eliminar '" + producto.nombre + "' del inventario?")) {
            productos = productos.filter(p => p.id !== id);
            renderInventario();
            actualizarResumen();
            actualizarSelect();
            renderCaja();
          }
        } else {
          abrirEdicionProducto(producto);
        }
      });
    });
  }

  function tagAlertaHTML(bajo) {
    return bajo
      ? '<span class="tag-alerta">Stock bajo</span>'
      : '<span class="tag-ok">OK</span>';
  }

  function actualizarResumen() {
    const totalVentas = ventas.reduce((s, v) => s + v.total, 0);
    const totalCosto = ventas.reduce((s, v) => s + v.costo, 0);
    const ganancia = totalVentas - totalCosto;

    resumenVentas.textContent = fmtMoneda(totalVentas);
    resumenGanancia.textContent = fmtMoneda(ganancia);
    resumenProductos.textContent = productos.length;
    resumenStockBajo.textContent = productos.filter(stockBajo).length;
    resumenStockBajo.parentElement.classList.toggle("alerta", resumenStockBajo.textContent !== "0");

    cajaVentas.textContent = fmtMoneda(totalVentas);
    cajaCosto.textContent = fmtMoneda(totalCosto);
    cajaGanancia.textContent = fmtMoneda(ganancia);
  }

  function renderCaja() {
    if (!cuerpoMovimientos) return;

    cuerpoMovimientos.innerHTML = "";

    if (!ventas.length) {
      vacioMovimientos.hidden = false;
      return;
    }
    vacioMovimientos.hidden = true;

    ventas.slice().reverse().forEach(function (v) {
      const fila = document.createElement("tr");
      fila.innerHTML =
        '<td>' + v.hora + '</td>' +
        '<td>Venta</td>' +
        '<td>' + esc(v.productos[0].nombre) + (v.productos.length > 1 ? " y +" + (v.productos.length - 1) : "") + '</td>' +
        '<td>' + v.productos.reduce((s, p) => s + p.cantidad, 0) + '</td>' +
        '<td>' + fmtMoneda(v.total) + '</td>';
      cuerpoMovimientos.appendChild(fila);
    });
  }

  function actualizarSelect() {
    selectProducto.innerHTML = '<option value="">Elegí un producto...</option>';
    productos.forEach(function (p) {
      const option = document.createElement("option");
      option.value = p.id;
      option.textContent = p.nombre + " (" + fmtMoneda(p.precioVenta) + ") - Stock: " + p.existencia;
      option.disabled = p.existencia <= 0;
      selectProducto.appendChild(option);
    });
  }

  function actualizarCarrito() {
    cuerpoCarrito.innerHTML = "";
    let total = 0;

    carrito.forEach(function (item, index) {
      const subtotal = item.precioVenta * item.cantidad;
      total += subtotal;

      const fila = document.createElement("tr");
      fila.innerHTML =
        '<td>' + esc(item.nombre) + '</td>' +
        '<td>' + item.cantidad + '</td>' +
        '<td>' + fmtMoneda(item.precioVenta) + '</td>' +
        '<td>' + fmtMoneda(subtotal) + '</td>' +
        '<td class="accion">' +
          '<button class="btn-mini btn-eliminar" type="button" data-index="' + index + '" aria-label="Quitar ' + esc(item.nombre) + '">🗑</button>' +
        '</td>';
      cuerpoCarrito.appendChild(fila);
    });

    cuerpoCarrito.querySelectorAll("button[data-index]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const index = +btn.getAttribute("data-index");
        carrito.splice(index, 1);
        actualizarCarrito();
      });
    });

    totalVentaEl.textContent = fmtMoneda(total);
    btnFinalizarVenta.disabled = carrito.length === 0;
  }

  // ----------------------------------------------------------
  //  Productos
  // ----------------------------------------------------------

  function abrirEdicionProducto(p) {
    productoEnEdicion = p;
    document.getElementById("nombreProducto").value = p.nombre;
    document.getElementById("precioVenta").value = p.precioVenta;
    document.getElementById("precioCosto").value = p.precioCosto;
    document.getElementById("existencia").value = p.existencia;
    document.getElementById("stockMinimo").value = p.stockMinimo;

    panelProducto.hidden = false;
    panelProducto.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("nombreProducto").focus();
  }

  btnNuevoProducto.addEventListener("click", function () {
    productoEnEdicion = null;
    formProducto.reset();
    panelProducto.hidden = false;
    panelProducto.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("nombreProducto").focus();
  });

  btnCancelarProducto.addEventListener("click", function () {
    productoEnEdicion = null;
    panelProducto.hidden = true;
  });

  formProducto.addEventListener("submit", function (e) {
    e.preventDefault();

    const nombre = document.getElementById("nombreProducto").value.trim();
    const precioVenta = +document.getElementById("precioVenta").value;
    const precioCosto = +document.getElementById("precioCosto").value;
    const existencia = +document.getElementById("existencia").value;
    const stockMinimo = +document.getElementById("stockMinimo").value;

    if (!nombre || precioVenta < 0 || precioCosto < 0 || existencia < 0 || stockMinimo < 0) {
      alert("Complete todos los campos con valores válidos.");
      return;
    }

    const producto = {
      id: productoEnEdicion ? productoEnEdicion.id : "p" + Date.now(),
      nombre,
      precioVenta,
      precioCosto,
      existencia,
      stockMinimo
    };

    if (productoEnEdicion) {
      productos = productos.map(p => p.id === producto.id ? producto : p);
    } else {
      productos.push(producto);
    }

    productoEnEdicion = null;
    panelProducto.hidden = true;

    renderInventario();
    actualizarResumen();
    actualizarSelect();
  });

  // ----------------------------------------------------------
  //  Ventas
  // ----------------------------------------------------------

  selectProducto.addEventListener("change", function () {
    const id = selectProducto.value;
    const producto = productos.find(p => p.id === id);

    if (!producto) {
      disponibilidadEl.textContent = "";
      inputCantidad.disabled = true;
      btnAgregarVenta.disabled = true;
      return;
    }

    inputCantidad.disabled = false;
    inputCantidad.max = producto.existencia;
    inputCantidad.value = Math.min(1, producto.existencia);

    if (producto.existencia === 0) {
      disponibilidadEl.textContent = "Sin existencias.";
      disponibilidadEl.style.color = "#ff6b6b";
      btnAgregarVenta.disabled = true;
    } else if (producto.existencia <= producto.stockMinimo) {
      disponibilidadEl.textContent = "Stock bajo: solo quedan " + producto.existencia + ".";
      disponibilidadEl.style.color = "#ffd166";
      btnAgregarVenta.disabled = false;
    } else {
      disponibilidadEl.textContent = "Disponibles: " + producto.existencia + ".";
      disponibilidadEl.style.color = varCss("--exito");
      btnAgregarVenta.disabled = false;
    }
  });

  function varCss(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  btnAgregarVenta.addEventListener("click", function () {
    const id = selectProducto.value;
    const producto = productos.find(p => p.id === id);
    const cantidad = +inputCantidad.value;

    if (!producto || cantidad < 1 || cantidad > producto.existencia) return;

    // Si ya está en el carrito, sumar cantidad
    const existente = carrito.find(item => item.id === id);
    if (existente) {
      if (existente.cantidad + cantidad > producto.existencia) {
        mostrarErrorVenta("No hay suficiente stock para agregar más de '" + producto.nombre + "'.");
        return;
      }
      existente.cantidad += cantidad;
    } else {
      carrito.push({
        id: producto.id,
        nombre: producto.nombre,
        cantidad: cantidad,
        precioVenta: producto.precioVenta,
        precioCosto: producto.precioCosto,
        stock: producto.existencia
      });
    }

    actualizarCarrito();
    carritoVenta.hidden = false;
    carritoVenta.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  function mostrarErrorVenta(mensaje) {
    errorVenta.textContent = mensaje;
    errorVenta.hidden = false;
    setTimeout(() => { errorVenta.hidden = true; }, 4000);
  }

  btnVaciarVenta.addEventListener("click", function () {
    carrito = [];
    actualizarCarrito();
    carritoVenta.hidden = true;
  });

  btnFinalizarVenta.addEventListener("click", function () {
    if (!carrito.length) return;

    const productosVenta = carrito.map(item => ({
      id: item.id,
      nombre: item.nombre,
      cantidad: item.cantidad,
      precioVenta: item.precioVenta,
      precioCosto: item.precioCosto
    }));

    const total = carrito.reduce((s, i) => s + i.precioVenta * i.cantidad, 0);
    const costo = carrito.reduce((s, i) => s + i.precioCosto * i.cantidad, 0);

    // Descontar inventario
    carrito.forEach(function (item) {
      const p = productos.find(prod => prod.id === item.id);
      if (p) p.existencia -= item.cantidad;
    });

    ventas.push({
      id: "v" + Date.now(),
      hora: ahora(),
      productos: productosVenta,
      total: total,
      costo: costo
    });

    carrito = [];
    actualizarCarrito();
    carritoVenta.hidden = true;
    selectProducto.selectedIndex = 0;
    disponibilidadEl.textContent = "";
    inputCantidad.disabled = true;
    btnAgregarVenta.disabled = true;

    renderInventario();
    actualizarResumen();
    actualizarSelect();
    renderCaja();

    alert("Venta registrada: " + fmtMoneda(total));
  });

  // ----------------------------------------------------------
  //  Modo caja
  // ----------------------------------------------------------

  btnCaja.addEventListener("click", function () {
    modoCaja = !modoCaja;

    document.body.classList.toggle("modo-caja", modoCaja);
    btnCaja.setAttribute("aria-pressed", modoCaja ? "true" : "false");
    btnCaja.textContent = modoCaja ? "Cerrar modo caja" : "Modo caja";
    panelCaja.hidden = !modoCaja;

    if (modoCaja) {
      renderCaja();
      panelCaja.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  btnCerrarCaja.addEventListener("click", function () {
    ventas = [];
    productos = productosIniciales.map(p => ({ ...p }));
    renderInventario();
    actualizarResumen();
    actualizarSelect();
    renderCaja();
    alert("Caja cerrada. Todo vuelve al inicio de la demostración.");
  });

  // ----------------------------------------------------------
  //  Arranque
  // ----------------------------------------------------------

  renderInventario();
  actualizarResumen();
  actualizarSelect();

})();
