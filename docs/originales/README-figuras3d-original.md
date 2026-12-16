# Figuras 3D — Siempre juntos

Proyecto web de figuras 3D procedurales, preparado para visualizarse y animarse desde HTML, CSS y JavaScript con Three.js.

## Diseño aplicado

- Acabado chibi / figura coleccionable inspirado en la imagen principal.
- Rasgos de cabello y accesorios tomados de las fotos de referencia incluidas en el ZIP.
- Ambos personajes llevan chaqueta negra de cuero, gafas oscuras y jeans azul denim. El pantalón del chico se cambió a azul para igualar el de la chica.
- La figura femenina tiene una escala del 88% respecto a la masculina.
- Base circular negra con borde dorado, placa `LOVE FOREVER`, rosas y pétalos.
- El proyecto se completa con iluminación de estudio, cámara orbital, controles de animación y exportación GLB.

## Ejecutar

Se recomienda abrir el proyecto desde un servidor local (no abrir `index.html` directamente como `file://`). En la carpeta `figuras3d` ejecuta:

```bash
python -m http.server 8000
```

Después abre `http://localhost:8000` en el navegador. Se necesita conexión a Internet para cargar Three.js desde jsDelivr.

## Controles

- Arrastrar: rotar la cámara.
- Rueda del ratón: acercar o alejar.
- `Pausar animación`: activar o detener el movimiento suave.
- `Hacer que saluden`: activar un gesto adicional.
- `Giro automático`: encender o apagar la rotación de la cámara.
- `Descargar modelo GLB`: exportar la escena de figuras, materiales y un clip de saludo.

## Estructura

```text
figuras3d/
├── index.html
├── styles.css
├── README.md
└── src/
    └── main.js
```

Los personajes están construidos con geometría 3D en JavaScript, por lo que sus piezas pueden editarse, separarse o animarse directamente en `src/main.js`.
