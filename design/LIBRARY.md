# Biblioteca: favoritos e historial

Fecha: 29 de noviembre de 2026.

Favoritos permite buscar por título y canal, sin distinguir mayúsculas ni tildes. Varias palabras pueden coincidir entre ambos campos. Se puede ordenar por últimos guardados, título o canal; los títulos numéricos mantienen un orden natural. Filtrar y ordenar no cambia los favoritos almacenados. Al reproducir, la cola se crea a partir del resultado filtrado en el orden mostrado y comienza por el video elegido. Los cambios posteriores de favoritos no reescriben esa cola.

Historial conserva cada registro, incluso cuando el mismo video aparece varias veces. Ofrece orden cronológico reciente o antiguo, búsqueda por video, canal o wave y fechas completas visibles en la zona horaria del navegador. Las selecciones personales se distinguen de las waves conocidas y de una wave antigua no disponible. Una fecha fuera del rango del navegador tiene un texto de recuperación. Reproducir una fila abre únicamente ese video como selección personal.

Ambas listas permiten guardar el video directamente en una colección con el selector compartido. El historial propone la portada de su wave cuando está disponible. No se vincula el destino a favoritos ni se altera el historial al guardar.

## Interacción y diseño

Se reutilizan las filas, iconos, paleta y portadas originales. La búsqueda y el selector de orden usan controles nativos etiquetados, tamaño mínimo de 44 px y un diseño de una columna en móvil. Los resultados se anuncian con un estado accesible; los vacíos distinguen no tener datos de no encontrar coincidencias. Borrar el texto devuelve el foco al campo; quitar un favorito enfoca el siguiente video disponible o el encabezado si no queda un resultado.

Limpiar todo conserva una confirmación explícita. El mensaje indica el total de favoritos que se quitarán, incluidos los ocultos por el filtro, y que las colecciones se conservan. Cancelar devuelve el foco al botón. La función no elimina colecciones.

Los filtros y órdenes de cada pestaña se conservan durante la visita a Biblioteca y vuelven a sus valores iniciales al recargar o desmontar la página. La búsqueda se ejecuta solo sobre datos locales y no llama al catálogo de videos. No se añaden cuentas, sincronización ni dependencias.

## Verificación

139 pruebas de lógica en 23 archivos, tipos, lint, tokens y compilación de producción. Los nuevos casos cubren normalización, búsqueda entre campos, orden natural sin mutar el origen, eventos repetidos, empates de tiempo, procedencia desconocida y fechas fuera de rango.

La batería de navegador suma 116 casos: los 104 previos y 12 nuevos, en Chromium, WebKit y móviles emulados de 320/390 px. Los recorridos nuevos comprueban la cola filtrada, conservación del orden guardado, ausencia de llamadas a búsqueda, historial repetido con fechas, guardado desde historial, vacíos, foco al quitar favoritos y confirmación con datos ocultos. Incluyen axe, medición de controles y desbordamiento. Los datos de estos casos son ficticios; no certifican audio ni móviles físicos.

Figma volvió a rechazar los tres ajustes pendientes por la cuota de Starter. No se afirma que estén corregidos, ni que las nuevas pantallas de Biblioteca estén ya replicadas en Figma. Se conserva el lenguaje visual documentado en [AUDIT.md](AUDIT.md) y los pendientes de [CONTINUITY.md](CONTINUITY.md).
