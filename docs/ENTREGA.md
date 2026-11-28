# Entrega de reparación de Wave.fm

Fecha: 27 de noviembre de 2026, Europe/Berlin. Base: `eed3b72e5107c9a8acf730834ea8f7c0532b6389`. Rama: `codex/wave-fm-reliability`.

El código se ha reparado en la copia local. No se ha hecho push, PR, merge ni despliegue. El fetch del repositorio mantuvo `origin/main` en la base revisada. Los tres documentos de revisión originales se conservaron.

## Diagnóstico contrastado

| Prioridad | Fallo confirmado | Reparación |
| --- | --- | --- |
| P1 | Una selección anterior a `onReady` podía perderse | SDK compartido, disponibilidad observable y carga de la selección pendiente al estar listo |
| P1 | El desbloqueo de autoplay no llamaba al proveedor | Evento real `onAutoplayBlocked` y botón que llama a `playVideo` dentro del gesto |
| P1 | Anterior y repeat solo reiniciaban el estado local | Revisión explícita de reproducción, recarga efectiva desde cero y fin natural separado de siguiente manual |
| P1 | Una pausa del video anterior podía cancelar la recarga | Se ignoran pausa/fin de la reproducción anterior mientras comienza la nueva selección; regresión incluida |
| P1 | Los errores de wave no tenían salida visible | Error con causa segura, reintento, cancelación y timeout; buffering no retira los controles |
| P1 | Recomendaciones usaban `relatedToVideoId` | Búsqueda por metadatos con parámetros vigentes, deduplicación y aviso de agotamiento |
| P1 | Video oculto a 1 × 1 px y saltos automáticos tras error | Video visible de al menos 200 × 200 px, controles nativos y recuperación manual; errores 2/5/100/101/150/153 |
| P1 | Cola, índice y selección podían desalinearse | Acciones atómicas, deduplicación, cancelación y un único responsable global de carga/extensión |
| P1 | Letras apuntaban a una ruta inexistente | `/api/lyrics` canónica y alias `/api/lirics`; separación de ausencia de letra y proveedor inaccesible |
| P1 | Se perdían motivos del proveedor y faltaban límites | Errores tipados, timeout, validación, caché acotada y solicitudes concurrentes compartidas |
| P1 | Framework fuera de la línea soportada | Next 16.4.6, React/React DOM 19.3.1, Framer Motion 14.14.0 y herramientas de lint/build actualizadas |
| P2 | Favoritos aislados y estadísticas contadas en varias vistas | Almacenamiento validado con notificaciones y un solo escritor de sesiones confirmadas |
| P2 | Sidebar fija en móvil, zoom bloqueado y foco insuficiente | Navegación inferior, zoom habilitado, controles táctiles, sliders nativos, diálogos con foco y Escape |
| P2 | Identidad ficticia, rankings sugeridos y queries antiguas | Perfil local explícito, selección por género sin ranking oficial y eliminación de consultas de 2024 |

El diseño conserva las paletas por mood y añade ilustraciones SVG originales, una portada de wave en CSS, jerarquía y estados de recuperación coherentes. Se retiraron los dos efectos de volumen en conflicto y el overlay ficticio de autoplay.

Referencias contrastadas: [soporte de Next.js](https://nextjs.org/support-policy), [migración a Next 16](https://nextjs.org/docs/app/guides/upgrading/version-16), [IFrame API de YouTube](https://developers.google.com/youtube/iframe_api_reference) e [historial de YouTube Data API](https://developers.google.com/youtube/data/revision_history).

## Verificaciones

- Suite de regresión: **34 pruebas aprobadas en 6 archivos**. Cubre SDK, `onReady`, Strict Mode, selección temprana, autoplay bloqueado, pausa durante recarga, seek en pausa, reinicio, repetición, fin de cola, buffering, limpieza, A → B → A, selección directa durante carga, único propietario de cola, errores de API, validación, caché, letras y persistencia.
- Instalación limpia con `npm ci`, TypeScript, ESLint y build de producción: **aprobados**. Los scripts utilizan Node 24.22.3. El Node global 22.11 emitió avisos de versión al iniciar la instalación; para un entorno nuevo usa Node 24 desde el principio.
- `npm audit`: **0 vulnerabilidades reportadas**. Evidencia JSON en `npm-audit-after.json`; esto no equivale a una garantía general de seguridad.
- HTTP local: `/`, `/explorar`, `/biblioteca`, `/charts`, `/perfil` y `/wave/night-drive` respondieron **200**. Falta de clave en `/api/wave` devolvió **503 / NOT_CONFIGURED**. Parámetros inválidos de búsqueda, relacionados y letras devolvieron **400**. Ambas rutas de letras existen.
- Despliegue previo: la página pública y `/api/search?q=lofi&max=1` respondieron **200** durante la comprobación. Esto corresponde al código publicado previo y no demuestra que esta rama esté desplegada.
- Navegador: Chromium del navegador integrado de Codex en Windows. Se examinó escritorio y distribución móvil a **320 y 390 px CSS**, comprobando que el ancho de desplazamiento coincide con el viewport. El iframe midió 284 × 200 px en la vista estrecha. No se probaron dispositivos físicos.
- En el catálogo de QA, el iframe real emitió bloqueo de autoplay. El botón de activación inició reproducción; se observó `PLAYING`, avance del elemento `video` y `paused: false`. Se verificó además el reinicio real desde unos 13 s a 0,14 s, continuando la reproducción. La búsqueda de posición en pausa quedó confirmada a **60 s** tanto en la barra como en el elemento `video`, manteniéndose pausado. Al navegar a biblioteca se conservó un único iframe (`widget2`) y la selección. Se comprobó foco en el cierre de cola, Escape y ausencia de botones anidados. No se certificó sonido audible en el dispositivo del usuario.
- Una primera compilación pasó. Compilaciones posteriores encontraron `EPERM` al recrear archivos generados de `.next` en Windows/OneDrive; se detuvo la vista local y se regeneró exclusivamente `.next`. El build limpio posterior pasó. No se ocultaron errores de tipos ni se configuró `ignoreBuildErrors`.

Se fijó ESLint 9.39.5 porque los plugins de React, imports y accesibilidad utilizados por la configuración oficial de Next todavía declaran compatibilidad hasta ESLint 9. La prueba con ESLint 10 ejecutaba lint pero emitía conflictos de peer dependencies; se retiró esa combinación. npm marca la línea 9 como deprecada: queda como deuda de herramienta de desarrollo, sin avisos en la auditoría actual. Actualizar a 10 requiere que esos plugins declaren soporte compatible.

## Capturas

Las capturas de inicio y configuración ausente usan la aplicación local real del puerto 3005. Las del reproductor llevan `[QA]` y usan el catálogo de pruebas del puerto 3006; no prueban el backend musical con una clave válida.

- [Inicio escritorio](screenshots/home-desktop.jpg)
- [Inicio móvil](screenshots/home-mobile-390.jpg)
- [Inicio estrecho](screenshots/home-mobile-320.jpg)
- [Configuración ausente](screenshots/missing-key-mobile.jpg)
- [Reproductor de QA escritorio](screenshots/player-qa-desktop.jpg)
- [Reproductor de QA móvil](screenshots/player-qa-mobile-320.jpg)
- [Biblioteca y minirreproductor de QA](screenshots/library-qa-mobile-320.jpg)
- [Configuración ausente en escritorio](screenshots/missing-key-desktop.jpg)

La procedencia y alternativas estáticas están en [RECURSOS.md](RECURSOS.md).

## Pendiente antes de considerar producción verificada

1. Configurar `YOUTUBE_API_KEY` en `.env.local` y en el alojamiento, sin exponerla en el cliente. No se encontró una clave configurada en la ejecución local y no se extrajo ninguna del despliegue.
2. Ejecutar la ruta real de éxito del backend reparado con una clave válida; comprobar también claves inválidas/restringidas y cuota real agotada. Las regresiones de esos errores usan respuestas simuladas.
3. Probar Safari/iOS y Android físicos, audio audible, restricciones regionales e interacción con segundo plano. La disponibilidad de un video puede variar por dispositivo, sesión y región.
4. Para varias instancias, añadir caché/límites compartidos y protección de cuota en el alojamiento. El Map y el límite locales no cubren por sí solos un despliegue distribuido.
5. Validar disponibilidad prolongada. Las comprobaciones HTTP puntuales no identificaron una caída permanente ni permiten asegurar por qué la página no abrió en otras ocasiones.
6. Revisar la rama y autorizar la publicación. La web pública conserva el código anterior.

Los datos históricos anteriores se conservan: los totales ya guardados pudieron incluir pausas y no pueden corregirse retroactivamente sin inventar información. El nuevo muestreo excluye pausas/buffering y limita suspensiones largas; puede infracontar reproducción en segundo plano cuando el navegador limita temporizadores. No constituye una medición de audio audible.

Las instrucciones reproducibles de instalación, QA y despliegue están en [README.md](../README.md).


## Continuación del 28 de noviembre de 2026

Se añadió un flujo explícito para abrir enlaces públicos de YouTube sin la clave de búsqueda. No utiliza el proxy ni un catálogo de QA: `/api/video` consulta el endpoint oEmbed de YouTube y devuelve únicamente ID, título y canal reales, miniatura del proveedor y duración inicialmente desconocida. La respuesta de prueba real del video `M7lc1UVf-VE` fue HTTP 200, con el título “YouTube Developers Live: Embedded Web Player Customization”, de Google for Developers.

- Formulario en Inicio, Explorar y la nueva página `/reproductor`, con comprobación, vista previa y elección explícita de reproducir.
- Validación estricta de enlaces, solicitudes cancelables, errores recuperables y protección contra consultar direcciones arbitrarias. Nunca se inserta HTML procedente de oEmbed.
- La nueva vista mantiene el video seleccionado al volver desde inicio o biblioteca. Reproducir un favorito sin una wave activa abre una selección personal.
- Los enlaces solo se registran en historial tras reproducción confirmada. No generan estadísticas de una wave o mood ficticios ni intentan extender automáticamente la cola mediante una API sin configurar.
- Aviso de configuración en Inicio/Explorar y una salida por enlace en la pantalla de error de una wave. `/api/status` expone solo un booleano de configuración, sin secretos ni promesa de salud del proveedor.
- Las pruebas añadidas cubren enlaces válidos, URLs engañosas, SSRF, respuestas del proveedor, timeout, metadatos incompletos, cancelación del formulario, confirmación explícita de reproducción e historial personal.

La clave del catálogo sigue sin estar configurada localmente. El nuevo flujo no resuelve esa configuración ni sustituye búsquedas por un catálogo simulado. Se conserva la necesidad de validar el backend de waves con una clave real y los dispositivos físicos.


Validación de esta continuación:

- **63 pruebas aprobadas en 9 archivos**, type-check y lint sin errores ni avisos, y build de producción aprobado.
- Aplicación real: `/api/status` respondió 200 con `catalogConfigured: false`; `/api/video` devolvió 200 con los metadatos reales del video público y `fromCache: false`. Un dominio ajeno fue rechazado con 400 antes de consultar al proveedor. `/reproductor` respondió 200.
- En navegador se introdujo el enlace, se verificó la vista previa y se inició el iframe real: el elemento `video` mostró `paused: false`, `readyState: 4` y progreso de 8,6 s. No se utilizó el proxy del puerto 3006 ni respuestas simuladas para esta prueba. Se pausó después de comprobar el avance; no se certificó audio audible ni móviles físicos.
- Favoritos e historial se actualizaron; al navegar a biblioteca se conservó el único iframe `widget2`. La prueba se hizo con una instancia normal de la app en el puerto 3007 para no modificar el almacenamiento de la vista principal. Esa instancia temporal se detuvo al terminar.
- Formulario verificado a 320 y 390 px CSS, con ancho de desplazamiento igual al viewport; controles de 44 px y consola sin errores/avisos en la vista principal.
- La vista principal queda en el puerto 3005. Los cambios siguen en una rama local, sin publicación.

Capturas de la implementación real de enlaces:

- [Vista previa con metadatos reales](screenshots/link-preview-real.jpg)
- [Reproductor con enlace real](screenshots/link-player-real-desktop.jpg)
- [Inicio con aviso y formulario](screenshots/home-links-desktop.jpg)
- [Formulario a 320 px CSS](screenshots/link-form-mobile-320.jpg)
- [Formulario a 390 px CSS](screenshots/link-form-mobile-390.jpg)
- [Formulario escritorio](screenshots/link-form-desktop.jpg)
