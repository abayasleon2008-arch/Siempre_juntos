# Corrección del botón de inicio

## Qué se corrigió

La versión anterior esperaba a que `AudioContext.resume()` terminara antes de llamar a `audio.play()`. Algunos navegadores, especialmente en móviles, pueden dejar de considerar que la llamada a `play()` pertenece al toque del usuario después de esa espera asíncrona. El navegador puede bloquear el sonido y la pantalla de bienvenida permanecía encima de toda la página, dando la impresión de que el botón no respondía.

La nueva versión:

1. Solicita `audio.play()` inmediatamente dentro del gesto de clic/toque.
2. Reanuda el analizador de frecuencias en paralelo; si el analizador falla, no impide que el audio normal se reproduzca.
3. Cierra la pantalla inicial al pulsar el botón, aunque el navegador no permita reproducir audio, para que el resto de la página siga disponible.
4. Muestra un mensaje concreto cuando la reproducción falla y permite reintentar desde el reproductor.
5. Desactiva e identifica los controles exclusivos de la escena 3D si Three.js no se puede descargar.

## Correcciones adicionales

- Se cambió el nombre de caché del service worker a `siempre-juntos-v5`, para que los navegadores no sigan usando el JavaScript de la versión anterior.
- Se añadió `start-server.py`. El lanzador busca un puerto libre entre 8000 y 8010, cambia a la carpeta correcta y abre la página desde la URL que realmente está usando.
- `start-windows.bat` invoca este lanzador en lugar de asumir que el puerto 8000 siempre está disponible.
- `start-unix.sh` también utiliza el mismo lanzador.

## Verificaciones realizadas

- Se ejecutó `tests/check-project.py`: todas las verificaciones reportadas fueron correctas.
- Se comprobó la sintaxis JavaScript con `node --check` y la sintaxis Python del lanzador.
- Se verificó que el MP3 es decodificable, dura aproximadamente 202,19 segundos y coincide byte por byte con el audio del ZIP `regalo_con_letra`.
- Se comprobó la integridad de los ZIP de entrada y las referencias locales requeridas.

La automatización de navegador de este entorno bloqueó la navegación local con `ERR_BLOCKED_BY_ADMINISTRATOR`; por eso no se afirma una prueba visual completa de Chrome/Android. La corrección se ha contrastado por inspección del flujo de eventos, comprobaciones estáticas y prueba HTTP del nuevo servidor local.
