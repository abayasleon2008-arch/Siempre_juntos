#!/usr/bin/env python3
"""Static integrity checks for the Siempre juntos web project."""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
errors: list[str] = []
checks: list[str] = []


def require(condition: bool, message: str) -> None:
    if condition:
        checks.append(message)
    else:
        errors.append(message)


class ResourceParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.resources: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs_map = dict(attrs)
        for key in ("src", "href"):
            value = attrs_map.get(key)
            if value and not value.startswith(("http://", "https://", "#", "data:", "mailto:")):
                self.resources.append(value.split("#", 1)[0].split("?", 1)[0])


required_files = [
    "index.html", "styles.css", "favicon.svg", "manifest.webmanifest", "service-worker.js",
    "icons/icon-192.png", "icons/icon-512.png",
    "start-windows.bat", "start-unix.sh", "start-server.py", "README.md", "LICENSES.md",
    "src/main.js", "src/scene.js", "src/config.js", "src/photos.js",
    "assets/images.jpg", "assets/letra.txt", "assets/letra-estimada.lrc", "assets/cancion-original.mp3",
    "assets/photos/README.txt", "GITHUB_PAGES.md", ".nojekyll", ".gitignore",
    "docs/REVISION_ORIGINALES.md", "docs/CAMBIOS_MODELOS_3D.md", "docs/VERIFICACION.md", "docs/NOTAS_CORRECCION_INICIO.md",
    "docs/originales/main-original.js", "docs/originales/README-figuras3d-original.md",
]
require(all((ROOT / item).is_file() for item in required_files), "Todos los archivos esenciales existen")

html = (ROOT / "index.html").read_text(encoding="utf-8")
parser = ResourceParser()
parser.feed(html)
missing = [item for item in parser.resources if item and not (ROOT / item).exists()]
require(not missing, f"Referencias locales del HTML válidas (faltantes: {missing})")
require('three@0.160.0' in html and 'examples/jsm/' in html, "Three.js fijado en la versión del proyecto original")
require((ROOT / "index.html").is_file(), "index.html está en la raíz, listo para GitHub Pages")
require((ROOT / ".nojekyll").is_file(), "Archivo .nojekyll incluido para publicar recursos estáticos")
require("Deploy from a branch" in (ROOT / "GITHUB_PAGES.md").read_text(encoding="utf-8"), "Guía de GitHub Pages incluida")
require(not re.search(r'''(?:src|href)=\"/(?!/)[^\"]+\"''', html), "HTML usa rutas relativas compatibles con repositorios de proyecto")
require('assets/cancion-original.mp3' in html and 'assets/images.jpg' in html, "Audio e ilustración originales referenciados")
require('welcomeGate' in html and 'finalGate' in html and 'restartExperienceButton' in html, "Pantallas inicial y final con reinicio disponibles")
require('memoryPhotoOverlay' in html and 'memoryPhotoImage' in html, "Contenedor de fotografía opcional presente")

manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
require(manifest.get("lang") == "es" and manifest.get("display") == "standalone", "Manifiesto PWA válido en español")
require((ROOT / "favicon.svg").is_file(), "Icono declarado por el manifiesto disponible")

original_lyrics = [line.strip() for line in (ROOT / "assets/letra.txt").read_text(encoding="utf-8").splitlines() if line.strip()]
lrc_text = (ROOT / "assets/letra-estimada.lrc").read_text(encoding="utf-8")
lrc_rows = re.findall(r"^\[(\d{2}):(\d{2})\.(\d{2})\](.*)$", lrc_text, flags=re.M)
lrc_lyrics = [row[3] for row in lrc_rows]
require(len(original_lyrics) == 35, f"Letra original tiene 35 líneas no vacías (actual: {len(original_lyrics)})")
require(lrc_lyrics == original_lyrics, "Las 35 frases del LRC coinciden en texto y orden con el TXT original")
seconds = [int(m) * 60 + int(s) + int(cs) / 100 for m, s, cs, _ in lrc_rows]
require(all(a < b for a, b in zip(seconds, seconds[1:])), "Marcas LRC en orden cronológico estricto")
require(bool(seconds) and seconds[0] >= 0 and seconds[-1] < 202.2, "Marcas iniciales dentro de la duración del audio")

scene = (ROOT / "src/scene.js").read_text(encoding="utf-8")
for token, description in [
    ("function addCurlyHair", "Cabello original del personaje masculino conservado"),
    ("function addLongWavyHair", "Cabello original del personaje femenino conservado"),
    ("function addGlasses", "Gafas originales conservadas"),
    ("function createPedestal", "Pedestal original conservado"),
    ("function createDecorations", "Rosas y pétalos originales conservados"),
    ("color: '#367da8'", "Material denim azul conservado"),
    ("scale: 0.88", "Escala femenina del 88 por ciento conservada"),
    ("function addLegs", "Pivotes de piernas para animación añadidos"),
    ("setAudioEnergy(value)", "La escena recibe energía del audio"),
    ("smoothWindow(musicTime", "Coreografía dividida por intervalos musicales"),
    ("const embrace = smoothWindow", "Etapa de pose de abrazo incluida"),
    ("resetExperience()", "La escena puede restablecer su coreografía"),
    ("Baile_Suave_Siempre_Juntos", "Clip GLB de baile exportable"),
]:
    require(token in scene, description)

main = (ROOT / "src/main.js").read_text(encoding="utf-8")
require("parseLrc" in main and "applyLrc" in main and "downloadLrcButton" in main, "Editor LRC: lectura, aplicación y descarga")
require("typeCurrentLyric" in main and "setInterval(writeNext, 26)" in main, "Frases mostradas con efecto progresivo de escritura")
require("startExperience" in main and "photoSequence.reset" in main and "audio.currentTime = 0" in main, "Inicio y reinicio integral sin recargar")
play_music = main.split("async function playMusic()", 1)[1].split("function pauseMusic()", 1)[0]
play_call = play_music.find("playbackPromise = audio.play()")
resume_call = play_music.find("audioContext.resume()")
first_await = play_music.find("await playbackPromise")
require(play_call >= 0 and resume_call > play_call and first_await > resume_call, "Corrección anti-bloqueo: audio.play() se invoca antes de esperar AudioContext.resume()")
start_flow = main.split("async function startExperience", 1)[1].split("$('#enterExperienceButton')", 1)[0]
require(start_flow.find("welcomeGate.hidden = true") >= 0 and start_flow.find("welcomeGate.hidden = true") < start_flow.find("await playMusic()"), "La pantalla de bienvenida se cierra aunque el navegador rechace el audio")
require("control.disabled = true" in main and "No se pudo cargar Three.js" in main, "Los controles 3D dejan claro cuando falta la dependencia externa")
config = (ROOT / "src/config.js").read_text(encoding="utf-8")
require("welcomeMessage" in config and "finalMessage" in config and "imagen5.jpg" in config, "Mensajes configurables y cinco rutas fotográficas disponibles")
photos = (ROOT / "src/photos.js").read_text(encoding="utf-8")
require("response.ok" in photos and "loadedPhotos.length" in photos and "Math.random" in photos, "Fotografías verificadas y temporizadas de forma aleatoria")
require("createMediaElementSource" in main and "getByteFrequencyData" in main, "Análisis de frecuencias para animación reactiva al audio")
require("localStorage" in main and "STORAGE_KEY" in main, "Sincronización personalizada persistente en el navegador")
require("beforeinstallprompt" in main and "serviceWorker.register" in main, "Instalación PWA y registro del service worker")

worker = (ROOT / "service-worker.js").read_text(encoding="utf-8")
require("siempre-juntos-v5" in worker, "La caché de la aplicación se actualizó a v5 para esta entrega")
launcher = (ROOT / "start-server.py").read_text(encoding="utf-8")
require("range(8000, 8011)" in launcher and "ThreadingHTTPServer" in launcher and "webbrowser.open(url)" in launcher, "Iniciador local busca puerto libre y abre la dirección correcta")
for path in ["./index.html", "./src/main.js", "./src/scene.js", "./src/config.js", "./src/photos.js", "./assets/images.jpg", "./assets/cancion-original.mp3", "./assets/letra-estimada.lrc", "./icons/icon-192.png", "./icons/icon-512.png"]:
    require(path in worker, f"Service worker precachea {path}")

server_syntax = subprocess.run([sys.executable, "-m", "py_compile", str(ROOT / "start-server.py")], capture_output=True, text=True)
require(server_syntax.returncode == 0, "Sintaxis Python válida: start-server.py" + (f" — {server_syntax.stderr.strip()}" if server_syntax.returncode else ""))

for script in sorted((ROOT / "src").glob("*.js")):
    result = subprocess.run(["node", "--check", str(script)], capture_output=True, text=True)
    require(result.returncode == 0, f"Sintaxis JavaScript válida: {script.relative_to(ROOT)}" + (f" — {result.stderr.strip()}" if result.returncode else ""))

if shutil.which("ffprobe"):
    audio_path = ROOT / "assets/cancion-original.mp3"
    result = subprocess.run([
        "ffprobe", "-v", "error", "-show_entries", "format=duration,format_name",
        "-of", "default=noprint_wrappers=1", str(audio_path)
    ], capture_output=True, text=True)
    require(result.returncode == 0 and "mp3" in result.stdout.lower(), "Archivo de audio reconocido como MP3/MPEG")
    match = re.search(r"duration=([0-9.]+)", result.stdout)
    require(bool(match) and 200 < float(match.group(1)) < 205, "Duración de audio en torno a 202 segundos")

try:
    from PIL import Image
    with Image.open(ROOT / "assets/images.jpg") as image:
        dimensions = image.size
    require(dimensions == (415, 739), f"Ilustración original conserva resolución 415×739 (actual: {dimensions})")
except ImportError:
    checks.append("Pillow no disponible; se omite comprobación de dimensiones de imagen")

print("VERIFICACIÓN DEL PROYECTO: SIEMPRE JUNTOS")
print("=" * 48)
for item in checks:
    print(f"[OK] {item}")
for item in errors:
    print(f"[ERROR] {item}")
print("-" * 48)
print(f"Comprobaciones correctas: {len(checks)}")
print(f"Errores: {len(errors)}")
sys.exit(1 if errors else 0)
