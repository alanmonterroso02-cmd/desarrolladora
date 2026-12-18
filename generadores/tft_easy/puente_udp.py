#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Puente UDP local para TFT Easy.

La app TFT Easy se abre con file:// y un navegador no puede abrir sockets UDP.
Este script (solo Python 3 estandar, sin dependencias) escucha en un puerto UDP
y expone un HTTP local para que la app pueda:

  - enviar datagramas a la placa ESP32  ->  POST http://127.0.0.1:8765/enviar
  - recibir lo que manda la placa        ->  GET  http://127.0.0.1:8765/recibir

Uso:
    python puente_udp.py
    python puente_udp.py --http-port 8765 --udp-port 4210

Dejar esta ventana abierta mientras se usa el "Monitor UDP real" de la app.
"""
import argparse
import json
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs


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


def hilo_udp(estado):
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        sock.bind(("0.0.0.0", estado.udp_port))
    except OSError as e:
        estado.error = "No se pudo abrir UDP %d: %s" % (estado.udp_port, e)
        print("[ERROR] " + estado.error)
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


def main():
    ap = argparse.ArgumentParser(description="Puente UDP local para TFT Easy")
    ap.add_argument("--http-port", type=int, default=8765, help="puerto HTTP local (defecto 8765)")
    ap.add_argument("--udp-port", type=int, default=4210, help="puerto UDP donde escucha el puente (defecto 4210)")
    ap.add_argument("--bind", default="127.0.0.1", help="interfaz HTTP (defecto 127.0.0.1)")
    args = ap.parse_args()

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
        print("[ERROR] No se pudo abrir el HTTP %s:%d: %s" % (args.bind, args.http_port, e))
        print("Probablemente ya hay otro puente abierto. Cerralo o usa --http-port 8766.")
        return 1
    print("[HTTP] http://%s:%d  (deja esta ventana abierta)" % (args.bind, args.http_port))
    print("En la app: Monitor UDP -> escribir la IP de la placa -> Enviar.")
    print("Ctrl+C para salir.")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nCerrando puente...")
    finally:
        srv.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
