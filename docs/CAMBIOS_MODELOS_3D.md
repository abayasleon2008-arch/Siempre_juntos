# Cambios de estructura de los modelos 3D

## Elementos conservados

Se conservaron las funciones y la geometría procedural del paquete original para:

- Figura masculina y femenina, incluidas sus proporciones y posiciones.
- Cabeza, tono de piel, cabello rizado de él y cabello largo ondulado de ella.
- Gafas oscuras, sonrisa, nariz y aretes de la figura femenina.
- Chaquetas negras, solapas, cierres, camisetas, denim azul, detalles rasgados del pantalón femenino y zapatillas negras con suela clara.
- Teléfono que sostiene la figura femenina y colgante metálico de la figura masculina.
- Pedestal negro circular, borde dorado, placa `LOVE FOREVER`, rosas rojas, hojas y pétalos.
- Paleta de materiales y configuración general de iluminación y cámara de estudio.

La figura femenina conserva la escala `0.88` respecto a la masculina (`1.0`). Las geometrías y materiales base proceden del archivo original `figuras3d/src/main.js`.

## Modificación realizada para animación

En la versión de origen, las dos piernas de cada personaje eran mallas hijas directas de la raíz del personaje. Así no podían oscilar de forma independiente sin desplazar toda la figura. Se agruparon las mallas de cada pierna dentro de un pivote (`PiernaRig_Izquierda` y `PiernaRig_Derecha`).

Las mallas existentes conservan sus dimensiones, materiales y posiciones mundiales. Sus coordenadas locales se trasladaron respecto al nuevo pivote para mantener la apariencia estática. Esta modificación habilita una oscilación leve alternada de las piernas durante el baile.

También se añadieron movimientos pequeños a la raíz, cabeza y brazos. No se reemplazaron las figuras, ni se generó una pareja 3D distinta.

## Exportación

El control `Descargar figura GLB` exporta la escena de personajes y la base como archivo binario GLB, incluyendo un clip de baile suave. La textura de la placa y los materiales se mantienen en el proceso de exportación cuando el navegador y el exportador Three.js los admiten.
