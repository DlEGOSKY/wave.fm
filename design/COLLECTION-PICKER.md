# Guardar un video directamente en una colección

Fecha: 29 de noviembre de 2026.

El reproductor ofrece «Guardar en colección». Las filas compartidas de Explorar, Géneros y los favoritos recientes de Mi escucha ofrecen la misma acción con un icono y nombre accesible. Abre un único selector sin cambiar la wave, la cola ni el video activo. Permite elegir una colección existente o crear una con una de las seis portadas vectoriales originales y el video ya incluido.

El selector usa la paleta de la guía y controles de al menos 44 × 44 px. El fondo queda inerte mientras está abierto; se contiene el foco, Escape cierra, el campo recibe foco al crear y el cierre devuelve el foco al botón que lo abrió. El panel se desplaza internamente en pantallas pequeñas.

Las colecciones siguen siendo locales. Se indican ese alcance y la exportación desde Biblioteca. No se ofrecen como destinos las archivadas, y un video ya incluido o una colección de 100 videos se muestran desactivados. Las archivadas cuentan dentro del límite existente de 20 colecciones. Los cambios se validan contra la lectura más reciente del almacenamiento para evitar sobrescribir cambios de otra pestaña. Cuando el navegador rechaza la escritura persistente, el panel permanece abierto y avisa que el resultado solo se conserva en esta pestaña.

## Verificación

La batería de lógica aprueba 134 pruebas en 22 archivos. Cinco casos del selector cubren creación con portada y video, conservación del orden, duplicados/capacidad, colecciones archivadas, fallos de almacenamiento y una modificación concurrente. Tipos, lint, compilación de producción y tokens aprobados.

La batería de navegador añade dos recorridos en cada uno de los cuatro proyectos: Chromium, WebKit y móviles emulados de 320/390 px. Comprueba creación desde búsqueda sin reproducción, persistencia tras recarga, integración con Biblioteca, conservación de la wave y su cola, duplicados, archivadas, foco, Escape, tamaño de botones y axe. Usa datos ficticios explícitos; no certifica altavoces ni móviles físicos.

La revisión manual local reprodujo HOME - Resonance de YouTube: el video avanzó de 6,58 a 21,08 segundos mientras se abrió el selector y se creó una colección, sin reiniciarse y con `paused: false`. Se comprobó la devolución de foco y se dejó la reproducción en pausa. No se observaron errores de consola. Se revisó visualmente el formulario y sus seis portadas.

## Figma

Se intentó de nuevo la corrección de las tres alturas pendientes. Figma volvió a rechazar la edición por el límite de llamadas de Starter. Los nodos 10:496, 10:511 y 10:738 siguen pendientes; no se cambió el plan ni se afirma que estén corregidos. El detalle y el archivo de diseño están en [CONTINUITY.md](CONTINUITY.md). El selector nuevo todavía no cuenta con una pantalla editable equivalente en Figma.
