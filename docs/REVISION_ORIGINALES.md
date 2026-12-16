# Revisión de los archivos originales

Revisión realizada a partir de los dos ZIP recibidos en esta conversación.

## `regalo.zip`

| Archivo | Hallazgo | Uso en el proyecto |
|---|---|---|
| `images.jpg` | JPEG, 415 × 739 px. Ilustración vertical navideña con árbol decorado, regalos y puntos rosados. | Fondo visual de la página y sección de recuerdo ampliable. Se conserva el archivo original. |
| `letra.txt` | Texto UTF-8 con 35 líneas no vacías. | Se copia sin reescribir en `assets/letra.txt`. |
| `WhatsApp Audio 2026-12-15 at 4.12.13 PM.mpeg` | Audio MPEG/MP3, 44.1 kHz, estéreo, duración aproximada 202.19 s. | Se copia byte por byte a `assets/cancion-original.mp3`; no se vuelve a codificar. |

## `figuras3d_siempre_juntos.zip`

| Archivo | Hallazgo | Uso en el proyecto |
|---|---|---|
| `index.html` | Página de prueba del visor Three.js. | Se reemplaza por la página integrada. |
| `styles.css` | Estilos del visor de figuras. | El diseño se integra en la nueva interfaz adaptable. |
| `src/main.js` | Construye los personajes y la escena con geometría procedural Three.js. | Sus materiales, proporciones, funciones y geometrías son la base del nuevo `src/scene.js`. |
| `README.md` | Describe el diseño y los controles originales. | Se usa como referencia de apariencia y comportamiento. |

El ZIP no contiene modelos 3D independientes (`.glb`, `.gltf`, `.obj`, `.fbx`, etc.). Los personajes originales están definidos por código JavaScript y geometría procedural. Por eso se reutilizó ese código; no se sustituyeron por modelos externos o genéricos.

## Documento maestro

En los adjuntos de esta conversación se recibieron dos archivos ZIP, no un tercer documento. También se buscó una copia previa en los archivos disponibles y no se encontró un documento maestro de especificaciones. La implementación se basa, por tanto, en los recursos reales de los ZIP y en los requisitos escritos en la conversación. La comparación literal contra el documento maestro queda pendiente de que ese archivo esté disponible.

El archivo `docs/originales/main-original.js` contiene una copia de referencia del JavaScript 3D original sin modificar. El archivo `docs/originales/README-figuras3d-original.md` conserva el README del paquete 3D de origen. La aplicación utiliza la versión integrada y ampliada `src/scene.js`.
