# Siempre juntos — página web interactiva

Proyecto estático para Windows, navegador de escritorio y Android. Incluye el fondo ilustrado y el audio originales, la letra en TXT, sincronización LRC editable, figuras 3D procedurales originales, una secuencia de bienvenida y despedida, animaciones guiadas por el tiempo de la canción, cinco fotografías opcionales y una versión instalable tipo PWA.

## 1. Ejecutar en Windows

1. Extrae todo el ZIP final en una carpeta, por ejemplo `C:\SiempreJuntos`.
2. Comprueba que el equipo tenga Python 3 instalado.
3. Haz doble clic en `start-windows.bat`.
4. Se abrirá una ventana de servidor y el navegador se abrirá automáticamente.
5. El iniciador busca un puerto libre entre `8000` y `8010`; la dirección exacta aparece en la ventana de servidor.
6. Para cerrar la página local, vuelve a la ventana **Servidor Siempre juntos** y pulsa `Ctrl+C`.

También puedes abrir PowerShell dentro de la carpeta y ejecutar:

```powershell
py -3 start-server.py
```

Si el comando `py` no existe, prueba `python start-server.py`. El iniciador escoge un puerto disponible y evita que una aplicación que ya esté usando el puerto 8000 impida arrancar la página.

**Importante:** no abras `index.html` con doble clic (`file://`). La página necesita servirse por HTTP para que funcionen los módulos JavaScript y el modo instalable. Si ya habías abierto una versión anterior, cierra esa pestaña y vuelve a abrir la dirección que muestra el nuevo iniciador; se actualizó la caché de la aplicación a `v5` para que los visitantes reciban esta entrega.

## 2. Requisitos del navegador

- Navegador reciente: Chrome, Edge, Firefox o Safari.
- WebGL habilitado para la escena tridimensional.
- Conexión a Internet para descargar Three.js `0.160.0` y sus complementos desde jsDelivr la primera vez que se carga la escena.
- El audio está incluido localmente. El botón de inicio solicita la reproducción dentro del gesto del usuario (compatible con las restricciones de reproducción automática de Chrome y Android). Si el navegador no permite reproducir, la página se abre igualmente y muestra un mensaje para reintentar desde el reproductor.

El entorno donde se construyó este paquete no tuvo resolución DNS hacia jsDelivr; por ese motivo la escena 3D debe comprobarse en el equipo de destino con Internet. Si el CDN no carga, la música, las letras y la ilustración siguen disponibles y se muestra un aviso en el visor.

## 3. Uso de la página

**Inicio y música:** al abrir la página aparece una pantalla de bienvenida con un mensaje editable. Pulsa `INICIAR SORPRESA` para comenzar la canción y la secuencia. Los controles del reproductor permiten pausar, mover la posición y ajustar el volumen. El audio no se inicia automáticamente porque los navegadores móviles normalmente bloquean la reproducción con sonido sin una interacción del usuario. Al terminar la pista aparece una despedida con un botón para repetir toda la experiencia desde el segundo cero.

**Personajes:** las figuras originales se conservan y su movimiento se organiza según el tiempo real de la canción: saludo inicial, balanceo y baile, juego, acercamiento, pose de abrazo y despedida. El análisis de frecuencias modula suavemente algunos movimientos. Arrastra dentro del visor para girar la cámara; usa la rueda del ratón o el gesto de acercar del dispositivo. Los controles permiten pausar el movimiento, activar un saludo manual, encender/apagar el giro automático, recentrar la vista y exportar la escena a `pareja-siempre-juntos.glb`.

**Animación musical:** mientras la canción suena, el análisis local de frecuencias modula suavemente el balanceo y la intensidad de algunos movimientos. El audio no se envía a ningún servicio externo.

**Letra:** la frase activa cambia conforme avanza la canción. Pulsa `Ajustar sincronización` para abrir el editor LRC. Puedes modificar las marcas, aplicar los cambios, descargarlos como `letra-sincronizada.lrc` o restaurar las marcas iniciales. Los cambios guardados se conservan en el navegador donde se hicieron.

**Fotografías opcionales:** coloca hasta cinco archivos llamados `imagen1.jpg` a `imagen5.jpg` dentro de `assets/photos/`. El programa comprueba cuáles existen y se pueden leer; muestra únicamente las disponibles, de una en una, en momentos aleatorios de la canción. Si no colocas ninguna, esta función permanece inactiva sin mostrar espacios vacíos ni imágenes rotas. Consulta `assets/photos/README.txt`.

**Mensajes personalizados:** edita `welcomeMessage` y `finalMessage` en `src/config.js`. Los cuadros de texto crecen automáticamente según la longitud del mensaje.

**Ilustración:** pulsa la imagen de la sección `Un detalle que también cuenta` para ampliarla. La ilustración original también se utiliza como parte del fondo visual.

## 4. Ajustar la sincronización de la letra

El ZIP original contiene `letra.txt`, pero no incluye tiempos de entrada de cada frase. `assets/letra-estimada.lrc` es una primera distribución orientativa de las 35 líneas a lo largo de la pista de unos 202.19 segundos; no debe interpretarse como transcripción con tiempos verificados.

Ejemplo de línea LRC:

```text
[00:08.00]Sentado en el banco de aquel viejo bar
[00:13.64]Yo tímidamente te invito a bailar
```

El tiempo se expresa en minutos, segundos y centésimas. Para ajustar una frase, escucha el audio, localiza el momento en que empieza y cambia su marca. Cada frase debe tener una marca, y las marcas deben estar en orden cronológico. Al pulsar `Aplicar y guardar`, la versión corregida se guarda en el almacenamiento local del navegador. Para usarla en otros dispositivos, descarga el `.lrc` y reemplaza `assets/letra-estimada.lrc` por tu archivo corregido, conservando ese nombre.

## 5. Personalización

| Qué cambiar | Archivo o lugar |
|---|---|
| Fondo/ilustración | Reemplaza `assets/images.jpg` por otra imagen con el mismo nombre. |
| Música | Reemplaza `assets/cancion-original.mp3` por un MP3 con el mismo nombre. |
| Letra de referencia | Edita `assets/letra.txt`. |
| Tiempos de karaoke | Edita `assets/letra-estimada.lrc` o usa el editor de la página; los tiempos iniciales son orientativos. |
| Mensajes inicial y final | `src/config.js` (`welcomeMessage` y `finalMessage`). |
| Fotografías personales | `assets/photos/imagen1.jpg` a `imagen5.jpg`. |
| Textos y títulos de secciones | `index.html`. |
| Colores, tamaños y diseño | `styles.css`, variables al inicio del archivo. |
| Animaciones, cámara y geometría 3D | `src/scene.js`. |
| Recursos almacenados en caché | `service-worker.js`; aumenta `CACHE_NAME` cuando cambies archivos y publiques una nueva versión. |

Si reemplazas el audio, vuelve a calibrar el archivo LRC: los tiempos de la canción original no necesariamente coincidirán con otra pista.

## 6. Publicarla en GitHub Pages

El ZIP preparado para GitHub coloca `index.html` directamente en la raíz del repositorio y usa rutas relativas, por lo que funciona en la dirección de proyecto `https://TU-USUARIO.github.io/TU-REPOSITORIO/` sin cambiar el código.

1. Crea un repositorio en GitHub llamado, por ejemplo, `siempre-juntos`. Para que cualquier persona pueda ver el repositorio y su código, selecciona **Public**.
2. Extrae el ZIP y entra en la carpeta que contiene directamente `index.html`.
3. Sube **todo el contenido de esa carpeta** al nivel raíz del repositorio. No subas la carpeta contenedora como una subcarpeta ni dejes `index.html` dentro de otra carpeta.
4. Confirma los archivos en la rama `main`.
5. En el repositorio abre **Settings → Pages**. En **Build and deployment**, selecciona **Deploy from a branch**; como rama elige `main` y como carpeta `/(root)`. Pulsa **Save**.
6. Cuando GitHub muestre la dirección publicada, ábrela y compártela. Cada nuevo commit en `main` actualizará el sitio.

La guía ilustrada paso a paso está en [`GITHUB_PAGES.md`](GITHUB_PAGES.md). No necesitas compilar, instalar Node.js ni configurar un backend.

**Aviso de publicación:** un repositorio público y un sitio GitHub Pages son visibles por Internet. El MP3, la letra y las imágenes incluidos podrán ser consultados y descargados por otras personas. Publica estos recursos solo si tienes los derechos o permisos necesarios. Consulta también [`LICENSES.md`](LICENSES.md).

No hay servidor propio, base de datos ni API de pago: es un sitio estático.

## 7. Abrirla desde Android

1. Abre la dirección HTTPS de GitHub Pages en Chrome para Android.
2. Tras cargarla, abre el menú del navegador y selecciona **Instalar aplicación** o **Añadir a pantalla de inicio**, según la opción que aparezca.
3. La primera carga de la escena 3D necesita Internet para obtener Three.js desde jsDelivr. La música, la ilustración y la letra se entregan desde el propio repositorio.

## 8. Estructura del proyecto

```text
siempre-juntos/
├── index.html
├── styles.css
├── favicon.svg
├── .nojekyll
├── .gitignore
├── GITHUB_PAGES.md
├── LICENSES.md
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
├── manifest.webmanifest
├── service-worker.js
├── start-windows.bat
├── start-unix.sh
├── start-server.py
├── assets/
│   ├── cancion-original.mp3
│   ├── images.jpg
│   ├── letra.txt
│   ├── letra-estimada.lrc
│   └── photos/
│       └── README.txt
├── src/
│   ├── main.js
│   ├── scene.js
│   ├── config.js
│   └── photos.js
├── docs/
│   ├── CAMBIOS_MODELOS_3D.md
│   ├── NOTAS_CORRECCION_INICIO.md
│   ├── REVISION_ORIGINALES.md
│   └── VERIFICACION.md
└── tests/
    └── check-project.py
```

## 9. Modelos 3D originales

Los personajes originales no eran archivos `.glb` o `.obj` separados: estaban construidos por geometría procedural en `figuras3d/src/main.js` dentro del segundo ZIP. Se conservaron sus funciones, mallas, materiales, detalles, colores y escalas. El único cambio estructural consiste en agrupar las mallas de las piernas bajo pivotes, sin alterar sus posiciones mundiales, para poder realizar un movimiento alternado durante el baile. Consulta `docs/CAMBIOS_MODELOS_3D.md`.

## 10. Verificación y limitaciones

La corrección del inicio y del botón se documenta en `docs/NOTAS_CORRECCION_INICIO.md`.

Ejecuta las comprobaciones locales con:

```powershell
python tests/check-project.py
```

La sincronización incluida es aproximada, porque los archivos no contienen marcas de tiempo de la letra. Además, el documento maestro que mencionaste no apareció entre los adjuntos recibidos; la revisión disponible está documentada en `docs/VERIFICACION.md` y `docs/REVISION_ORIGINALES.md`.

## 11. Secuencia de bienvenida, escenas y reinicio

Al abrir la página se muestra una pantalla de bienvenida. El botón `INICIAR SORPRESA` empieza el audio desde el principio; no se intenta reproducir música antes del primer toque/clic. Al finalizar el audio aparece la pantalla de despedida y el botón `VOLVER A VIVIR ESTA SORPRESA`, que reinicia la pista, las letras, la secuencia fotográfica y la coreografía sin recargar la página.

El movimiento 3D usa el tiempo del audio para cambiar de énfasis: 0–12 s saludo; 12–38 s balanceo suave; 38–65 s baile; 65–92 s juego y movimientos juguetones; 92–120 s acercamiento; 120–155 s pose de abrazo; 155–185 s segundo baile; 185 s hasta el final, saludo y pose de despedida. Son movimientos procedurales de los rigs existentes, no captura de movimiento ni una animación de contacto físico realista.

## 12. Letra y sincronización

`assets/letra.txt` contiene las 35 líneas de la letra suministrada en el proyecto. `assets/letra-estimada.lrc` asocia esas mismas líneas con marcas de tiempo iniciales orientativas. El TXT contiene las frases, pero no indica cuándo se cantan; por eso los tiempos LRC deben calibrarse manualmente con el editor incluido. No se debe tratar la sincronización inicial como verificada.
