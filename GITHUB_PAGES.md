# Publicar «Siempre juntos» en GitHub Pages

Esta entrega ya está preparada para alojarse en GitHub Pages. No hay que compilar ni modificar rutas: `index.html` está en la raíz y los recursos usan direcciones relativas, válidas también cuando GitHub publica el proyecto dentro de `/nombre-del-repositorio/`.

## Antes de subir

**Comprueba los derechos de publicación.** El repositorio recomendado debe ser público para que cualquier persona pueda acceder al código. GitHub Pages publica el sitio en Internet; los archivos incluidos —en especial el audio MP3, la letra y las imágenes— podrán ser vistos y descargados. Sube esos recursos solamente si tienes autorización para distribuirlos.

## Pasos desde la web de GitHub

1. Inicia sesión en [GitHub](https://github.com/) y crea un repositorio nuevo.
2. Ponle un nombre sencillo, por ejemplo `siempre-juntos`. Selecciona **Public** para que cualquiera pueda acceder.
3. No es necesario crear carpetas ni configurar un framework. Extrae este ZIP en Windows.
4. Abre la carpeta extraída que contiene `index.html`. Selecciona y sube **todos los archivos y carpetas que están dentro** de ella al nivel principal del repositorio.
5. Verifica que la página principal del repositorio muestre `index.html`, `assets/`, `src/`, `styles.css`, `manifest.webmanifest` y `service-worker.js` en el primer nivel. Si ves una única carpeta que contiene esos elementos, los archivos se subieron un nivel demasiado abajo: mueve su contenido a la raíz.
6. Escribe un mensaje como `Publicar primera versión` y confirma el commit en la rama `main`.
7. En el repositorio abre **Settings → Pages**.
8. En **Build and deployment**, elige **Deploy from a branch**.
9. En **Branch**, selecciona `main`; en la carpeta, selecciona `/(root)`. Pulsa **Save**.
10. Vuelve a la sección **Pages**. Cuando finalice la publicación aparecerá la URL del sitio. Tendrá una forma similar a `https://TU-USUARIO.github.io/siempre-juntos/`.

La publicación desde rama y carpeta raíz es una opción admitida por GitHub Pages. Consulta la [documentación oficial para configurar el origen de publicación](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) y la [guía para crear un sitio GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/creating-a-github-pages-site).

## Comprobación después de publicar

Abre la URL de GitHub Pages y verifica lo siguiente:

- La página se muestra sin error 404.
- El botón **INICIAR SORPRESA** abre la experiencia y permite iniciar el audio.
- Se ve la ilustración y aparece la letra.
- La escena 3D carga cuando el navegador tiene conexión a Internet y WebGL disponible. Three.js se obtiene desde jsDelivr.
- Los botones del reproductor, el editor de tiempos LRC y el reinicio funcionan.

Prueba también en una ventana privada o borra los datos del sitio si habías visitado una versión anterior. Esta entrega incrementa la caché del service worker a `siempre-juntos-v5`.

## Publicar actualizaciones

Cuando modifiques la página, vuelve a subir los archivos cambiados a la raíz del repositorio y confirma el commit en `main`. GitHub Pages publicará los cambios automáticamente. Si haces cambios en recursos principales o JavaScript y ves contenido antiguo, aumenta el identificador `CACHE_NAME` al siguiente número en `service-worker.js` (por ejemplo, `siempre-juntos-v6`) antes de publicar.

## Abrir desde Android

Abre la URL HTTPS publicada en Chrome para Android. Usa el menú del navegador y selecciona **Instalar aplicación** o **Añadir a pantalla de inicio**, según lo que ofrezca el dispositivo. El sitio estático se puede abrir desde el navegador sin instalar nada.

## Importante

- No subas solo `index.html`: el proyecto necesita también `assets/`, `src/`, hojas de estilo, iconos y manifiesto.
- No cambies la estructura de carpetas ni los nombres de los archivos originales.
- No abras el archivo mediante `file://`; usa la URL HTTPS publicada o un servidor local.
- La primera carga de Three.js necesita Internet. Si jsDelivr no está disponible, el resto del sitio puede funcionar aunque el visor 3D no cargue.
