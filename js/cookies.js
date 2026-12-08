/* ============================================================
   Aviso y permisos de cookies
   ------------------------------------------------------------
   Autocontenido: inyecta su propio estilo y su interfaz.
   Uso:
     <script src="js/cookies.js" data-theme="dark"></script>
     <script src="../js/cookies.js" data-theme="light"></script>

   Abrir preferencias desde cualquier enlace:
     <a href="#" data-cookies-open>Preferencias de cookies</a>

   API:
     TNConsent.get()    -> objeto guardado o null
     TNConsent.open()   -> abre el panel
     TNConsent.reset()  -> borra la elección y vuelve a preguntar
   ============================================================ */

(function () {
  "use strict";

  var STORAGE_KEY = "tn_cookie_consent_v1";

  var script = document.currentScript;
  var theme = (script && script.getAttribute("data-theme")) || "dark";

  var THEMES = {
    dark: {
      "--tncc-bg": "#0f172a",
      "--tncc-fg": "#e2e8f0",
      "--tncc-muted": "#94a3b8",
      "--tncc-accent": "#22c55e",
      "--tncc-accent-fg": "#04110a",
      "--tncc-border": "#1e293b",
      "--tncc-btn2": "#1e293b",
      "--tncc-btn2-fg": "#e2e8f0",
      "--tncc-shadow": "0 18px 50px rgba(0,0,0,.55)"
    },
    light: {
      "--tncc-bg": "#fffdf9",
      "--tncc-fg": "#241d1a",
      "--tncc-muted": "#6f5f57",
      "--tncc-accent": "#c2542d",
      "--tncc-accent-fg": "#fffdf9",
      "--tncc-border": "#ecdcc9",
      "--tncc-btn2": "#f6e6d5",
      "--tncc-btn2-fg": "#241d1a",
      "--tncc-shadow": "0 18px 50px -20px rgba(70,35,12,.5)"
    }
  };

  function readConsent() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      return null;
    }
  }

  function writeConsent(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch (e) {
      /* modo privado: se mantiene solo en memoria */
    }
  }

  function clearConsent() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function applyThemeVars(el) {
    var vars = THEMES[theme] || THEMES.dark;
    Object.keys(vars).forEach(function (k) {
      el.style.setProperty(k, vars[k]);
    });
  }

  function injectStyles() {
    if (document.getElementById("tncc-styles")) return;
    var style = document.createElement("style");
    style.id = "tncc-styles";
    style.textContent =
      ".tncc-root{" +
      "position:fixed;left:50%;transform:translateX(-50%);bottom:24px;" +
      "z-index:2147483000;width:min(560px,calc(100% - 24px));" +
      "background:var(--tncc-bg);color:var(--tncc-fg);" +
      "border:1px solid var(--tncc-border);border-radius:16px;" +
      "box-shadow:var(--tncc-shadow);padding:18px 20px;" +
      "font-family:'Poppins',system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.5;" +
      "display:none;" +
      "}" +
      ".tncc-root.tncc-show{display:block;animation:tncc-in .25s ease-out;}" +
      "@keyframes tncc-in{from{opacity:0;transform:translateX(-50%) translateY(12px);}to{opacity:1;transform:translateX(-50%) translateY(0);}}" +
      ".tncc-title{margin:0 0 6px;font-size:15px;font-weight:700;display:flex;align-items:center;gap:8px;}" +
      ".tncc-text{margin:0 0 12px;color:var(--tncc-muted);}" +
      ".tncc-text a{color:var(--tncc-accent);text-decoration:underline;}" +
      ".tncc-actions{display:flex;flex-wrap:wrap;gap:8px;}" +
      ".tncc-btn{cursor:pointer;border:0;border-radius:9px;padding:9px 14px;font-size:13px;font-weight:600;" +
      "font-family:inherit;transition:transform .12s ease,opacity .12s ease;}" +
      ".tncc-btn:hover{transform:translateY(-1px);}" +
      ".tncc-btn:active{transform:translateY(0);}" +
      ".tncc-btn-primary{background:var(--tncc-accent);color:var(--tncc-accent-fg);}" +
      ".tncc-btn-ghost{background:var(--tncc-btn2);color:var(--tncc-btn2-fg);}" +
      ".tncc-btn-link{background:transparent;color:var(--tncc-muted);text-decoration:underline;padding:9px 6px;}" +
      ".tncc-prefs{display:none;margin-top:14px;border-top:1px solid var(--tncc-border);padding-top:14px;}" +
      ".tncc-prefs.tncc-open{display:block;}" +
      ".tncc-pref{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px;}" +
      ".tncc-pref input{margin-top:3px;accent-color:var(--tncc-accent);width:16px;height:16px;flex:0 0 auto;}" +
      ".tncc-pref label{font-weight:600;display:block;}" +
      ".tncc-pref small{color:var(--tncc-muted);font-weight:400;display:block;}" +
      ".tncc-foot{display:flex;gap:8px;justify-content:flex-end;margin-top:6px;}" +
      ".tncc-lock{font-size:12px;color:var(--tncc-muted);}" +
      "@media (max-width:520px){" +
      ".tncc-root{bottom:88px;padding:16px;}" +
      ".tncc-actions .tncc-btn{flex:1 1 100%;text-align:center;}" +
      "}";
    document.head.appendChild(style);
  }

  var root = null;
  var prefsBox = null;
  var checkAnalitica = null;
  var checkMarketing = null;

  function buildUI() {
    root = document.createElement("div");
    root.className = "tncc-root";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-live", "polite");
    root.setAttribute("aria-label", "Aviso de cookies");
    applyThemeVars(root);

    root.innerHTML =
      '<p class="tncc-title">🍪 Permisos de cookies</p>' +
      '<p class="tncc-text">Usamos cookies y almacenamiento local para que el sitio funcione y, si lo aceptás, para entender cómo se usa y mejorar la experiencia. Podés aceptar todas o elegir solo las necesarias. Más información en nuestra <a href="#" data-cookies-open>política de cookies</a>.</p>' +
      '<div class="tncc-actions">' +
      '  <button type="button" class="tncc-btn tncc-btn-primary" data-tncc="accept">Aceptar todas</button>' +
      '  <button type="button" class="tncc-btn tncc-btn-ghost" data-tncc="necessary">Solo necesarias</button>' +
      '  <button type="button" class="tncc-btn tncc-btn-link" data-tncc="prefs">Configurar</button>' +
      "</div>" +
      '<div class="tncc-prefs" data-tncc-panel>' +
      '  <p class="tncc-text" style="margin-bottom:12px;">Elegí qué permisos otorgás. Las necesarias siempre están activas porque permiten el funcionamiento básico del sitio.</p>' +
      '  <div class="tncc-pref">' +
      '    <input type="checkbox" id="tncc-necessary" checked disabled>' +
      '    <label for="tncc-necessary">Necesarias <small>Carrito, idioma, seguridad y preferencias básicas. No se pueden desactivar.</small></label>' +
      "  </div>" +
      '  <div class="tncc-pref">' +
      '    <input type="checkbox" id="tncc-analitica">' +
      '    <label for="tncc-analitica">Analítica <small>Nos ayuda a saber qué páginas se visitan y cómo mejorar el contenido.</small></label>' +
      "  </div>" +
      '  <div class="tncc-pref">' +
      '    <input type="checkbox" id="tncc-marketing">' +
      '    <label for="tncc-marketing">Marketing <small>Permite mostrar contenido o promociones relevantes.</small></label>' +
      "  </div>" +
      '  <div class="tncc-foot">' +
      '    <button type="button" class="tncc-btn tncc-btn-primary" data-tncc="save">Guardar elección</button>' +
      "  </div>" +
      '  <p class="tncc-lock">Podés cambiar esto cuando quieras desde “Preferencias de cookies”.</p>' +
      "</div>";

    document.body.appendChild(root);

    prefsBox = root.querySelector("[data-tncc-panel]");
    checkAnalitica = root.querySelector("#tncc-analitica");
    checkMarketing = root.querySelector("#tncc-marketing");

    root.querySelector('[data-tncc="accept"]').addEventListener("click", function () {
      save(true, true);
    });
    root.querySelector('[data-tncc="necessary"]').addEventListener("click", function () {
      save(false, false);
    });
    root.querySelector('[data-tncc="prefs"]').addEventListener("click", function () {
      prefsBox.classList.toggle("tncc-open");
    });
    root.querySelector('[data-tncc="save"]').addEventListener("click", function () {
      save(checkAnalitica.checked, checkMarketing.checked);
    });
  }

  function fillFrom(consent) {
    if (checkAnalitica) checkAnalitica.checked = !!(consent && consent.analitica);
    if (checkMarketing) checkMarketing.checked = !!(consent && consent.marketing);
  }

  function save(analitica, marketing) {
    var consent = {
      necesarias: true,
      analitica: !!analitica,
      marketing: !!marketing,
      fecha: new Date().toISOString()
    };
    writeConsent(consent);
    fillFrom(consent);
    hide();
  }

  function hide() {
    if (root) root.classList.remove("tncc-show");
  }

  function show() {
    if (!root) buildUI();
    fillFrom(readConsent());
    if (prefsBox) prefsBox.classList.remove("tncc-open");
    root.classList.add("tncc-show");
  }

  function openPrefs() {
    if (!root) buildUI();
    fillFrom(readConsent());
    if (prefsBox) prefsBox.classList.add("tncc-open");
    root.classList.add("tncc-show");
  }

  function bindOpeners() {
    document.querySelectorAll("[data-cookies-open]").forEach(function (el) {
      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        openPrefs();
      });
    });
  }

  function init() {
    injectStyles();
    // Si ya eligió antes, no se le vuelve a preguntar.
    if (!readConsent()) {
      show();
    }
    bindOpeners();
  }

  window.TNConsent = {
    get: readConsent,
    open: openPrefs,
    reset: function () {
      clearConsent();
      openPrefs();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
