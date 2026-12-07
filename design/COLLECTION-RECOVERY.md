# Recuperación y foco de colecciones

Fecha: 7 de diciembre de 2026.

Al quitar un video desde una colección aparece «Deshacer retirada». Recupera el último video quitado durante esa visita a la colección. No tiene un temporizador; la opción termina al quitar otro video, salir de la colección, cambiar de pestaña de Biblioteca o recargar. No es una papelera persistente.

La retirada se guarda inmediatamente, como antes. El registro para deshacer contiene el video, su posición y los vecinos inmediatos. La recuperación lee la colección actual: coloca el video antes del vecino siguiente si aún existe, después del anterior si solo queda ese, o en la posición original acotada al tamaño actual. Conserva los demás videos, nombre y portada que hayan cambiado en otra pestaña. No reemplaza una colección completa por una copia anterior.

Si el video ya fue añadido de nuevo, no se duplica ni se sobrescriben sus metadatos recientes. Si la colección está archivada, completa o ya no existe, la operación informa del problema sin destruir los registros actuales. Sigue vigente el límite de 100 videos. Si falla el almacenamiento persistente, el mensaje indica que los cambios solo se conservan en esta pestaña.

## Teclado

Crear y editar lleva el foco al nombre. Cancelar devuelve el foco al botón que abrió el formulario. Guardar devuelve el foco a la edición o al título de la colección creada. Volver a la lista enfoca la tarjeta correspondiente. Archivar lleva al resumen de Archivadas; restaurar devuelve el foco a la tarjeta.

Quitar un video enfoca Deshacer retirada. Recuperarlo enfoca su botón de reproducción. Si otra pestaña archiva la colección abierta o la quita del almacenamiento, la vista sale del editor, explica el cambio y enfoca Tus colecciones. Los cambios de colección no conservan una recuperación antigua.

El panel usa la paleta existente, controles de 44 px y texto que se adapta al ancho móvil. También se corrige el singular VIDEO en el detalle de una colección de un elemento.

## Verificación y alcance

La batería de lógica suma 146 pruebas en 23 archivos. Los siete casos nuevos cubren posición, vecinos eliminados, edición concurrente, metadatos recientes, duplicados, archivo/capacidad/ausencia, fallos de almacenamiento y retiradas que ya no son válidas. Las pruebas de navegador añaden tres recorridos a los 116 anteriores en cuatro proyectos: Chromium, WebKit y móviles emulados de 320/390 px. Verifican recuperación, foco, persistencia, estado vacío y archivo desde otra pestaña; incluyen axe y medición del botón de deshacer.

No se añadieron dependencias, cuentas ni servicios. Las colecciones siguen siendo locales y la recuperación no modifica favoritos ni la cola del reproductor. No se certifican altavoces ni dispositivos físicos con estas pruebas.

Figma y GitHub no aparecen instalados en las integraciones actuales del chat. Se localizaron y se ofrecieron ambos para retomar el trabajo externo. Los tres botones de Figma (10:496, 10:511, 10:738) siguen pendientes: esta sesión no tiene acceso para verificar si su cuota ya se restableció. No se afirma que la pantalla de recuperación esté replicada en Figma.
