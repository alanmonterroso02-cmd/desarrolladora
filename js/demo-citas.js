// ============================================================
//  DEMO-CITAS.JS - Sistema de citas y reservas (demostración)
//  Taller Nodo
// ============================================================
//
//  Todo pasa en el navegador: no hay servidor, base de datos ni
//  mensajes reales. Al recargar la página, la demo vuelve al inicio.
//
//  Para un negocio real se cambian SERVICIOS, el horario y las
//  reglas de disponibilidad. El flujo de reserva es el mismo.
// ============================================================

(function () {

  "use strict";

  // ----------------------------------------------------------
  //  Datos de ejemplo (Barbería El Roble, negocio ficticio)
  // ----------------------------------------------------------

  const SERVICIOS = {
    corte: { nombre: "Corte clásico", duracion: 30, precio: 60 },
    combo: { nombre: "Corte + barba", duracion: 45, precio: 90 },
    barba: { nombre: "Arreglo de barba", duracion: 30, precio: 40 },
    nino: { nombre: "Corte para niño", duracion: 30, precio: 50 }
  };

  const APERTURA = 9 * 60;   // 9:00
  const CIERRE = 18 * 60;    // 18:00
  const PASO = 30;           // cada 30 minutos
  const DIAS_VISIBLES = 7;

  // ----------------------------------------------------------
  //  Fechas y horas
  // ----------------------------------------------------------

  const fmtDia = new Intl.DateTimeFormat("es-GT", { weekday: "short" });
  const fmtMes = new Intl.DateTimeFormat("es-GT", { month: "short" });
  const fmtFechaLarga = new Intl.DateTimeFormat("es-GT", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  function isoDe(fecha) {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, "0");
    const d = String(fecha.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function fechaDeIso(iso) {
    const partes = iso.split("-").map(Number);
    return new Date(partes[0], partes[1] - 1, partes[2]);
  }

  function fechaLarga(iso) {
    return capitalizar(fmtFechaLarga.format(fechaDeIso(iso)));
  }

  // Próximos días abiertos: de martes a sábado, sin domingos.
  function proximosDiasAbiertos(cantidad) {
    const hoy = new Date();
    const dias = [];

    for (let i = 1; dias.length < cantidad && i <= 30; i++) {
      const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
      if (fecha.getDay() === 0) continue; // domingo cerrado
      dias.push({ iso: isoDe(fecha), fecha: fecha });
    }

    return dias;
  }

  const DIAS = proximosDiasAbiertos(DIAS_VISIBLES);

  function aMinutos(hora) {
    const partes = hora.split(":").map(Number);
    return (partes[0] * 60) + partes[1];
  }

  function aHora(minutos) {
    const h = String(Math.floor(minutos / 60)).padStart(2, "0");
    const m = String(minutos % 60).padStart(2, "0");
    return h + ":" + m;
  }

  function seSolapan(inicioA, duracionA, inicioB, duracionB) {
    return inicioA < inicioB + duracionB && inicioB < inicioA + duracionA;
  }

  function estaOcupado(fecha, minutos, duracion) {
    return reservas.some(function (r) {
      if (r.fecha !== fecha) return false;
      const servicio = SERVICIOS[r.servicioId];
      return seSolapan(minutos, duracion, aMinutos(r.hora), servicio.duracion);
    });
  }

  // ----------------------------------------------------------
  //  Reservas de ejemplo (ya cargadas para que la agenda no esté vacía)
  // ----------------------------------------------------------

  const reservas = [
    { fecha: DIAS[0].iso, hora: "10:00", servicioId: "corte", cliente: "Cliente de ejemplo", ejemplo: true },
    { fecha: DIAS[0].iso, hora: "12:30", servicioId: "combo", cliente: "Cliente de ejemplo", ejemplo: true },
    { fecha: DIAS[1].iso, hora: "16:00", servicioId: "barba", cliente: "Cliente de ejemplo", ejemplo: true },
    { fecha: DIAS[2].iso, hora: "09:30", servicioId: "nino", cliente: "Cliente de ejemplo", ejemplo: true }
  ];

  // ----------------------------------------------------------
  //  Estado de la reserva en curso
  // ----------------------------------------------------------

  let estado = {
    servicio: null,
    fecha: null,
    hora: null,
    confirmada: false
  };

  let ultimaReserva = null;
  let modoNegocio = false;

  // ----------------------------------------------------------
  //  Elementos
  // ----------------------------------------------------------

  const form = document.getElementById("formReserva");
  const fechasEl = document.getElementById("fechas");
  const horasEl = document.getElementById("horas");
  const estadoHorasEl = document.getElementById("estadoHoras");
  const nombreEl = document.getElementById("nombre");
  const telefonoEl = document.getElementById("telefono");
  const notaEl = document.getElementById("nota");
  const errorEl = document.getElementById("errorForm");
  const btnConfirmar = document.getElementById("btnConfirmar");
  const ayudaConfirmar = document.getElementById("ayudaConfirmar");

  const resumenServicio = document.getElementById("resumenServicio");
  const resumenFecha = document.getElementById("resumenFecha");
  const resumenHora = document.getElementById("resumenHora");
  const resumenPrecio = document.getElementById("resumenPrecio");
  const resumenEstado = document.getElementById("resumenEstado");

  const confirmacion = document.getElementById("confirmacion");
  const tituloConfirmacion = document.getElementById("tituloConfirmacion");
  const confirmacionIntro = document.getElementById("confirmacionIntro");
  const confirmacionCodigo = document.getElementById("confirmacionCodigo");
  const confirmacionServicio = document.getElementById("confirmacionServicio");
  const confirmacionFecha = document.getElementById("confirmacionFecha");
  const confirmacionPrecio = document.getElementById("confirmacionPrecio");

  const btnNegocio = document.getElementById("btnNegocio");
  const btnVerAgenda = document.getElementById("btnVerAgenda");
  const btnOtra = document.getElementById("btnOtra");

  const agendaNegocio = document.getElementById("agendaNegocio");
  const tituloAgenda = document.getElementById("tituloAgenda");
  const agendaFecha = document.getElementById("agendaFecha");
  const agendaContador = document.getElementById("agendaContador");
  const agendaLista = document.getElementById("agendaLista");

  // ----------------------------------------------------------
  //  Utilidades de dibujo
  // ----------------------------------------------------------

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function servicioActual() {
    return estado.servicio ? SERVICIOS[estado.servicio] : null;
  }

  function renderFechas() {
    fechasEl.innerHTML = DIAS.map(function (d) {
      const dia = capitalizar(fmtDia.format(d.fecha).replace(".", ""));
      const mes = capitalizar(fmtMes.format(d.fecha).replace(".", ""));
      const marcado = estado.fecha === d.iso ? " checked" : "";

      return '<label class="chip-fecha">' +
        '<input type="radio" name="fecha" value="' + d.iso + '"' +
          ' aria-label="' + esc(fechaLarga(d.iso)) + '"' + marcado + '>' +
        '<span>' +
          '<span class="dia">' + dia + '</span>' +
          '<span class="num">' + d.fecha.getDate() + '</span>' +
          '<span class="mes">' + mes + '</span>' +
        '</span>' +
      '</label>';
    }).join("");
  }

  function renderHoras() {
    const servicio = servicioActual();

    if (!servicio || !estado.fecha) {
      horasEl.innerHTML = '<p class="demo-vacio">Elegí una fecha para ver los horarios.</p>';
      return;
    }

    const opciones = [];

    for (let min = APERTURA; min + servicio.duracion <= CIERRE; min += PASO) {
      const hora = aHora(min);
      const ocupado = estaOcupado(estado.fecha, min, servicio.duracion);
      const marcado = estado.hora === hora && !ocupado ? " checked" : "";

      opciones.push(
        '<label class="chip-hora">' +
          '<input type="radio" name="hora" value="' + hora + '"' +
            ' aria-label="' + hora + (ocupado ? ', ocupado" disabled' : ', disponible"') +
            marcado + '>' +
          '<span>' + hora + '</span>' +
        '</label>'
      );
    }

    if (!opciones.length) {
      horasEl.innerHTML = '<p class="demo-vacio">No hay horarios para este servicio.</p>';
      return;
    }

    horasEl.innerHTML = opciones.join("");

    const libres = opciones.filter(function (html) {
      return html.indexOf("disabled") === -1;
    }).length;

    estadoHorasEl.textContent = libres === 0
      ? "No quedan horarios libres para esta fecha. Elegí otro día."
      : libres + " horarios disponibles.";

    if (libres === 0) {
      horasEl.innerHTML = '<p class="demo-vacio">No quedan horarios libres para esta fecha. Elegí otro día.</p>';
    }
  }

  function actualizarResumen() {
    const servicio = servicioActual();
    const listo = Boolean(servicio && estado.fecha && estado.hora);

    resumenServicio.textContent = servicio ? servicio.nombre : "Elegí un servicio";
    resumenFecha.textContent = estado.fecha ? fechaLarga(estado.fecha) : "Elegí una fecha";
    resumenHora.textContent = estado.hora || "Elegí una hora";
    resumenPrecio.textContent = servicio ? "Q" + servicio.precio : "—";

    btnConfirmar.disabled = !listo;

    ayudaConfirmar.textContent = listo
      ? "Todo listo. Revisá tus datos y confirmá."
      : "Elegí servicio, fecha y hora para continuar.";

    if (estado.confirmada) {
      resumenEstado.textContent = "Reserva de demostración confirmada";
    } else if (listo) {
      resumenEstado.textContent = "Paso 3 de 3 · Completá tus datos";
    } else if (servicio) {
      resumenEstado.textContent = "Paso 2 de 3 · Elegí fecha y hora";
    } else {
      resumenEstado.textContent = "Paso 1 de 3 · Elegí un servicio";
    }
  }

  function renderAgenda() {
    if (!estado.fecha) {
      agendaFecha.textContent = "Elegí una fecha para ver la agenda.";
      agendaContador.textContent = "";
      agendaLista.innerHTML = "";
      return;
    }

    const citas = reservas
      .filter(function (r) { return r.fecha === estado.fecha; })
      .sort(function (a, b) { return aMinutos(a.hora) - aMinutos(b.hora); });

    agendaFecha.textContent = fechaLarga(estado.fecha);
    agendaContador.textContent = citas.length === 0
      ? "Sin citas"
      : citas.length === 1 ? "1 cita" : citas.length + " citas";

    if (!citas.length) {
      agendaLista.innerHTML =
        '<li class="agenda-vacio">No hay citas para este día. Elegí otra fecha.</li>';
      return;
    }

    agendaLista.innerHTML = citas.map(function (r) {
      const servicio = SERVICIOS[r.servicioId];
      const etiqueta = r.tuya ? "Tu reserva" : "Ejemplo";
      const clase = r.tuya ? "agenda-tag tuya" : "agenda-tag";

      return '<li>' +
        '<span class="agenda-hora">' + r.hora + '</span>' +
        '<span class="agenda-datos">' +
          '<strong>' + esc(r.cliente) + '</strong>' +
          '<small>' + esc(servicio.nombre) + ' · ' + servicio.duracion +
            ' min · Q' + servicio.precio + '</small>' +
        '</span>' +
        '<span class="' + clase + '">' + etiqueta + '</span>' +
      '</li>';
    }).join("");
  }

  // ----------------------------------------------------------
  //  Errores del formulario
  // ----------------------------------------------------------

  function mostrarError(mensaje, campo) {
    errorEl.textContent = mensaje;
    errorEl.hidden = false;

    if (campo) {
      campo.setAttribute("aria-invalid", "true");
      campo.focus();
    }
  }

  function limpiarError() {
    errorEl.hidden = true;
    errorEl.textContent = "";
    nombreEl.removeAttribute("aria-invalid");
    telefonoEl.removeAttribute("aria-invalid");
  }

  // ----------------------------------------------------------
  //  Cambios en el formulario
  // ----------------------------------------------------------

  form.addEventListener("change", function (e) {
    const objetivo = e.target;

    if (objetivo.name === "servicio") {
      estado.servicio = objetivo.value;
      estado.hora = null;
      estado.confirmada = false;
      renderHoras();
      actualizarResumen();
      renderAgenda();
    }

    if (objetivo.name === "fecha") {
      estado.fecha = objetivo.value;
      estado.hora = null;
      estado.confirmada = false;
      renderHoras();
      actualizarResumen();
      renderAgenda();
    }

    if (objetivo.name === "hora") {
      estado.hora = objetivo.value;
      estado.confirmada = false;
      actualizarResumen();
    }
  });

  [nombreEl, telefonoEl].forEach(function (campo) {
    campo.addEventListener("input", function () {
      campo.removeAttribute("aria-invalid");
      if (!errorEl.hidden) limpiarError();
    });
  });

  // ----------------------------------------------------------
  //  Confirmar la reserva
  // ----------------------------------------------------------

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    limpiarError();

    const servicio = servicioActual();

    if (!servicio || !estado.fecha || !estado.hora) {
      mostrarError("Elegí un servicio, una fecha y una hora antes de confirmar.");
      return;
    }

    const nombre = nombreEl.value.trim();
    const telefono = telefonoEl.value.trim();
    const digitos = telefono.replace(/\D/g, "");

    if (nombre.length < 2) {
      mostrarError("Escribí tu nombre para la reserva.", nombreEl);
      return;
    }

    if (digitos.length !== 8) {
      mostrarError("El teléfono debe tener 8 dígitos, sin código de país.", telefonoEl);
      return;
    }

    if (estaOcupado(estado.fecha, aMinutos(estado.hora), servicio.duracion)) {
      mostrarError("Ese horario acaba de ocuparse. Elegí otro, por favor.");
      estado.hora = null;
      renderHoras();
      actualizarResumen();
      return;
    }

    const reserva = {
      fecha: estado.fecha,
      hora: estado.hora,
      servicioId: estado.servicio,
      cliente: nombre,
      telefono: telefono,
      nota: notaEl.value.trim(),
      tuya: true
    };

    reservas.push(reserva);
    ultimaReserva = reserva;
    estado.confirmada = true;

    confirmacionIntro.textContent =
      "Listo, " + nombre + ". Así se vería la confirmación que recibe tu cliente.";
    confirmacionCodigo.textContent =
      "TN-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    confirmacionServicio.textContent =
      servicio.nombre + " · " + servicio.duracion + " min";
    confirmacionFecha.textContent =
      fechaLarga(reserva.fecha) + " · " + reserva.hora;
    confirmacionPrecio.textContent = "Q" + servicio.precio;

    actualizarResumen();
    renderAgenda();

    form.hidden = true;
    confirmacion.hidden = false;
    tituloConfirmacion.focus();
  });

  // ----------------------------------------------------------
  //  Modo negocio
  // ----------------------------------------------------------

  function activarModoNegocio(activo) {
    modoNegocio = activo;

    document.body.classList.toggle("modo-negocio", activo);
    btnNegocio.setAttribute("aria-pressed", activo ? "true" : "false");
    btnNegocio.textContent = activo ? "Cerrar modo negocio" : "Modo negocio";
    agendaNegocio.hidden = !activo;

    if (!activo) return;

    if (!estado.fecha) {
      estado.fecha = DIAS[0].iso;

      const radio = form.querySelector('input[name="fecha"][value="' + estado.fecha + '"]');
      if (radio) radio.checked = true;

      renderHoras();
      actualizarResumen();
    }

    renderAgenda();
  }

  btnNegocio.addEventListener("click", function () {
    activarModoNegocio(!modoNegocio);

    if (modoNegocio) {
      agendaNegocio.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
      tituloAgenda.focus({ preventScroll: true });
    }
  });

  btnVerAgenda.addEventListener("click", function () {
    if (ultimaReserva) {
      estado.fecha = ultimaReserva.fecha;

      const radio = form.querySelector('input[name="fecha"][value="' + estado.fecha + '"]');
      if (radio) radio.checked = true;
    }

    activarModoNegocio(true);

    agendaNegocio.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
    tituloAgenda.focus({ preventScroll: true });
  });

  // ----------------------------------------------------------
  //  Agendar otra cita
  // ----------------------------------------------------------

  btnOtra.addEventListener("click", function () {
    form.reset();

    estado = {
      servicio: null,
      fecha: null,
      hora: null,
      confirmada: false
    };

    limpiarError();

    form.hidden = false;
    confirmacion.hidden = true;

    renderFechas();
    renderHoras();
    actualizarResumen();

    const primerServicio = form.querySelector('input[name="servicio"]');
    if (primerServicio) primerServicio.focus();
  });

  // ----------------------------------------------------------
  //  Arranque
  // ----------------------------------------------------------

  renderFechas();
  renderHoras();
  actualizarResumen();

})();
