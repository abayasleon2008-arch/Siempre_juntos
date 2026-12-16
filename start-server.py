"""Servidor local sencillo para iniciar Siempre juntos en Windows o macOS/Linux."""
from __future__ import annotations

import os
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)

server = None
for port in range(8000, 8011):
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), SimpleHTTPRequestHandler)
        break
    except OSError:
        continue

if server is None:
    raise SystemExit("No hay puertos libres entre 8000 y 8010. Cierra otros servidores locales e inténtalo de nuevo.")

url = f"http://127.0.0.1:{server.server_port}/"
print("=" * 58)
print("SIEMPRE JUNTOS - servidor local activo")
print(f"Carpeta: {ROOT}")
print(f"Dirección: {url}")
print("No cierres esta ventana mientras utilizas la página.")
print("Para detener el servidor, pulsa Ctrl+C.")
print("=" * 58, flush=True)
try:
    webbrowser.open(url)
except Exception:
    pass
try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nServidor detenido.")
finally:
    server.server_close()
