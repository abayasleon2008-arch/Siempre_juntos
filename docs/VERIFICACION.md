# Verificación de requisitos y límites conocidos

## Funcionalidades implementadas

- [x] Fondo integrado a partir de `regalo/images.jpg`.
- [x] Música original integrada como archivo local MP3, conservado sin recodificación.
- [x] Controles de reproducción, pausa, posición y volumen.
- [x] Pantalla de bienvenida con mensaje configurable y botón de inicio.
- [x] Pantalla final de despedida con mensaje configurable y botón de repetición.
- [x] Reinicio desde el principio sin recargar la página.
- [x] Secuencia de movimientos 3D controlada por el tiempo real de la canción.
- [x] Módulo para hasta cinco fotografías opcionales, comprobadas por carga real; sin fotos, el módulo no muestra contenido.
- [x] Letra original copiada a `assets/letra.txt`.
- [x] Letras frase por frase, con transición de desvanecimiento y escritura progresiva letra por letra, guiadas por marcas LRC.
- [x] Editor de sincronización LRC; permite aplicar, guardar localmente, descargar y restaurar tiempos.
- [x] Personajes 3D originales procedurales reutilizados desde el ZIP.
- [x] Animación de balanceo, movimiento de cabeza, brazos y piernas; el audio real modula la intensidad de los movimientos.
- [x] Controles de pausa de movimiento, saludo, giro de cámara, recenter y exportación GLB.
- [x] Ilustración original en una sección de recuerdo y ampliación en diálogo.
- [x] Interfaz adaptable a escritorio y móvil; navegación accesible por teclado y estados ARIA básicos.
- [x] PWA básica con manifiesto y caché de recursos propios para visitas posteriores.
- [x] Lanzador para Windows con Python 3 y alternativa para macOS/Linux.
- [x] Instrucciones de ejecución, alojamiento y personalización.
- [x] Inicio del audio llamado antes de esperar la reanudación del analizador WebAudio, para conservar la activación del clic/toque.
- [x] La pantalla de bienvenida se cierra aunque el navegador rechace el sonido; el sitio queda utilizable y permite reintentar.
- [x] Controles 3D identificados como no disponibles cuando falla la descarga de Three.js.
- [x] Iniciador local que encuentra un puerto libre y abre la URL efectiva; caché de service worker incrementada a v5 para esta publicación en GitHub Pages.

## Límites que deben conocerse

1. **Documento maestro no recibido.** En esta conversación solo se adjuntaron dos ZIP. La lista anterior verifica los requisitos explícitos del mensaje y los recursos presentes, pero no puede certificar requisitos que existieran únicamente en el documento maestro ausente.
2. **Sincronización de letra aproximada.** El ZIP trae la letra en TXT, pero no un `.lrc`, subtítulos, marcas de tiempo ni transcripción con tiempos. `assets/letra-estimada.lrc` aporta una primera distribución temporal orientativa para 202.19 segundos. Debe calibrarse con la escucha de la pista usando `Ajustar sincronización`; el editor guarda los cambios en el navegador y permite exportar un LRC para compartirlos.
3. **Una sola imagen de referencia en `regalo.zip`.** El archivo es una ilustración navideña vertical, no un conjunto de fotografías de pareja. Se integra tal como fue proporcionada. No se inventaron fotografías adicionales.
4. **Coreografía procedural.** La secuencia de escenas modula las articulaciones, la inclinación y la posición de las figuras existentes. Es una coreografía ligera por estados y no captura de movimiento; debe revisarse visualmente en los navegadores finales para confirmar que las poses se ven naturales.
5. **Dependencia de Three.js por CDN.** El proyecto fija Three.js `0.160.0` y sus complementos desde jsDelivr, igual que la versión original. Hace falta conexión a Internet para cargar por primera vez la escena 3D. El reproductor, la letra y las imágenes son recursos locales. El service worker almacena los archivos de la aplicación para posteriores visitas; la escena 3D no funciona sin la dependencia externa si el dispositivo queda completamente desconectado antes de cargarla.
6. **Reproducción de audio.** Los navegadores móviles suelen exigir una acción del usuario antes de reproducir sonido. La versión corregida invoca `audio.play()` directamente dentro del clic/toque y reanuda el analizador en paralelo. Si el navegador aún rechaza la reproducción, la pantalla inicial se cierra y se muestra un aviso para volver a pulsar reproducir.

## Pruebas de entrega

La versión corregida superó 56 comprobaciones estáticas y de integridad del proyecto (sin errores). También se ejecutó el nuevo `start-server.py` y se comprobó que entregara HTTP 200 para `index.html`, `src/main.js` y el MP3 local completo. El entorno de automatización del navegador bloqueó el acceso local con `ERR_BLOCKED_BY_ADMINISTRATOR`; por eso no se afirma una prueba visual completa de Chrome/Android. Además, la escena Three.js depende de jsDelivr y debe comprobarse en un equipo con acceso a Internet después de extraer el ZIP. Consulta `docs/NOTAS_CORRECCION_INICIO.md` para el detalle del arreglo.
