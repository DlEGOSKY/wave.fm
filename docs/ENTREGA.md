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

## Beta de sesiones: seis waves, biblioteca y recuperación

Continuación del 28 de noviembre de 2026. La rama conserva las reparaciones anteriores y añade una primera experiencia de sesiones configurables.

### Cambios entregados

- Nueva portada con Night Drive, Focus Deep, Chill Wave, Jazz Cafe, Good Vibes y Gym Mode, filtrables por momento y con fichas adaptadas a móvil.
- Tres videos públicos seleccionados por wave, algunos de larga duración. El servidor obtiene título y canal reales mediante oEmbed; no usa metadatos inventados ni necesita la clave de búsqueda. La disponibilidad final sigue dependiendo del reproductor y de YouTube.
- Control de voces y punto de partida. El filtro selecciona videos instrumentales; no separa audio ni elimina voces de una grabación. La rotación cambia el primer video conservando el conjunto elegible.
- Guardado de nombres y ajustes, reapertura desde biblioteca y enlaces compartibles que conservan los parámetros. Los enlaces generados desde localhost siguen siendo locales.
- Recuperación de video y segundo guardado tras recargar. El checkpoint requiere reproducción confirmada; una selección que nunca empezó no sustituye el último punto válido. Si el video guardado ya no está disponible en la selección, comienza desde el primer video sin aplicar un tiempo ajeno.
- Las seis colas editoriales son finitas y no solicitan ampliaciones automáticas mediante la API de búsqueda. Las otras waves conservan su fuente original y sus errores de configuración explícitos.
- Integración opcional de Supabase: acceso por enlace de correo con PKCE, sincronización manual de nombres/ajustes y migración con RLS. La combinación de cambios es atómica y conserva marcas de borrado. Favoritos, historial y checkpoints permanecen locales.
- Playwright, axe, pruebas de la migración en Postgres local con PGlite y workflow de GitHub Actions. El workflow verifica cambios; no despliega.

### Verificación

- **88 pruebas aprobadas en 13 archivos**, incluido el envío de `startSeconds` al SDK, cancelación de ajustes obsoletos, persistencia, metadatos reales frente a fallos, contratos de nube y aislamiento entre dos usuarios y el rol anónimo en Postgres local.
- Lint completo aprobado; lint de los archivos ajustados durante la revisión aprobado. La compilación final de producción completó TypeScript y generó las páginas correctamente. El primer intento aislado encontró un bloqueo EPERM de Windows en `.next`; la compilación fuera del aislamiento se completó.
- **16 casos de navegador cubiertos** entre Chromium, WebKit y móvil emulado a 320/390 px: seis fichas, filtros, guardado/recarga/borrado, parámetros compartidos, recuperación y escaneo axe en los componentes nuevos. Se corrigió la selección ambigua del aviso de error de Next y se verificaron de nuevo los cuatro casos de recuperación. El criterio de viewport comprueba la cabecera del reproductor: en 320 px, un aviso de conexión puede desplazar los detalles de la canción por debajo del primer pliegue.
- El catálogo de esas pruebas está marcado como QA y el SDK se bloquea deliberadamente. Esas pruebas no se presentan como evidencia de reproducción o de disponibilidad musical real.
- Las **seis rutas reales `/api/wave` respondieron 200**, con tres videos por wave, `source: editorial` y `partial: false`, sin `YOUTUBE_API_KEY`. Los resultados y títulos/canales obtenidos están en [editorial-smoke.json](editorial-smoke.json). No se utilizó el proxy de QA.
- En Chrome real, Night Drive abrió **HOME – Resonance**, de Electronic Gems. El iframe mostró el video, el proveedor confirmó reproducción y la app avanzó hasta 0:18 antes de pausar. Después de recargar, **Retomar en 0:18** volvió a iniciar el mismo video y el contador real avanzó a 0:21; se dejó en pausa posteriormente. Chrome indicó actividad de audio; no se certificó percepción audible en los altavoces del usuario.
- La inspección real permitió adelantar el botón de entrada junto al título y llevar la vista al reproductor tras iniciar. En móvil se redujo la decoración para priorizar información y controles.
- La instalación de las dependencias terminó con **0 vulnerabilidades reportadas por npm audit**.

### Pendiente de configuración externa

No hay variables de Supabase ni una conexión de Supabase/Vercel confirmadas en este entorno. No se ha creado ni aplicado una migración en un proyecto remoto, enviado un correo de acceso, sincronizado una cuenta real ni publicado esta versión. La prueba SQL local modela `auth.uid()` y no sustituye la validación de Auth, correo, URLs de retorno y permisos del proyecto real.

La búsqueda general y las otras doce waves siguen necesitando `YOUTUBE_API_KEY`. Para múltiples instancias quedan pendientes caché y límites compartidos. La app continúa usando video de YouTube; esta entrega no habilita audio independiente, descargas, reproducción de fondo ni un catálogo musical licenciado propio. Siguen pendientes las pruebas en móviles físicos.

La compilación local se ofrece en `http://127.0.0.1:3005`; su disponibilidad depende del proceso. El lanzador `ABRIR-WAVE-FM.cmd` permite volver a iniciarlo. El procedimiento de configuración y los comandos de verificación están en [README.md](../README.md).

## Publicación verificada — 28 de noviembre de 2026

Esta sección actualiza el estado local descrito arriba. La [PR #1](https://github.com/DlEGOSKY/wave.fm/pull/1) se integró en `main`, commit `53c80e2c88947a54084b8d61132908f76293323a`. La beta está publicada en [wave-fm-five.vercel.app](https://wave-fm-five.vercel.app/).

- El repositorio conserva su integración existente con Vercel, proyecto `dlegoskys-projects/wave-fm`. El despliegue de producción [41WuzXBZZobqdYLT1zm3kvh2f1Wk](https://vercel.com/dlegoskys-projects/wave-fm/41WuzXBZZobqdYLT1zm3kvh2f1Wk) terminó correctamente. La vista previa conserva la protección normal de Vercel; no se deshabilitó ni se intentó eludir.
- El [workflow de la PR](https://github.com/DlEGOSKY/wave.fm/actions/runs/46196185360) pasó instalación limpia, tipos, lint, **88 pruebas**, build y **16 pruebas de navegador** en Chromium/WebKit y móvil emulado. El código revisado es `8e346bde01caf43129579b47bed169aaeb42c142`.
- Se fijó Node.js a `24.x` en el manifiesto y el lockfile para mantener la línea verificada al desplegar. `vercel.json` declara el preset Next.js y los comandos reproducibles de instalación/compilación.
- `npm run check:deployment -- https://wave-fm-five.vercel.app` aprobó portada, biblioteca, contrato de estado y **las seis respuestas editoriales completas**, cada una con tres videos reales y sin carga parcial.
- La configuración de búsqueda ya existía en Vercel. Una consulta real `Tycho Awake official`, con máximo tres resultados, respondió 200 y devolvió tres videos, incluidos `Tycho - Awake` del canal Ghostly International. No se extrajo ni imprimió la credencial del servidor.
- En el navegador integrado, desde la URL pública, se abrió Night Drive y se reprodujo **HOME – Resonance**. El elemento de video real mostró `paused: false`, `readyState: 4` y `currentTime: 19.379949`; el estado de la app coincidía con reproducción confirmada por YouTube. Después se pausó y se verificó el mensaje de pausa. No se certifican altavoces audibles ni dispositivos físicos.
- La biblioteca pública respondió 200 y mostró el aviso de almacenamiento en el navegador. **Supabase todavía no está conectado ni configurado** en producción. No se creó una cuenta, no se aplicó la migración en un servicio remoto y no se simuló sincronización entre dispositivos.

El único acceso de cuenta pendiente para activar la biblioteca remota es Supabase; los nombres de proyectos de Vercel ya se identificaron automáticamente mediante la integración de GitHub. Las notas anteriores sobre falta de clave se referían al entorno local, no al despliegue publicado.

## Configuración remota de Supabase — 29 de noviembre de 2026

Esta sección actualiza el estado de Supabase descrito arriba. El proyecto `wave-fm`, referencia `dyzsqycwikoezxkwssgt`, está saludable en Frankfurt (`eu-central-1`), dentro de la organización existente y con plan gratuito. La contraseña de base de datos la introdujo el usuario; no se obtuvo ni se guardó en el repositorio.

- Se aplicó `supabase/migrations/202611280001_saved_waves.sql` desde SQL Editor. La comprobación del servidor confirmó RLS activo, ausencia de permiso de lectura para `anon`, ausencia de ejecución anónima y ejecución de la función para `authenticated`.
- Dos llamadas HTTP reales con la clave publicable, sin sesión, recibieron **401 / 42501**: lectura de `saved_waves` y ejecución de `merge_saved_waves` con una lista vacía. No se insertaron datos de prueba ni se crearon usuarios.
- Auth respondió 200 y confirmó email habilitado, registro habilitado y confirmación de correo obligatoria. Site URL es `https://wave-fm-five.vercel.app`; el único retorno autorizado es `https://wave-fm-five.vercel.app/biblioteca`.
- Se guardaron `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` como Config en **Production** del proyecto existente de Vercel. No se leyó ninguna clave secreta de Supabase ni la credencial de YouTube.
- Tras completar el usuario la verificación de identidad solicitada por Vercel, el despliegue de producción [DKMxVj92xD55mrWNxxfjtEQsc3SK](https://vercel.com/dlegoskys-projects/wave-fm/DKMxVj92xD55mrWNxxfjtEQsc3SK) terminó **Ready**, en 48 segundos, desde `548eb250510cdd55f0eff7cec887a72061aeb5ef`, y recibió el dominio público habitual. No se eludió la verificación de identidad.
- La biblioteca pública muestra **Lleva tus waves contigo**, el campo de correo y el botón de acceso. Se comprobó que el botón se habilita con una dirección de formato válido y se dejó el campo vacío, sin enviar mensajes ni crear cuentas. La consola no registró errores. Una sincronización real aún no se ha validado.
- Después de la republicación, `check:deployment` aprobó las nueve comprobaciones HTTP: portada, biblioteca, estado y las seis waves editoriales completas, cada una con tres videos reales. No se repitió la prueba de reproducción audible ni se probaron dispositivos físicos.
- SMTP propio no está configurado. Según la [documentación oficial de Supabase](https://supabase.com/docs/guides/auth/auth-smtp), el remitente incluido sirve para pruebas con miembros del equipo, con un límite actual de dos mensajes por hora. Antes de abrir registro por correo al público hace falta configurar un remitente SMTP propio y comprobar entrega y acceso.

Las pruebas anteriores de aislamiento entre usuarios corresponden a Postgres local. Las comprobaciones remotas anteriores confirman configuración y rechazo anónimo; no sustituyen un inicio de sesión y una sincronización de extremo a extremo.

## Inicio, identidad visual y cola — 29 de noviembre de 2026

La portada ahora ofrece escucha directa, una sesión activa o el último checkpoint confirmado antes del catálogo. El acceso rápido restaura los ajustes y el video guardados; el reproductor y sus errores siguen siendo los mismos que en las fichas. El filtro general se llama **Todas**, sin presentarse como recomendación personal.

- Seis ilustraciones SVG originales: carretera nocturna, arquitectura de concentración, olas, vinilo/café, sol y trazos de energía. Se reutilizan en las fichas, la biblioteca y el reproductor, como identidad de la wave y no como portada oficial de los videos.
- Jerarquía más compacta, superficies oscuras con acentos crema/salvia, fichas con estilos musicales y una acción de escucha visible en la primera pantalla de los viewports probados.
- Cola reorganizable mediante flechas, controles táctiles de al menos 44 px, anuncios de posición, foco estable tras mover una fila y retorno al botón de apertura al cerrar con Escape, también en WebKit. El orden manual desactiva shuffle y se conserva durante la sesión; no se guarda como ajuste de la wave.
- El reproductor comparte la ilustración de la selección, muestra la posición en el recorrido y explica los atajos de teclado existentes.

Verificación local final: **91 pruebas en 13 archivos**, lint y compilación de producción aprobados; **24 casos de Playwright aprobados** en Chromium, WebKit y móvil emulado a 320/390 px. Las regresiones nuevas comprueban recuperación directa desde Inicio, el orden de la cola, foco, Escape, accesibilidad con axe y ausencia de recarga/pausa/seek del proveedor al reordenar. Los casos de navegador utilizan fixtures de catálogo y no certifican reproducción real.

También se probó la vista de producción local con YouTube real: **HOME – Resonance** comenzó desde Inicio. Al mover el tercer video a la segunda posición, el elemento de video siguió con `paused: false` y avanzó de 9,66 a 17,04 segundos, manteniendo la selección. Después de pausar, volver a Inicio y recargar, **Retomar en 0:24** restauró la reproducción; se observó `paused: false` a 27,72 segundos y se dejó en pausa. La consola no registró errores. No se certificaron altavoces audibles ni dispositivos físicos.

Esta iteración utiliza los componentes y herramientas del proyecto. La configuración de correo propio, observabilidad externa, límites compartidos y ampliación del catálogo queda como trabajo posterior; no se han activado cuentas o planes nuevos. La prueba de inicio de sesión y sincronización de una cuenta real sigue pendiente.

## Colecciones, catálogo ampliado y Figma — 29 de noviembre de 2026

La biblioteca separa waves guardadas, colecciones personales, favoritos e historial mediante navegación explícita. Las colecciones tienen nombre, una portada original de Wave.fm y hasta 100 videos en un orden persistente. Guardan copias de sus metadatos, de modo que quitar un favorito no quite un video de una colección. Se pueden editar, reorganizar, archivar y restaurar, incluso después de recargar. El límite es de 20 colecciones guardadas, incluidas las archivadas; los fallos de almacenamiento se explican como conservación temporal en la pestaña.

**Guardar como colección**, desde la cola, conserva todos los videos y su orden en una sola escritura. Reproducir una colección crea una cola personal y elimina la asociación con la wave anterior; no le atribuye historia, estadísticas ni checkpoints ajenos. Las colecciones permanecen locales. Supabase conserva el alcance anterior: solo nombres y ajustes de waves guardadas. La configuración de correo público y el acceso real de una cuenta siguen pendientes.

Las seis selecciones editoriales pasan de tres a **seis videos por wave**, con **24 videos distintos entre sus 36 entradas**. Se verificaron títulos y canales reales mediante YouTube oEmbed; se descartaron candidatos rechazados con 403. Los nuevos videos proceden de Electronic Gems, Chillhop Music, NoCopyrightSounds y el canal de Alan Walker. La comprobación de las seis rutas locales devolvió selecciones completas, sin carga parcial. oEmbed no certifica reproducción futura, disponibilidad regional ni permiso de audio independiente.

Validación: **99 pruebas en 14 archivos**, tipos, lint y compilación aprobados. **36 casos de navegador** en Chromium, WebKit y móvil 320/390 px cubren guardado de cola, edición, conservación del orden, independencia de favoritos, archivo/restauración, reproducción personal, foco y accesibilidad con axe. Los tests de navegador utilizan fixtures explícitos; no se presentan como evidencia musical real.

Se probó también la versión de producción local con YouTube: Night Drive mostró los seis videos reales, **Guardar cola** creó una colección de seis elementos y **Voyage – Paradise** se reprodujo desde su cuarta posición como selección personal. El elemento `video` mostró `paused: false` a 2,91 segundos; después se dejó en pausa y la consola no registró errores. No se certificaron altavoces audibles ni dispositivos físicos.

El usuario conectó Figma y delegó la elección del equipo. Se creó [Wave.fm — Diseño de producto](https://www.figma.com/design/7OvnDxPlPrDmQG79M5wmNc?node-id=2-83) en **El equipo de Diego Molina**, mediante las habilidades `figma-create-new-file`, `figma-use` y `figma-generate-design`. La guía contiene las seis ilustraciones como variantes vectoriales, paleta vinculada a variables y principios de experiencia. Se verificaron **133 capas descendientes, 15 instancias y 61 capas vinculadas a variables**, sin imágenes rasterizadas de la interfaz. Se revisó la composición completa a 1440 × 1724 px. Usa Inter por disponibilidad y aclara que la web conserva Segoe UI. Los SVG fuente y la exportación reproducible están en [design/README.md](../design/README.md).

## Descubrimiento, búsqueda y copias — 29 de noviembre de 2026

Se añadieron recomendaciones locales y explicables en Inicio. Se comparan únicamente elecciones explícitas (waves guardadas y favoritos) con las seis selecciones editoriales; no se infieren rasgos personales, no se utiliza el historial y no se envían favoritos a otro servidor. Cada tarjeta explica coincidencia de videos, momento o energía, y se excluyen las waves ya guardadas. Si no hay datos compatibles, la sección no se muestra.

Explorar coloca la búsqueda antes que las herramientas complementarias, encuentra waves localmente y ofrece recuperación tras errores de la API. Ambos buscadores comparten cancelación y debounce, ocultan resultados de consultas anteriores y muestran carga desde que se escribe una consulta válida. El buscador global admite flechas, Enter y Escape con semántica de combobox. Se corrigió la atribución errónea: reproducir resultados usa una cola personal, incluso si antes había otra wave activa.

Las colecciones se pueden exportar e importar mediante un archivo JSON versionado de hasta 2 MB. La exportación excluye credenciales, favoritos e historial; conserva nombre, portada, orden y archivo/restauración. La importación valida todos los registros, limita metadatos y URLs, exige revisión antes de confirmar y crea copias con IDs nuevos. No sobrescribe colecciones actuales y rechaza la operación completa cuando excede el límite de 20. La lectura y escritura ocurren en el navegador; las colecciones siguen sin sincronizarse con Supabase.

Verificación local: 114 pruebas de lógica en 17 archivos, tipos, lint y compilación de producción aprobados; los 60 casos de navegador cubren Chromium, WebKit y tamaños móviles 320/390 px. Los nuevos recorridos verifican teclado y Escape, búsqueda desde una wave activa, recuperación de errores, favoritos desde resultados, descarga real de JSON, importación con revisión, rechazo de archivos inválidos sin pérdida de datos, persistencia y recomendaciones reactivas. Se ejecutó axe sobre las interfaces nuevas. Los casos usan fixtures explícitos y no certifican reproducción de esos videos de prueba.

La revisión visual manual comprobó Explorar, la búsqueda local de Jazz Cafe aun con el catálogo de videos local sin configurar, y la aparición de recomendaciones después de guardar esa wave. No se añadieron cuentas, servicios de pago ni dependencias para estas funciones. El correo público y la sincronización con una cuenta real conservan las limitaciones ya documentadas.


## Coherencia con Figma, Géneros y Mi escucha — 29 de noviembre de 2026

Se revisó la guía original mediante Figma: frame 2:83, sus 40 textos y una captura de la composición completa. Se verificaron la paleta de seis colores, las ilustraciones, la diferencia declarada entre Inter y Segoe UI y los tres principios de experiencia. Los hallazgos y pendientes están en [design/AUDIT.md](../design/AUDIT.md). La guía es una referencia de lenguaje visual y principios; aún no especifica todas las pantallas y estados del producto.

La paleta compartida pasa a tokens versionados y una hoja CSS generada. Tailwind y los formularios, navegación, biblioteca, mensajes, panel de letras y controles comunes utilizan esa base. CI comprueba la hoja generada y los contrastes de texto. Los colores particulares de las waves y sus seis ilustraciones originales se conservan. El reproductor personal usa la paleta común y restablece su identidad al salir de una wave.

Géneros recibe una jerarquía coherente, filas reutilizables y filtros accesibles. La selección deja de asociarse a Night Drive u otra wave activa; reproduce todo el resultado como cola personal y permite iniciar por cualquier video. Hay cancelación de solicitudes, recuperación de errores, aviso de selección parcial y estado vacío explícito.

Mi escucha muestra tiempo confirmado, fechas distintas con escucha, videos iniciados y favoritos. Sustituye la racha calculada con fechas antiguas y distingue la wave con más tiempo de una elección explícita de favorito. Las waves se ordenan por tiempo registrado; las horas se agrupan por inicio de sesión y se ofrecen también en una tabla accesible. El alcance se explica: solo el tiempo de waves, hasta 500 sesiones locales; búsquedas, colecciones y enlaces quedan en historial, sin sumar todavía su tiempo.

Las 121 pruebas de lógica en 20 archivos, tipos, lint y compilación de producción pasaron. La primera ejecución local de Vitest agotó el tiempo al iniciar varios workers; se repitió toda la batería con dos workers y pasó sin errores. Las verificaciones de navegador incluyen la paleta calculada, Segoe UI, botones de 44 px, ausencia de desbordamiento, perfiles vacíos y con datos, tabla horaria, favoritos reproducibles, Géneros después de una wave activa y recuperación parcial. Los fixtures no certifican videos reales.

La revisión visual manual comprobó la pantalla con datos locales de Mi escucha y la recuperación de Géneros con el catálogo local sin configurar; no se observaron errores de consola. SMTP propio, acceso real de una cuenta, límites compartidos y pruebas en dispositivos físicos siguen pendientes. No se añadieron dependencias ni servicios de pago.

La batería final de navegador aprobó los 80 casos en Chromium, WebKit y 320/390 px.


## Continuidad personal y pantallas de Figma — 29 de noviembre de 2026

Se conserva la última selección personal confirmada, con su cola, video y posición. Inicio prioriza el registro más reciente frente a los checkpoints de waves, y el reproductor vacío ofrece recuperar la selección mediante una acción explícita. Cargar la página no inicia reproducción ni crea un iframe antes de esa acción. Se valida el registro completo y se limita a 500 videos; una selección fallida sin reproducción confirmada no sustituye el punto anterior. Los registros de sesiones en pausa ya no se vuelven artificialmente recientes con cada temporizador. Los videos pegados por enlace usan una selección personal y dejan de heredar otra wave.

Validación: 129 pruebas en 21 archivos, tipos, lint y build aprobados; 96 casos de navegador aprobados en Chromium, WebKit y móviles de 320/390 px. Una prueba del SDK verifica el video y startSeconds de recuperación, y los recorridos de interfaz comprueban recarga, ausencia de autoplay, orden, prioridad de Inicio, registro corrupto y enlaces tras una wave activa.

La revisión local reprodujo un video desde su enlace, confirmó el elemento de video en marcha, pausó y recargó. El reproductor mostró el punto guardado y permaneció sin iframe hasta pulsar Retomar. Los límites de almacenamiento, cierre abrupto y disponibilidad de YouTube se describen en [design/CONTINUITY.md](../design/CONTINUITY.md).

En Figma se añadieron dos vistas editables y tres estados con datos enteramente ficticios. El frame 10:521 contiene 64 textos y 40 instancias, sin imágenes rasterizadas de la interfaz. La revisión automática rechazó la captura con estado local; no se incorporó y se retiró todo el código temporal. El límite de herramientas de Starter impidió tres ajustes finales de altura de botones en el archivo de diseño; se documentaron los nodos y la corrección pendiente. La app conserva controles de 44 px comprobados. No se contrató un plan ni se expusieron datos de escucha al diseño.

## Guardado directo en colecciones — 29 de noviembre de 2026

El reproductor y las filas compartidas de Explorar, Géneros y favoritos recientes permiten guardar un video en una colección existente o crear una colección con ese video. El panel conserva la reproducción y la cola, utiliza las seis portadas originales y mantiene controles de 44 px. Incluye foco contenido, fondo inerte, Escape, retorno al botón de origen y desplazamiento interno en móvil.

Se respetan los límites existentes (20 colecciones con archivadas y 100 videos por colección), no se duplican videos y los destinos archivados no se ofrecen. Los fallos de escritura muestran que el cambio solo queda en la pestaña. El almacenamiento sigue siendo local y la exportación permanece en Biblioteca. No se añadieron dependencias ni servicios.

La lógica aprueba 134 pruebas en 22 archivos; tipos, lint, tokens y build aprobados. Se añadieron ocho casos de navegador a los 96 existentes, con axe y tamaños 320/390 px, Chromium y WebKit. El alcance de la revisión manual con YouTube, los límites y el estado de Figma están en [design/COLLECTION-PICKER.md](../design/COLLECTION-PICKER.md).

Se volvió a intentar el ajuste de los tres botones de Figma y el servicio mantuvo el bloqueo por cuota Starter. Los nodos pendientes no se consideran corregidos.

## Búsqueda y organización de Biblioteca — 29 de noviembre de 2026

Favoritos e Historial reciben filas y controles coherentes con la paleta común. La búsqueda local admite palabras distribuidas entre título y canal sin depender de tildes o mayúsculas. Favoritos se ordena por guardado, título o canal, sin modificar los registros; reproducir usa exactamente el filtro y el orden mostrados. El historial conserva eventos repetidos, ofrece orden cronológico y búsqueda por wave, muestra fechas completas y mantiene cada reproducción como selección personal de un video.

Ambas listas permiten guardar videos en colecciones. Se incorporan vacíos claros, retorno de foco al borrar búsquedas o quitar favoritos, selectores nativos y confirmación que explicita el alcance de limpiar todos los favoritos aunque haya un filtro. Las fechas inválidas y las waves antiguas no disponibles tienen mensajes explícitos.

Validación: 139 pruebas en 23 archivos y 116 casos de navegador, con los 12 recorridos nuevos en Chromium, WebKit y 320/390 px; tipos, lint, tokens y compilación comprobados. El alcance local y los criterios están en [design/LIBRARY.md](../design/LIBRARY.md). Sin dependencias ni servicios nuevos.

El reintento de Figma siguió bloqueado por la cuota Starter. Los tres ajustes de botones siguen pendientes.

## Recuperación y teclado de colecciones — 7 de diciembre de 2026

Se añade Deshacer retirada para el último video quitado mientras se permanece en una colección. La recuperación conserva los cambios recientes de nombre, portada y otros videos; se posiciona mediante vecinos y evita duplicados, colecciones archivadas o completas. El mensaje de almacenamiento temporal se conserva. No modifica favoritos ni la cola.

Se corrige el foco al crear, editar, cancelar, volver a la lista, archivar, restaurar, quitar y recuperar videos. Una modificación de otra pestaña que cierre la colección activa deja un estado explícito y foco en Tus colecciones. El detalle usa VIDEO para un único elemento.

Se añadieron siete pruebas de lógica (146 en 23 archivos en total) y doce casos de navegador sobre los 116 anteriores. Tipos, lint y compilación se comprueban antes de publicar; los resultados finales se guardan en la verificación de esta entrega. El alcance y la recuperación temporal están en [design/COLLECTION-RECOVERY.md](../design/COLLECTION-RECOVERY.md).

Al inicio de esta sesión Figma y GitHub no figuraban instalados. El acceso Git existente permitió enviar la rama y verificar su CI público. Tras aprobar las 146 pruebas de lógica y 128 casos de navegador, main avanzó al mismo commit probado, `0cff2275c949043505f91a0a1acfa23e0066c3cc`, sin reescribir historial. No se abrió una PR porque la integración de GitHub no estaba disponible y el navegador no tenía sesión. Vercel confirmó el despliegue y se verificaron las nueve comprobaciones HTTP y la recuperación en el navegador público, sin interrumpir YouTube. Se dejó el video en pausa.

Figma volvió a estar disponible y se cerró el pendiente de los tres botones: 10:496, 10:511 y 10:738 tienen 44 px y dimensionado vertical fijo. Las seis acciones principales de continuidad miden 44 px; la composición conserva 64 textos editables, 40 instancias y ningún relleno de imagen. Se revisó la captura del conjunto. No se crearon planes, cuentas ni servicios.

## Revisión de sincronización de cuenta — 7 de diciembre de 2026

Se prepara y publica una revisión explícita antes de combinar waves con una cuenta. Muestra subidas, descargas y eliminaciones previstas; cerrar la revisión no envía cambios. Confirmar comprueba otra vez ambas bibliotecas. Una diferencia actualiza la revisión y requiere confirmar de nuevo, también cuando el servidor devuelve cambios no previstos durante el RPC.

Se vinculan las peticiones a la cuenta revisada y se descartan respuestas tardías tras cambiar de usuario o cerrar sesión. El cuerpo saliente conserva solo el contrato de waves; RLS y la migración existente siguen aplicándose. La interfaz distingue éxito persistente de guardado temporal, limita esperas, permite reintentar la cuenta y conserva ediciones locales más recientes.

La lógica suma 162 pruebas en 25 archivos; la batería de navegador suma 140 casos con los doce nuevos recorridos en Chromium, WebKit y 320/390 px. La compilación de QA usa una cuenta ficticia aislada; Vercel conserva la compilación normal. El alcance se detalla en [design/ACCOUNT-SYNC.md](../design/ACCOUNT-SYNC.md). No se enviaron correos de prueba ni se añadieron cuentas, dependencias o servicios.

No se considera cerrado el acceso y la sincronización con una cuenta real: sigue pendiente configurar y comprobar el correo público. Colecciones, favoritos, historial y puntos de escucha continúan locales.
