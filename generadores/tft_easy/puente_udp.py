#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Puente UDP local para TFT Easy (Taller Nodo).

La app TFT Easy se abre con file:// y un navegador no puede abrir sockets UDP.
Este script (solo Python 3 estandar, sin dependencias) escucha en un puerto UDP
y expone un HTTP local para que la app pueda:

  - enviar datagramas a la placa ESP32  ->  POST http://127.0.0.1:8765/enviar
  - recibir lo que manda la placa        ->  GET  http://127.0.0.1:8765/recibir

Uso normal (sim.exe): abre una ventana pequena con el logo de Taller Nodo.
Cerrar la ventana termina el proceso. Si se vuelve a abrir mientras sigue
activo, se muestra la ventana que ya esta corriendo.

Uso por consola:
    python puente_udp.py --headless
    python puente_udp.py --headless --http-port 8765 --udp-port 4210
"""
import argparse
import io
import json
import os
import socket
import sys
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs


def ruta_recurso(nombre):
    """Busca un archivo junto al script o dentro del .exe de PyInstaller."""
    base = getattr(sys, "_MEIPASS", None)
    if base:
        return os.path.join(base, nombre)
    return os.path.join(os.path.dirname(os.path.abspath(__file__)), nombre)


def ruta_logo():
    candidatos = [
        ruta_recurso("logo.png"),
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo.png"),
        os.path.join(os.path.expanduser("~"), "Pictures", "logo.png"),
    ]
    for c in candidatos:
        if c and os.path.exists(c):
            return c
    return ""


class Estado:
    def __init__(self, udp_port=4210, max_paquetes=200):
        self.udp_port = udp_port
        self.max_paquetes = max_paquetes
        self.lock = threading.Lock()
        self.cond = threading.Condition(self.lock)
        self.paquetes = []
        self.seq = 0
        self.sock = None
        self.error = ""

    def agregar(self, texto, ip, puerto):
        with self.cond:
            self.seq += 1
            self.paquetes.append({
                "seq": self.seq,
                "t": time.time(),
                "ip": ip,
                "puerto": puerto,
                "texto": texto,
            })
            if len(self.paquetes) > self.max_paquetes:
                self.paquetes = self.paquetes[-self.max_paquetes:]
            self.cond.notify_all()
            return self.seq

    def desde(self, desde, espera_ms=0):
        limite = time.time() + max(0, espera_ms) / 1000.0
        with self.cond:
            while True:
                nuevos = [p for p in self.paquetes if p["seq"] > desde]
                if nuevos or espera_ms <= 0 or time.time() >= limite:
                    return {"ok": True, "seq": self.seq, "paquetes": nuevos}
                restante = limite - time.time()
                if restante <= 0:
                    return {"ok": True, "seq": self.seq, "paquetes": []}
                self.cond.wait(min(restante, 0.5))

    def enviar(self, ip, puerto, texto):
        if self.sock is None:
            raise RuntimeError("socket UDP no iniciado")
        datos = texto.encode("utf-8", "replace")
        self.sock.sendto(datos, (ip, puerto))
        return len(datos)

    def cerrar(self):
        sock = self.sock
        self.sock = None
        if sock is not None:
            try:
                sock.close()
            except OSError:
                pass


def hilo_udp(estado):
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        sock.bind(("0.0.0.0", estado.udp_port))
    except OSError as e:
        estado.error = "No se pudo abrir UDP %d: %s" % (estado.udp_port, e)
        print("[ERROR] " + estado.error)
        try:
            sock.close()
        except OSError:
            pass
        return
    sock.settimeout(0.5)
    estado.sock = sock
    print("[UDP] escuchando en 0.0.0.0:%d (las respuestas de la placa llegan aca)" % estado.udp_port)
    while True:
        try:
            datos, direccion = sock.recvfrom(4096)
        except socket.timeout:
            continue
        except OSError:
            break
        texto = datos.decode("utf-8", "replace").strip()
        if not texto:
            continue
        estado.agregar(texto, direccion[0], direccion[1])
        print("[UDP] <- %s:%d  %s" % (direccion[0], direccion[1], texto[:200]))


class Handler(BaseHTTPRequestHandler):
    server_version = "TFTEasyPuente/1.0"
    estado = None
    mostrar_cb = None

    def log_message(self, fmt, *args):
        pass  # no ensuciar la consola con cada polling

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Access-Control-Request-Private-Network")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Cache-Control", "no-store")

    def _json(self, code, obj):
        cuerpo = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        u = urlparse(self.path)
        if u.path in ("/", "/estado", "/health"):
            self._json(200, {
                "ok": True,
                "app": "tft_easy_puente",
                "udpPort": self.estado.udp_port,
                "seq": self.estado.seq,
                "error": self.estado.error,
            })
            return
        if u.path == "/mostrar":
            cb = Handler.mostrar_cb
            if cb is not None:
                try:
                    cb()
                except Exception:
                    pass
            self._json(200, {"ok": True, "mostrado": cb is not None})
            return
        if u.path == "/recibir":
            q = parse_qs(u.query)
            try:
                desde = int(q.get("desde", ["0"])[0])
            except ValueError:
                desde = 0
            try:
                espera = int(q.get("espera", ["0"])[0])
            except ValueError:
                espera = 0
            espera = max(0, min(espera, 25000))
            self._json(200, self.estado.desde(desde, espera))
            return
        self._json(404, {"ok": False, "error": "ruta desconocida"})

    def do_POST(self):
        u = urlparse(self.path)
        if u.path != "/enviar":
            self._json(404, {"ok": False, "error": "ruta desconocida"})
            return
        try:
            n = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            n = 0
        if n <= 0 or n > 65536:
            self._json(400, {"ok": False, "error": "cuerpo invalido"})
            return
        try:
            datos = json.loads(self.rfile.read(n).decode("utf-8"))
        except Exception:
            self._json(400, {"ok": False, "error": "JSON invalido"})
            return
        ip = str(datos.get("ip", "")).strip()
        try:
            puerto = int(datos.get("port", 4210))
        except (TypeError, ValueError):
            puerto = 0
        msg = datos.get("msg")
        if not isinstance(msg, str) or not msg.strip():
            self._json(400, {"ok": False, "error": "falta 'msg'"})
            return
        if not ip:
            self._json(400, {"ok": False, "error": "falta 'ip' (IP de la placa)"})
            return
        if not (1 <= puerto <= 65535):
            self._json(400, {"ok": False, "error": "puerto invalido"})
            return
        try:
            enviados = self.estado.enviar(ip, puerto, msg if msg.endswith("\n") else msg + "\n")
        except socket.gaierror:
            self._json(400, {"ok": False, "error": "no se encontro el host '%s'" % ip})
            return
        except Exception as e:
            self._json(500, {"ok": False, "error": str(e)})
            return
        print("[HTTP] -> %s:%d  %s" % (ip, puerto, msg.strip()[:200]))
        self._json(200, {"ok": True, "enviado": enviados, "destino": "%s:%d" % (ip, puerto)})


def _url_base(bind, http_port):
    host = "127.0.0.1" if bind in ("0.0.0.0", "::", "") else bind
    return "http://%s:%d" % (host, http_port)


def puente_activo(bind, http_port):
    """True si ya hay otro sim.exe/puente respondiendo en el HTTP local."""
    try:
        with urllib.request.urlopen(_url_base(bind, http_port) + "/estado", timeout=1.2) as r:
            data = json.loads(r.read().decode("utf-8", "replace"))
        return bool(data.get("ok")) and data.get("app") == "tft_easy_puente"
    except Exception:
        return False


def pedir_mostrar(bind, http_port):
    """Pide a la instancia activa que muestre su ventana."""
    try:
        with urllib.request.urlopen(_url_base(bind, http_port) + "/mostrar", timeout=1.5) as r:
            r.read()
    except Exception:
        pass


def ejecutar_gui(srv, estado, args):
    """Ventana pequena con el logo de Taller Nodo. Al cerrarla termina todo."""
    import tkinter as tk

    root = tk.Tk()
    root.title("TFT Easy - Puente UDP")
    root.configure(bg="#0b0f1a")
    root.geometry("360x470")
    root.minsize(320, 430)

    # Icono de la ventana
    logo_img = None
    logo_path = ruta_logo()
    if logo_path:
        try:
            original = tk.PhotoImage(file=logo_path)
            try:
                root.iconphoto(True, original.subsample(8, 8))
            except Exception:
                pass
            # 640 px -> ~200 px con subsample 3 (o 213 px)
            logo_img = original.subsample(3, 3)
        except Exception:
            try:
                logo_img = tk.PhotoImage(file=logo_path)
            except Exception:
                logo_img = None

    marco = tk.Frame(root, bg="#0b0f1a", padx=20, pady=16)
    marco.pack(fill="both", expand=True)

    if logo_img is not None:
        lbl_logo = tk.Label(marco, image=logo_img, bg="#0b0f1a")
        lbl_logo.image = logo_img
        lbl_logo.pack(pady=(4, 10))

    tk.Label(marco, text="Taller Nodo", font=("Segoe UI", 15, "bold"),
             fg="#e8eefc", bg="#0b0f1a").pack()
    tk.Label(marco, text="TFT Easy - Puente UDP", font=("Segoe UI", 10),
             fg="#9db0d0", bg="#0b0f1a").pack(pady=(2, 14))

    if estado.error:
        estado_txt = "UDP con aviso"
        estado_fg = "#f59e0b"
        detalle = estado.error
    else:
        estado_txt = "\u25cf Puente UDP activo"
        estado_fg = "#22c55e"
        detalle = "HTTP %s  -  UDP %d" % (_url_base(args.bind, args.http_port), estado.udp_port)

    tk.Label(marco, text=estado_txt, font=("Segoe UI", 11, "bold"),
             fg=estado_fg, bg="#0b0f1a").pack()
    tk.Label(marco, text=detalle, font=("Consolas", 9),
             fg="#cbd5e1", bg="#0b0f1a", wraplength=300, justify="center").pack(pady=(4, 12))

    tk.Label(marco,
             text="Dej\u00e1 esta ventana abierta mientras us\u00e1s el monitor de TFT Easy.\nAl cerrarla se detiene el puente.",
             font=("Segoe UI", 9), fg="#9db0d0", bg="#0b0f1a", justify="center").pack()
    tk.Label(marco, text="Si ya est\u00e1 abierto, volver a ejecutar sim.exe muestra esta ventana.",
             font=("Segoe UI", 8), fg="#64748b", bg="#0b0f1a", wraplength=300, justify="center").pack(pady=(8, 0))

    cerrando = {"v": False}

    def mostrar_ventana():
        try:
            root.deiconify()
            root.state("normal")
            root.lift()
            root.attributes("-topmost", True)
            root.after(350, lambda: root.attributes("-topmost", False))
            root.focus_force()
        except Exception:
            pass

    Handler.mostrar_cb = lambda: root.after(0, mostrar_ventana)

    def cerrar():
        if cerrando["v"]:
            return
        cerrando["v"] = True
        try:
            threading.Thread(target=srv.shutdown, daemon=True).start()
        except Exception:
            pass
        try:
            estado.cerrar()
        except Exception:
            pass
        try:
            root.destroy()
        except Exception:
            pass
        # Garantiza que el proceso termine aunque queden hilos del servidor
        os._exit(0)

    root.protocol("WM_DELETE_WINDOW", cerrar)
    root.after(50, mostrar_ventana)
    root.mainloop()
    os._exit(0)


def main():
    # En modo ventana (sin consola) stdout/stderr pueden ser None.
    if sys.stdout is None:
        sys.stdout = io.StringIO()
    if sys.stderr is None:
        sys.stderr = io.StringIO()

    ap = argparse.ArgumentParser(description="Puente UDP local para TFT Easy")
    ap.add_argument("--http-port", type=int, default=8765, help="puerto HTTP local (defecto 8765)")
    ap.add_argument("--udp-port", type=int, default=4210, help="puerto UDP donde escucha el puente (defecto 4210)")
    ap.add_argument("--bind", default="127.0.0.1", help="interfaz HTTP (defecto 127.0.0.1)")
    ap.add_argument("--headless", action="store_true", help="sin ventana (modo consola clasico)")
    args = ap.parse_args()

    # Si ya hay una instancia activa, solo mostrar su ventana y salir.
    if not args.headless and puente_activo(args.bind, args.http_port):
        pedir_mostrar(args.bind, args.http_port)
        return 0

    estado = Estado(udp_port=args.udp_port)
    t = threading.Thread(target=hilo_udp, args=(estado,), daemon=True)
    t.start()
    time.sleep(0.3)
    if estado.error:
        print("[AVISO] El HTTP igual arranca, pero sin UDP no se puede enviar. " + estado.error)

    Handler.estado = estado
    try:
        srv = ThreadingHTTPServer((args.bind, args.http_port), Handler)
    except OSError as e:
        # Puede haber otra instancia arrancando al mismo tiempo
        if not args.headless and puente_activo(args.bind, args.http_port):
            pedir_mostrar(args.bind, args.http_port)
            return 0
        print("[ERROR] No se pudo abrir el HTTP %s:%d: %s" % (args.bind, args.http_port, e))
        print("Probablemente ya hay otro puente abierto.")
        return 1

    print("[HTTP] %s  (deja esta ventana abierta)" % _url_base(args.bind, args.http_port))
    print("En la app: Monitor UDP -> escribir la IP de la placa -> Enviar.")

    if args.headless:
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            print("\nCerrando puente...")
        finally:
            srv.server_close()
            estado.cerrar()
        return 0

    hilo_http = threading.Thread(target=srv.serve_forever, daemon=True)
    hilo_http.start()
    try:
        ejecu = ejecutar_gui
        return ejecu(srv, estado, args)
    except Exception as e:
        # Si tkinter falla, seguir como consola para no dejar la app sin puente
        print("[AVISO] No se pudo abrir la ventana: %s" % e)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            srv.server_close()
            estado.cerrar()
        return 0


if __name__ == "__main__":
    sys.exit(main())
