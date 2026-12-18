/* =====================================================================
   TFT Easy - generadores (sin DOM)
   - Datos de placas / pantallas
   - platformio.ini, main.cpp, README.md, enviar_uart.py
   - ZIP (sin compresion, con CRC32)
   ===================================================================== */
"use strict";

const TFE_DRIVERS = {
  st7735:  { define: "ST7735_DRIVER",  w: 128, h: 160, name: "ST7735",  spi: 27000000 },
  st7789:  { define: "ST7789_DRIVER",  w: 240, h: 240, name: "ST7789",  spi: 40000000 },
  ili9341: { define: "ILI9341_DRIVER", w: 240, h: 320, name: "ILI9341", spi: 40000000 },
  st7789_320: { define: "ST7789_DRIVER", w: 240, h: 320, name: "ST7789 · 240×320", spi: 40000000 },
  ili9488: { define: "ILI9488_DRIVER", w: 320, h: 480, name: "ILI9488", spi: 27000000 },
  gc9a01:  { define: "GC9A01_DRIVER",  w: 240, h: 240, name: "GC9A01",  spi: 27000000 }
};

const TFE_BOARDS = {
  "4d_systems_esp32s3_gen4_r8n16": { label: "4D Systems gen4 ESP32-S3 R8N16 ★", mosi: 8,  sclk: 9,  cs: 11, dc: 12, rst: 13, bl: 10, flash: 16 },
  "esp32-2432s028r": { label: "ESP32-2432S028R (CYD 2.8\" ILI9341) ★", pioBoard: "esp32dev", mosi: 13, sclk: 14, cs: 15, dc: 2, rst: -1, bl: 21, miso: 12, flash: 4,
                       driver: "ili9341", rotation: 1, define: "ILI9341_2_DRIVER", cyd: true, flags: [],
                       touch: { irq: 36, mosi: 32, miso: 39, clk: 25, cs: 33 } },
  "esp32-2432s028r_v3": { label: "ESP32-2432S028R v3 (CYD 2 USB, ST7789)", pioBoard: "esp32dev", mosi: 13, sclk: 14, cs: 15, dc: 2, rst: -1, bl: 21, miso: 12, flash: 4,
                       driver: "st7789_320", rotation: 1, define: "ST7789_DRIVER", cyd: true, flags: ["-DTFT_RGB_ORDER=TFT_BGR", "-DTFT_INVERSION_OFF"],
                       touch: { irq: 36, mosi: 32, miso: 39, clk: 25, cs: 33 } },
  "esp32dev":                      { label: "ESP32 Dev Module",                         miso:-1, mosi: 23, sclk: 18, cs: 15, dc: 2,  rst: 4,  bl: -1, flash: 4 },
  "esp32doit-devkit-v1":           { label: "DOIT DevKit V1",                            mosi: 23, sclk: 18, cs: 15, dc: 2,  rst: 4,  bl: -1, flash: 4 },
  "nodemcu-32s":                   { label: "NodeMCU-32S",                               mosi: 23, sclk: 18, cs: 15, dc: 2,  rst: 4,  bl: -1, flash: 4 },
  "esp32-s3-devkitc-1":            { label: "ESP32-S3 DevKitC-1",                        mosi: 11, sclk: 12, cs: 10, dc: 9,  rst: 8,  bl: -1, flash: 8 },
  "esp32-s2-saola-1":              { label: "ESP32-S2 Saola-1",                          mosi: 11, sclk: 12, cs: 10, dc: 9,  rst: 8,  bl: -1, flash: 4 },
  "esp32-c3-devkitm-1":            { label: "ESP32-C3 DevKitM-1",                        mosi: 6,  sclk: 4,  cs: 7,  dc: 5,  rst: 10, bl: -1, flash: 4 },
  "esp32-c6-devkitc-1":            { label: "ESP32-C6 DevKitC-1",                        mosi: 6,  sclk: 7,  cs: 4,  dc: 5,  rst: 8,  bl: -1, flash: 8 }
};

// Filtro antiruido del touch XPT2046 (CYD). Valores en unidades del touch (0..4095)
// y milisegundos. Se pueden tocar aca si una placa concreta es muy sensible o muy dura.
const TFE_TOUCH = {
  zMin: 380,       // presion minima aceptada (el library corta en 300)
  ms: 10,          // cada cuanto se lee el touch
  firme: 3,        // lecturas seguidas válidas para aceptar un toque
  maxDist: 250,    // diferencia maxima entre lecturas seguidas (coords crudas)
  libreMs: 120,    // tiempo sin tocar para volver a armar el detector
  reboteMs: 350    // tiempo minimo entre dos toques aceptados
};

function tfeCleanAscii(s) {
  let out = "";
  for (const ch of String(s == null ? "" : s)) {
    const c = ch.codePointAt(0);
    out += (c >= 32 && c <= 126) ? ch : "?";
  }
  return out;
}

function tfeRgb565(hex) {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(String(hex || "").trim());
  const n = m ? parseInt(m[1], 16) : 0;
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const v = ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3);
  return "0x" + v.toString(16).toUpperCase().padStart(4, "0");
}

function tfeCStr(s) {
  return '"' + tfeCleanAscii(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
}

function tfeCFloat(v) {
  let n = parseFloat(String(v).replace(",", "."));
  if (!isFinite(n)) n = 0;
  let s = String(n);
  if (!/[.eE]/.test(s)) s += ".0";
  return s + "f";
}

function tfeCInt(v, def) {
  const n = Math.round(parseFloat(v));
  return isFinite(n) ? n : def;
}

function tfeScreenSize(design) {
  const d = TFE_DRIVERS[design.screen.driver] || TFE_DRIVERS.st7735;
  const rot = Number(design.screen.rotation) || 0;
  return (rot % 2 === 0) ? { w: d.w, h: d.h } : { w: d.h, h: d.w };
}

function tfeBoardName(design) {
  if (design.screen.board === "__otro") {
    const c = String(design.screen.boardCustom || "").trim();
    return c || "esp32dev";
  }
  const meta = TFE_BOARDS[design.screen.board];
  if (meta && meta.pioBoard) return meta.pioBoard;
  return design.screen.board;
}

function tfeBoardMeta(design) {
  return TFE_BOARDS[design.screen.board] || null;
}

function tfeBoardLabel(design) {
  const meta = TFE_BOARDS[design.screen.board];
  return meta ? meta.label : tfeBoardName(design);
}

// Pines tipicos del XPT2046 en las CYD (y en modulos sueltos).
const TFE_TOUCH_DEFAULT = { irq: 36, mosi: 32, miso: 39, clk: 25, cs: 33 };

// Lee la configuracion de touch del diseno con valores seguros.
// design.screen.touch = { enabled, pins:{irq,mosi,miso,clk,cs}, cal:{xMin,xMax,yMin,yMax} }
function tfeTouchCfg(design) {
  const scr = (design && design.screen && typeof design.screen === "object") ? design.screen : {};
  const t = (scr.touch && typeof scr.touch === "object") ? scr.touch : {};
  const tp = (t.pins && typeof t.pins === "object") ? t.pins : {};
  const cal = (t.cal && typeof t.cal === "object") ? t.cal : {};
  const meta = tfeBoardMeta(design);
  const def = (meta && meta.touch) ? meta.touch : TFE_TOUCH_DEFAULT;
  const pin = (v, d, min) => { const n = Math.round(Number(v)); return isFinite(n) ? Math.max(min, Math.min(48, n)) : d; };
  const raw = (v, d) => { const n = Math.round(Number(v)); return isFinite(n) ? Math.max(0, Math.min(4095, n)) : d; };
  return {
    enabled: t.enabled === undefined ? !!(meta && meta.cyd) : !!t.enabled,
    pins: {
      irq: pin(tp.irq, def.irq, -1), mosi: pin(tp.mosi, def.mosi, 0), miso: pin(tp.miso, def.miso, 0),
      clk: pin(tp.clk, def.clk, 0), cs: pin(tp.cs, def.cs, 0)
    },
    cal: {
      xMin: raw(cal.xMin, 200), xMax: raw(cal.xMax, 3700),
      yMin: raw(cal.yMin, 240), yMax: raw(cal.yMax, 3800)
    }
  };
}

function tfeHasTouch(design) {
  const cfg = tfeTouchCfg(design);
  const udp = tfeLink(design).mode === "udp";
  // Touch se usa para botones y, en UDP, para el boton Estado WiFi (muestra/oculta la notificacion)
  return cfg.enabled && design.widgets.some(w => w.type === "button" || (udp && w.type === "wifi"));
}

function tfeLink(design) {
  const l = (design && design.link && typeof design.link === "object") ? design.link : {};
  const port = Math.round(Number(l.port));
  const p = (port >= 1 && port <= 65535) ? port : 4210;
  const destPortRaw = Math.round(Number(l.destPort));
  const destIp = tfeCleanAscii(l.destIp == null ? "255.255.255.255" : l.destIp).trim().slice(0, 45);
  const host = String(l.host || "").toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "");
  return {
    mode: l.mode === "uart" ? "uart" : "udp",
    ssid: tfeCleanAscii(l.ssid == null ? "" : l.ssid),
    pass: tfeCleanAscii(l.pass == null ? "" : l.pass),
    port: p,
    destIp: destIp || "255.255.255.255",
    destPort: (destPortRaw >= 1 && destPortRaw <= 65535) ? destPortRaw : p,
    ota: l.ota === undefined ? true : !!l.ota,
    otaPass: tfeCleanAscii(l.otaPass == null ? "" : l.otaPass).slice(0, 32),
    ap: !!l.ap,
    host: host || "tft-easy"
  };
}

function tfeBuildPioIni(design) {
  const scr = design.screen;
  const d = TFE_DRIVERS[scr.driver] || TFE_DRIVERS.st7735;
  const pio = scr.pins;
  // Clave real del board elegido (para CYD es "esp32-2432s028r", no el board de PlatformIO)
  const boardKey = design.screen.board;
  const boardMeta = (boardKey && boardKey !== "__otro") ? (TFE_BOARDS[boardKey] || null) : null;
  const board = tfeBoardName(design);
  const is4d = board === "4d_systems_esp32s3_gen4_r8n16";
  const isS3 = /esp32-s[23]/.test(board);
  const isCyd = !!(boardMeta && boardMeta.cyd);
  const useCustomPins = isCyd && boardMeta && boardMeta.miso !== undefined;
  const usbCdc = /^(esp32-s3-devkitc-1|esp32-s2-saola-1|esp32-c3-devkitm-1|esp32-c6-devkitc-1)$/.test(board);
  const cydFlags = (boardMeta && boardMeta.flags) ? boardMeta.flags : [];
  const useHspi = is4d || isS3 || isCyd;
  const touch = tfeHasTouch(design);
  const L = [];
  L.push("; ====================================================================");
  L.push(";  platformio.ini - generado por TFT Easy");
  L.push(";  Interfaz: " + (design.name || "Mi interfaz") + "  |  Pantalla: " + d.name + " (" + d.w + "x" + d.h + ")");
  L.push("; ====================================================================");
  L.push("");
  L.push("[env:" + board + "]");
  L.push("platform = espressif32");
  L.push("board = " + board);
  L.push("framework = arduino");
  L.push("monitor_speed = 115200");
  L.push("lib_deps =");
  L.push("  bodmer/TFT_eSPI");
  if (touch) L.push("  https://github.com/PaulStoffregen/XPT2046_Touchscreen.git");
  L.push("build_flags =");
  L.push("  -DUSER_SETUP_LOADED=1");
  if (useHspi) L.push("  -DUSE_HSPI_PORT");
  L.push("  -DSPI_FREQUENCY=" + d.spi);
  L.push("");
  L.push("  ; ---- Pines ----");
  const fm = useCustomPins ? boardMeta : pio;
  L.push("  -DTFT_MOSI=" + (useCustomPins ? boardMeta.mosi : fm.mosi));
  L.push("  -DTFT_SCLK=" + (useCustomPins ? boardMeta.sclk : fm.sclk));
  L.push("  -DTFT_CS=" + (useCustomPins ? boardMeta.cs : fm.cs));
  L.push("  -DTFT_DC=" + (useCustomPins ? boardMeta.dc : fm.dc));
  L.push("  -DTFT_RST=" + (useCustomPins ? boardMeta.rst : fm.rst));
  const misoVal = Number(useCustomPins ? boardMeta.miso : fm.miso);
  L.push("  -DTFT_MISO=" + (isFinite(misoVal) ? misoVal : -1));
  if (useCustomPins ? boardMeta.bl >= 0 : fm.bl >= 0) {
    L.push("  -DTFT_BL=" + (useCustomPins ? boardMeta.bl : fm.bl));
    L.push("  -DTFT_BACKLIGHT_ON=HIGH");
  }
  L.push("");
  L.push("  ; ---- Fuente clasica 6x8 (se escala en el codigo) ----");
  L.push("  -DLOAD_GLCD=1");
  L.push("");
  L.push("  ; ---- Driver de la pantalla ----");
  L.push("  -D" + (useCustomPins ? boardMeta.define : d.define) + "=1");
  L.push("  -DTFT_WIDTH=" + ((useCustomPins && boardMeta.w) ? boardMeta.w : d.w));
  L.push("  -DTFT_HEIGHT=" + ((useCustomPins && boardMeta.h) ? boardMeta.h : d.h));
  if (cydFlags.length > 0) {
    cydFlags.forEach(f => L.push("  " + f));
  }
  if (usbCdc) {
    L.push("");
    L.push("  ; Serial por USB nativo (placas sin puente USB-UART)");
    L.push("  -DARDUINO_USB_MODE=1");
    L.push("  -DARDUINO_USB_CDC_ON_BOOT=1");
  }
  return L.join("\n") + "\n";
}

function tfeBuildMainCpp(design) {
  const SW = tfeScreenSize(design);
  const scr = design.screen;
  const d = TFE_DRIVERS[scr.driver] || TFE_DRIVERS.st7735;
  const byName = new Map(design.vars.map(v => [v.name, v]));
  const touch = tfeHasTouch(design);
  const rot = Number(scr.rotation) || 0;
  const link = tfeLink(design);
  const udp = link.mode === "udp";
  const ota = udp && link.ota;
  const wifiWidgets = design.widgets.filter(w => w.type === "wifi");
  const hasWifi = wifiWidgets.length > 0;
  // Ocultado del estado WiFi: lo configuran los campos del primer widget wifi
  // (todos los widgets wifi se muestran/ocultan juntos).
  const wifiCfg = hasWifi ? wifiWidgets[0] : null;
  const wifiAuto = !!(wifiCfg && wifiCfg.autoHide !== false);
  const wifiHideIpMs = (wifiAuto && wifiCfg) ? Math.max(0, tfeCInt(wifiCfg.hideIpMs, 10000)) : 0;
  const wifiHideNoMs = (wifiAuto && wifiCfg) ? Math.max(0, tfeCInt(wifiCfg.hideNoMs, 30000)) : 0;
  const wifiPin = wifiCfg ? Math.max(-1, Math.min(48, tfeCInt(wifiCfg.pin, -1))) : -1;
  const wifiPinActive = (wifiCfg && Number(wifiCfg.pinActive) === 1) ? 1 : 0;
  // Ventanas (pantallas): cada componente pertenece a una; solo se dibuja la activa.
  const windows = (Array.isArray(design.windows) && design.windows.length) ? design.windows : [{ id: "v1", name: "Ventana 1" }];
  const winIndex = new Map(windows.map((w, i) => [w.id, i]));
  const winOf = (w) => winIndex.has(w.win) ? winIndex.get(w.win) : 0;
  // Llamadas a los widgets de una variable agrupadas por ventana (solo redibuja la activa)
  const drawVarFns = (list) => {
    const parts = [];
    for (let i = 0; i < windows.length; i++) {
      const fns = list.filter(w => winOf(w) === i).map(w => "tfe_" + w.id + "();");
      if (fns.length) parts.push("if (tfe_ventana_activa == " + i + ") { " + fns.join(" ") + " }");
    }
    return parts.join(" ");
  };
  const L = [];
  const p = (s) => L.push(s === undefined ? "" : s);

  p("/*");
  p(" * TFT Easy - interfaz generada automaticamente");
  p(" * Pantalla: " + d.name + " " + SW.w + "x" + SW.h + "  |  Rotacion: " + rot);
  p(" */");
  p("#include <Arduino.h>");
  p("#include <TFT_eSPI.h>");
  if (udp) {
    p("#include <WiFi.h>");
    p("#include <WiFiUdp.h>");
    p("#include <ESPmDNS.h>");
    if (ota) p("#include <ArduinoOTA.h>");
  }
  p("");
  p("TFT_eSPI tft = TFT_eSPI();");
  p("");

  if (touch) {
    const tc = tfeTouchCfg(design);
    p("// ---------- Touch XPT2046 (bus SPI propio, configurable en la app) ----------");
    p("#include <SPI.h>");
    p("#include <XPT2046_Touchscreen.h>");
    p("#define TFE_T_IRQ  " + (tc.pins.irq >= 0 ? tc.pins.irq : 255) + (tc.pins.irq >= 0 ? "" : "  // -1 = sin IRQ (polling)"));
    p("#define TFE_T_MOSI " + tc.pins.mosi);
    p("#define TFE_T_MISO " + tc.pins.miso);
    p("#define TFE_T_CLK  " + tc.pins.clk);
    p("#define TFE_T_CS   " + tc.pins.cs);
    p("#define TFE_TOUCH_X_MIN " + tc.cal.xMin);
    p("#define TFE_TOUCH_X_MAX " + tc.cal.xMax);
    p("#define TFE_TOUCH_Y_MIN " + tc.cal.yMin);
    p("#define TFE_TOUCH_Y_MAX " + tc.cal.yMax);
    p("SPIClass tfe_touchSPI(VSPI);");
    p("XPT2046_Touchscreen ts(TFE_T_CS, TFE_T_IRQ);");
    p("");
  }

  p("#define TFE_FONDO " + tfeRgb565(scr.bg));
  p("");
  p("// ---------- Variables ----------");
  for (const v of design.vars) {
    if (v.type === "text") p("String " + v.name + " = " + tfeCStr(v.def) + ";");
    else p("float " + v.name + " = " + tfeCFloat(v.def) + ";");
  }
  if (!design.vars.length) p("// (sin variables definidas)");

  p("");
  p("// ---------- Utilidades ----------");
  p("String tfe_limpiar(const String &t) {");
  p("  String r; r.reserve(t.length());");
  p("  for (unsigned int i = 0; i < t.length(); i++) {");
  p("    char c = t[i];");
  p("    r += (c >= 32 && c <= 126) ? c : '?';");
  p("  }");
  p("  return r;");
  p("}");
  p("");
  p("bool tfe_activo(const String &v) {");
  p("  String s = v; s.trim(); s.toLowerCase();");
  p("  if (s.length() == 0) return false;");
  p("  return !(s == \"0\" || s == \"false\" || s == \"off\" || s == \"no\" || s == \"apagado\");");
  p("}");
  p("");
  p("void tfe_texto(const String &texto, int x, int y, int w, int h, int escala, int alineacion, uint16_t color, uint16_t fondo) {");
  p("  tft.fillRect(x, y, w, h, fondo);");
  p("  int maxChars = w / (6 * escala);");
  p("  if (maxChars < 1) return;");
  p("  String s = tfe_limpiar(texto);");
  p("  if ((int)s.length() > maxChars) s = s.substring(0, maxChars);");
  p("  tft.setTextFont(1);");
  p("  tft.setTextSize(escala);");
  p("  tft.setTextColor(color, fondo);");
  p("  int yTexto = y + (h - 8 * escala) / 2;");
  p("  if (yTexto < y) yTexto = y;");
  p("  if (alineacion == 0) { tft.setTextDatum(TL_DATUM); tft.drawString(s, x, yTexto); }");
  p("  else if (alineacion == 1) { tft.setTextDatum(TC_DATUM); tft.drawString(s, x + w / 2, yTexto); }");
  p("  else { tft.setTextDatum(TR_DATUM); tft.drawString(s, x + w, yTexto); }");
  p("}");
  if (udp && hasWifi) {
    p("");
    p("// Estado de la red: el boton \"Estado WiFi\" siempre se dibuja; la notificacion");
    p("// (estado/IP) se muestra u oculta con touch, con el pin fisico o sola tras un tiempo.");
    p("#define TFE_WIFI_OCULTAR_IP_MS  " + wifiHideIpMs + "  // 0 = no ocultar la notificacion tras mostrar la IP");
    p("#define TFE_WIFI_OCULTAR_SIN_MS " + wifiHideNoMs + "  // 0 = no ocultar la notificacion si nunca conecta");
    p("#define TFE_WIFI_PIN            " + wifiPin + "  // -1 = sin pin fisico");
    p("#define TFE_WIFI_PIN_ACTIVO     " + wifiPinActive + "  // 0 = LOW (a GND), 1 = HIGH (a 3V3)");
    p("String tfe_estado_red = \"WiFi: iniciando...\";");
    p("bool tfe_wifi_aviso = true;  // true = se ve la notificacion; false = se ve el texto del boton");
    p("bool tfe_wifi_mostro_ip = false;");
    p("bool tfe_wifi_pin_ant = false;");
    p("unsigned long tfe_wifi_pin_ms = 0;");
    p("unsigned long tfe_wifi_arranque_ms = 0;");
    p("unsigned long tfe_wifi_mostrado_ms = 0;");
  }

  p("");
  p("// ---------- Ventanas (pantallas): 0 = " + windows.map(w => tfeCleanAscii(w.name)).join(", ") + " ----------");
  p("int tfe_ventana_activa = 0;  // ventana visible al arrancar");
  for (const w of design.widgets) {
    const v = byName.get(w.var);
    const X = w.x, Y = w.y, W = w.w, H = w.h;
    p("");
    p("void tfe_" + w.id + "() {");
    switch (w.type) {
      case "panel":
        p("  tft.fillRect(" + X + ", " + Y + ", " + W + ", " + H + ", " + tfeRgb565(w.bg) + ");");
        if (w.border) p("  tft.drawRect(" + X + ", " + Y + ", " + W + ", " + H + ", " + tfeRgb565(w.borderColor) + ");");
        break;
      case "label":
        p("  tfe_texto(" + tfeCStr(w.text) + ", " + X + ", " + Y + ", " + W + ", " + H + ", " + w.scale + ", " + w.align + ", " + tfeRgb565(w.fg) + ", " + tfeRgb565(w.bg) + ");");
        break;
      case "value": {
        let valExpr = !v ? 'String("?")' : (v.type === "number" ? "String(" + v.name + ", " + Math.max(0, Math.min(4, tfeCInt(w.decimals, 1))) + ")" : v.name);
        p("  String s = String(" + tfeCStr(w.prefix || "") + ") + " + valExpr + " + String(" + tfeCStr(w.suffix || "") + ");");
        p("  tfe_texto(s, " + X + ", " + Y + ", " + W + ", " + H + ", " + w.scale + ", " + w.align + ", " + tfeRgb565(w.fg) + ", " + tfeRgb565(w.bg) + ");");
        break;
      }
      case "message": {
        let valExpr = !v ? 'String("")' : (v.type === "number" ? "String(" + v.name + ")" : v.name);
        p("  tfe_texto(" + valExpr + ", " + X + ", " + Y + ", " + W + ", " + H + ", " + w.scale + ", " + w.align + ", " + tfeRgb565(w.fg) + ", " + tfeRgb565(w.bg) + ");");
        break;
      }
      case "bar": {
        const min = isFinite(parseFloat(w.min)) ? parseFloat(w.min) : 0;
        const max = isFinite(parseFloat(w.max)) ? parseFloat(w.max) : 100;
        p("  tft.fillRect(" + X + ", " + Y + ", " + W + ", " + H + ", " + tfeRgb565(w.bg) + ");");
        p("  float tfe_val = " + ((v && v.type === "number") ? v.name : "0.0f") + ";");
        p("  float tfe_pct = " + (max <= min ? "0.0f" : "((tfe_val - " + tfeCFloat(min) + ") / " + tfeCFloat(max - min) + ")") + ";");
        p("  if (tfe_pct < 0.0f) tfe_pct = 0.0f; if (tfe_pct > 1.0f) tfe_pct = 1.0f;");
        p("  int tfe_relleno = (int)((" + Math.max(0, W - 2) + ") * tfe_pct + 0.5f);");
        p("  if (tfe_relleno > 0) tft.fillRect(" + (X + 1) + ", " + (Y + 1) + ", tfe_relleno, " + Math.max(0, H - 2) + ", " + tfeRgb565(w.fg) + ");");
        p("  tft.drawRect(" + X + ", " + Y + ", " + W + ", " + H + ", " + tfeRgb565(w.borderColor) + ");");
        break;
      }
      case "led": {
        const r = Math.max(1, Math.floor((Math.min(W, H) - 2) / 2));
        const cx = Math.floor(X + W / 2), cy = Math.floor(Y + H / 2);
        let onExpr = !v ? "false" : (v.type === "number" ? "(" + v.name + " != 0.0f)" : "tfe_activo(" + v.name + ")");
        p("  tft.fillRect(" + X + ", " + Y + ", " + W + ", " + H + ", " + tfeRgb565(w.bg) + ");");
        p("  bool on = " + onExpr + ";");
        p("  tft.fillCircle(" + cx + ", " + cy + ", " + r + ", on ? " + tfeRgb565(w.onColor) + " : " + tfeRgb565(w.offColor) + ");");
        break;
      }
      case "button": {
        const rr = Math.max(0, Math.min(tfeCInt(w.radius, 4), Math.floor(Math.min(W, H) / 2)));
        let onExpr = !v ? "false" : (v.type === "number" ? "(" + v.name + " != 0.0f)" : "tfe_activo(" + v.name + ")");
        p("  bool on = " + onExpr + ";");
        p("  uint16_t fondo = on ? " + tfeRgb565(w.onBg) + " : " + tfeRgb565(w.offBg) + ";");
        p("  uint16_t tinta = on ? " + tfeRgb565(w.onFg) + " : " + tfeRgb565(w.offFg) + ";");
        p("  tft.fillRoundRect(" + X + ", " + Y + ", " + W + ", " + H + ", " + rr + ", fondo);");
        p("  int maxChars = " + W + " / (6 * " + w.scale + ");");
        p("  String s = tfe_limpiar(" + tfeCStr(w.text) + ");");
        p("  if (maxChars < 1) return;");
        p("  if ((int)s.length() > maxChars) s = s.substring(0, maxChars);");
        p("  tft.setTextFont(1); tft.setTextSize(" + w.scale + "); tft.setTextColor(tinta, fondo); tft.setTextDatum(MC_DATUM);");
        p("  tft.drawString(s, " + (X + Math.floor(W / 2)) + ", " + (Y + Math.floor(H / 2)) + ");");
        break;
      }
      case "wifi": {
        if (udp) {
          const label = tfeCStr(w.text == null || w.text === "" ? "WiFi" : w.text);
          p("  if (tfe_wifi_aviso) tfe_texto(tfe_estado_red, " + X + ", " + Y + ", " + W + ", " + H + ", " + w.scale + ", " + w.align + ", " + tfeRgb565(w.fg) + ", " + tfeRgb565(w.bg) + ");");
          p("  else tfe_texto(" + label + ", " + X + ", " + Y + ", " + W + ", " + H + ", " + w.scale + ", " + w.align + ", " + tfeRgb565(w.fg) + ", " + tfeRgb565(w.bg) + ");");
        } else {
          p("  tfe_texto(\"UART (sin WiFi)\", " + X + ", " + Y + ", " + W + ", " + H + ", " + w.scale + ", " + w.align + ", " + tfeRgb565(w.fg) + ", " + tfeRgb565(w.bg) + ");");
        }
        break;
      }
    }
    p("}");
  }

  if (udp && hasWifi) {
    p("");
    p("void tfe_dibujar_estado_red(const String &msg) {");
    p("  if (msg == tfe_estado_red) return;");
    p("  tfe_estado_red = msg;");
    p("  if (!tfe_wifi_mostro_ip && (msg.startsWith(\"AP:\") || (msg.length() > 0 && msg[0] >= '0' && msg[0] <= '9'))) {");
    p("    tfe_wifi_mostro_ip = true;");
    p("    tfe_wifi_mostrado_ms = millis();");
    p("  }");
    p("  if (!tfe_wifi_aviso) return;");
    for (const w of wifiWidgets) p("  if (tfe_ventana_activa == " + winOf(w) + ") tfe_" + w.id + "();");
    p("}");
  }

  p("");
  p("void tfe_dibujar_todo() {");
  p("  tft.fillScreen(TFE_FONDO);");
  for (let i = 0; i < windows.length; i++) {
    const ws = design.widgets.filter(w => winOf(w) === i);
    if (!ws.length) continue;
    p("  " + (i === 0 ? "if" : "else if") + " (tfe_ventana_activa == " + i + ") {");
    for (const w of ws) p("    tfe_" + w.id + "();");
    p("  }");
  }
  p("}");
  p("");
  p("// Cambia de ventana y redibuja solo los componentes de la nueva.");
  p("void tfe_mostrar_ventana(int v) {");
  p("  if (v < 0 || v >= " + windows.length + ") return;");
  p("  if (v == tfe_ventana_activa) return;");
  p("  tfe_ventana_activa = v;");
  p("  tfe_dibujar_todo();");
  p("}");

  if (udp && hasWifi) {
    p("");
    p("void tfe_wifi_redibujar() {");
    for (const w of wifiWidgets) p("  if (tfe_ventana_activa == " + winOf(w) + ") tfe_" + w.id + "();");
    p("}");
    p("");
    p("void tfe_wifi_mostrar() {");
    p("  if (tfe_wifi_aviso) return;");
    p("  tfe_wifi_aviso = true;");
    p("  // Reiniciar el tiempo para que la notificacion se vea un rato antes de ocultarse sola");
    p("  if (tfe_wifi_mostro_ip) tfe_wifi_mostrado_ms = millis();");
    p("  else tfe_wifi_arranque_ms = millis();");
    p("  tfe_wifi_redibujar();");
    p("}");
    p("");
    p("void tfe_wifi_ocultar() {");
    p("  if (!tfe_wifi_aviso) return;");
    p("  tfe_wifi_aviso = false;");
    p("  tfe_wifi_redibujar();  // vuelve a mostrar el texto del boton");
    p("}");
    p("");
    p("void tfe_wifi_toggle() {");
    p("  if (tfe_wifi_aviso) tfe_wifi_ocultar(); else tfe_wifi_mostrar();");
    p("}");
    p("");
    p("void tfe_wifi_tick() {");
    if (wifiPin >= 0) {
      p("  bool activo = (digitalRead(TFE_WIFI_PIN) == (TFE_WIFI_PIN_ACTIVO ? HIGH : LOW));");
      p("  if (activo != tfe_wifi_pin_ant && millis() - tfe_wifi_pin_ms >= 50) {");
      p("    tfe_wifi_pin_ms = millis();");
      p("    tfe_wifi_pin_ant = activo;");
      p("    if (activo) tfe_wifi_toggle();  // una pulsacion muestra, la siguiente quita");
      p("  }");
    }
    p("  if (!tfe_wifi_aviso) return;");
    p("  unsigned long ahora = millis();");
    p("  if (tfe_wifi_mostro_ip) {");
    p("    if (TFE_WIFI_OCULTAR_IP_MS > 0 && ahora - tfe_wifi_mostrado_ms >= (unsigned long)TFE_WIFI_OCULTAR_IP_MS) tfe_wifi_ocultar();");
    p("  } else {");
    p("    if (TFE_WIFI_OCULTAR_SIN_MS > 0 && ahora - tfe_wifi_arranque_ms >= (unsigned long)TFE_WIFI_OCULTAR_SIN_MS) tfe_wifi_ocultar();");
    p("  }");
    p("}");
  }

  p("");
  p("void tfe_aplicar(const String &nombre, const String &valor) {");
  p("  String n = nombre; n.trim();");
  p("  String v = valor; v.trim();");
  for (const v of design.vars) {
    const fns = drawVarFns(design.widgets.filter(w => w.var === v.name));
    if (v.type === "text") p("  if (n == " + tfeCStr(v.name) + ") { " + v.name + " = v; " + (fns ? fns + " " : "") + "return; }");
    else p("  if (n == " + tfeCStr(v.name) + ") { " + v.name + " = v.toFloat(); " + (fns ? fns + " " : "") + "return; }");
  }
  p("}");
  p("");
  p("bool tfe_parece_par(const String &s, int desde) {");
  p("  int n = s.length(), i = desde;");
  p("  while (i < n && s[i] == ' ') i++;");
  p("  if (i >= n) return false;");
  p("  char c = s[i];");
  p("  if (!((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || c == '_')) return false;");
  p("  while (i < n) { c = s[i]; if (!((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '_')) break; i++; }");
  p("  while (i < n && s[i] == ' ') i++;");
  p("  return i < n && s[i] == ':';");
  p("}");
  p("");
  p("void tfe_procesar(const String &linea) {");
  p("  String s = linea; s.trim(); if (!s.length()) return;");
  p("  int n = s.length(), inicio = 0;");
  p("  while (inicio < n) {");
  p("    int fin = n;");
  p("    for (int j = s.indexOf(';', inicio); j >= 0; j = s.indexOf(';', j + 1)) { if (tfe_parece_par(s, j + 1)) { fin = j; break; } }");
  p("    String par = s.substring(inicio, fin); inicio = fin + 1;");
  p("    int sep = par.indexOf(':'); if (sep > 0) tfe_aplicar(par.substring(0, sep), par.substring(sep + 1));");
  p("  }");
  p("}");
  p("");

  if (!udp) {
    p("String tfe_linea = \"\";");
    p("void tfe_leer_uart() { while (Serial.available() > 0) { char c = (char)Serial.read(); if (c == '\\n' || c == '\\r') { if (tfe_linea.length() > 0) { tfe_procesar(tfe_linea); tfe_linea = \"\"; } } else if (tfe_linea.length() < 160) tfe_linea += c; } }");
    p("void tfe_enviar(const String &texto) { Serial.println(texto); }");
    p("void tfe_red_iniciar() {}");
  } else {
    p("#define TFE_WIFI_SSID " + tfeCStr(link.ssid));
    p("#define TFE_WIFI_PASS " + tfeCStr(link.pass));
    p("#define TFE_UDP_PORT  " + link.port);
    const destIpFw = (link.ap && link.destIp === "255.255.255.255") ? "192.168.4.255" : link.destIp;
    p("#define TFE_DESTINO_IP " + tfeCStr(destIpFw) + "  // a donde mandan los botones tactiles si nadie le escribio antes");
    p("#define TFE_DESTINO_PUERTO " + link.destPort);
    p("#define TFE_HOSTNAME  " + tfeCStr(link.host));
    if (ota) p("#define TFE_OTA_PASS  " + tfeCStr(link.otaPass) + "  // vacio = OTA sin contrasena");
    p("");
    p("WiFiUDP tfe_udp;");
    p("bool tfe_udp_listo = false;");
    if (ota) p("bool tfe_ota_iniciada = false;");
    p("bool tfe_mdns = false;");
    p("IPAddress tfe_remoto;");
    p("uint16_t tfe_remoto_puerto = 0;");
    p("unsigned long tfe_red_tick = 0;");
    p("uint8_t tfe_red_puntos = 0;");
    p("wl_status_t tfe_ultimo_st = WL_IDLE_STATUS;");
    p("");
    p("void tfe_red_iniciar() {");
    p("  WiFi.setHostname(TFE_HOSTNAME);");
    if (link.ap) {
      p("  WiFi.disconnect(true);");
      p("  WiFi.mode(WIFI_AP);");
      p("  if (strlen(TFE_WIFI_PASS) >= 8) WiFi.softAP(TFE_WIFI_SSID, TFE_WIFI_PASS);");
      p("  else WiFi.softAP(TFE_WIFI_SSID);");
      if (hasWifi) p("  tfe_dibujar_estado_red(String(\"AP: \") + TFE_WIFI_SSID + \" (192.168.4.1)\");");
      p("  Serial.println(F(\"AP iniciado en 192.168.4.1\"));");
    } else {
      p("  WiFi.disconnect(true);");
      p("  delay(100);");
      p("  WiFi.mode(WIFI_STA);");
      p("  WiFi.setAutoReconnect(true);");
      p("  WiFi.begin(TFE_WIFI_SSID, TFE_WIFI_PASS);");
      if (hasWifi) p("  tfe_dibujar_estado_red(String(\"WiFi: conectando a \") + TFE_WIFI_SSID + \"...\");");
      p("  Serial.print(F(\"Conectando WiFi SSID=\")); Serial.println(TFE_WIFI_SSID);");
    }
    p("}");
    p("");
    p("void tfe_red() {");
    p("  bool ok = " + (link.ap ? "true" : "(WiFi.status() == WL_CONNECTED)") + ";");
    p("  if (ok && !tfe_udp_listo) {");
    p("    tfe_udp.begin(TFE_UDP_PORT);");
    p("    if (tfe_mdns) MDNS.end();");
    p("    tfe_mdns = MDNS.begin(TFE_HOSTNAME);");
    p("    tfe_udp_listo = true;");
    p("    String ipStr = (" + (link.ap ? "WiFi.softAPIP()" : "WiFi.localIP()") + ").toString();");
    if (hasWifi) p("    tfe_dibujar_estado_red(ipStr);");
    p("    Serial.print(F(\"UDP escuchando en \")); Serial.print(ipStr); Serial.print(':'); Serial.println(TFE_UDP_PORT);");
    if (ota) p("    Serial.print(F(\"OTA lista en \")); Serial.print(TFE_HOSTNAME); Serial.println(F(\".local\"));");
    p("  } else if (!ok && tfe_udp_listo) {");
    p("    tfe_udp.stop();");
    if (ota) p("    ArduinoOTA.end(); tfe_ota_iniciada = false;");
    p("    tfe_udp_listo = false;");
    if (hasWifi) p("    tfe_dibujar_estado_red(\"WiFi: reconectando...\");");
    p("  }");
    if (!link.ap) {
      p("  wl_status_t st = WiFi.status();");
      p("  if (st != tfe_ultimo_st) {");
      p("    tfe_ultimo_st = st;");
      p("    Serial.print(F(\"WiFi status=\")); Serial.println((int)st);");
      p("  }");
      if (hasWifi) {
        p("  if (!ok && millis() - tfe_red_tick >= 500) {");
        p("    tfe_red_tick = millis();");
        p("    tfe_red_puntos = (tfe_red_puntos % 3) + 1;");
        p("    String pts = \"\"; for (uint8_t i = 0; i < tfe_red_puntos; i++) pts += '.';");
        p("    String extra = (st == WL_NO_SSID_AVAIL) ? \" [no SSID]\" : ((st == WL_CONNECT_FAILED) ? \" [auth]\" : \"\");");
        p("    tfe_dibujar_estado_red(String(\"WiFi: \") + TFE_WIFI_SSID + pts + extra);");
        p("  }");
      }
    }
    p("}");
    p("");
    if (ota) {
      p("// ---------- Actualizacion OTA por WiFi (ArduinoOTA) ----------");
      p("void tfe_ota() {");
      p("  if (!tfe_udp_listo) return;");
      p("  if (!tfe_ota_iniciada) {");
      p("    ArduinoOTA.setHostname(TFE_HOSTNAME);");
      p("    if (strlen(TFE_OTA_PASS) > 0) ArduinoOTA.setPassword(TFE_OTA_PASS);");
      p("    ArduinoOTA.onStart([]() {" + (hasWifi ? " tfe_dibujar_estado_red(\"OTA: actualizando...\");" : "") + " });");
      p("    ArduinoOTA.onProgress([](unsigned int p, unsigned int t) { static unsigned long ultimo = 0; if (millis() - ultimo >= 250) { ultimo = millis();" + (hasWifi ? " int pc = (t > 0) ? (int)((p * 100UL) / t) : 0; tfe_dibujar_estado_red(\"OTA: \" + String(pc) + \"%\");" : "") + " } });");
      p("    ArduinoOTA.onEnd([]() {" + (hasWifi ? " tfe_dibujar_estado_red(\"OTA: lista, reiniciando...\");" : "") + " });");
      p("    ArduinoOTA.onError([](ota_error_t e) {" + (hasWifi ? " tfe_dibujar_estado_red(\"OTA error \" + String((int)e));" : "") + " });");
      p("    ArduinoOTA.begin();");
      p("    tfe_ota_iniciada = true;");
      p("  }");
      p("  ArduinoOTA.handle();");
      p("}");
      p("");
    }
    p("// Recibe datos: aplica los pares nombre:valor. NO contesta nada solo.");
    p("void tfe_leer_udp() {");
    p("  tfe_red();");
    p("  if (!tfe_udp_listo) return;");
    p("  int n = tfe_udp.parsePacket();");
    p("  if (n <= 0) return;");
    p("  char buf[512];");
    p("  int len = tfe_udp.read(buf, sizeof(buf) - 1);");
    p("  if (len <= 0) return;");
    p("  buf[len] = 0;");
    p("  // Recordar quien le escribio: los botones tactiles mandan a esa direccion");
    p("  tfe_remoto = tfe_udp.remoteIP();");
    p("  tfe_remoto_puerto = tfe_udp.remotePort();");
    p("  String linea = \"\";");
    p("  for (int i = 0; i < len; i++) {");
    p("    char c = buf[i];");
    p("    if (c == '\\n' || c == '\\r') { if (linea.length() > 0) { tfe_procesar(linea); linea = \"\"; } }");
    p("    else if (linea.length() < 160) linea += c;");
    p("  }");
    p("  if (linea.length() > 0) tfe_procesar(linea);");
    p("}");
    p("");
    p("// Unico punto de envio: eventos (botones tactiles), nunca respuestas ni estado periodico.");
    p("void tfe_enviar(const String &texto) {");
    p("  Serial.println(texto);");
    p("  if (!tfe_udp_listo) return;");
    p("  if (tfe_remoto_puerto != 0) {");
    p("    // Manda al ultimo equipo que le escribio (la PC / el puente)");
    p("    tfe_udp.beginPacket(tfe_remoto, tfe_remoto_puerto);");
    p("  } else {");
    p("    // Nadie le escribio todavia: manda al destino fijo");
    p("    tfe_udp.beginPacket(TFE_DESTINO_IP, TFE_DESTINO_PUERTO);");
    p("  }");
    p("  tfe_udp.print(texto);");
    p("  tfe_udp.endPacket();");
    p("}");
    p("");
  }

  if (touch) {
    p("// ---------- Touch: lectura con filtro antiruido ----------");
    p("// El XPT2046 de las CYD a veces marca toques fantasma (ruido, WiFi, fuente).");
    p("// Para que los botones no se disparen solos se pide:");
    p("//   - presion >= TFE_TOUCH_Z_MIN (el library corta en 300)");
    p("//   - TFE_TOUCH_FIRME lecturas seguidas (cada TFE_TOUCH_MS) con coordenadas parecidas");
    p("//   - que el dedo suelte TFE_TOUCH_LIBRE_MS antes de aceptar otro toque");
    p("#define TFE_TOUCH_Z_MIN     " + TFE_TOUCH.zMin);
    p("#define TFE_TOUCH_MS        " + TFE_TOUCH.ms);
    p("#define TFE_TOUCH_FIRME     " + TFE_TOUCH.firme);
    p("#define TFE_TOUCH_MAX_DIST  " + TFE_TOUCH.maxDist);
    p("#define TFE_TOUCH_LIBRE_MS  " + TFE_TOUCH.libreMs);
    p("#define TFE_TOUCH_REBOTE_MS " + TFE_TOUCH.reboteMs);
    p("bool tfe_tocando = false;");
    p("unsigned long tfe_ultimo_toque = 0;");
    p("unsigned long tfe_touch_ms = 0;");
    p("unsigned long tfe_touch_contacto = 0;");
    p("int tfe_touch_ok = 0;");
    p("int tfe_touch_x = 0;");
    p("int tfe_touch_y = 0;");
    p("bool tfe_dentro(int px, int py, int x, int y, int w, int h) { return px >= x && px < x + w && py >= y && py < y + h; }");
    p("void tfe_leer_touch() {");
    p("  unsigned long ahora = millis();");
    p("  if (ahora < 800) return;  // dejar estabilizar el touch al arrancar");
    p("  if (ahora - tfe_touch_ms < TFE_TOUCH_MS) return;");
    p("  tfe_touch_ms = ahora;");
    p("  bool hay = false;");
    p("  TS_Point pt;");
    p("  if (ts.tirqTouched() && ts.touched()) {");
    p("    pt = ts.getPoint();");
    p("    hay = pt.z >= TFE_TOUCH_Z_MIN;");
    p("  }");
    p("  if (!hay) {");
    p("    tfe_touch_ok = 0;");
    p("    // solo se rearma si el dedo estuvo fuera un rato (evita doble disparo por un corte)");
    p("    if (tfe_tocando && ahora - tfe_touch_contacto >= TFE_TOUCH_LIBRE_MS) tfe_tocando = false;");
    p("    return;");
    p("  }");
    p("  tfe_touch_contacto = ahora;");
    p("  if (tfe_tocando) return;");
    p("  // Exigir varias lecturas seguidas en el mismo lugar (filtra picos de ruido)");
    p("  if (tfe_touch_ok > 0 && abs((int)pt.x - tfe_touch_x) <= TFE_TOUCH_MAX_DIST && abs((int)pt.y - tfe_touch_y) <= TFE_TOUCH_MAX_DIST) {");
    p("    tfe_touch_ok++;");
    p("    tfe_touch_x = (tfe_touch_x + (int)pt.x) / 2;");
    p("    tfe_touch_y = (tfe_touch_y + (int)pt.y) / 2;");
    p("  } else {");
    p("    tfe_touch_ok = 1;");
    p("    tfe_touch_x = pt.x;");
    p("    tfe_touch_y = pt.y;");
    p("    return;");
    p("  }");
    p("  if (tfe_touch_ok < TFE_TOUCH_FIRME) return;");
    p("  if (ahora - tfe_ultimo_toque < TFE_TOUCH_REBOTE_MS) return;");
    p("  tfe_tocando = true;");
    p("  tfe_touch_ok = 0;");
    p("  tfe_ultimo_toque = ahora;");
    p("  int px = constrain(map(tfe_touch_x, TFE_TOUCH_X_MIN, TFE_TOUCH_X_MAX, 0, " + SW.w + "), 0, " + (SW.w - 1) + ");");
    p("  int py = constrain(map(tfe_touch_y, TFE_TOUCH_Y_MIN, TFE_TOUCH_Y_MAX, 0, " + SW.h + "), 0, " + (SW.h - 1) + ");");
    for (const b of design.widgets.filter(w => w.type === "button")) {
      const wi = winOf(b);
      const gotoIdx = (b.goTo && winIndex.has(b.goTo)) ? winIndex.get(b.goTo) : -1;
      if (gotoIdx >= 0 && gotoIdx !== wi) {
        // Boton de navegacion: solo cambia de ventana (no toca la variable ni envia UDP)
        p("  if (tfe_ventana_activa == " + wi + " && tfe_dentro(px, py, " + b.x + ", " + b.y + ", " + b.w + ", " + b.h + ")) { tfe_mostrar_ventana(" + gotoIdx + "); return; }");
        continue;
      }
      const v = byName.get(b.var);
      const varWidgets = v ? design.widgets.filter(w => w.var === v.name) : [];
      const fns = varWidgets.length ? drawVarFns(varWidgets) : ("if (tfe_ventana_activa == " + wi + ") tfe_" + b.id + "();");
      p("  if (tfe_ventana_activa == " + wi + " && tfe_dentro(px, py, " + b.x + ", " + b.y + ", " + b.w + ", " + b.h + ")) {");
      let valExpr = '"1"';
      if (v && v.type === "number") { p("    " + v.name + " = (" + v.name + " != 0.0f) ? 0.0f : 1.0f;"); valExpr = "String((int)" + v.name + ")"; }
      else if (v) { p("    " + v.name + " = tfe_activo(" + v.name + ") ? String(\"0\") : String(\"1\");"); valExpr = v.name; }
      p("    " + fns);
      p("    tfe_enviar(String(\"" + (v ? v.name : b.id) + ":\") + " + valExpr + ");");
      p("    return;");
      p("  }");
    }
    if (udp && hasWifi) {
      for (const w of wifiWidgets) {
        p("  if (tfe_ventana_activa == " + winOf(w) + " && tfe_dentro(px, py, " + w.x + ", " + w.y + ", " + w.w + ", " + w.h + ")) { tfe_wifi_toggle(); return; }");
      }
    }
    p("}");
    p("");
  }

  p("void setup() {");
  p("  Serial.begin(115200);");
  p("  tft.init();");
  p("  tft.setRotation(" + rot + ");");
  if (touch) {
    p("  tfe_touchSPI.begin(TFE_T_CLK, TFE_T_MISO, TFE_T_MOSI, TFE_T_CS);");
    p("  ts.begin(tfe_touchSPI);");
    p("  ts.setRotation(" + rot + ");");
  }
  p("  tft.fillScreen(TFE_FONDO);");
  if (udp && hasWifi && wifiPin >= 0) {
    p("  pinMode(TFE_WIFI_PIN, TFE_WIFI_PIN_ACTIVO ? INPUT_PULLDOWN : INPUT_PULLUP);");
    p("  tfe_wifi_pin_ant = (digitalRead(TFE_WIFI_PIN) == (TFE_WIFI_PIN_ACTIVO ? HIGH : LOW));");
  }
  p("  tfe_dibujar_todo();");
  if (udp && hasWifi) p("  tfe_wifi_arranque_ms = millis();");
  p("  tfe_red_iniciar();");
  p("  Serial.println(F(\"TFT_EASY_LISTO\"));");
  p("}");
  p("");
  p("void loop() {");
  p(udp ? "  tfe_leer_udp();" : "  tfe_leer_uart();");
  if (ota) p("  tfe_ota();");
  if (udp && hasWifi) p("  tfe_wifi_tick();");
  if (touch) p("  tfe_leer_touch();");
  p("}");

  return L.join("\n") + "\n";
}

function tfeBuildReadme(design) {
  const SW = tfeScreenSize(design);
  const scr = design.screen;
  const d = TFE_DRIVERS[scr.driver] || TFE_DRIVERS.st7735;
  const board = tfeBoardName(design);
  const pio = scr.pins;
  const link = tfeLink(design);
  const udp = link.mode === "udp";
  const script = udp ? "enviar_udp.py" : "enviar_uart.py";
  const hostDef = link.ap ? "192.168.4.1" : link.host + ".local";
  const filas = design.vars.map(v => {
    const usos = design.widgets.filter(w => w.var === v.name).map(w => w.type).join(", ") || "(sin componente)";
    return "| `" + v.name + "` | " + (v.type === "text" ? "Texto" : "Numero") + " | `" + tfeCleanAscii(v.def) + "` | " + usos + " |";
  }).join("\n") || "| - | - | - | - |";

  const R = [];
  R.push("# " + (design.name || "Mi interfaz") + " - TFT Easy");
  R.push("");
  R.push("Interfaz generada con **TFT Easy** para **" + d.name + "** (" + SW.w + "x" + SW.h + ") en `" + board + "`.");
  R.push("");
  R.push("## Estructura");
  R.push("");
  R.push("```");
  R.push("platformio.ini      # placa, pantalla, pines y TFT_eSPI");
  R.push("src/main.cpp        # interfaz + " + (udp ? "UDP (WiFi) bidireccional" : "UART"));
  R.push(script.padEnd(20) + "# manda y recibe valores desde la PC");
  R.push("```");
  R.push("");
  R.push("## Subir al ESP32");
  R.push("");
  R.push("```powershell");
  R.push("pio run -t upload");
  R.push("pio device monitor -b 115200");
  R.push("```");
  R.push("");
  R.push("## Cableado");
  R.push("");
  R.push("| TFT | GPIO |");
  R.push("|---|---|");
  R.push("| MOSI | " + pio.mosi + " |");
  R.push("| SCLK | " + pio.sclk + " |");
  R.push("| CS | " + pio.cs + " |");
  R.push("| DC | " + pio.dc + " |");
  R.push("| RST | " + pio.rst + " |");
  R.push("| BL | " + (pio.bl >= 0 ? pio.bl : "no conectado") + " |");
  R.push("| VCC | 3V3 |");
  R.push("| GND | GND |");
  R.push("");
  if (tfeHasTouch(design)) {
    const tc = tfeTouchCfg(design);
    R.push("## Touch XPT2046");
    R.push("");
    R.push("| Touch | GPIO |");
    R.push("|---|---|");
    if (tc.pins.irq >= 0) R.push("| IRQ | " + tc.pins.irq + " |");
    else R.push("| IRQ | sin conectar (-1: se lee por polling) |");
    R.push("| MOSI | " + tc.pins.mosi + " |");
    R.push("| MISO | " + tc.pins.miso + " |");
    R.push("| CLK | " + tc.pins.clk + " |");
    R.push("| CS | " + tc.pins.cs + " |");
    R.push("");
    R.push("Calibracion (valores crudos): X " + tc.cal.xMin + ".." + tc.cal.xMax + " · Y " + tc.cal.yMin + ".." + tc.cal.yMax + ".");
    R.push("");
  }
  {
    const wins = (Array.isArray(design.windows) && design.windows.length) ? design.windows : [{ id: "v1", name: "Ventana 1" }];
    const navBtns = design.widgets.filter(w => w.type === "button" && wins.some(x => x.id === w.goTo));
    if (wins.length > 1 || navBtns.length) {
      R.push("## Ventanas (pantallas)");
      R.push("");
      R.push("- La interfaz tiene " + wins.length + " ventana(s); al arrancar se muestra la **1. " + tfeCleanAscii(wins[0].name) + "**.");
      wins.forEach((w, i) => R.push("  " + (i + 1) + ". **" + tfeCleanAscii(w.name) + "** (" + design.widgets.filter(x => (x.win || wins[0].id) === w.id).length + " componente(s))"));
      R.push("- Solo se dibuja y actualiza la ventana activa; las demas siguen en memoria con sus valores.");
      R.push("- Al tocar un boton con *Abrir ventana* se cambia a esa ventana y se redibuja la pantalla. Ese boton no cambia su variable ni envia nada por UDP.");
      for (const b of navBtns) {
        const tgt = wins.find(x => x.id === b.goTo);
        const src = wins.find(x => x.id === (b.win || wins[0].id));
        R.push("  - Boton `" + tfeCleanAscii(b.text || b.id) + "` en *" + tfeCleanAscii(src.name) + "* -> abre *" + tfeCleanAscii(tgt.name) + "*.");
      }
      if (!tfeHasTouch(design)) R.push("- Para cambiar de ventana hace falta touch activado (*Pantalla tactil (XPT2046)*); sin touch los botones son solo indicadores.");
      R.push("");
    }
  }
  if (udp) {
    R.push("## Protocolo UDP (WiFi)");
    R.push("");
    R.push(link.ap
      ? "La placa crea su propia red WiFi **" + link.ssid + "**" + (link.pass.length >= 8 ? " (con la contrasena configurada)" : " (abierta, sin contrasena)") + ". Conecta la PC a esa red y manda los datagramas a **192.168.4.1**."
      : "La placa se conecta a la red WiFi **" + link.ssid + "**. La PC tiene que estar en la misma red.");
    R.push("");
    R.push("- Puerto UDP: **" + link.port + "**.");
    R.push("- Nombre en la red: `" + link.host + ".local` (mDNS). Si tu PC no lo resuelve, usa la IP que la placa imprime por el monitor serie: `UDP escuchando en 192.168.x.x:" + link.port + "`.");
    R.push("- Cada datagrama es un mensaje de texto. Puede traer una o varias lineas.");
    R.push("");
    R.push("```");
    R.push("temp:20");
    R.push("msg: hola mundo");
    R.push("temp:20; msg: hola; alarma:1");
    R.push("?");
    R.push("```");
    R.push("");
    R.push("### La PC -> placa (recibir variables)");
    R.push("");
    R.push("- `nombre:valor` busca la variable `nombre` y le asigna `valor`.");
    R.push("- Los espacios al principio y al final del valor se ignoran; los del medio se conservan (`msg: hola mundo` -> `hola mundo`).");
    R.push("- Se pueden mandar varias instrucciones en un mismo datagrama separadas por `;`.");
    R.push("- Si la variable no existe, el mensaje se ignora sin romper nada.");
    R.push("");
    R.push("### La placa -> PC (mandar variables)");
    R.push("");
    R.push("- La placa **no contesta automaticamente** al recibir un datagrama ni manda estado cada tanto: solo recibe los `nombre:valor` que le mandes.");
    R.push("- Lo unico que envia son los **botones tactiles** (si hay, en placas CYD): al tocar uno manda `variable:valor` (ej: `ok:0`, `alarma:1`) por UDP, al ultimo equipo que le escribio o, si todavia nadie le escribio, al destino fijo `" + link.destIp + ":" + link.destPort + "` (configurable en Comunicacion; por defecto difusion a toda la red). El valor lo alterna entre 0 y 1 en cada toque.");
    R.push("- Por el monitor serie (USB) tambien imprime `TFT_EASY_LISTO`, la IP y cada texto que envia.");
    {
      const wifiWidgets = design.widgets.filter(w => w.type === "wifi");
      if (wifiWidgets.length) {
        const wc = wifiWidgets[0];
        const auto = wc.autoHide !== false;
        const hideIp = auto ? Math.max(0, tfeCInt(wc.hideIpMs, 10000)) : 0;
        const hideNo = auto ? Math.max(0, tfeCInt(wc.hideNoMs, 30000)) : 0;
        const wpin = Math.max(-1, Math.min(48, tfeCInt(wc.pin, -1)));
        R.push("");
        R.push("## Estado WiFi en pantalla");
        R.push("");
        R.push("- Los componentes *Estado WiFi* son botones que siempre se ven: normalmente muestran su texto (`" + tfeCleanAscii(String(wc.text == null || wc.text === "" ? "WiFi" : wc.text)) + "`); cuando la notificacion esta visible muestran el estado (conectando, solo la IP, AP, reconectando u OTA).");
        R.push("- Tocando el boton en pantalla (con touch activado) o pulsando el pin fisico se **muestra u oculta** la notificacion: una pulsacion muestra y la siguiente quita.");
        if (!tfeHasTouch(design)) R.push("- Para usar el boton con touch, activa *Pantalla tactil (XPT2046)* en el disenador.");
        if (hideIp > 0) R.push("- La notificacion se oculta sola **" + (hideIp / 1000) + " s** despues de mostrar la IP (o el AP).");
        if (hideNo > 0) R.push("- Si nunca logra conectarse, la notificacion se oculta sola a los **" + (hideNo / 1000) + " s**.");
        if (hideIp <= 0 && hideNo <= 0) R.push("- El ocultado automatico de la notificacion esta desactivado.");
        if (wpin >= 0) R.push("- Pin fisico para mostrar/ocultar: **GPIO " + wpin + "**, activo en " + (Number(wc.pinActive) === 1 ? "HIGH (INPUT_PULLDOWN, boton a 3V3)" : "LOW (INPUT_PULLUP, boton a GND)") + ". Una pulsacion muestra, la siguiente quita.");
        R.push("- Al ocultarse la notificacion el boton sigue visible; se puede volver a mostrar con el touch o el pin.");
      }
    }
    if (link.ota) {
      R.push("");
      R.push("## Actualizacion OTA (WiFi)");
      R.push("");
      R.push("- El primer flasheo va por USB (`pio run -t upload`), con OTA ya activado en el firmware.");
      R.push("- Despues podes subir cambios sin cable, con la placa y la PC en la misma red:");
      R.push("");
      R.push("```powershell");
      R.push("pio run -t upload --upload-port " + (link.ap ? "192.168.4.1" : hostDef));
      R.push("# o directo con espota:");
      R.push("# python %USERPROFILE%\\.platformio\\penv\\Scripts\\espota.py -i " + (link.ap ? "192.168.4.1" : hostDef) + " -p " + link.port + " -f .pio\\build\\" + board + "\\firmware.bin");
      R.push("```");
      R.push("");
      R.push("- Hostname OTA: `" + link.host + ".local` (mDNS).");
      R.push("- Contrasena OTA: " + (link.otaPass ? "la configurada en TFT Easy" : "sin contrasena (cualquiera en la red puede flashear; conviene poner una)") + ".");
      R.push("- Durante la subida la pantalla muestra `OTA: actualizando...`, el porcentaje y al terminar reinicia sola.");
      R.push("- El puerto " + link.port + " del protocolo UDP de variables no se usa para OTA (ArduinoOTA usa su propio puerto 3232).");
    }
  } else {
    R.push("## Protocolo UART");
    R.push("");
    R.push("Velocidad **115200** baudios. Cada mensaje es una linea terminada en `\\n`:");
    R.push("");
    R.push("```");
    R.push("temp:20");
    R.push("msg: hola mundo");
    R.push("temp:20; msg: hola; alarma:1");
    R.push("```");
    R.push("");
    R.push("- `nombre:valor` busca la variable `nombre` y le asigna `valor`.");
    R.push("- Se pueden mandar varias instrucciones en una linea separadas por `;`.");
    R.push("- Si la variable no existe, la linea se ignora sin romper nada.");
    R.push("- Al arrancar, la placa responde `TFT_EASY_LISTO`.");
  }
  R.push("");
  R.push("### Variables de esta interfaz");
  R.push("");
  R.push("| Variable | Tipo | Valor inicial | Se muestra en |");
  R.push("|---|---|---|---|");
  R.push(filas);
  R.push("");
  R.push("## Probar desde la PC");
  R.push("");
  if (udp) {
    R.push("No necesita instalar nada (solo Python 3):");
    R.push("");
    R.push("```powershell");
    R.push("python enviar_udp.py");
    R.push("python enviar_udp.py \"temp: 31.5\" \"msg: hola\"");
    R.push("python enviar_udp.py --ip 192.168.1.50 --loop");
    R.push("python enviar_udp.py --escuchar");
    R.push("python enviar_udp.py --consola --ip 192.168.1.50");
    R.push("```");
    R.push("");
    R.push("Por defecto manda a `" + hostDef + "`, puerto `" + link.port + "`. Con `--escuchar` queda mostrando lo que manda la placa (los toques de botones). Con `--consola` abre un prompt interactivo para escribir valores y ver en vivo lo que manda la placa.");
    R.push("");
    R.push("Sin Python tambien sirve cualquier herramienta UDP, por ejemplo el comando de PowerShell:");
    R.push("");
    R.push("```powershell");
    R.push("$u = New-Object System.Net.Sockets.UdpClient; $b = [Text.Encoding]::UTF8.GetBytes(\"temp:20\"); $u.Send($b, $b.Length, \"" + hostDef + "\", " + link.port + ")");
    R.push("```");
  } else {
    R.push("Con el monitor serie cerrado y `pyserial` instalado (`pip install pyserial`):");
    R.push("");
    R.push("```powershell");
    R.push("python enviar_uart.py --port COM5");
    R.push("python enviar_uart.py --port COM5 \"temp: 31.5\" \"msg: hola\"");
    R.push("python enviar_uart.py --port COM5 --loop");
    R.push("```");
  }
  R.push("");
  R.push("## Si algo no anda");
  R.push("");
  R.push("- **Crash en `tft.init()` (StoreProhibited, EXCVADDR=0x10)** en ESP32-S2/S3: falta `-DUSE_HSPI_PORT` en `platformio.ini`.");
  R.push("- **Colores invertidos:** agrega `-DTFT_RGB_ORDER=TFT_BGR` en `build_flags`.");
  R.push("- **Pantalla en blanco:** revisa pines y proba `-DTFT_INVERSION_OFF=1` (o `-DTFT_INVERSION_ON=1`).");
  if (udp) {
    R.push("- **No cambia nada al mandar por UDP:** abri el monitor serie y confirma que aparece `UDP escuchando en ...`. Si no aparece, revisa SSID y contrasena (la red tiene que ser de **2.4 GHz**; el ESP32 no se conecta a 5 GHz).");
    R.push("- **`" + link.host + ".local` no resuelve:** usa la IP directamente (`--ip 192.168.x.x`).");
    R.push("- **Llega a veces y a veces no:** UDP no confirma la entrega; si la red pierde paquetes, reenvia el valor periodicamente (`--loop`).");
    R.push("- **El firewall de Windows** puede bloquear lo que manda la placa por UDP (afecta a `--escuchar` / `--consola` y a los botones tactiles).");
  } else {
    R.push("- **No cambia nada al mandar por UART:** confirma 115200 baudios, que cada mensaje termine en salto de linea y que el monitor serie este cerrado si usas el script.");
  }
  R.push("- **No entra el texto:** cada caracter ocupa `6 x escala` pixeles de ancho; acorta el texto o agranda el componente.");
  return R.join("\n") + "\n";
}

function tfeExamples(design) {
  const ejemplos = design.vars.map(v => (v.type === "text" ? v.name + ": " + tfeCleanAscii(v.def) : v.name + ": " + (isFinite(parseFloat(v.def)) ? parseFloat(v.def) : 0)));
  return ejemplos.length ? ejemplos : ["temp: 20", "msg: hola"];
}

/* =====================================================================
   enviar_uart.py
   ===================================================================== */
function tfeBuildEnviarPy(design) {
  const cuerpo = tfeExamples(design);
  return "#!/usr/bin/env python3\n" +
"# -*- coding: utf-8 -*-\n" +
"\"\"\"Envia valores de ejemplo por el puerto serie a la placa (proyecto TFT Easy).\n\n" +
"Uso:\n" +
"    pip install pyserial\n" +
"    python enviar_uart.py --port COM5\n" +
"    python enviar_uart.py --port COM5 \"temp: 31.5\" \"msg: hola\"\n" +
"    python enviar_uart.py --port COM5 --loop\n" +
"\"\"\"\n" +
"import argparse\nimport time\n\n" +
"try:\n    import serial\nexcept ImportError:\n    raise SystemExit(\"Falta pyserial. Instalalo con: python -m pip install pyserial\")\n\n" +
"EJEMPLOS = [\n" + cuerpo.map(s => "    " + JSON.stringify(s) + ",\n").join("") + "]\n\n\n" +
"def main():\n" +
"    ap = argparse.ArgumentParser(description=\"Enviar valores UART a la placa\")\n" +
"    ap.add_argument(\"--port\", required=True, help=\"puerto serie, ej: COM5\")\n" +
"    ap.add_argument(\"--baud\", type=int, default=115200)\n" +
"    ap.add_argument(\"--loop\", action=\"store_true\", help=\"repetir infinitamente\")\n" +
"    ap.add_argument(\"--delay\", type=float, default=1.0, help=\"segundos entre mensajes\")\n" +
"    ap.add_argument(\"mensajes\", nargs=\"*\", help=\"lineas a enviar, ej: 'temp: 20'\")\n" +
"    args = ap.parse_args()\n" +
"    mensajes = args.mensajes or EJEMPLOS\n" +
"    with serial.Serial(args.port, args.baud, timeout=1) as ser:\n" +
"        time.sleep(2)\n" +
"        try:\n" +
"            while True:\n" +
"                for m in mensajes:\n" +
"                    ser.write((m + \"\\n\").encode(\"utf-8\"))\n" +
"                    print(\"->\", m)\n" +
"                    time.sleep(args.delay)\n" +
"                if not args.loop:\n" +
"                    break\n" +
"        except KeyboardInterrupt:\n" +
"            pass\n\n\n" +
"if __name__ == \"__main__\":\n" +
"    main()\n";
}

/* =====================================================================
   enviar_udp.py  (manda valores y muestra lo que manda la placa: botones)
   ===================================================================== */
function tfeBuildEnviarUdpPy(design) {
  const link = tfeLink(design);
  const cuerpo = tfeExamples(design);
  const hostDef = link.ap ? "192.168.4.1" : link.host + ".local";
  const L = [
    '#!/usr/bin/env python3',
    '# -*- coding: utf-8 -*-',
    '"""Manda y recibe variables por UDP a la placa (proyecto TFT Easy).',
    '',
    'No necesita instalar nada (solo Python 3).',
    '',
    'Uso:',
    '    python enviar_udp.py',
    '    python enviar_udp.py "temp: 31.5" "msg: hola"',
    '    python enviar_udp.py --ip 192.168.1.50 --loop',
    '    python enviar_udp.py --escuchar            # manda EJEMPLOS y queda escuchando',
    '    python enviar_udp.py --escuchar "temp: 20" # manda y queda mostrando lo que manda la placa',
    '    python enviar_udp.py --consola             # prompt interactivo: escribir y ver lo que manda la placa',
    '"""',
    'import argparse',
    'import socket',
    'import sys',
    'import time',
    '',
    'HOST = ' + JSON.stringify(hostDef),
    'PORT = ' + link.port,
    '',
    'EJEMPLOS = [',
    ...cuerpo.map(s => '    ' + JSON.stringify(s) + ','),
    ']',
    '',
    '',
    'def recibir(sock, segundos):',
    '    """Muestra lo que llegue por el socket durante `segundos` (None = para siempre)."""',
    '    fin = None if segundos is None else time.time() + segundos',
    '    while fin is None or time.time() < fin:',
    '        sock.settimeout(0.5 if fin is None else max(0.05, fin - time.time()))',
    '        try:',
    '            datos, origen = sock.recvfrom(1024)',
    '        except socket.timeout:',
    '            continue',
    '        except ConnectionResetError:',
    '            # Windows avisa asi si la placa todavia no estaba escuchando',
    '            continue',
    '        except KeyboardInterrupt:',
    '            return False',
    '        print("<- %s:%s  %s" % (origen[0], origen[1], datos.decode("utf-8", "replace").strip()))',
    '        sys.stdout.flush()',
    '    return True',
    '',
    '',
    'def consola(sock, destino):',
    '    print("Consola UDP lista. Escribi  temp:20  o  msg: hola  (vacio = salir).")',
    '    print("Lo que manda la placa (botones) se muestra abajo. Ctrl+C para salir.")',
    '    ultimo = [0.0]',
    '',
    '    def bombear(espera):',
    '        t0 = time.time()',
    '        while time.time() - t0 < espera:',
    '            sock.settimeout(0.2)',
    '            try:',
    '                datos, origen = sock.recvfrom(1024)',
    '            except socket.timeout:',
    '                continue',
    '            except ConnectionResetError:',
    '                continue',
    '            print("<- %s:%s  %s" % (origen[0], origen[1], datos.decode("utf-8", "replace").strip()))',
    '            sys.stdout.flush()',
    '',
    '    while True:',
    '        bombear(0.05)',
    '        try:',
    '            linea = input("> ").strip()',
    '        except EOFError:',
    '            break',
    '        except KeyboardInterrupt:',
    '            print()',
    '            break',
    '        if not linea:',
    '            break',
    '        sock.sendto(linea.encode("utf-8"), destino)',
    '        bombear(0.6)',
    '',
    '',
    'def main():',
    '    ap = argparse.ArgumentParser(description="Enviar y recibir valores por UDP a la placa")',
    '    ap.add_argument("--ip", default=HOST, help="IP o nombre de la placa (por defecto " + HOST + ")")',
    '    ap.add_argument("--port", type=int, default=PORT, help="puerto UDP (por defecto %d)" % PORT)',
    '    ap.add_argument("--loop", action="store_true", help="repetir los mensajes infinitamente")',
    '    ap.add_argument("--delay", type=float, default=1.0, help="segundos entre mensajes")',
    '    ap.add_argument("--escuchar", action="store_true", help="quedarse mostrando lo que manda la placa (botones)")',
    '    ap.add_argument("--segundos", type=float, default=None, help="con --escuchar: cortar despues de N segundos")',
    '    ap.add_argument("--consola", action="store_true", help="prompt interactivo: escribir valores y ver lo que manda la placa")',
    '    ap.add_argument("mensajes", nargs="*", help="mensajes a enviar, ej: \'temp: 20\'")',
    '    args = ap.parse_args()',
    '    mensajes = args.mensajes or EJEMPLOS',
    '',
    '    try:',
    '        destino = (socket.gethostbyname(args.ip), args.port)',
    '    except socket.gaierror:',
    '        raise SystemExit("No pude resolver \'%s\'. Proba con la IP que imprime la placa por el monitor serie (--ip 192.168.x.x)" % args.ip)',
    '',
    '    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)',
    '    try:',
    '        if args.consola:',
    '            consola(sock, destino)',
    '            return',
    '        while True:',
    '            for m in mensajes:',
    '                sock.sendto(m.encode("utf-8"), destino)',
    '                print("-> %s:%d  %s" % (destino[0], destino[1], m))',
    '                sys.stdout.flush()',
    '                if args.escuchar and not args.loop:',
    '                    recibir(sock, 0.6)',
    '                else:',
    '                    time.sleep(args.delay)',
    '            if not args.loop:',
    '                break',
    '        if args.escuchar:',
    '            print("Escuchando lo que manda la placa (botones, Ctrl+C para salir)...")',
    '            sys.stdout.flush()',
    '            recibir(sock, args.segundos)',
    '    except KeyboardInterrupt:',
    '        pass',
    '    finally:',
    '        sock.close()',
    '',
    '',
    'if __name__ == "__main__":',
    '    main()',
    ''
  ];
  return L.join("\n");
}

/* =====================================================================
   ZIP sin compresion (con CRC32)
   ===================================================================== */
function tfeCrc32(data) {
  if (typeof data === "string") data = new TextEncoder().encode(data);
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < data.length; i++) {
    let c = (crc ^ data[i]) & 0xFF;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function tfeMakeZip(files) {
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const nameBytes = new TextEncoder().encode(f.name);
    const data = f.data instanceof Uint8Array ? f.data : new TextEncoder().encode(f.data);
    const crc = tfeCrc32(data);
    const size = data.length;

    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);
    chunks.push(lh, data);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    central.push(ch);

    offset += lh.length + size;
  }
  const centralSize = central.reduce((a, b) => a + b.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, end], { type: "application/zip" });
}
