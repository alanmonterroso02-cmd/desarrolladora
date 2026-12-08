/* =========================================================
   Café La Cumbre — JavaScript de la Demo Profesional
   Incluye: menú móvil, lightbox, validación de formularios
   y generación del resumen de pedido para WhatsApp.
   ========================================================= */
(function () {
  "use strict";

  var WHATSAPP = "50200000000";

  /* ---------------------------------------------------------
     1. Año dinámico del pie
     --------------------------------------------------------- */
  document.querySelectorAll(".anio").forEach(function (nodo) {
    nodo.textContent = new Date().getFullYear();
  });

  /* ---------------------------------------------------------
     2. Menú hamburguesa accesible
     --------------------------------------------------------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu-principal");
  var toggleTexto = document.querySelector(".menu-toggle-texto");

  function cerrarMenu() {
    if (!nav || !toggle) return;
    nav.classList.remove("abierto");
    toggle.setAttribute("aria-expanded", "false");
    if (toggleTexto) toggleTexto.textContent = "Abrir menú";
  }

  function abrirMenu() {
    if (!nav || !toggle) return;
    nav.classList.add("abierto");
    toggle.setAttribute("aria-expanded", "true");
    if (toggleTexto) toggleTexto.textContent = "Cerrar menú";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var abierto = toggle.getAttribute("aria-expanded") === "true";
      if (abierto) {
        cerrarMenu();
      } else {
        abrirMenu();
      }
    });

    // Cierra el menú al elegir un enlace (útil en celular)
    nav.querySelectorAll("a").forEach(function (enlace) {
      enlace.addEventListener("click", cerrarMenu);
    });

    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape") cerrarMenu();
    });

    // Si la pantalla crece, se restablece el estado del botón
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960) cerrarMenu();
    });
  }

  /* ---------------------------------------------------------
     3. Lightbox de la galería
     --------------------------------------------------------- */
  var galeria = document.getElementById("galeria-grid");
  var lightbox = document.getElementById("lightbox");

  if (galeria && lightbox) {
    var items = Array.prototype.slice.call(galeria.querySelectorAll(".galeria-item"));
    var imgGrande = document.getElementById("lightbox-img");
    var caption = document.getElementById("lightbox-titulo");
    var contador = document.getElementById("lightbox-contador");
    var btnCerrar = lightbox.querySelector(".lightbox-cerrar");
    var btnAnterior = document.getElementById("lightbox-anterior");
    var btnSiguiente = document.getElementById("lightbox-siguiente");
    var indiceActual = 0;
    var focoAnterior = null;

    function mostrarFoto(indice) {
      indiceActual = (indice + items.length) % items.length;
      var boton = items[indiceActual];
      var ruta = boton.getAttribute("data-full");
      var alt = boton.getAttribute("data-alt") || "";
      var titulo = boton.getAttribute("data-caption") || "";
      imgGrande.src = ruta;
      imgGrande.alt = alt;
      caption.textContent = titulo;
      contador.textContent = (indiceActual + 1) + " / " + items.length;
    }

    function abrirFoto(indice, disparador) {
      focoAnterior = disparador || document.activeElement;
      mostrarFoto(indice);
      lightbox.hidden = false;
      document.body.classList.add("con-lightbox");
      btnCerrar.focus();
    }

    function cerrarFoto() {
      lightbox.hidden = true;
      document.body.classList.remove("con-lightbox");
      if (focoAnterior && typeof focoAnterior.focus === "function") {
        focoAnterior.focus();
      }
    }

    items.forEach(function (boton, indice) {
      boton.addEventListener("click", function () {
        abrirFoto(indice, boton);
      });
    });

    btnCerrar.addEventListener("click", cerrarFoto);
    lightbox.querySelectorAll("[data-cerrar]").forEach(function (elemento) {
      elemento.addEventListener("click", cerrarFoto);
    });
    btnAnterior.addEventListener("click", function () { mostrarFoto(indiceActual - 1); });
    btnSiguiente.addEventListener("click", function () { mostrarFoto(indiceActual + 1); });

    document.addEventListener("keydown", function (evento) {
      if (lightbox.hidden) return;

      if (evento.key === "Escape") {
        evento.preventDefault();
        cerrarFoto();
      } else if (evento.key === "ArrowLeft") {
        evento.preventDefault();
        mostrarFoto(indiceActual - 1);
      } else if (evento.key === "ArrowRight") {
        evento.preventDefault();
        mostrarFoto(indiceActual + 1);
      } else if (evento.key === "Tab") {
        // Mantiene el foco dentro del diálogo mientras está abierto
        var enfocables = [btnCerrar, btnAnterior, btnSiguiente];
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

  /* ---------------------------------------------------------
     4. Utilidades de validación
     --------------------------------------------------------- */
  function campoError(input) {
    return document.getElementById(input.id + "-error");
  }

  function marcarError(input, mensaje) {
    input.setAttribute("aria-invalid", "true");
    var caja = campoError(input);
    if (caja) caja.textContent = mensaje;
    return false;
  }

  function limpiarError(input) {
    input.removeAttribute("aria-invalid");
    var caja = campoError(input);
    if (caja) caja.textContent = "";
    return true;
  }

  function correoValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor);
  }

  function telefonoValido(valor) {
    var digitos = valor.replace(/\D/g, "");
    return digitos.length >= 8 && digitos.length <= 15;
  }

  function enfocarPrimerError(formulario) {
    var primero = formulario.querySelector('[aria-invalid="true"]');
    if (primero) primero.focus();
  }

  // Limpia el error en cuanto la persona corrige el campo
  function activarLimpieza(formulario) {
    formulario.querySelectorAll("input, select, textarea").forEach(function (campo) {
      campo.addEventListener("input", function () { limpiarError(campo); });
      campo.addEventListener("change", function () { limpiarError(campo); });
    });
  }

  /* ---------------------------------------------------------
     5. Formulario de contacto
     --------------------------------------------------------- */
  var formContacto = document.getElementById("form-contacto");

  if (formContacto) {
    var exitoContacto = document.getElementById("exito-contacto");
    activarLimpieza(formContacto);

    formContacto.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var nombre = document.getElementById("contacto-nombre");
      var correo = document.getElementById("contacto-correo");
      var telefono = document.getElementById("contacto-telefono");
      var asunto = document.getElementById("contacto-asunto");
      var mensaje = document.getElementById("contacto-mensaje");
      var valido = true;

      if (nombre.value.trim().length < 2) {
        valido = marcarError(nombre, "Escribí tu nombre completo.") && valido;
      } else {
        limpiarError(nombre);
      }

      if (!correoValido(correo.value.trim())) {
        valido = marcarError(correo, "Ingresá un correo válido, por ejemplo nombre@correo.com.") && valido;
      } else {
        limpiarError(correo);
      }

      if (telefono.value.trim() !== "" && !telefonoValido(telefono.value)) {
        valido = marcarError(telefono, "El teléfono debe tener entre 8 y 15 dígitos.") && valido;
      } else {
        limpiarError(telefono);
      }

      if (asunto.value === "") {
        valido = marcarError(asunto, "Elegí un asunto.") && valido;
      } else {
        limpiarError(asunto);
      }

      if (mensaje.value.trim().length < 10) {
        valido = marcarError(mensaje, "Contanos un poco más (mínimo 10 caracteres).") && valido;
      } else {
        limpiarError(mensaje);
      }

      if (!valido) {
        enfocarPrimerError(formContacto);
        return;
      }

      // Confirmación simulada: no se envía nada a un servidor
      document.getElementById("exito-contacto-nombre").textContent = nombre.value.trim();
      document.getElementById("exito-contacto-correo").textContent = correo.value.trim();
      formContacto.hidden = true;
      exitoContacto.hidden = false;
      exitoContacto.focus();
    });

    document.getElementById("reiniciar-contacto").addEventListener("click", function () {
      formContacto.reset();
      formContacto.querySelectorAll(".campo-error").forEach(function (caja) { caja.textContent = ""; });
      formContacto.querySelectorAll("[aria-invalid]").forEach(function (campo) { campo.removeAttribute("aria-invalid"); });
      exitoContacto.hidden = true;
      formContacto.hidden = false;
      document.getElementById("contacto-nombre").focus();
    });
  }

  /* ---------------------------------------------------------
     6. Formulario de pedido de pasteles
     --------------------------------------------------------- */
  var formPastel = document.getElementById("form-pastel");

  if (formPastel) {
    var exitoPastel = document.getElementById("exito-pastel");
    var campoFecha = document.getElementById("pastel-fecha");
    activarLimpieza(formPastel);

    // Fecha mínima: hoy + 2 días (48 horas de anticipación)
    function fechaLocalISO(fecha) {
      var anio = fecha.getFullYear();
      var mes = String(fecha.getMonth() + 1).padStart(2, "0");
      var dia = String(fecha.getDate()).padStart(2, "0");
      return anio + "-" + mes + "-" + dia;
    }

    var fechaMinima = new Date();
    fechaMinima.setDate(fechaMinima.getDate() + 2);
    var fechaMinimaISO = fechaLocalISO(fechaMinima);
    campoFecha.min = fechaMinimaISO;

    function formatearFecha(valor) {
      var partes = valor.split("-");
      if (partes.length !== 3) return valor;
      var fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
      return new Intl.DateTimeFormat("es-GT", { dateStyle: "long" }).format(fecha);
    }

    formPastel.addEventListener("submit", function (evento) {
      evento.preventDefault();
      var nombre = document.getElementById("pastel-nombre");
      var telefono = document.getElementById("pastel-telefono");
      var fecha = campoFecha;
      var tamano = document.getElementById("pastel-tamano");
      var sabor = document.getElementById("pastel-sabor");
      var dedicatoria = document.getElementById("pastel-mensaje");
      var notas = document.getElementById("pastel-notas");
      var valido = true;

      if (nombre.value.trim().length < 2) {
        valido = marcarError(nombre, "Escribí el nombre de quien hace el pedido.") && valido;
      } else {
        limpiarError(nombre);
      }

      if (!telefonoValido(telefono.value)) {
        valido = marcarError(telefono, "Ingresá un teléfono con al menos 8 dígitos.") && valido;
      } else {
        limpiarError(telefono);
      }

      if (fecha.value === "") {
        valido = marcarError(fecha, "Elegí la fecha de entrega.") && valido;
      } else if (fecha.value < fechaMinimaISO) {
        valido = marcarError(fecha, "Necesitamos al menos 48 horas de anticipación.") && valido;
      } else {
        limpiarError(fecha);
      }

      if (tamano.value === "") {
        valido = marcarError(tamano, "Elegí el tamaño del pastel.") && valido;
      } else {
        limpiarError(tamano);
      }

      if (sabor.value === "") {
        valido = marcarError(sabor, "Elegí un sabor.") && valido;
      } else {
        limpiarError(sabor);
      }

      if (!valido) {
        enfocarPrimerError(formPastel);
        return;
      }

      // Resumen del pedido
      var lineas = [
        "Pedido de pastel — Café La Cumbre",
        "Nombre: " + nombre.value.trim(),
        "Teléfono: " + telefono.value.trim(),
        "Fecha de entrega: " + formatearFecha(fecha.value),
        "Tamaño: " + tamano.value,
        "Sabor: " + sabor.value
      ];
      if (dedicatoria.value.trim() !== "") {
        lineas.push("Dedicatoria: " + dedicatoria.value.trim());
      }
      if (notas.value.trim() !== "") {
        lineas.push("Notas: " + notas.value.trim());
      }
      var resumen = lineas.join("\n");

      document.getElementById("exito-pastel-nombre").textContent = nombre.value.trim().split(" ")[0];
      document.getElementById("exito-pastel-telefono").textContent = telefono.value.trim();
      var cajaResumen = document.getElementById("resumen-pastel");
      cajaResumen.textContent = resumen;
      document.getElementById("wa-pastel").href =
        "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(resumen);

      formPastel.hidden = true;
      exitoPastel.hidden = false;
      exitoPastel.focus();
    });

    document.getElementById("reiniciar-pastel").addEventListener("click", function () {
      formPastel.reset();
      formPastel.querySelectorAll(".campo-error").forEach(function (caja) { caja.textContent = ""; });
      formPastel.querySelectorAll("[aria-invalid]").forEach(function (campo) { campo.removeAttribute("aria-invalid"); });
      exitoPastel.hidden = true;
      formPastel.hidden = false;
      document.getElementById("pastel-nombre").focus();
    });
  }
})();
