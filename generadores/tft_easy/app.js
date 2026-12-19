/* =====================================================================
   TFT Easy - aplicacion (diseñador visual + monitor UART simulado)
   ===================================================================== */
"use strict";

const $ = (id) => document.getElementById(id);
const ui = {
  selBoard: $("selBoard"), boardOtherWrap: $("boardOtherWrap"), boardOther: $("boardOther"),
  selDriver: $("selDriver"), selRotation: $("selRotation"),
  inpBg: $("inpBg"), inpBgHex: $("inpBgHex"),
  pinsSummary: $("pinsSummary"), pinsDetails: $("pinsDetails"),
  selLink: $("selLink"), linkUdpWrap: $("linkUdpWrap"), linkUartHint: $("linkUartHint"), linkSsid: $("linkSsid"), linkPass: $("linkPass"),
  linkOta: $("linkOta"), linkOtaPass: $("linkOtaPass"),
  linkAp: $("linkAp"), linkApHint: $("linkApHint"), linkPort: $("linkPort"), linkHost: $("linkHost"),
  linkDestIp: $("linkDestIp"), linkDestPort: $("linkDestPort"),
  pinMosi: $("pinMosi"), pinSclk: $("pinSclk"), pinCs: $("pinCs"), pinDc: $("pinDc"), pinRst: $("pinRst"), pinBl: $("pinBl"),
  chkTouch: $("chkTouch"), touchWrap: $("touchWrap"),
  touchIrq: $("touchIrq"), touchMosi: $("touchMosi"), touchMiso: $("touchMiso"), touchClk: $("touchClk"), touchCs: $("touchCs"),
  touchXMin: $("touchXMin"), touchXMax: $("touchXMax"), touchYMin: $("touchYMin"), touchYMax: $("touchYMax"),
  palette: $("palette"), btnDemo: $("btnDemo"),
  selWin: $("selWin"), winName: $("winName"), btnWinAdd: $("btnWinAdd"), btnWinDup: $("btnWinDup"), btnWinDel: $("btnWinDel"),
  varsList: $("varsList"), newVarName: $("newVarName"), newVarType: $("newVarType"), newVarDef: $("newVarDef"), btnAddVar: $("btnAddVar"),
  selZoom: $("selZoom"), chkGrid: $("chkGrid"), chkSnap: $("chkSnap"),
  btnDup: $("btnDup"), btnBack: $("btnBack"), btnFront: $("btnFront"), btnDel: $("btnDel"),
  stage: $("stage"), cv: $("cv"), sizeInfo: $("sizeInfo"), selInfo: $("selInfo"),
  props: $("props"),
  uartInput: $("uartInput"), uartSend: $("uartSend"), simChips: $("simChips"), uartLog: $("uartLog"), btnResetSim: $("btnResetSim"),
  monTag: $("monTag"), monBridge: $("monBridge"), monBridgeHint: $("monBridgeHint"), monProbe: $("monProbe"), monIp: $("monIp"),
  btnNew: $("btnNew"), btnOpen: $("btnOpen"), fileOpen: $("fileOpen"), btnSave: $("btnSave"), btnCpp: $("btnCpp"), btnZip: $("btnZip"),
  toast: $("toast")
};

const STORAGE_KEY = "tft_easy_design_v1";
const SCALES = [[1, "1 · 6×8 px"], [2, "2 · 12×16 px"], [3, "3 · 18×24 px"], [4, "4 · 24×32 px"]];
const ALIGNS = [[0, "Izquierda"], [1, "Centro"], [2, "Derecha"]];

const RESERVED = new Set(("tft serial setup loop string arduino high low input output input_pullup true false null void int float bool boolean char byte double long short unsigned signed " +
  "if else for while do return const static define include sizeof delay millis pinmode digitalwrite digitalread analogread analogwrite class struct enum public private new delete this " +
  "operator template typename using namespace switch case default break continue goto volatile extern register inline auto and or not " +
  "tfe_limpiar tfe_activo tfe_texto tfe_dibujar_todo tfe_aplicar tfe_parece_par tfe_procesar tfe_leer_uart tfe_linea tfe_fondo tfe_val tfe_pct tfe_relleno " +
  "tfe_w1 tfe_w2 tfe_w3 tfe_w4 tfe_w5 tfe_w6 tfe_w7 tfe_w8 tfe_w9 tfe_w10").split(/\s+/));

const WIDGET_META = {
  panel:   { label: "Panel",           ic: "▭",  hint: "Rectángulo de fondo o barra decorativa" },
  label:   { label: "Etiqueta",        ic: "T",   hint: "Texto fijo" },
  value:   { label: "Valor",           ic: "123", hint: "Muestra una variable: temp: 24.5" },
  message: { label: "Mensaje",         ic: "✉",  hint: "Muestra una variable de texto: msg" },
  bar:     { label: "Barra",           ic: "▰",  hint: "Barra de progreso con una variable numérica" },
  led:     { label: "LED",             ic: "●",  hint: "Indicador encendido / apagado" },
  button:  { label: "Botón / Estado",  ic: "⬭",  hint: "Botón que cambia de color según una variable" },
  wifi:    { label: "Estado WiFi",     ic: "≋",  hint: "Botón WiFi: al tocarlo (o con el pin físico) muestra/oculta la notificación con la IP" }
};

const FIELD_DEFS = {
  panel: [
    { k: "bg", l: "Fondo", t: "color" },
    { k: "border", l: "Borde", t: "check" },
    { k: "borderColor", l: "Color del borde", t: "color", showIf: (w) => !!w.border }
  ],
  label: [
    { k: "text", l: "Texto", t: "text" },
    { k: "fg", l: "Color del texto", t: "color" },
    { k: "bg", l: "Fondo", t: "color" },
    { k: "scale", l: "Tamaño", t: "select", opts: SCALES },
    { k: "align", l: "Alineación", t: "select", opts: ALIGNS }
  ],
  value: [
    { k: "var", l: "Variable", t: "var", defType: "number" },
    { k: "prefix", l: "Prefijo", t: "text", ph: "ej: temp: " },
    { k: "suffix", l: "Sufijo / unidad", t: "text", ph: "ej: C  o  %" },
    { k: "decimals", l: "Decimales", t: "number", min: 0, max: 4, showIf: (w) => { const v = getVar(w.var); return !v || v.type === "number"; } },
    { k: "fg", l: "Color del texto", t: "color" },
    { k: "bg", l: "Fondo", t: "color" },
    { k: "scale", l: "Tamaño", t: "select", opts: SCALES },
    { k: "align", l: "Alineación", t: "select", opts: ALIGNS }
  ],
  message: [
    { k: "var", l: "Variable", t: "var", defType: "text" },
    { k: "fg", l: "Color del texto", t: "color" },
    { k: "bg", l: "Fondo", t: "color" },
    { k: "scale", l: "Tamaño", t: "select", opts: SCALES },
    { k: "align", l: "Alineación", t: "select", opts: ALIGNS }
  ],
  bar: [
    { k: "var", l: "Variable", t: "var", defType: "number" },
    { k: "min", l: "Mínimo", t: "number", min: -100000, max: 100000, float: true },
    { k: "max", l: "Máximo", t: "number", min: -100000, max: 100000, float: true },
    { k: "fg", l: "Color de la barra", t: "color" },
    { k: "bg", l: "Fondo", t: "color" },
    { k: "borderColor", l: "Color del borde", t: "color" }
  ],
  led: [
    { k: "var", l: "Variable", t: "var", defType: "number" },
    { k: "onColor", l: "Color encendido", t: "color" },
    { k: "offColor", l: "Color apagado", t: "color" },
    { k: "bg", l: "Fondo", t: "color" }
  ],
  button: [
    { k: "var", l: "Variable", t: "var", defType: "number" },
    { k: "text", l: "Texto del botón", t: "text" },
    { k: "goTo", l: "Al tocar, abrir ventana", t: "window" },
    { k: "onBg", l: "Fondo activo", t: "color" },
    { k: "offBg", l: "Fondo inactivo", t: "color" },
    { k: "onFg", l: "Texto activo", t: "color" },
    { k: "offFg", l: "Texto inactivo", t: "color" },
    { k: "scale", l: "Tamaño", t: "select", opts: SCALES },
    { k: "radius", l: "Redondeo", t: "number", min: 0, max: 40 }
  ],
  wifi: [
    { k: "text", l: "Texto del botón (cuando no muestra la notificación)", t: "text", ph: "ej: WiFi" },
    { k: "autoHide", l: "Ocultar la notificación sola (tras mostrar la IP o si no conecta)", t: "check" },
    { k: "hideIpMs", l: "Ocultar notificación tras mostrar la IP (ms, 0 = no)", t: "number", min: 0, max: 86400000, showIf: (w) => !!w.autoHide },
    { k: "hideNoMs", l: "Ocultar notificación si no conecta (ms, 0 = no)", t: "number", min: 0, max: 86400000, showIf: (w) => !!w.autoHide },
    { k: "pin", l: "Pin físico para mostrar/ocultar (-1 = ninguno)", t: "number", min: -1, max: 48 },
    { k: "pinActive", l: "El pin se activa en", t: "select", opts: [[0, "LOW (botón a GND)"], [1, "HIGH (botón a 3V3)"]], showIf: (w) => Number(w.pin) >= 0 },
    { k: "fg", l: "Color del texto", t: "color" },
    { k: "bg", l: "Fondo", t: "color" },
    { k: "scale", l: "Tamaño", t: "select", opts: SCALES },
    { k: "align", l: "Alineación", t: "select", opts: ALIGNS }
  ]
};

/* ---------- estado ---------- */
let design = null;
let selectedId = null;
let activeWin = "v1";
let zoomNow = 1;
let drag = null;
let geomInputs = {};
let saveTimer = null;

/* ---------- helpers ---------- */
function clampNum(v, min, max) { return Math.max(min, Math.min(max, v)); }
function intOr(v, def) { const n = Math.round(parseFloat(v)); return isFinite(n) ? n : def; }
function colorOr(v, def) { return /^#[0-9a-fA-F]{6}$/.test(String(v || "")) ? String(v).toLowerCase() : def; }
function validVarName(name) { return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) && !RESERVED.has(name.toLowerCase()); }
function varProblem(name) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return "Nombre inválido: usá letras, números y _ (no puede empezar con número).";
  if (RESERVED.has(name.toLowerCase())) return "Ese nombre está reservado, elegí otro.";
  return "";
}
function getVar(name) { return design.vars.find(v => v.name === name) || null; }
function screenSize() { return tfeScreenSize(design); }
function activeWindow() {
  return design.windows.find(w => w.id === activeWin) || design.windows[0];
}
function winWidgets(winId) { return design.widgets.filter(w => w.win === winId); }
function selectedWidget() { return design.widgets.find(w => w.id === selectedId) || null; }

function fmtNum(raw, dec) {
  let n = parseFloat(String(raw == null ? "" : raw).replace(",", "."));
  if (!isFinite(n)) n = 0;
  return n.toFixed(clampNum(intOr(dec, 1), 0, 4));
}

function truthy(name) {
  const v = getVar(name);
  if (!v) return false;
  const raw = String(design.sim[name] != null ? design.sim[name] : v.def);
  if (v.type === "number") { const n = parseFloat(raw.replace(",", ".")); return isFinite(n) && n !== 0; }
  const s = raw.trim().toLowerCase();
  return !(s === "" || s === "0" || s === "false" || s === "off" || s === "no" || s === "apagado");
}

/* ---------- toast ---------- */
let toastTimer = null;
function toast(msg, cls) {
  ui.toast.textContent = msg;
  ui.toast.className = "toast show" + (cls ? " " + cls : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.toast.className = "toast" + (cls ? " " + cls : ""); }, 2600);
}

/* =====================================================================
   Diseño: demo, normalizacion, persistencia
   ===================================================================== */
function bgDefault() { return (design && design.screen && design.screen.bg) ? design.screen.bg : "#0b1220"; }

function widgetDefaults(type) {
  switch (type) {
    case "panel":   return { type, x: 8, y: 8, w: 80, h: 24, bg: "#1d4ed8", border: false, borderColor: "#93c5fd" };
    case "label":   return { type, x: 8, y: 8, w: 80, h: 16, text: "Texto", fg: "#e2e8f0", bg: bgDefault(), scale: 2, align: 0 };
    case "value":   return { type, x: 8, y: 8, w: 100, h: 18, var: "", prefix: "", suffix: "", decimals: 1, fg: "#38bdf8", bg: bgDefault(), scale: 2, align: 0 };
    case "message": return { type, x: 8, y: 8, w: 100, h: 16, var: "", fg: "#fde68a", bg: "#1e293b", scale: 1, align: 1 };
    case "bar":     return { type, x: 8, y: 8, w: 100, h: 10, var: "", min: 0, max: 100, fg: "#34d399", bg: "#1e293b", borderColor: "#64748b" };
    case "led":     return { type, x: 8, y: 8, w: 16, h: 16, var: "", onColor: "#ef4444", offColor: "#334155", bg: bgDefault() };
    case "button":  return { type, x: 8, y: 8, w: 100, h: 20, var: "", text: "BOTON", goTo: "", onBg: "#16a34a", offBg: "#475569", onFg: "#ffffff", offFg: "#e2e8f0", scale: 1, radius: 4 };
    case "wifi":    return { type, x: 8, y: 8, w: 100, h: 16, text: "WiFi", autoHide: true, hideIpMs: 10000, hideNoMs: 30000, pin: -1, pinActive: 0, fg: "#38bdf8", bg: "#1e293b", scale: 1, align: 0 };
  }
  return null;
}

function newWidget(type) {
  const w = widgetDefaults(type);
  if (!w) return null;
  w.id = "w" + (design.nextId++);
  const sw = screenSize();
  w.w = Math.min(w.w, sw.w); w.h = Math.min(w.h, sw.h);
  const count = design.widgets.filter(x => (x.win || design.windows[0].id) === activeWin).length;
  const off = (count % 5) * 6;
  w.x = clampNum(Math.round((sw.w - w.w) / 2 / 4) * 4 + off - 12, 0, Math.max(0, sw.w - w.w));
  w.y = clampNum(Math.round((sw.h - w.h) / 2 / 4) * 4 + off - 12, 0, Math.max(0, sw.h - w.h));
  w.win = activeWin;
  return w;
}

function defaultLink() {
  return { mode: "udp", ssid: "", pass: "", ota: true, otaPass: "", ap: false, port: 4210, host: "tft-easy", destIp: "255.255.255.255", destPort: 4210 };
}



function normalizeLink(raw) {
  const l = (raw && typeof raw === "object") ? raw : {};
  const port = intOr(l.port, 4210);
  const destPort = intOr(l.destPort, port);
  const host = String(l.host == null ? "" : l.host).toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "");
  return {
    mode: l.mode === "uart" ? "uart" : "udp",
    ssid: tfeCleanAscii(l.ssid == null ? "" : l.ssid).slice(0, 32),
    pass: tfeCleanAscii(l.pass == null ? "" : l.pass).slice(0, 63),
    ota: l.ota === undefined ? true : !!l.ota,
    otaPass: tfeCleanAscii(l.otaPass == null ? "" : l.otaPass).slice(0, 32),
    ap: !!l.ap,
    port: clampNum(port, 1, 65535),
    host: (host || "tft-easy").slice(0, 32),
    destIp: tfeCleanAscii(l.destIp == null ? "255.255.255.255" : l.destIp).slice(0, 45),
    destPort: clampNum(destPort, 1, 65535)
  };
}



function demoDesign() {
  return {
    name: "Demo monitor",
    screen: {
      board: "4d_systems_esp32s3_gen4_r8n16", driver: "st7735", rotation: 0, bg: "#0b1220",
      pins: { mosi: 8, sclk: 9, cs: 11, dc: 12, rst: 13, bl: 10 }
    },
    link: defaultLink(),
    vars: [
      { name: "temp", type: "number", def: "24.5" },
      { name: "hum", type: "number", def: "60" },
      { name: "alarma", type: "number", def: "0" },
      { name: "msg", type: "text", def: "hola" },
      { name: "ok", type: "number", def: "1" }
    ],
    widgets: [
      { id: "w1", type: "panel", x: 0, y: 0, w: 128, h: 20, bg: "#1d4ed8", border: false, borderColor: "#93c5fd" },
      { id: "w2", type: "label", x: 0, y: 0, w: 128, h: 20, text: "TFT EASY", fg: "#ffffff", bg: "#1d4ed8", scale: 2, align: 1 },
      { id: "w3", type: "value", x: 4, y: 24, w: 120, h: 18, var: "temp", prefix: "Temp: ", suffix: "", decimals: 1, fg: "#38bdf8", bg: "#0b1220", scale: 2, align: 0 },
      { id: "w4", type: "value", x: 4, y: 44, w: 120, h: 18, var: "hum", prefix: "Hum: ", suffix: " %", decimals: 0, fg: "#34d399", bg: "#0b1220", scale: 2, align: 0 },
      { id: "w5", type: "bar", x: 4, y: 65, w: 120, h: 8, var: "hum", min: 0, max: 100, fg: "#34d399", bg: "#1e293b", borderColor: "#475569" },
      { id: "w6", type: "led", x: 5, y: 78, w: 16, h: 16, var: "alarma", onColor: "#ef4444", offColor: "#334155", bg: "#0b1220" },
      { id: "w7", type: "label", x: 25, y: 82, w: 80, h: 8, text: "ALARMA", fg: "#cbd5e1", bg: "#0b1220", scale: 1, align: 0 },
      { id: "w8", type: "message", x: 4, y: 98, w: 120, h: 22, var: "msg", fg: "#fde68a", bg: "#1e293b", scale: 2, align: 1 },
      { id: "w9", type: "button", x: 4, y: 126, w: 120, h: 22, var: "ok", text: "SISTEMA OK", onBg: "#16a34a", offBg: "#475569", onFg: "#ffffff", offFg: "#e2e8f0", scale: 2, radius: 5 }
    ],
    sim: { temp: "24.5", hum: "60", alarma: "0", msg: "hola", ok: "1" },
    nextId: 10
  };
}

function blankDesign() {
  return {
    name: "Mi interfaz",
    screen: JSON.parse(JSON.stringify(demoDesign().screen)),
    link: defaultLink(),
    vars: [], widgets: [], sim: {}, nextId: 1
  };
}

function normalizeWidget(raw) {
  const base = widgetDefaults(raw.type);
  if (!base) return null;
  const w = Object.assign({}, base, raw);
  w.type = raw.type;
  w.id = /^w\d+$/.test(String(raw.id || "")) ? String(raw.id) : "";
  w.x = intOr(w.x, base.x); w.y = intOr(w.y, base.y);
  w.w = Math.max(4, intOr(w.w, base.w)); w.h = Math.max(4, intOr(w.h, base.h));
  w.scale = [1, 2, 3, 4].includes(Number(w.scale)) ? Number(w.scale) : base.scale;
  w.align = [0, 1, 2].includes(Number(w.align)) ? Number(w.align) : (base.align || 0);
  w.var = typeof w.var === "string" ? w.var.trim() : "";
  const colorKeys = ["bg", "fg", "borderColor", "onColor", "offColor", "onBg", "offBg", "onFg", "offFg"];
  for (const k of colorKeys) if (k in w) w[k] = colorOr(w[k], base[k] || "#000000");
  const textKeys = ["text", "prefix", "suffix"];
  for (const k of textKeys) if (k in w) w[k] = String(w[k] == null ? "" : w[k]);
  if ("border" in w) w.border = !!w.border;
  if ("decimals" in w) w.decimals = clampNum(intOr(w.decimals, 1), 0, 4);
  if ("radius" in w) w.radius = Math.max(0, intOr(w.radius, 4));
  if ("min" in w) w.min = isFinite(parseFloat(w.min)) ? parseFloat(w.min) : 0;
  if ("max" in w) w.max = isFinite(parseFloat(w.max)) ? parseFloat(w.max) : 100;
  if ("autoHide" in w) w.autoHide = w.autoHide === undefined ? true : !!w.autoHide;
  if ("hideIpMs" in w) w.hideIpMs = clampNum(intOr(w.hideIpMs, 10000), 0, 86400000);
  if ("hideNoMs" in w) w.hideNoMs = clampNum(intOr(w.hideNoMs, 30000), 0, 86400000);
  if ("pin" in w) w.pin = clampNum(intOr(w.pin, -1), -1, 48);
  if ("pinActive" in w) w.pinActive = Number(w.pinActive) === 1 ? 1 : 0;
  if ("goTo" in w) w.goTo = String(w.goTo == null ? "" : w.goTo).trim();
  return w;
}

function normalizeDesign(raw) {
  const src = (raw && typeof raw === "object") ? raw : {};
  const out = {};
  out.name = typeof src.name === "string" && src.name.trim() ? src.name.trim() : "Mi interfaz";
  const scr = (src.screen && typeof src.screen === "object") ? src.screen : {};
  const driver = TFE_DRIVERS[scr.driver] ? scr.driver : "st7735";
  const board = (scr.board === "__otro" || TFE_BOARDS[scr.board]) ? scr.board : "4d_systems_esp32s3_gen4_r8n16";
  const pd = TFE_BOARDS[board] || TFE_BOARDS["4d_systems_esp32s3_gen4_r8n16"];
  const pins = (scr.pins && typeof scr.pins === "object") ? scr.pins : {};
  out.screen = {
    board,
    boardCustom: typeof scr.boardCustom === "string" ? scr.boardCustom : "",
    driver,
    rotation: [0, 1, 2, 3].includes(Number(scr.rotation)) ? Number(scr.rotation) : 0,
    bg: colorOr(scr.bg, "#0b1220"),
    pins: {
      mosi: intOr(pins.mosi, pd.mosi), sclk: intOr(pins.sclk, pd.sclk), cs: intOr(pins.cs, pd.cs),
      dc: intOr(pins.dc, pd.dc), rst: intOr(pins.rst, pd.rst), bl: intOr(pins.bl, pd.bl)
    }
  };
  // Touch XPT2046: habilitado por defecto solo en placas todo-en-uno (CYD)
  const tsrc = (scr.touch && typeof scr.touch === "object") ? scr.touch : {};
  const tp = (tsrc.pins && typeof tsrc.pins === "object") ? tsrc.pins : {};
  const tcal = (tsrc.cal && typeof tsrc.cal === "object") ? tsrc.cal : {};
  const tdef = pd.touch || TFE_TOUCH_DEFAULT;
  out.screen.touch = {
    enabled: tsrc.enabled === undefined ? !!pd.cyd : !!tsrc.enabled,
    pins: {
      irq: intOr(tp.irq, tdef.irq), mosi: intOr(tp.mosi, tdef.mosi), miso: intOr(tp.miso, tdef.miso),
      clk: intOr(tp.clk, tdef.clk), cs: intOr(tp.cs, tdef.cs)
    },
    cal: {
      xMin: intOr(tcal.xMin, 200), xMax: intOr(tcal.xMax, 3700),
      yMin: intOr(tcal.yMin, 240), yMax: intOr(tcal.yMax, 3800)
    }
  };
  out.link = normalizeLink(src.link);
  out.vars = [];
  if (Array.isArray(src.vars)) {
    for (const v of src.vars) {
      if (!v || typeof v !== "object") continue;
      const name = String(v.name || "").trim();
      if (!validVarName(name) || out.vars.some(x => x.name === name)) continue;
      out.vars.push({ name, type: v.type === "text" ? "text" : "number", def: String(v.def == null ? (v.type === "text" ? "" : "0") : v.def) });
    }
  }
  // Ventanas (pantallas completas): se guardan aparte y cada componente apunta a una
  out.windows = [];
  if (Array.isArray(src.windows)) {
    const usedWin = new Set();
    for (const rw of src.windows) {
      if (!rw || typeof rw !== "object") continue;
      let id = String(rw.id || "").trim();
      if (!/^v\d+$/.test(id) || usedWin.has(id)) {
        let n = out.windows.length + 1;
        while (usedWin.has("v" + n)) n++;
        id = "v" + n;
      }
      usedWin.add(id);
      const nm = tfeCleanAscii(String(rw.name == null ? "" : rw.name)).trim().slice(0, 24);
      out.windows.push({ id, name: nm || ("Ventana " + out.windows.length + 1) });
    }
  }
  if (!out.windows.length) out.windows.push({ id: "v1", name: "Ventana 1" });
  const winIds = new Set(out.windows.map(x => x.id));
  out.widgets = [];
  if (Array.isArray(src.widgets)) {
    for (const rw of src.widgets) {
      if (!rw || typeof rw !== "object" || !WIDGET_META[rw.type]) continue;
      const w = normalizeWidget(rw);
      if (w) out.widgets.push(w);
    }
  }
  for (const w of out.widgets) {
    w.win = winIds.has(w.win) ? w.win : out.windows[0].id;
    if (w.type === "button") w.goTo = winIds.has(w.goTo) && w.goTo !== w.win ? w.goTo : "";
  }
  let maxId = 0;
  for (const w of out.widgets) { const n = parseInt(String(w.id).replace(/\D/g, ""), 10) || 0; if (n > maxId) maxId = n; }
  const used = new Set();
  let next = maxId + 1;
  for (const w of out.widgets) {
    if (!w.id || used.has(w.id)) w.id = "w" + (next++);
    used.add(w.id);
  }
  out.nextId = next;
  // variables usadas por componentes que no estan declaradas: se crean
  for (const w of out.widgets) {
    if (w.var && !validVarName(w.var)) w.var = "";
    if (w.var && !out.vars.some(v => v.name === w.var)) {
      out.vars.push({ name: w.var, type: w.type === "message" ? "text" : "number", def: "" });
    }
  }
  out.sim = {};
  const simSrc = (src.sim && typeof src.sim === "object") ? src.sim : {};
  for (const v of out.vars) out.sim[v.name] = simSrc[v.name] !== undefined ? String(simSrc[v.name]) : v.def;
  return out;
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ app: "tft_easy", version: 1, design })); } catch (e) { /* sin almacenamiento */ }
  }, 200);
}

function loadInitialDesign() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const obj = JSON.parse(raw);
      if (obj && obj.design) return normalizeDesign(obj.design);
    }
  } catch (e) { /* ignorar */ }
  return normalizeDesign(demoDesign());
}

/* =====================================================================
   Vista previa (canvas)
   ===================================================================== */
function calcZoom(SW, SH) {
  if (ui.selZoom.value !== "auto") return Number(ui.selZoom.value) || 1;
  const aw = Math.max(60, ui.stage.clientWidth - 56);
  const ah = Math.max(60, Math.min(600, window.innerHeight - 250));
  return clampNum(Math.floor(Math.min(aw / SW, ah / SH)), 1, 6);
}

function roundRectPath(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCellText(ctx, text, x, y, W, H, scale, align, color, bg) {
  if (bg !== null && bg !== undefined) { ctx.fillStyle = bg; ctx.fillRect(x, y, W, H); }
  const s = tfeCleanAscii(text);
  const maxChars = Math.floor(W / (6 * scale));
  if (maxChars < 1) return;
  const t = s.slice(0, maxChars);
  if (!t.length) return;
  const cw = 6 * scale, total = t.length * cw;
  const startX = align === 1 ? x + Math.floor((W - total) / 2) : align === 2 ? x + W - total : x;
  const startY = y + Math.max(0, Math.floor((H - 8 * scale) / 2));
  ctx.fillStyle = color;
  ctx.font = (8 * scale) + 'px "Courier New", Consolas, monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  for (let i = 0; i < t.length; i++) ctx.fillText(t[i], startX + i * cw, startY);
}

function drawWidget(ctx, w) {
  const { x, y, w: W, h: H } = w;
  switch (w.type) {
    case "panel": {
      ctx.fillStyle = w.bg; ctx.fillRect(x, y, W, H);
      if (w.border) { ctx.strokeStyle = w.borderColor; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, W - 1), Math.max(0, H - 1)); }
      break;
    }
    case "label": {
      drawCellText(ctx, w.text, x, y, W, H, w.scale, w.align, w.fg, w.bg);
      break;
    }
    case "value": {
      const v = getVar(w.var);
      let val;
      if (!v) val = "?";
      else if (v.type === "number") val = fmtNum(design.sim[v.name] != null ? design.sim[v.name] : v.def, w.decimals);
      else val = String(design.sim[v.name] != null ? design.sim[v.name] : v.def);
      drawCellText(ctx, (w.prefix || "") + val + (w.suffix || ""), x, y, W, H, w.scale, w.align, w.fg, w.bg);
      break;
    }
    case "message": {
      const v = getVar(w.var);
      const val = v ? String(design.sim[v.name] != null ? design.sim[v.name] : v.def) : "";
      drawCellText(ctx, val, x, y, W, H, w.scale, w.align, w.fg, w.bg);
      break;
    }
    case "bar": {
      ctx.fillStyle = w.bg; ctx.fillRect(x, y, W, H);
      const v = getVar(w.var);
      let val = 0;
      if (v && v.type === "number") {
        const raw = String(design.sim[v.name] != null ? design.sim[v.name] : v.def).replace(",", ".");
        val = parseFloat(raw); if (!isFinite(val)) val = 0;
      }
      const min = isFinite(parseFloat(w.min)) ? parseFloat(w.min) : 0;
      const max = isFinite(parseFloat(w.max)) ? parseFloat(w.max) : 100;
      let pct = max > min ? (val - min) / (max - min) : 0;
      pct = Math.max(0, Math.min(1, pct));
      const innerW = Math.max(0, W - 2), innerH = Math.max(0, H - 2);
      const relleno = Math.floor(innerW * pct + 0.5);
      if (relleno > 0) { ctx.fillStyle = w.fg; ctx.fillRect(x + 1, y + 1, relleno, innerH); }
      ctx.strokeStyle = w.borderColor; ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, W - 1), Math.max(0, H - 1));
      break;
    }
    case "led": {
      ctx.fillStyle = w.bg; ctx.fillRect(x, y, W, H);
      const on = truthy(w.var);
      const r = Math.max(1, Math.floor((Math.min(W, H) - 2) / 2));
      const cx = Math.floor(x + W / 2), cy = Math.floor(y + H / 2);
      ctx.fillStyle = on ? w.onColor : w.offColor;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "button": {
      const on = truthy(w.var);
      const rr = Math.max(0, Math.min(intOr(w.radius, 4), Math.floor(Math.min(W, H) / 2)));
      roundRectPath(ctx, x, y, W, H, rr);
      ctx.fillStyle = on ? w.onBg : w.offBg; ctx.fill();
      drawCellText(ctx, w.text, x, y, W, H, w.scale, 1, on ? w.onFg : w.offFg, null);
      break;
    }
    case "wifi": {
      // Boton siempre visible; al tocarlo se muestra/oculta la notificacion con el estado/IP.
      drawCellText(ctx, w.text || "WiFi", x, y, W, H, w.scale, w.align, w.fg, w.bg);
      break;
    }
  }
}

function renderPreview() {
  const { w: SW, h: SH } = screenSize();
  const zoom = calcZoom(SW, SH);
  zoomNow = zoom;
  const dpr = window.devicePixelRatio || 1;
  const cv = ui.cv;
  cv.width = Math.round(SW * zoom * dpr);
  cv.height = Math.round(SH * zoom * dpr);
  cv.style.width = (SW * zoom) + "px";
  cv.style.height = (SH * zoom) + "px";
  const ctx = cv.getContext("2d");
  ctx.setTransform(zoom * dpr, 0, 0, zoom * dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = design.screen.bg;
  ctx.fillRect(0, 0, SW, SH);

  if (ui.chkGrid.checked) {
    ctx.save();
    ctx.strokeStyle = "rgba(148,163,184,0.20)";
    ctx.lineWidth = 1 / zoom;
    ctx.beginPath();
    for (let gx = 8; gx < SW; gx += 8) { ctx.moveTo(gx, 0); ctx.lineTo(gx, SH); }
    for (let gy = 8; gy < SH; gy += 8) { ctx.moveTo(0, gy); ctx.lineTo(SW, gy); }
    ctx.stroke();
    ctx.restore();
  }

  for (const w of winWidgets(activeWin)) drawWidget(ctx, w);

  const sel = selectedWidget();
  if (sel) {
    ctx.save();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = Math.max(1, 1.5 / zoom);
    ctx.setLineDash([4 / zoom * 2, 3 / zoom * 2]);
    ctx.strokeRect(sel.x, sel.y, sel.w, sel.h);
    ctx.setLineDash([]);
    if (!drag) {
      const hs = 8 / zoom;
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(sel.x + sel.w - hs / 2, sel.y + sel.h - hs / 2, hs, hs);
      ctx.strokeStyle = "#0b1220";
      ctx.lineWidth = Math.max(1, 1 / zoom);
      ctx.strokeRect(sel.x + sel.w - hs / 2, sel.y + sel.h - hs / 2, hs, hs);
    }
    ctx.restore();
  }
}

/* =====================================================================
   Propiedades
   ===================================================================== */
function fieldEl(label) {
  const f = document.createElement("div");
  f.className = "field";
  const l = document.createElement("label");
  l.textContent = label;
  f.appendChild(l);
  return f;
}

function clampWidget(w) {
  const { w: SW, h: SH } = screenSize();
  w.w = clampNum(intOr(w.w, 8), 4, Math.max(4, SW));
  w.h = clampNum(intOr(w.h, 8), 4, Math.max(4, SH));
  w.x = clampNum(intOr(w.x, 0), 0, Math.max(0, SW - w.w));
  w.y = clampNum(intOr(w.y, 0), 0, Math.max(0, SH - w.h));
}

function syncGeomInputs(w) {
  for (const k of ["x", "y", "w", "h"]) if (geomInputs[k]) geomInputs[k].value = w[k];
}

function refreshDatalist() {
  const dl = document.getElementById("varsDatalist");
  if (!dl) return;
  dl.innerHTML = "";
  for (const v of design.vars) {
    const o = document.createElement("option");
    o.value = v.name;
    dl.appendChild(o);
  }
}

function renderProps() {
  ui.props.innerHTML = "";
  geomInputs = {};
  const dl = document.createElement("datalist");
  dl.id = "varsDatalist";
  ui.props.appendChild(dl);
  const w = selectedWidget();
  if (!w) {
    const d = document.createElement("div");
    d.className = "empty-props";
    d.innerHTML = "Seleccioná un componente en la pantalla para editar sus propiedades.<br><br>💡 Arrastralo para moverlo y usá el <b>cuadradito de la esquina</b> para cambiarle el tamaño.";
    ui.props.appendChild(d);
    refreshDatalist();
    return;
  }
  const meta = WIDGET_META[w.type];
  const head = document.createElement("div");
  head.className = "field-label";
  head.innerHTML = 'Componente: <span style="color:#e5edf8">' + meta.label + '</span> <span class="type-badge">· ' + meta.hint + '</span>';
  ui.props.appendChild(head);

  const g = document.createElement("div");
  g.className = "grid2";
  ui.props.appendChild(g);

  const mkNum = (key, label, min, max, isFloat, parent) => {
    const f = fieldEl(label);
    const inp = document.createElement("input");
    inp.type = "number"; inp.min = min; inp.max = max; inp.step = isFloat ? "any" : 1;
    inp.value = w[key];
    inp.addEventListener("change", () => {
      let n = parseFloat(inp.value);
      if (!isFinite(n)) n = w[key];
      if (!isFloat) n = Math.round(n);
      n = clampNum(n, min, max);
      w[key] = n;
      if (!isFloat) clampWidget(w);
      syncGeomInputs(w);
      afterEdit(true);
    });
    f.appendChild(inp);
    if (["x", "y", "w", "h"].includes(key)) geomInputs[key] = inp;
    (parent || ui.props).appendChild(f);
  };

  mkNum("x", "X", 0, 2000, false, g);
  mkNum("y", "Y", 0, 2000, false, g);
  mkNum("w", "Ancho", 4, 2000, false, g);
  mkNum("h", "Alto", 4, 2000, false, g);

  for (const def of FIELD_DEFS[w.type] || []) {
    if (def.showIf && !def.showIf(w)) continue;
    if (def.t === "check") {
      const f = document.createElement("label");
      f.className = "check";
      f.style.margin = "2px 0 6px";
      const inp = document.createElement("input");
      inp.type = "checkbox"; inp.checked = !!w[def.k];
      inp.addEventListener("change", () => { w[def.k] = inp.checked; afterEdit(true); });
      f.appendChild(inp);
      f.appendChild(document.createTextNode(def.l));
      ui.props.appendChild(f);
    } else if (def.t === "color") {
      const f = fieldEl(def.l);
      const row = document.createElement("div");
      row.className = "color-row";
      const c = document.createElement("input");
      c.type = "color"; c.value = w[def.k];
      const h = document.createElement("input");
      h.type = "text"; h.maxLength = 7; h.value = w[def.k]; h.spellcheck = false;
      c.addEventListener("input", () => { w[def.k] = c.value; h.value = c.value; afterEdit(false); });
      h.addEventListener("change", () => {
        const col = colorOr(h.value, "");
        if (col) { w[def.k] = col; c.value = col; h.value = col; afterEdit(false); }
        else h.value = w[def.k];
      });
      row.appendChild(c); row.appendChild(h);
      f.appendChild(row);
      ui.props.appendChild(f);
    } else if (def.t === "select") {
      const f = fieldEl(def.l);
      const s = document.createElement("select");
      for (const [val, txt] of def.opts) {
        const o = document.createElement("option");
        o.value = val; o.textContent = txt;
        s.appendChild(o);
      }
      s.value = String(w[def.k]);
      s.addEventListener("change", () => { w[def.k] = Number(s.value); afterEdit(true); });
      f.appendChild(s);
      ui.props.appendChild(f);
    } else if (def.t === "number") {
      mkNum(def.k, def.l, def.min, def.max, !!def.float);
    } else if (def.t === "window") {
      const f = fieldEl(def.l);
      const s = document.createElement("select");
      const o0 = document.createElement("option");
      o0.value = ""; o0.textContent = "(no: cambia la variable / envía por UDP)";
      s.appendChild(o0);
      for (const win of design.windows) {
        if (win.id === w.win) continue;
        const o = document.createElement("option");
        o.value = win.id; o.textContent = "Mostrar " + win.name;
        s.appendChild(o);
      }
      s.value = w.goTo || "";
      s.addEventListener("change", () => { w.goTo = s.value || ""; afterEdit(true); });
      f.appendChild(s);
      const hint = document.createElement("div");
      hint.className = "type-badge";
      hint.textContent = w.goTo ? "Este botón cambia de ventana al tocarlo (no cambia la variable ni envía UDP)." : "Si elegís una ventana, el botón la muestra al tocarlo (no cambia la variable ni envía UDP).";
      f.appendChild(hint);
      ui.props.appendChild(f);
    } else if (def.t === "var") {
      const f = fieldEl(def.l);
      const inp = document.createElement("input");
      inp.type = "text"; inp.setAttribute("list", "varsDatalist"); inp.spellcheck = false; inp.autocomplete = "off";
      inp.placeholder = "nombre de variable";
      inp.value = w.var || "";
      inp.style.fontFamily = "Consolas, monospace";
      inp.addEventListener("change", () => {
        const name = inp.value.trim();
        if (name === "") {
          w.var = ""; inp.classList.remove("invalid");
          afterEdit(true);
          return;
        }
        const prob = varProblem(name);
        if (prob) {
          inp.classList.add("invalid");
          toast(prob, "err");
          inp.value = w.var || "";
          setTimeout(() => inp.classList.remove("invalid"), 900);
          return;
        }
        if (!getVar(name)) {
          const dflt = def.defType === "text" ? "" : "0";
          design.vars.push({ name, type: def.defType || "number", def: dflt });
          design.sim[name] = dflt;
        }
        w.var = name;
        inp.classList.remove("invalid");
        afterEdit(true);
      });
      f.appendChild(inp);
      const v = getVar(w.var);
      const hint = document.createElement("div");
      hint.className = "type-badge";
      hint.textContent = v ? "tipo: " + (v.type === "text" ? "texto" : "número") + " · se actualiza con " + v.name + ":valor"
                           : "escribí un nombre nuevo para crearla";
      f.appendChild(hint);
      ui.props.appendChild(f);
    } else {
      const f = fieldEl(def.l);
      const inp = document.createElement("input");
      inp.type = "text"; inp.value = w[def.k] == null ? "" : w[def.k];
      inp.placeholder = def.ph || ""; inp.spellcheck = false; inp.autocomplete = "off";
      inp.addEventListener("input", () => { w[def.k] = inp.value; afterEdit(false); });
      f.appendChild(inp);
      ui.props.appendChild(f);
    }
  }
}

/* =====================================================================
   Variables
   ===================================================================== */
function renderVars() {
  ui.varsList.innerHTML = "";
  if (!design.vars.length) {
    const d = document.createElement("div");
    d.className = "vars-empty";
    d.textContent = "Todavía no hay variables. Agregá una abajo o creala desde las propiedades de un componente.";
    ui.varsList.appendChild(d);
    return;
  }
  for (const v of design.vars) {
    const row = document.createElement("div");
    row.className = "var-row";
    const nm = document.createElement("span");
    nm.className = "vname"; nm.textContent = v.name; nm.title = v.name;
    const ty = document.createElement("select");
    ty.title = "Tipo de variable";
    for (const [val, txt] of [["number", "Número"], ["text", "Texto"]]) {
      const o = document.createElement("option");
      o.value = val; o.textContent = txt;
      ty.appendChild(o);
    }
    ty.value = v.type;
    ty.addEventListener("change", () => {
      v.type = ty.value === "text" ? "text" : "number";
      design.sim[v.name] = v.def;
      afterEdit(true);
    });
    const df = document.createElement("input");
    df.type = "text"; df.value = v.def; df.title = "Valor inicial"; df.spellcheck = false;
    df.addEventListener("input", () => { v.def = df.value; design.sim[v.name] = df.value; afterEdit(false); });
    const del = document.createElement("button");
    del.className = "del"; del.textContent = "✕"; del.title = "Eliminar variable";
    const uses = design.widgets.filter(w => w.var === v.name).length;
    if (uses > 0) del.disabled = true;
    del.addEventListener("click", () => {
      if (uses > 0) { toast("La variable '" + v.name + "' está en uso. Cambiá la variable del componente o borralo primero.", "err"); return; }
      design.vars = design.vars.filter(x => x !== v);
      delete design.sim[v.name];
      afterEdit(true);
    });
    row.appendChild(nm); row.appendChild(ty); row.appendChild(df); row.appendChild(del);
    ui.varsList.appendChild(row);
  }
}

function addVarFromForm() {
  const name = ui.newVarName.value.trim();
  const prob = varProblem(name);
  if (prob) { ui.newVarName.classList.add("invalid"); toast(prob, "err"); setTimeout(() => ui.newVarName.classList.remove("invalid"), 900); return; }
  if (getVar(name)) { ui.newVarName.classList.add("invalid"); toast("Ya existe una variable con ese nombre.", "err"); setTimeout(() => ui.newVarName.classList.remove("invalid"), 900); return; }
  const type = ui.newVarType.value === "text" ? "text" : "number";
  const def = ui.newVarDef.value;
  design.vars.push({ name, type, def });
  design.sim[name] = def;
  ui.newVarName.value = ""; ui.newVarDef.value = "";
  afterEdit(true);
  toast("Variable '" + name + "' agregada.", "ok");
}

function renderSimChips() {
  ui.simChips.innerHTML = "";
  for (const v of design.vars) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip";
    const val = design.sim[v.name] != null ? design.sim[v.name] : v.def;
    b.textContent = v.name + ": " + val;
    b.title = "Poner este valor en el monitor";
    b.addEventListener("click", () => { ui.uartInput.value = v.name + ": " + val; ui.uartInput.focus(); });
    ui.simChips.appendChild(b);
  }
}

/* =====================================================================
   Monitor UART simulado
   ===================================================================== */
function looksLikePair(s, i) {
  let k = i;
  while (k < s.length && s[k] === " ") k++;
  if (k >= s.length) return false;
  if (!/[A-Za-z_]/.test(s[k])) return false;
  while (k < s.length && /[A-Za-z0-9_]/.test(s[k])) k++;
  while (k < s.length && s[k] === " ") k++;
  return k < s.length && s[k] === ":";
}

function parseUartLine(line) {
  const s = String(line).trim();
  const pairs = [];
  if (!s) return pairs;
  let inicio = 0;
  while (inicio < s.length) {
    let fin = s.length;
    for (let j = s.indexOf(";", inicio); j >= 0; j = s.indexOf(";", j + 1)) {
      if (looksLikePair(s, j + 1)) { fin = j; break; }
    }
    const par = s.slice(inicio, fin);
    inicio = fin + 1;
    const sep = par.indexOf(":");
    if (sep > 0) pairs.push([par.slice(0, sep).trim(), par.slice(sep + 1)]);
  }
  return pairs;
}

function logLine(text, cls) {
  const div = document.createElement("div");
  if (cls) div.className = cls;
  const t = document.createElement("span");
  t.className = "t";
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  t.textContent = hh + ":" + mm + ":" + ss;
  div.appendChild(t);
  div.appendChild(document.createTextNode(text));
  ui.uartLog.appendChild(div);
  while (ui.uartLog.children.length > 80) ui.uartLog.removeChild(ui.uartLog.firstChild);
  ui.uartLog.scrollTop = ui.uartLog.scrollHeight;
}

/* =====================================================================
   Puente UDP local (sim.exe, compilado desde puente_udp.py): monitor real contra la placa
   - POST /enviar  {ip, port, msg}
   - GET  /recibir?desde=SEQ&espera=MS  (long-poll)
   ===================================================================== */
const BRIDGE_URL = "http://127.0.0.1:8765";
const BOARD_IP_KEY = "tft_easy_board_ip_v1";
let bridgeOn = false;
let bridgeSeq = 0;
let bridgeLoop = false;
let bridgeUdpPort = 4210;

function bridgeFetch(path, opts, timeoutMs) {
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), timeoutMs || 1500) : null;
  const o = Object.assign({}, opts || {}, ctl ? { signal: ctl.signal } : {});
  return fetch(BRIDGE_URL + path, o).then(r => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }).finally(() => { if (timer) clearTimeout(timer); });
}

function setBridgeUI() {
  const udp = design && design.link && design.link.mode === "udp";
  if (ui.monBridge) {
    ui.monBridge.textContent = bridgeOn ? "● Puente UDP conectado" : "● Puente UDP: sin conexión";
    ui.monBridge.className = "bridge " + (bridgeOn ? "on" : "off");
  }
  if (ui.monTag) {
    ui.monTag.textContent = bridgeOn ? "UDP real" : "simulador";
    ui.monTag.className = "tag" + (bridgeOn ? "" : " off");
  }
  if (ui.monProbe) ui.monProbe.textContent = bridgeOn ? "Reconectar" : "Buscar puente";
  if (ui.monBridgeHint) {
    ui.monBridgeHint.innerHTML = bridgeOn
      ? (udp
          ? "Puente activo (UDP " + bridgeUdpPort + "). Escribí la IP de la placa arriba y presioná <b>Enviar</b>: el mensaje va al simulador y también a la placa. La placa no contesta sola: acá abajo solo aparece lo que manda (por ej. los botones táctiles)."
          : "Puente activo, pero el proyecto está en modo <b>UART</b>: cambiá Comunicación a UDP para mandar a la placa por WiFi.")
      : "Sin puente el monitor es un simulador. Para mandar y recibir de la placa real, descargá <code>sim.exe</code> y ejecutalo (dejá la ventana abierta).";
  }
  if (ui.monIp) {
    ui.monIp.disabled = !bridgeOn || !udp;
    ui.monIp.title = (bridgeOn && udp) ? "IP o nombre .local de la placa" : "Disponible cuando el puente UDP está conectado y el modo es UDP";
  }
}

function bridgeLogPerdido() {
  if (bridgeOn) logLine("Puente UDP desconectado. El monitor sigue como simulador.", "warn");
  bridgeOn = false;
  setBridgeUI();
}

async function probeBridge(manual) {
  try {
    const st = await bridgeFetch("/estado", { cache: "no-store" }, 1200);
    if (!st || !st.ok) throw new Error("respuesta invalida");
    if (st.error) { logLine("Puente UDP con aviso: " + st.error, "warn"); }
    bridgeUdpPort = st.udpPort || 4210;
    let recien = false;
    if (!bridgeOn) {
      bridgeOn = true;
      recien = true;
      // No reenviar al log paquetes viejos que ya estaban en el puente antes de conectar
      if (typeof st.seq === "number" && st.seq > bridgeSeq) bridgeSeq = st.seq;
      logLine("Puente UDP conectado en " + BRIDGE_URL + " (escucha UDP " + bridgeUdpPort + ")", "ok");
    }
    setBridgeUI();
    if (!bridgeLoop) { bridgeLoop = true; bridgePoll(); }
    if (manual) toast("Puente UDP conectado.", "ok");
    // Si ya hay IP de placa, mandarle algo para que aprenda la direccion del puente
    // (asi los botones tactiles mandan sus datos a la app). La placa no contesta.
    if (recien) registrarEnPlaca();
    return true;
  } catch (e) {
    if (bridgeOn) logLine("Puente UDP desconectado. El monitor sigue como simulador.", "warn");
    bridgeOn = false;
    setBridgeUI();
    if (manual) toast("No encontré el puente. Descargá y ejecutá sim.exe (botón Descargar sim.exe).", "warn");
    return false;
  }
}

async function bridgePoll() {
  try {
    while (bridgeOn) {
      const r = await bridgeFetch("/recibir?desde=" + bridgeSeq + "&espera=15000", { cache: "no-store" }, 20000);
      if (!r || !r.ok) throw new Error("respuesta invalida");
      if (Array.isArray(r.paquetes)) {
        for (const p of r.paquetes) {
          if (p.seq <= bridgeSeq) continue;
          bridgeSeq = p.seq;
          aplicarEntrante(p.texto, p.ip, p.puerto);
        }
      }
      if (typeof r.seq === "number" && r.seq > bridgeSeq) bridgeSeq = r.seq;
    }
  } catch (e) {
    bridgeLogPerdido();
  } finally {
    bridgeLoop = false;
  }
}

function aplicarEntrante(texto, ip, puerto) {
  const t = String(texto == null ? "" : texto).trim();
  if (!t) return;
  logLine("← " + (ip ? ip + ":" + (puerto || "") + "  " : "") + t, "ok");
  const pairs = parseUartLine(t);
  let hubo = false;
  for (const [name, rawVal] of pairs) {
    const v = getVar(name);
    if (!v) continue;
    design.sim[name] = rawVal.trim();
    hubo = true;
  }
  if (hubo) afterEdit(false);
}

// Manda un "?" a la placa (lo ignora, no contesta) solo para que aprenda la
// direccion del puente: asi los botones tactiles llegan a la app y no solo por difusion.
function registrarEnPlaca() {
  if (!bridgeOn || design.link.mode !== "udp" || !ui.monIp) return;
  if (!String(ui.monIp.value || "").trim()) return;
  enviarPorPuente("?");
}

async function enviarPorPuente(texto) {
  if (!bridgeOn) return;
  if (design.link.mode !== "udp") { logLine("Modo UART: no se envió por UDP.", "warn"); return; }
  const ip = String(ui.monIp.value || "").trim();
  if (!ip) {
    logLine("Falta la IP de la placa (campo arriba del monitor).", "warn");
    toast("Escribí la IP de la placa para enviar por UDP.", "warn");
    return;
  }
  const port = clampNum(intOr(design.link.port, 4210), 1, 65535);
  try {
    const r = await bridgeFetch("/enviar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ip, port, msg: texto })
    }, 4000);
    if (!r || !r.ok) throw new Error((r && r.error) || "error");
    logLine("↗ UDP " + r.destino + "  (" + r.enviado + " bytes)", "dim");
  } catch (e) {
    logLine("✗ No se pudo enviar por UDP: " + (e && e.message ? e.message : e), "err");
  }
}

async function sendUart() {
  const raw = ui.uartInput.value;
  if (!raw.trim()) { toast("Escribí algo, por ejemplo: temp:20", "warn"); return; }
  const texto = raw.trim();
  logLine("> " + texto, "dim");
  const pairs = parseUartLine(texto);
  if (!pairs.length) {
    logLine("Formato no reconocido. Usá nombre:valor (ej: temp:20  o  msg: hola)", "warn");
    return;
  }
  let hubo = false;
  for (const [name, rawVal] of pairs) {
    const value = rawVal.trim();
    const v = getVar(name);
    if (!v) { logLine("✗ " + name + ": variable no definida (se ignora)", "err"); continue; }
    design.sim[name] = value;
    logLine("✓ " + name + " = " + value, "ok");
    hubo = true;
  }
  ui.uartInput.value = "";
  if (hubo) afterEdit(false);
  // Si hay puente y modo UDP, tambien va a la placa real
  if (bridgeOn) await enviarPorPuente(texto);
}

function resetSim() {
  for (const v of design.vars) design.sim[v.name] = v.def;
  afterEdit(false);
  logLine("Valores reiniciados a los iniciales", "dim");
}

/* =====================================================================
   Edicion / acciones
   ===================================================================== */
function afterEdit(rebuild) {
  if (rebuild) { renderProps(); renderVars(); }
  syncWindowUI();
  refreshDatalist();
  renderPreview();
  renderSimChips();
  updateInfo();
  save();
}

function syncWindowUI() {
  if (!ui.selWin) return;
  const cur = activeWindow();
  if (!design.windows.some(w => w.id === activeWin)) activeWin = design.windows[0].id;
  ui.selWin.innerHTML = "";
  for (const win of design.windows) {
    const o = document.createElement("option");
    o.value = win.id; o.textContent = win.name;
    ui.selWin.appendChild(o);
  }
  ui.selWin.value = activeWin;
  if (document.activeElement !== ui.winName) ui.winName.value = cur.name;
  ui.btnWinDel.disabled = design.windows.length <= 1;
  ui.btnWinAdd.title = "Crear una ventana nueva vacía";
}

function updateInfo() {
  const { w: SW, h: SH } = screenSize();
  const d = TFE_DRIVERS[design.screen.driver];
  ui.sizeInfo.textContent = SW + "×" + SH + " px · " + d.name + " · " + tfeBoardName(design) + " · rotación " + design.screen.rotation;
  const sel = selectedWidget();
  const winTxt = "Ventana: " + activeWindow().name + " (" + winWidgets(activeWin).length + ")";
  if (sel) {
    ui.selInfo.textContent = winTxt + " · Seleccionado: " + WIDGET_META[sel.type].label + " (" + sel.id + ") · x=" + sel.x + " y=" + sel.y + " · " + sel.w + "×" + sel.h;
  } else {
    ui.selInfo.textContent = winTxt + " · Ningún componente seleccionado · " + design.windows.length + " ventana(s)";
  }
}

/* ---------- ventanas ---------- */
function switchWindow(id) {
  if (!design.windows.some(w => w.id === id) || id === activeWin) return;
  activeWin = id;
  selectedId = null;
  afterEdit(true);
}

function addWindow() {
  let n = design.windows.length + 1;
  while (design.windows.some(w => w.id === "v" + n)) n++;
  const win = { id: "v" + n, name: "Ventana " + n };
  design.windows.push(win);
  activeWin = win.id;
  selectedId = null;
  afterEdit(true);
  toast("Ventana \"" + win.name + "\" creada. Agregá componentes y un botón que la abra.", "ok");
}

function duplicateWindow() {
  const srcWin = activeWindow();
  let n = design.windows.length + 1;
  while (design.windows.some(w => w.id === "v" + n)) n++;
  const win = { id: "v" + n, name: (srcWin.name + " (copia)").slice(0, 24) };
  design.windows.push(win);
  for (const w of winWidgets(srcWin.id)) {
    const copy = JSON.parse(JSON.stringify(w));
    copy.id = "w" + (design.nextId++);
    copy.win = win.id;
    design.widgets.push(copy);
  }
  activeWin = win.id;
  selectedId = null;
  afterEdit(true);
  toast("Ventana duplicada: \"" + win.name + "\".", "ok");
}

function deleteWindow() {
  if (design.windows.length <= 1) { toast("Tiene que quedar al menos una ventana.", "warn"); return; }
  const idx = design.windows.findIndex(w => w.id === activeWin);
  const win = design.windows[idx];
  design.windows.splice(idx, 1);
  design.widgets = design.widgets.filter(w => w.win !== win.id);
  for (const w of design.widgets) if (w.type === "button" && w.goTo === win.id) w.goTo = "";
  activeWin = design.windows[Math.max(0, Math.min(idx, design.windows.length - 1))].id;
  selectedId = null;
  afterEdit(true);
  toast("Ventana \"" + win.name + "\" eliminada.", "ok");
}

function setupCollapsibleCards() {
  document.querySelectorAll(".col .card").forEach(card => {
    const h = card.querySelector("h2");
    if (!h) return;
    const apply = (collapsed) => {
      card.classList.toggle("collapsed", collapsed);
      h.setAttribute("aria-expanded", String(!collapsed));
      h.title = collapsed ? "Clic para desplegar" : "Clic para plegar";
    };
    // Todos los paneles arrancan plegados; se despliegan al hacer clic en el titulo.
    apply(true);
    h.tabIndex = 0;
    const toggle = () => apply(!card.classList.contains("collapsed"));
    h.addEventListener("click", toggle);
    h.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
}

function buildPalette() {
  ui.palette.innerHTML = "";
  for (const [type, meta] of Object.entries(WIDGET_META)) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "pal-btn"; b.title = meta.hint;
    b.innerHTML = '<span class="ic">' + meta.ic + '</span><span>' + meta.label + '</span>';
    b.addEventListener("click", () => addWidget(type));
    ui.palette.appendChild(b);
  }
  if (!ui.btnDemo) {
    const b = document.createElement("button");
    b.id = "btnDemo"; b.type = "button"; b.className = "ghost small";
    b.style.cssText = "margin-top:8px;width:100%";
    b.textContent = "🎬 Cargar interfaz de ejemplo";
    b.addEventListener("click", () => loadDesign(demoDesign(), "Demo cargada. Probá enviar temp: 30 por el monitor."));
    ui.palette.insertAdjacentElement("afterend", b);
    ui.btnDemo = b;
  }
}

function addWidget(type) {
  const w = newWidget(type);
  if (!w) return;
  design.widgets.push(w);
  selectedId = w.id;
  afterEdit(true);
}

function duplicateSelected() {
  const w = selectedWidget();
  if (!w) { toast("Elegí un componente primero", "warn"); return; }
  const copy = JSON.parse(JSON.stringify(w));
  copy.id = "w" + (design.nextId++);
  const { w: SW, h: SH } = screenSize();
  copy.x = clampNum(w.x + 6, 0, Math.max(0, SW - w.w));
  copy.y = clampNum(w.y + 6, 0, Math.max(0, SH - w.h));
  design.widgets.push(copy);
  selectedId = copy.id;
  afterEdit(true);
}

function deleteSelected() {
  const w = selectedWidget();
  if (!w) { toast("Elegí un componente primero", "warn"); return; }
  design.widgets = design.widgets.filter(x => x.id !== w.id);
  selectedId = null;
  afterEdit(true);
}

function moveLayer(dir) {
  const idx = design.widgets.findIndex(w => w.id === selectedId);
  if (idx < 0) { toast("Elegí un componente primero", "warn"); return; }
  const ids = winWidgets(activeWin).map(w => w.id);
  const targetId = dir === "back" ? ids[0] : ids[ids.length - 1];
  if (design.widgets[idx].id === targetId) return;
  const target = design.widgets.findIndex(w => w.id === targetId);
  const [w] = design.widgets.splice(idx, 1);
  design.widgets.splice(target, 0, w);
  afterEdit(false);
}

/* =====================================================================
   Hardware (pantalla / placa / pines)
   ===================================================================== */
function buildSelects() {
  ui.selBoard.innerHTML = "";
  for (const [key, b] of Object.entries(TFE_BOARDS)) {
    const o = document.createElement("option");
    o.value = key; o.textContent = b.label;
    ui.selBoard.appendChild(o);
  }
  const o = document.createElement("option");
  o.value = "__otro"; o.textContent = "Otra… (escribir board)";
  ui.selBoard.appendChild(o);
  ui.selDriver.innerHTML = "";
  for (const [key, d] of Object.entries(TFE_DRIVERS)) {
    const op = document.createElement("option");
    op.value = key; op.textContent = d.name + " · " + d.w + "×" + d.h;
    ui.selDriver.appendChild(op);
  }
}

function syncLinkUI() {
  const l = design.link;
  const udp = l.mode === "udp";
  ui.selLink.value = l.mode;
  // Los ajustes UDP quedan siempre visibles, para cualquier placa/pantalla y en ambos modos.
  ui.linkUdpWrap.classList.remove("hidden");
  ui.linkUartHint.classList.toggle("hidden", udp);
  ui.linkSsid.value = l.ssid; ui.linkPass.value = l.pass;
  ui.linkOta.checked = !!l.ota; ui.linkOtaPass.value = l.otaPass || ""; ui.linkOtaPass.disabled = !l.ota;
  ui.linkAp.checked = l.ap;
  ui.linkApHint.style.display = l.ap ? "" : "none";
  ui.linkPort.value = l.port; ui.linkHost.value = l.host;
  if (ui.linkDestIp) ui.linkDestIp.value = l.destIp || "255.255.255.255";
  if (ui.linkDestPort) ui.linkDestPort.value = l.destPort || l.port;
  document.querySelectorAll(".linkName").forEach(el => { el.textContent = udp ? "UDP" : "UART"; });
  ui.uartInput.placeholder = "temp:20; msg: hola";
  if (ui.monIp && document.activeElement !== ui.monIp) {
    // La IP de la placa es de la PC (no del diseno): se guarda aparte en localStorage
    let bip = "";
    try { bip = localStorage.getItem(BOARD_IP_KEY) || ""; } catch (e) { /* sin almacenamiento */ }
    ui.monIp.value = bip;
  }
  if (typeof setBridgeUI === "function") setBridgeUI();
}

function syncHardwareUI() {
  const s = design.screen;
  ui.selBoard.value = s.board;
  ui.boardOtherWrap.classList.toggle("hidden", s.board !== "__otro");
  ui.boardOther.value = s.boardCustom || "";
  ui.selDriver.value = s.driver;
  ui.selRotation.value = String(s.rotation);
  ui.inpBg.value = s.bg; ui.inpBgHex.value = s.bg;
  ui.pinMosi.value = s.pins.mosi; ui.pinSclk.value = s.pins.sclk; ui.pinCs.value = s.pins.cs;
  ui.pinDc.value = s.pins.dc; ui.pinRst.value = s.pins.rst; ui.pinBl.value = s.pins.bl;
  const tc = s.touch || { enabled: false, pins: TFE_TOUCH_DEFAULT, cal: { xMin: 200, xMax: 3700, yMin: 240, yMax: 3800 } };
  ui.chkTouch.checked = !!tc.enabled;
  ui.touchWrap.classList.toggle("hidden", !tc.enabled);
  ui.touchIrq.value = tc.pins.irq; ui.touchMosi.value = tc.pins.mosi; ui.touchMiso.value = tc.pins.miso;
  ui.touchClk.value = tc.pins.clk; ui.touchCs.value = tc.pins.cs;
  ui.touchXMin.value = tc.cal.xMin; ui.touchXMax.value = tc.cal.xMax;
  ui.touchYMin.value = tc.cal.yMin; ui.touchYMax.value = tc.cal.yMax;
  syncLinkUI();
  ui.pinsSummary.textContent = "MOSI " + s.pins.mosi + " · SCLK " + s.pins.sclk + " · CS " + s.pins.cs + " · DC " + s.pins.dc + " · RST " + s.pins.rst + " · BL " + (s.pins.bl >= 0 ? s.pins.bl : "—");
}

/* =====================================================================
   Descargas / abrir / guardar
   ===================================================================== */
function download(filename, content, mime) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime || "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadZip() {
  const SW = screenSize();
  const files = [
    { name: "platformio.ini", data: tfeBuildPioIni(design) },
    { name: "src/main.cpp", data: tfeBuildMainCpp(design) },
    ...tfeBuildTftEasyFiles(design),
    { name: "README.md", data: tfeBuildReadme(design) },
    design.link.mode === "udp"
      ? { name: "enviar_udp.py", data: tfeBuildEnviarUdpPy(design) }
      : { name: "enviar_uart.py", data: tfeBuildEnviarPy(design) }
  ];
  download("tft_easy_" + design.screen.driver + "_" + SW.w + "x" + SW.h + ".zip", tfeMakeZip(files));
  toast("Proyecto descargado. Descomprimilo y corré: pio run -t upload" + (design.link.mode === "udp" && !design.link.ssid ? " (acordate de poner el SSID del WiFi)" : ""), "ok");
}

function loadDesign(raw, msg) {
  design = normalizeDesign(raw);
  activeWin = design.windows[0].id;
  selectedId = null;
  syncHardwareUI();
  afterEdit(true);
  if (msg) toast(msg, "ok");
}

function openDesignFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const obj = JSON.parse(String(reader.result));
      const src = obj && obj.design ? obj.design : obj;
      if (!src || typeof src !== "object" || !src.screen || !Array.isArray(src.widgets)) throw new Error("No parece un diseño de TFT Easy");
      loadDesign(src, "Diseño cargado: " + (src.name || file.name));
    } catch (err) {
      toast("No pude abrir el archivo: " + (err && err.message ? err.message : err), "err");
    }
  };
  reader.onerror = () => toast("No pude leer el archivo.", "err");
  reader.readAsText(file);
}

/* =====================================================================
   Eventos del canvas
   ===================================================================== */
function evtPos(e) {
  const r = ui.cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / zoomNow, y: (e.clientY - r.top) / zoomNow };
}

function inHandle(p, sel) {
  const hs = 10 / zoomNow;
  return p.x >= sel.x + sel.w - hs && p.x <= sel.x + sel.w + hs / 2 &&
         p.y >= sel.y + sel.h - hs && p.y <= sel.y + sel.h + hs / 2;
}

function updateCursor(e) {
  const p = evtPos(e);
  const sel = selectedWidget();
  if (sel && inHandle(p, sel)) { ui.cv.style.cursor = "nwse-resize"; return; }
  const list = winWidgets(activeWin);
  for (let i = list.length - 1; i >= 0; i--) {
    const w = list[i];
    if (p.x >= w.x && p.x <= w.x + w.w && p.y >= w.y && p.y <= w.y + w.h) { ui.cv.style.cursor = "move"; return; }
  }
  ui.cv.style.cursor = "default";
}



ui.cv.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  const p = evtPos(e);
  const sel = selectedWidget();
  if (sel && inHandle(p, sel)) {
    drag = { mode: "resize", id: sel.id, startX: p.x, startY: p.y, ow: sel.w, oh: sel.h };
    ui.cv.setPointerCapture(e.pointerId);
    renderPreview();
    return;
  }
  let hit = null;
  const list = winWidgets(activeWin);
  for (let i = list.length - 1; i >= 0; i--) {
    const w = list[i];
    if (p.x >= w.x && p.x <= w.x + w.w && p.y >= w.y && p.y <= w.y + w.h) { hit = w; break; }
  }
  if (hit) {
    if (selectedId !== hit.id) { selectedId = hit.id; renderProps(); }
    drag = { mode: "move", id: hit.id, startX: p.x, startY: p.y, ox: hit.x, oy: hit.y, moved: false };
    ui.cv.setPointerCapture(e.pointerId);
    ui.cv.style.cursor = "move";
    renderPreview();
    updateInfo();
  } else if (selectedId) {
    selectedId = null;
    renderProps();
    renderPreview();
    updateInfo();
  }
});



ui.cv.addEventListener("pointermove", (e) => {
  if (!drag) { updateCursor(e); return; }
  const p = evtPos(e);
  const w = design.widgets.find(x => x.id === drag.id);
  if (!w) return;
  const { w: SW, h: SH } = screenSize();
  const snap = ui.chkSnap.checked ? 4 : 1;
  if (drag.mode === "move") {
    let nx = drag.ox + (p.x - drag.startX);
    let ny = drag.oy + (p.y - drag.startY);
    nx = Math.round(nx / snap) * snap;
    ny = Math.round(ny / snap) * snap;
    w.x = clampNum(nx, 0, Math.max(0, SW - w.w));
    w.y = clampNum(ny, 0, Math.max(0, SH - w.h));
  } else {
    let nw = drag.ow + (p.x - drag.startX);
    let nh = drag.oh + (p.y - drag.startY);
    nw = Math.round(nw / snap) * snap;
    nh = Math.round(nh / snap) * snap;
    w.w = clampNum(nw, 6, Math.max(6, SW - w.x));
    w.h = clampNum(nh, 6, Math.max(6, SH - w.y));
  }
  syncGeomInputs(w);
  renderPreview();
  updateInfo();
});

function endDrag(e) {
  if (!drag) return;
  drag = null;
  if (e && e.pointerId !== undefined && ui.cv.hasPointerCapture && ui.cv.hasPointerCapture(e.pointerId)) {
    try { ui.cv.releasePointerCapture(e.pointerId); } catch (err) { /* nada */ }
  }
  renderProps();
  renderPreview();
  updateInfo();
  renderSimChips();
  save();
}
ui.cv.addEventListener("pointerup", endDrag);
ui.cv.addEventListener("pointercancel", endDrag);

window.addEventListener("keydown", (e) => {
  const t = e.target;
  const tag = (t && t.tagName) || "";
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || (t && t.isContentEditable)) return;
  const w = selectedWidget();
  if (!w) return;
  if (e.key === "Delete" || e.key === "Backspace") {
    e.preventDefault();
    deleteSelected();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
    e.preventDefault();
    duplicateSelected();
  } else if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    const step = e.shiftKey ? 4 : 1;
    if (e.key === "ArrowLeft") w.x -= step;
    else if (e.key === "ArrowRight") w.x += step;
    else if (e.key === "ArrowUp") w.y -= step;
    else if (e.key === "ArrowDown") w.y += step;
    clampWidget(w);
    afterEdit(true);
  }
});

/* =====================================================================
   Init
   ===================================================================== */
function init() {
  buildSelects();
  buildPalette();
  setupCollapsibleCards();
  design = loadInitialDesign();
  selectedId = null;
  syncHardwareUI();

  // --- hardware ---
  ui.selBoard.addEventListener("change", () => {
    const key = ui.selBoard.value;
    design.screen.board = key;
    if (TFE_BOARDS[key]) {
      design.screen.pins = { mosi: TFE_BOARDS[key].mosi, sclk: TFE_BOARDS[key].sclk, cs: TFE_BOARDS[key].cs, dc: TFE_BOARDS[key].dc, rst: TFE_BOARDS[key].rst, bl: TFE_BOARDS[key].bl };
      // Placas todo-en-uno (CYD): la pantalla viene soldada, se elige sola
      if (TFE_BOARDS[key].driver && TFE_DRIVERS[TFE_BOARDS[key].driver]) {
        design.screen.driver = TFE_BOARDS[key].driver;
      }
      // Orientacion recomendada de la placa (CYD: horizontal, rotacion 1)
      if (typeof TFE_BOARDS[key].rotation === "number") {
        design.screen.rotation = TFE_BOARDS[key].rotation;
      }
      // Touch: en CYD viene activado con sus pines; en las demas se apaga
      const meta = TFE_BOARDS[key];
      const tdef = meta.touch || TFE_TOUCH_DEFAULT;
      design.screen.touch = {
        enabled: !!meta.cyd,
        pins: { irq: tdef.irq, mosi: tdef.mosi, miso: tdef.miso, clk: tdef.clk, cs: tdef.cs },
        cal: (design.screen.touch && design.screen.touch.cal) ? design.screen.touch.cal : { xMin: 200, xMax: 3700, yMin: 240, yMax: 3800 }
      };
    }
    syncHardwareUI();
    afterEdit(false);
  });
  ui.boardOther.addEventListener("input", () => { design.screen.boardCustom = ui.boardOther.value; afterEdit(false); });
  ui.selDriver.addEventListener("change", () => { design.screen.driver = TFE_DRIVERS[ui.selDriver.value] ? ui.selDriver.value : "st7735"; afterEdit(false); });
  ui.selRotation.addEventListener("change", () => { design.screen.rotation = clampNum(intOr(ui.selRotation.value, 0), 0, 3); afterEdit(false); });
  ui.inpBg.addEventListener("input", () => { design.screen.bg = ui.inpBg.value; ui.inpBgHex.value = ui.inpBg.value; afterEdit(false); });
  ui.inpBgHex.addEventListener("change", () => {
    const col = colorOr(ui.inpBgHex.value, "");
    if (col) { design.screen.bg = col; ui.inpBg.value = col; ui.inpBgHex.value = col; afterEdit(false); }
    else ui.inpBgHex.value = design.screen.bg;
  });
  const pinPairs = [[ui.pinMosi, "mosi"], [ui.pinSclk, "sclk"], [ui.pinCs, "cs"], [ui.pinDc, "dc"], [ui.pinRst, "rst"], [ui.pinBl, "bl"]];
  for (const [el, key] of pinPairs) {
    el.addEventListener("change", () => {
      design.screen.pins[key] = clampNum(intOr(el.value, -1), -1, 48);
      syncHardwareUI();
      afterEdit(false);
    });
  }
  // --- touch XPT2046 ---
  ui.chkTouch.addEventListener("change", () => {
    design.screen.touch.enabled = ui.chkTouch.checked;
    syncHardwareUI();
    afterEdit(false);
  });
  const touchPins = [[ui.touchIrq, "irq", -1], [ui.touchMosi, "mosi", 0], [ui.touchMiso, "miso", 0], [ui.touchClk, "clk", 0], [ui.touchCs, "cs", 0]];
  for (const [el, key, min] of touchPins) {
    el.addEventListener("change", () => {
      design.screen.touch.pins[key] = clampNum(intOr(el.value, TFE_TOUCH_DEFAULT[key]), min, 48);
      syncHardwareUI();
      afterEdit(false);
    });
  }
  const touchCal = [[ui.touchXMin, "xMin", 200], [ui.touchXMax, "xMax", 3700], [ui.touchYMin, "yMin", 240], [ui.touchYMax, "yMax", 3800]];
  for (const [el, key, def] of touchCal) {
    el.addEventListener("change", () => {
      design.screen.touch.cal[key] = clampNum(intOr(el.value, def), 0, 4095);
      syncHardwareUI();
      afterEdit(false);
    });
  }

  // --- comunicacion ---
  ui.selLink.addEventListener("change", () => { design.link.mode = ui.selLink.value === "uart" ? "uart" : "udp"; syncLinkUI(); afterEdit(false); });
  ui.linkSsid.addEventListener("input", () => { design.link.ssid = tfeCleanAscii(ui.linkSsid.value).slice(0, 32); afterEdit(false); });
  ui.linkPass.addEventListener("input", () => { design.link.pass = tfeCleanAscii(ui.linkPass.value).slice(0, 63); afterEdit(false); });
  ui.linkOta.addEventListener("change", () => { design.link.ota = ui.linkOta.checked; syncLinkUI(); afterEdit(false); });
  ui.linkOtaPass.addEventListener("input", () => { design.link.otaPass = tfeCleanAscii(ui.linkOtaPass.value).slice(0, 32); afterEdit(false); });
  ui.linkAp.addEventListener("change", () => { design.link.ap = ui.linkAp.checked; syncLinkUI(); afterEdit(false); });
  ui.linkPort.addEventListener("change", () => { design.link.port = clampNum(intOr(ui.linkPort.value, 4210), 1, 65535); syncLinkUI(); afterEdit(false); });
  ui.linkHost.addEventListener("change", () => { design.link = normalizeLink(Object.assign({}, design.link, { host: ui.linkHost.value })); syncLinkUI(); afterEdit(false); });
  if (ui.linkDestIp) ui.linkDestIp.addEventListener("change", () => {
    design.link = normalizeLink(Object.assign({}, design.link, { destIp: ui.linkDestIp.value.trim() || "255.255.255.255" }));
    syncLinkUI(); afterEdit(false);
  });
  if (ui.linkDestPort) ui.linkDestPort.addEventListener("change", () => {
    design.link = normalizeLink(Object.assign({}, design.link, { destPort: ui.linkDestPort.value }));
    syncLinkUI(); afterEdit(false);
  });

  // --- toolbar / topbar ---
  ui.selZoom.addEventListener("change", renderPreview);
  ui.chkGrid.addEventListener("change", renderPreview);
  ui.chkSnap.addEventListener("change", renderPreview);
  ui.btnDup.addEventListener("click", duplicateSelected);
  ui.btnDel.addEventListener("click", deleteSelected);
  ui.btnBack.addEventListener("click", () => moveLayer("back"));
  ui.btnFront.addEventListener("click", () => moveLayer("front"));

  // --- ventanas ---
  ui.selWin.addEventListener("change", () => switchWindow(ui.selWin.value));
  ui.btnWinAdd.addEventListener("click", addWindow);
  ui.btnWinDup.addEventListener("click", duplicateWindow);
  ui.btnWinDel.addEventListener("click", deleteWindow);
  ui.winName.addEventListener("change", () => {
    const win = activeWindow();
    const nm = tfeCleanAscii(ui.winName.value).trim().slice(0, 24);
    win.name = nm || win.name;
    ui.winName.value = win.name;
    afterEdit(false);
  });

  ui.btnZip.addEventListener("click", downloadZip);
  ui.btnCpp.addEventListener("click", () => { download("main.cpp", tfeBuildMainCpp(design)); toast("main.cpp descargado.", "ok"); });
  ui.btnSave.addEventListener("click", () => {
    download("tft_easy_diseno.json", JSON.stringify({ app: "tft_easy", version: 1, design }, null, 2), "application/json");
    toast("Diseño guardado en .json", "ok");
  });
  ui.btnOpen.addEventListener("click", () => { ui.fileOpen.value = ""; ui.fileOpen.click(); });
  ui.fileOpen.addEventListener("change", () => { const f = ui.fileOpen.files && ui.fileOpen.files[0]; if (f) openDesignFile(f); });
  ui.btnNew.addEventListener("click", () => {
    if (!confirm("¿Empezar un diseño nuevo vacío? Se pierde el diseño actual (si no lo guardaste como .json).")) return;
    loadDesign(blankDesign(), "Diseño nuevo. Agregá componentes desde la paleta.");
    logLine("Diseño nuevo", "dim");
  });

  // --- variables ---
  ui.btnAddVar.addEventListener("click", addVarFromForm);
  ui.newVarName.addEventListener("keydown", (e) => { if (e.key === "Enter") addVarFromForm(); });
  ui.newVarDef.addEventListener("keydown", (e) => { if (e.key === "Enter") addVarFromForm(); });

  // --- monitor UART / UDP real ---
  ui.uartSend.addEventListener("click", sendUart);
  ui.uartInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendUart(); });
  ui.btnResetSim.addEventListener("click", resetSim);
  if (ui.monProbe) ui.monProbe.addEventListener("click", () => probeBridge(true));
  if (ui.monIp) ui.monIp.addEventListener("change", () => {
    const ip = ui.monIp.value.trim();
    try { localStorage.setItem(BOARD_IP_KEY, ip); } catch (e) { /* sin almacenamiento */ }
    // Al poner la IP, saludar a la placa para que los botones tactiles manden a la app
    registrarEnPlaca();
  });

  window.addEventListener("resize", () => { if (ui.selZoom.value === "auto") renderPreview(); });

  // --- primer render ---
  renderVars();
  renderProps();
  syncWindowUI();
  renderPreview();
  renderSimChips();
  updateInfo();
  refreshDatalist();
  logLine("Monitor listo. Escribí temp:20 o msg: hola y presioná Enter.", "dim");
  setBridgeUI();
  // Buscar el puente UDP local al arrancar y cada tanto si no esta
  probeBridge(false);
  setInterval(() => { if (!bridgeOn) probeBridge(false); }, 5000);
}

init();

