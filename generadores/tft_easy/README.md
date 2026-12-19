# TFT Easy 🧩

App local para **diseñar interfaces para pantallas TFT (ESP32) de forma visual** y
controlarlas por **UDP (WiFi)** —o por **UART** si preferís cable— con mensajes simples:

```
temp:20
msg: hola
temp:20; msg: hola; alarma:1
```

No necesita internet ni instalar nada: se abre en el navegador y todo el
procesamiento ocurre en tu PC. Genera un **proyecto PlatformIO** listo para
compilar y subir (`pio run -t upload`).

## Cómo abrirla

Doble clic en `index.html` o en `abrir_app.bat`.

```
tft_easy/
├── index.html      # la app (interfaz)
├── styles.css      # estilos
├── gen.js          # generadores: main.cpp, libreria lib/tft_easy/*, platformio.ini, README, enviar_udp.py / enviar_uart.py, ZIP
├── app.js          # diseñador visual + monitor UART/UDP
├── puente_udp.py   # puente local opcional para hablar por UDP con la placa real
├── abrir_app.bat   # abre la app con doble clic
└── README.md
```

## Uso rápido

1. **Elegí placa y pantalla** (arriba a la izquierda). Por defecto viene tu
   configuración: `4d_systems_esp32s3_gen4_r8n16` + **ST7735 128×160** con pines
   MOSI 8, SCLK 9, CS 11, DC 12, RST 13, BL 10. Si cambiás la placa se cargan sus
   pines; podés editarlos en *Pines SPI*.
2. **Agregá componentes** desde la paleta (*Panel, Etiqueta, Valor, Mensaje,
   Barra, LED, Botón / Estado, Estado WiFi*).
3. **Movelos y redimensionalos** en la pantalla: arrastrá para mover y usá el
   cuadradito de la esquina inferior derecha para cambiar el tamaño. Con *Imán*
   activado se ajustan a una grilla de 4 px. También funcionan las flechas del
   teclado, `Ctrl+D` (duplicar) y `Supr` (eliminar).
4. **Configurá cada componente** en *Propiedades* (variable, prefijo, sufijo,
   colores, tamaño de letra 6×8 / 12×16 / 18×24 / 24×32, alineación…).
5. **Elegí cómo le mandás los mensajes** en *Comunicación*: **UDP · por WiFi**
   (SSID, contraseña y puerto; o que la placa cree su propia red) o **UART · cable serie**.
6. **Probá con el Monitor** (abajo a la derecha): escribí `temp:20` o
   `msg: hola` y mirá cómo se actualiza la pantalla antes de flashear nada.
7. **Descargá el proyecto (.zip)**, descomprimilo y subilo:

   ```powershell
   pio run -t upload
   pio device monitor -b 115200
   ```

   El `.zip` incluye `platformio.ini`, `src/main.cpp`, `lib/tft_easy/` (la
   librería dividida en módulos), `README.md` y
   `enviar_udp.py` (o `enviar_uart.py` si elegiste UART) para mandar valores desde la PC.

El diseño se guarda solo en el navegador (localStorage). Usá **Guardar .json**
para tener una copia y **Abrir** para recuperarla o llevarla a otra PC.

## Paneles plegables

Hacé clic en el **título** de cualquier tarjeta de las columnas laterales
(*Pantalla y placa*, *Comunicación*, *Ventanas*, *Componentes*, *Variables*,
*Propiedades* y *Monitor*) para **desplegarla o plegarla**. La flecha a la
derecha del título indica el estado (`▾` abierta, `▸` plegada). Al abrir la app
**todas arrancan plegadas** para ocupar poco espacio; también se puede plegar
con el teclado: enfocá el título con `Tab` y usá `Enter` o `Espacio`.

## Componentes

| Componente | Qué hace | Campos principales |
|---|---|---|
| **Panel** | Rectángulo de fondo / barra decorativa | fondo, borde y color de borde |
| **Etiqueta** | Texto fijo | texto, color, fondo, tamaño, alineación |
| **Valor** | Muestra una variable con prefijo y sufijo: `Temp: 24.5` | variable, prefijo, sufijo, decimales, colores, tamaño, alineación |
| **Mensaje** | Muestra una variable de texto: `hola` | variable, colores, tamaño, alineación |
| **Barra** | Barra de progreso entre mínimo y máximo | variable, mín, máx, colores |
| **LED** | Círculo encendido/apagado | variable, color encendido/apagado |
| **Botón / Estado** | Botón que cambia de color según la variable. Si le configurás *Al tocar, abrir ventana*, al tocarlo cambia a esa ventana (no cambia la variable ni envía UDP) | variable, texto, ventana a abrir, colores activo/inactivo, redondeo |
| **Estado WiFi** | Botón WiFi que siempre se ve: al tocarlo (o con el pin físico) muestra u oculta una notificación con el estado de la red; al conectar muestra solo la IP (`192.168.x.x`). En UART muestra `UART (sin WiFi)` | texto del botón, colores, tamaño, alineación, ocultado automático de la notificación (ms), pin físico y nivel activo |

El **Estado WiFi** ya no está fijo arriba de la pantalla: es un componente más,
se agrega desde la paleta, se arrastra, se redimensiona y se le cambian colores,
tamaño y alineación. No envía nada por UDP.

### Botón y notificación de Estado WiFi

El componente es un **botón que siempre permanece visible**: normalmente dibuja
su *Texto del botón* (por defecto `WiFi`). Cuando la notificación está visible,
en su lugar muestra el estado de la red: primero `WiFi: conectando...`, y al
conectar **solo la IP** (`192.168.x.x`; en modo AP `AP: ... (192.168.4.1)`), o
`OTA: ...` durante una actualización.

- **Con touch**: si *Pantalla táctil (XPT2046)* está activada, tocá el botón en
  pantalla. Una pulsación muestra la notificación y la siguiente la quita; el
  botón sigue siempre visible.
- **Con pin físico**: configurá el GPIO (`-1` = ninguno) y si se activa en
  **LOW** (botón a GND, `INPUT_PULLUP`) o **HIGH** (botón a 3V3,
  `INPUT_PULLDOWN`). Una pulsación muestra la notificación y la siguiente la
  quita (con antirrebote, sin importar cuánto lo mantengas apretado). Es la
  opción para placas **sin táctil**.
- **Ocultado automático de la notificación** (activado por defecto): se oculta
  sola a los **10 s** de mostrar la IP, o a los **30 s** si nunca logra
  conectarse. Se configura en *Ocultar notificación tras mostrar la IP (ms)* y
  *Ocultar notificación si no conecta (ms)*; `0` desactiva ese caso. Al ocultarse
  la notificación vuelve a verse el texto del botón, y podés mostrarla de nuevo
  con el touch o el pin.
- Si hay varios widgets Estado WiFi se muestran/ocultan juntos; los tiempos y el
  pin se toman del primero.

Los textos son de una sola línea y se recortan si no entran: cada carácter ocupa
`6 × escala` píxeles de ancho y `8 × escala` de alto. Solo se muestran caracteres
ASCII imprimibles (32–126); los demás se dibujan como `?`.

## Ventanas (pantallas)

Una interfaz puede tener **varias ventanas**, cada una es una pantalla completa
con sus propios componentes. En la tarjeta **Ventanas** (columna izquierda):

- *Ventana que estás editando*: elegí cuál diseñar. El canvas y la paleta
  trabajan sobre la ventana seleccionada.
- *Nombre de la ventana*: cambialo (ej: `Inicio`, `Detalles`).
- **＋ Nueva**: crea una ventana vacía. **⧉ Duplicar**: copia la ventana actual
  con todos sus componentes. **🗑 Eliminar**: borra la ventana y sus componentes
  (tiene que quedar al menos una).

Para pasar de una ventana a otra, agregá un **Botón / Estado** y en
*Propiedades* elegí **Al tocar, abrir ventana**. Ese botón, al tocarlo en
pantalla táctil:

- cambia a la ventana elegida y redibuja la pantalla con sus componentes;
- **no** alterna la variable ni envía nada por UDP (es solo navegación);
- si no elegís ventana, el botón funciona como siempre (alterna la variable y
  manda `variable:valor`).

En la placa, al arrancar se muestra la **primera ventana**. Solo se dibuja y
actualiza la ventana activa; los valores de las variables se conservan para las
demás. Para volver, poné otro botón en la otra ventana apuntando a la primera (o
a la que quieras). Los botones de navegación necesitan *Pantalla táctil
(XPT2046)* activada; sin touch quedan solo como indicadores.

## Pantalla táctil (XPT2046)

En *Pantalla y placa* está la casilla **Pantalla táctil (XPT2046)**, con sus
pines y la calibración:

- En las **CYD** viene activada con los pines de la placa: IRQ 36, MOSI 32,
  MISO 39, CLK 25, CS 33. Si la desactivás, el código generado no incluye la librería
  ni el código de touch (los botones quedan solo como indicadores).
- En **otras placas** podés activarla y escribir los pines del módulo XPT2046.
- Para una placa **sin táctil** (o si no querés usar el XPT2046) dejá la casilla
  **desmarcada**: no se genera código de touch y los botones quedan solo como
  indicadores. Para mostrar/ocultar el Estado WiFi sin táctil usá el **pin
  físico** del widget.
- **IRQ `-1`** = leer sin interrupción (polling), útil si ese pin no está
  conectado o si mete ruido.
- **Calibración**: valores crudos X/Y mínimo y máximo (por defecto 200..3700 y
  240..3800). Si el toque cae corrido, ajustalos.
- El firmware **filtra el ruido**: exige una presión mínima, 3 lecturas seguidas
  con coordenadas parecidas y que el dedo suelte antes de aceptar otro toque.
  Así los botones no se presionan solos por ruido del panel, el WiFi o la fuente.
- El touch solo se usa si hay al menos un **Botón / Estado**, o en modo UDP un
  **Estado WiFi** (para mostrar/ocultar su notificación); si no hay ninguno,
  aunque esté activado no se genera código de touch.

## Comunicación por UDP (WiFi)

Es el modo por defecto. El mensaje es el mismo texto que por UART (`temp:20`,
`msg: hola; alarma:1`), pero cada mensaje va en **un datagrama UDP**.

- **Red existente**: poné el SSID y la contraseña de tu WiFi (**2.4 GHz**). La
  placa se conecta sola y reconecta si se cae.
- **Red propia**: marcá *La placa crea su propia red*; conectá la PC a esa red
  y mandá a `192.168.4.1` (contraseña de 8+ caracteres, o vacía para red abierta).
- **Puerto** por defecto `4210` y **nombre** `tft-easy` (mDNS → `tft-easy.local`).
  Al conectarse la placa imprime por el monitor serie `UDP escuchando en IP:puerto`.
- Un datagrama puede traer varias líneas con `nombre:valor` separadas por `;`.
- **La placa no contesta automáticamente** al recibir datos ni manda estado cada
  5 s: solo aplica los `nombre:valor` que le llegan. Lo único que envía por UDP
  son los **botones táctiles** (ver abajo). Tampoco hay consulta de estado:
  `?`, `estado` o `todos` se ignoran.
- **Botones táctiles (placas CYD)**: al tocar un *Botón / Estado* la placa
  alterna la variable entre `0` y `1` y manda `variable:valor` por UDP
  (`ok:0`, `alarma:1`, …), salvo que el botón tenga configurada una ventana a
  abrir (en ese caso solo cambia de ventana y no envía nada). Lo envía al último
  equipo que le escribió a la placa
  y, si todavía nadie le escribió, a un **destino fijo** configurable en
  *Comunicación* → **Destino de botones (IP)** y **Puerto destino** (por defecto
  `255.255.255.255` y el mismo puerto `4210`: difusión a toda la red local, así
  lo recibe la PC aunque nunca se le haya escrito; en red propia usa
  `192.168.4.255`). `python enviar_udp.py --escuchar` o el monitor UDP de la app
  los muestran.
- UDP no confirma la entrega: si importa que llegue, reenviá el valor cada tanto.
- El SSID y la contraseña quedan escritos en `lib/tft_easy/tfe_config.h`.
- Los ajustes UDP (SSID, contraseña, OTA, red propia, puerto y nombre) están
  **siempre visibles** en *Comunicación*, para cualquier placa y pantalla, aunque
  el modo elegido sea UART; se guardan en el diseño y se usan al volver a UDP.
- **OTA (ArduinoOTA)**: viene activado por defecto en la tarjeta *Comunicación*
  (check *Actualización OTA por WiFi*, con contraseña opcional). Después del
  primer flasheo por USB se puede actualizar sin cable:
  `pio run -t upload --upload-port tft-easy.local` (o la IP de la placa).
  Durante la subida la pantalla muestra `OTA: actualizando...` y el porcentaje.
  Usa el puerto 3232 de ArduinoOTA, no el puerto UDP de variables.

Desde la PC:

```powershell
python enviar_udp.py
python enviar_udp.py "temp: 31.5" "msg: hola"
python enviar_udp.py --ip 192.168.1.50 --loop
python enviar_udp.py --escuchar          # manda los ejemplos y muestra lo que manda la placa (botones)
python enviar_udp.py --consola           # prompt interactivo: escribir valores y ver lo que manda la placa
```

## Variables y protocolo de mensajes

Las variables se crean solas al escribir su nombre en las propiedades de un
componente, o a mano en *Variables UART*. Cada una tiene un **tipo** (`Número` o
`Texto`) y un **valor inicial**.

- **Número** → `temp:20`, `temp: 31.5`, `hum:60`
- **Texto** → `msg: hola mundo` (se conservan los espacios del medio; los de los
  extremos se ignoran)
- **Varios en una línea** → `temp:20; msg: hola; alarma:1`
- Si un `;` forma parte del texto (no va seguido de `nombre:`), se conserva:
  `msg: hola; mundo` → `hola; mundo`.
- Las variables que no existen se ignoran sin romper nada.
- Un `LED` se enciende con cualquier valor distinto de `0`; un texto se considera
  apagado si es `0`, `false`, `off`, `no` o `apagado` (sin distinguir mayúsculas).
- Una variable numérica con texto no válido vale `0` (igual que `toFloat()`).

En la placa:

- **UART**: velocidad **115200** baudios, líneas terminadas en `\n` (o `\r\n`).
- Al arrancar responde `TFT_EASY_LISTO`.
- Solo se redibuja el componente cuya variable cambió (no toda la pantalla).
- Por USB usa el monitor serie normal. Con un adaptador USB-TTL conectá TX→RX,
  RX→TX y GND→GND (en ESP32-S3: RX GPIO44, TX GPIO43).

## Monitor (simulador y UDP real)

Sin el puente, el monitor es un **simulador**:

- Escribí una línea y presioná **Enviar** (o Enter).
- Muestra cada variable aceptada (`✓`), las no definidas (`✗`) y los formatos
  inválidos.
- Los **chips** debajo del campo muestran el valor actual de cada variable; hacé
  clic en uno para ponerlo en el campo y editar el valor.
- **Reiniciar valores** vuelve a los valores iniciales.

### Monitor UDP real (con `sim.exe` / `puente_udp.py`)

Un navegador con `file://` no puede abrir sockets UDP, así que la app usa un
puente local (compilado en Python, solo librería estándar). En Windows podés
descargar y ejecutar **`sim.exe`** directamente desde la web (botón
**Descargar sim.exe** en el monitor). Al abrirlo aparece una ventana pequeña
con el logo de Taller Nodo; dejala abierta. Si cerrás esa ventana, el puente
se detiene. Si volvés a ejecutar `sim.exe` mientras ya está abierto, se trae
al frente la ventana que ya está corriendo (no abre un proceso duplicado).

Si en cambio tenés el código fuente:

```powershell
python puente_udp.py            # deja la ventana abierta
# opcional: --http-port 8765  --udp-port 4210
```

1. Con el puente corriendo, la app lo detecta sola (o presioná **Buscar puente**):
   el cartel pasa a **● Puente UDP conectado** y la etiqueta a **UDP real**.
2. Escribí la **IP de la placa** en el campo del monitor (ej: `192.168.1.50`; si
   no sabés cuál es, mirá el monitor serie al arrancar o probá `tft-easy.local`).
   Esa IP es de la PC y se guarda aparte en el navegador (`localStorage`,
   `tft_easy_board_ip_v1`); **no** se mezcla con el *Destino de botones* del
   diseño. Al escribirla, la app le manda un `?` a la placa solo para que
   aprenda la dirección del puente (la placa lo ignora y no contesta).
3. Escribí `temp: 30` y presioná **Enviar**: el mensaje se aplica al simulador y
   además se manda por UDP a la placa en el puerto de *Comunicación*. La placa
   no devuelve nada al recibirlo.
4. Lo único que llega desde la placa son los **botones táctiles**: si tocás uno
   en la pantalla de la CYD (con la app abierta y la IP puesta) aparece en el log
   como `← IP  ok:0` y cambia la variable en el simulador. Si la placa no recibió
   nunca un mensaje de la PC, el botón igual sale por difusión al destino fijo
   configurado.

Notas:

- El puente escucha en UDP `4210` (el mismo puerto por defecto de la placa): ahí
  llega lo que manda la placa (los botones táctiles).
- Si Windows pregunta por el firewall, permití el acceso en **redes privadas**.
- Sin puente (o si se cierra), la app sigue funcionando como simulador.
- El puente no se incluye en el `.zip` del proyecto: es una herramienta de la PC
  y vive en la carpeta de la app.

## Salida generada

`tfeBuildTftEasyFiles()` genera la librería dentro de `lib/tft_easy/`, dividida
en módulos para que sea fácil de leer:

- `tft_easy.h` / `tft_easy.cpp`: cabecera pública, objeto global `tft`, clase
  `TftEasy` y su instancia global `tft_easy` con `init()` (setup) y `update()`
  (loop).
- `tfe_config.h`: pantalla, colores, pines y ajustes (WiFi/UDP, OTA, touch,
  notificación WiFi).
- `tfe_util.h/.cpp`: `tfe_limpiar()`, `tfe_activo()` y `tfe_texto()` (fuente
  6×8 escalada con recorte automático).
- `tfe_variables.h/.cpp`: variables globales tipadas (`float temp = 24.5f;`,
  `String msg = "hola";`) y `tfe_aplicar()` que redibuja sus componentes.
- `tfe_componentes.h/.cpp`: una función de dibujo por componente
  (`tfe_w1()`, `tfe_w2()`, …).
- `tfe_ventanas.h/.cpp`: ventana activa, `tfe_dibujar_todo()` y
  `tfe_mostrar_ventana()`.
- `tfe_protocolo.h/.cpp`: `tfe_procesar()` que parsea `nombre:valor` y `;`.
- `tfe_comunicacion.h/.cpp`: UART (`tfe_leer_uart()`) o UDP por WiFi
  (`tfe_leer_udp()`, mDNS, OTA y `tfe_enviar()`).
- `tfe_wifi.h/.cpp` (si hay Estado WiFi en modo UDP): estado de la red y
  notificación.
- `tfe_touch.h/.cpp` (si hay touch): lectura del XPT2046 con filtro antiruido.

`tfeBuildMainCpp()` genera un `src/main.cpp` minimo:

```cpp
#include "tft_easy.h"

void setup() {
  tft_easy.init();
}

void loop() {
  tft_easy.update();
}
```

`platformio.ini` usa `bodmer/TFT_eSPI`, `-DUSER_SETUP_LOADED=1`, los pines y el
driver elegidos (ST7735, ST7789, ILI9341, ILI9488, GC9A01). Para S2/S3 agrega
`-DUSE_HSPI_PORT` (evita el crash `StoreProhibited / EXCVADDR=0x10` en
`tft.init()`), y para placas con USB nativo agrega
`-DARDUINO_USB_MODE=1 -DARDUINO_USB_CDC_ON_BOOT=1`.

## Probar desde la PC

Con el proyecto generado descomprimido y el monitor serie cerrado:

```powershell
python -m pip install pyserial
python enviar_uart.py --port COM5
python enviar_uart.py --port COM5 "temp: 31.5" "msg: hola"
python enviar_uart.py --port COM5 --loop
```

## Si algo no anda

| Síntoma | Solución |
|---|---|
| Colores raros / invertidos | agregá `-DTFT_RGB_ORDER=TFT_BGR` en `build_flags` |
| Pantalla en blanco | revisá pines y probá `-DTFT_INVERSION_OFF=1` (o `-DTFT_INVERSION_ON=1`) |
| Crash al iniciar en S3 | que esté `-DUSE_HSPI_PORT` en `build_flags` |
| ST7735 con colores cambiados | probá `-DST7735_INITB=1` y `-DST7735_BLACKTAB=1` / `-DGREENTAB` / `-DREDTAB` |
| Pantalla lenta o con ruido | bajá `-DSPI_FREQUENCY=20000000` |
| No reacciona a la UART | 115200 baudios, salto de línea al final y monitor serie cerrado si usás el script |
| No reacciona al UDP | mirá el monitor serie: tiene que decir `UDP escuchando en ...`; si no, revisá SSID/contraseña y que sea WiFi 2.4 GHz. Si `tft-easy.local` no resuelve, usá la IP con `--ip` |
| El texto se corta | el componente es muy angosto para esa escala: agrandalo o achicá la letra |
| No aparece la placa en el monitor | en S3 puede hacer falta seleccionar el puerto USB nativo; probá reconectar el cable |
| Los botones se presionan solos | el firmware ya filtra el ruido del XPT2046; si sigue, probá **IRQ `-1`**, usá una fuente/USB estable y alejá el cable del WiFi. Para descartar el panel, desactivá *Pantalla táctil* y volvé a flashear |
| El touch no responde | revisá que esté activado, los pines (CYD: 36/32/39/25/33), que haya un **Botón / Estado** y probá IRQ `-1`; si el toque cae corrido, ajustá la calibración |

## Notas de la app

- El diseño se guarda automáticamente en `localStorage` (clave
  `tft_easy_design_v1`). **Nuevo** crea un diseño vacío y **Cargar interfaz de
  ejemplo** restaura la demo.
- Nombres de variable válidos: letras, números y `_`, sin empezar con número y
  sin palabras reservadas de C++/Arduino (la app avisa si no se puede usar).
- El ZIP se arma en el navegador con CRC32, sin librerías externas.
- Probado en Microsoft Edge (Chromium) con `file://`; también funciona en Chrome.
