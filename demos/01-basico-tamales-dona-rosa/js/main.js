/* =========================================================
   Tamales Doña Rosa — JavaScript básico
   Solo dos mejoras: año del pie y resaltado del menú activo.
   ========================================================= */
(function () {
  "use strict";

  // Año actual en el pie de página
  var anio = document.getElementById("anio");
  if (anio) {
    anio.textContent = new Date().getFullYear();
  }

  // Resalta el enlace de navegación de la sección visible
  var enlaces = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var secciones = enlaces
    .map(function (enlace) {
      return document.querySelector(enlace.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && secciones.length) {
    var observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) return;
          enlaces.forEach(function (enlace) {
            var activo = enlace.getAttribute("href") === "#" + entrada.target.id;
            enlace.classList.toggle("activo", activo);
            if (activo) {
              enlace.setAttribute("aria-current", "true");
            } else {
              enlace.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    secciones.forEach(function (seccion) {
      observador.observe(seccion);
    });
  }
})();
