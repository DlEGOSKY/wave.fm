# Wave.fm

Entra en una wave, ajusta su recorrido y guarda tu selección. Inicio ofrece seis selecciones editoriales de videos públicos de YouTube, con metadatos consultados al proveedor. También puedes buscar videos, abrir enlaces y organizar tu biblioteca.

Las waves guardadas, favoritos, historial y puntos de escucha funcionan localmente. La sincronización opcional de **nombres y ajustes de waves guardadas** está implementada con Supabase; requiere configurar un proyecto y aplicar la migración. Favoritos, historial y checkpoints siguen en el dispositivo.

## Abrir la vista local en Windows

Haz doble clic en `ABRIR-WAVE-FM.cmd` y abre http://127.0.0.1:3005. El lanzador comprueba si Wave.fm está activa y, si hace falta, inicia el servidor. Mantén su ventana abierta mientras uses la aplicación. El enlace local deja de responder cuando se detiene ese proceso o se reinicia el equipo. No es una URL publicada.

Las seis selecciones editoriales y los enlaces públicos funcionan sin la clave de búsqueda. Para habilitar búsquedas, el resto de waves y recomendaciones configura `YOUTUBE_API_KEY` en `.env.local` y reinicia el servidor. Ninguna ruta usa datos de QA como alternativa.

## Ejecutar

Requiere Node.js 24 y npm. `.nvmrc` indica la versión principal; el proyecto también incluye un runtime de desarrollo en sus dependencias para reproducir las verificaciones.

```sh
npm ci
```

Copia `.env.example` a `.env.local` y configura `YOUTUBE_API_KEY` únicamente en el servidor. Habilita YouTube Data API v3 en tu proyecto de Google Cloud y restringe la credencial a esa API. Las restricciones deben ser compatibles con llamadas desde el servidor; una restricción de referente de navegador no sirve para este proxy. No uses prefijos `NEXT_PUBLIC_`, no pegues claves en el chat ni las subas al repositorio.

```sh
npm run dev
```

Abre http://localhost:3000. Sin clave puedes abrir las seis selecciones editoriales, enlaces públicos y favoritos guardados. Las otras waves y las búsquedas explican la falta de configuración y permiten volver a las selecciones de Inicio.

```sh
npm test
npm run type-check
npm run lint
npm run build
npm start
```

Se usa webpack explícitamente para que la compilación sea reproducible en este entorno Windows. Las fuentes del sistema evitan depender de Google Fonts durante el build. Next.js 16.4.6, React 19.3.1 y Framer Motion 14.14.0 están instalados en el lockfile.

## Reproducir un enlace sin la clave de búsqueda

Desde Inicio, Explorar o `/reproductor`, pega un enlace HTTPS de un video público de YouTube y pulsa **Comprobar enlace**. Wave.fm consulta los metadatos reales de YouTube, muestra título/canal y espera a que pulses **Reproducir video**. El video usa el mismo iframe visible, con sus controles y recuperación de autoplay.

Este flujo usa el [endpoint oEmbed registrado por YouTube](https://oembed.com/providers.json) y no necesita `YOUTUBE_API_KEY`. El mismo endpoint verifica los IDs seleccionados para las seis waves editoriales. Las búsquedas, otras waves y recomendaciones siguen usando YouTube Data API. Los videos privados, eliminados, con restricciones o sin permiso de inserción pueden no reproducirse. Una respuesta oEmbed válida no certifica reproducción en todos los dispositivos o regiones.

Se aceptan enlaces de video `watch`, `youtu.be`, `shorts`, `live` y `embed` de los hosts admitidos. El servidor valida el host y el ID y consulta solo una dirección fija de YouTube, sin seguir redirecciones ni insertar el HTML devuelto. Se descartan los parámetros de seguimiento. No se consultan las URLs arbitrarias que introduzca el usuario.

La duración se obtiene del reproductor cuando está listo. Los enlaces se pueden guardar como favoritos y aparecen en el historial tras confirmar reproducción. Una selección personal no inventa una wave ni un estado de ánimo; las estadísticas de tiempo continúan correspondiendo a waves.

`/api/status` indica únicamente si existe la configuración de búsqueda; no certifica validez de clave, cuota o disponibilidad. La interfaz explica qué funciones siguen disponibles.

## Sesiones y biblioteca

- Inicio prioriza la sesión activa o el último punto de escucha confirmado. **Escuchar** inicia Night Drive desde la portada; **Retomar** abre directamente la última wave con sus ajustes y segundo guardados. El proveedor puede solicitar un gesto adicional para permitir autoplay.
- Cada una de las seis waves tiene una ilustración vectorial original, compartida entre Inicio, la ficha, la biblioteca y el reproductor. No se presenta como portada oficial de sus videos.
- En **Cola**, las flechas cambian el orden de los videos durante la sesión, conservando el video activo y el segundo de escucha. El orden manual desactiva shuffle y se usa como base al volver a activarlo. No modifica la selección editorial guardada ni persiste tras recargar. Los controles son accesibles con teclado; Escape cierra el panel y devuelve el foco al botón que lo abrió.
- Inicio destaca Night Drive, Focus Deep, Chill Wave, Jazz Cafe, Good Vibes y Gym Mode. Los IDs y perfiles se mantienen en `lib/wave-sessions.ts`; los títulos y canales proceden de YouTube, con caché de 30 minutos.
- Cada wave tiene seis videos seleccionados; algunos son sesiones largas. Las seis waves comparten parte del repertorio: hay 24 videos distintos entre sus 36 entradas. El filtro instrumental puede reducir esa selección. La cola es finita y no se amplía mediante búsquedas automáticas.
- **Punto de partida** rota la selección; **Sin voces** filtra los videos marcados como instrumentales. No procesa ni separa el audio. Los ajustes compartidos se codifican en `vocals` y `entry` dentro de la URL; no contienen historial ni información de cuenta.
- Guarda una wave con nombre propio desde su ficha. La biblioteca conserva nombres y ajustes; al eliminar se guarda una marca de borrado para evitar que un dispositivo antiguo la restaure al sincronizar.
- Los checkpoints solo se crean tras reproducción confirmada y se actualizan cada cinco segundos, al pausar o salir de la página. **Retomar** envía el video y `startSeconds` al reproductor real. Si ese video ya no está en la selección, empieza desde el primer video disponible sin aplicar el tiempo a otra canción.
- Compartir desde una vista local genera un enlace local. Para abrirlo desde otros dispositivos hace falta una URL publicada.

## Colecciones personales

En **Biblioteca → Colecciones** puedes crear una selección con nombre y una de las seis portadas originales, añadir favoritos, guardar su orden y reproducirla completa o desde un video concreto. Los videos se conservan en la colección aunque después los quites de favoritos. **Archivar** oculta una colección sin borrar su contenido; puedes restaurarla desde **Archivadas** incluso tras recargar.

Desde **Cola → Guardar como colección** puedes conservar el recorrido completo en su orden actual, sin marcar cada video como favorito. Guardar no interrumpe la reproducción. Al abrir una colección se crea una cola personal y se elimina la asociación con la wave anterior, para no atribuirle escuchas ni checkpoints ajenos.

Las colecciones se guardan únicamente en este navegador, hasta 20 colecciones incluidas las archivadas y 100 videos por colección. El guardado informa si el navegador solo permite conservar los cambios en la pestaña. Supabase continúa sincronizando exclusivamente nombres y ajustes de waves guardadas; no sube colecciones, favoritos, historial ni puntos de escucha.

La [guía de diseño en Figma](https://www.figma.com/design/7OvnDxPlPrDmQG79M5wmNc?node-id=2-83) y los SVG exportables están documentados en [design/README.md](design/README.md).

## Sincronización opcional con Supabase

1. En un proyecto de desarrollo de Supabase, aplica `supabase/migrations/202611280001_saved_waves.sql` y verifica las políticas antes de producción.
2. Configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en `.env.local` y en el alojamiento. Utiliza exclusivamente la clave pública publicable, nunca `service_role` ni una clave secreta en variables `NEXT_PUBLIC_`.
3. Habilita acceso por correo y autoriza la URL de retorno `/biblioteca` para el origen real, por ejemplo `http://127.0.0.1:3005/biblioteca`. Reinicia/recompila después de cambiar variables públicas.
4. En Biblioteca, solicita un enlace de acceso y ábrelo en el mismo navegador. **Sincronizar mis waves** combina explícitamente la biblioteca local con esa cuenta. No hay subidas automáticas ni envíos de favoritos, historial, checkpoints o metadatos de YouTube.

Para admitir correos de usuarios externos al equipo hace falta un proveedor SMTP propio. El [remitente predeterminado de Supabase](https://supabase.com/docs/guides/auth/auth-smtp) solo permite destinatarios del equipo del proyecto y actualmente limita el envío a dos mensajes por hora. La configuración de Auth por sí sola no habilita un registro público por correo.

La tabla usa RLS por `auth.uid()`, y la función de sincronización ejecuta con los permisos del usuario. Los cambios se combinan atómicamente por marca de tiempo; una eliminación prevalece sobre una edición antigua. Las pruebas ejecutan la migración en Postgres local mediante PGlite y verifican dos usuarios y un rol anónimo. Eso no sustituye probar Auth/correo y la configuración del proyecto Supabase real.

Sin variables públicas, Biblioteca muestra únicamente el almacenamiento local. No se crea una cuenta ni un servicio remoto automáticamente.

## Pruebas de navegador e integración continua

```sh
npm run build:qa
npx playwright install chromium webkit
npm run test:e2e
```

`build:qa` configura únicamente una cuenta ficticia en `https://wavefm-tests.invalid` para las pruebas de navegador. Los tests interceptan sus peticiones y no envían correos ni usan una cuenta real. No publiques esa compilación: para producción utiliza `npm run build`, como ya hace Vercel. El flujo de cuenta permite revisar las subidas, descargas y eliminaciones antes de confirmar; vuelve a comprobar ambas bibliotecas y conserva los cambios recientes. Las colecciones, favoritos, historial y puntos de escucha siguen siendo locales.

Playwright inicia una instancia de producción aislada en `http://127.0.0.1:3010` y la detiene al terminar. Comprueba las seis fichas, filtros, guardado/recarga/borrado, ajustes compartidos, errores recuperables, checkpoints, accesibilidad con axe y anchos de 320/390 px. Chromium y WebKit son motores de prueba; la emulación no certifica móviles físicos.

Estas pruebas sustituyen explícitamente las respuestas de catálogo y bloquean la carga del SDK de YouTube. Verifican la interfaz, no reproducción, audio ni metadatos reales. Los tests del SDK comprueban las órdenes y las carreras de reproducción por separado. El workflow `.github/workflows/quality.yml` ejecuta tipos, lint, tests, build y pruebas de navegador al subir cambios o abrir una PR; no despliega.

## Arquitectura

- `PlayerProvider` mantiene la cola, la selección y la intención de reproducción. `isPlaying` se confirma por eventos de YouTube.
- `WaveQueueProvider` es el único responsable de cargar y ampliar colas. Cancela solicitudes obsoletas y evita que una respuesta sustituya una selección posterior.
- `useYouTubePlayer` conserva una sola instancia, espera SDK y `onReady`, ejecuta órdenes reales y presenta errores recuperables. El video se muestra con controles nativos y un viewport mínimo de 200 × 200 px.
- `/api/video?url=...` resuelve metadatos de un enlace mediante oEmbed, con validación, caché y timeout. `/reproductor` conserva la selección actual sin cargar otra wave.
- Las rutas `/api/wave`, `/api/search`, `/api/related` y `/api/charts` consultan YouTube en el servidor. `/api/lyrics` consulta proveedores de letras; `/api/lirics` conserva un alias de compatibilidad.
- `useListeningRecorder` es el único escritor de historial y sesiones. Solo cuenta tiempo durante reproducción confirmada, con un límite por muestra para excluir suspensiones prolongadas.
- `lib/local-store.ts` valida los datos y notifica cambios a las vistas y otras pestañas. Si falla la escritura usa memoria de sesión. No borra los datos existentes.

## Contrato de errores

| Código | HTTP | Significado |
| --- | --- | --- |
| `NOT_CONFIGURED` | 503 | Falta la credencial del servidor |
| `PROVIDER_CONFIGURATION` | 503 | Clave rechazada, restricciones o API no habilitada |
| `QUOTA_EXCEEDED` | 429 | Motivo de cuota devuelto por YouTube |
| `PROVIDER_TIMEOUT` | 504 | El proveedor no respondió a tiempo |
| `PROVIDER_NETWORK` / `PROVIDER_ERROR` | 502 | Fallo de conexión o del proveedor |
| `NO_RESULTS` | 404 | Wave o selección sin canciones |
| `LYRICS_NOT_FOUND` | 404 | No se encontraron letras |
| `LYRICS_UNAVAILABLE` | 503 | Algún proveedor de letras no respondió correctamente |
| `RATE_LIMITED` | 429 | Límite local de solicitudes; incluye `Retry-After` |

Búsqueda acepta `q` de 2 a 200 caracteres y `max` entero de 1 a 20. Los IDs de YouTube deben tener 11 caracteres. Cada llamada al proveedor tiene timeout; los errores nunca incluyen su URL ni la clave. Una carga parcial se identifica con `partial: true` y un aviso visible. Las recomendaciones se aproximan mediante metadatos; no garantizan música infinita. Las selecciones por género no son rankings oficiales.

La caché almacena hasta 128 entradas por proceso y comparte solicitudes concurrentes. No guarda errores, resultados vacíos ni playlists parciales. Los límites de solicitudes son por proceso: 20/minuto por dirección y 100/minuto por instancia. En una infraestructura con varias instancias hacen falta caché/límites compartidos y reglas del proveedor de alojamiento. Estos límites locales no garantizan un presupuesto de cuota global.

## Verificación visual con catálogo de QA

Las pruebas unitarias usan respuestas e iframe simulados. Para probar la interfaz con un iframe de YouTube real, hay un proxy de QA explícito y separado del producto:

```sh
# Terminal 1: vista de producción local
npm run build
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3005

# Terminal 2: catálogo fijo de QA
npm run qa:preview
```

Abre http://127.0.0.1:3006/wave/night-drive. Los videos se identifican con `[QA]` y `Catálogo de pruebas`. Se usan el ejemplo público de la documentación de YouTube y un segundo video corto para validar controles. El puerto 3006 sustituye únicamente las respuestas del catálogo; el iframe sigue siendo real. Esto **no valida búsquedas reales ni una clave válida en el backend reparado**. La aplicación de producción no importa este proxy y nunca cambia automáticamente a él.

Las capturas y los resultados están en [docs/ENTREGA.md](docs/ENTREGA.md).

## Despliegue

`vercel.json` fija el preset Next.js y los comandos de instalación/compilación. `package.json` fija Node.js `24.x`, la misma línea usada en las verificaciones, para impedir que un rango abierto seleccione otra versión mayor en el alojamiento.

1. Revisa la rama y sus cambios.
2. Configura Node.js 24 y `YOUTUBE_API_KEY` en las variables de entorno del alojamiento, con los entornos Preview/Production que correspondan.
3. Compila con `npm ci` y `npm run build`; en Vercel utiliza el preset Next.js.
4. Tras autorizar el despliegue, comprueba en la URL publicada carga real, errores, gesto de autoplay y controles.
5. Conserva `Referrer-Policy: strict-origin-when-cross-origin`; no uses `no-referrer` para el iframe de YouTube.

Después de publicar, comprueba la versión y las seis selecciones con respuestas reales:

```sh
npm run check:deployment -- https://wave-fm-five.vercel.app
```

El comando verifica portada, biblioteca, contrato de configuración y las seis respuestas editoriales completas. No necesita secretos y rechaza redirecciones a pantallas de acceso. Un resultado correcto valida HTTP/metadatos; la reproducción se comprueba además en el iframe visible.

La beta se publicó el 28 de noviembre de 2026 en [wave-fm-five.vercel.app](https://wave-fm-five.vercel.app/), desde `main`, tras integrar la [PR #1](https://github.com/DlEGOSKY/wave.fm/pull/1). El proyecto existente de Vercel es `dlegoskys-projects/wave-fm` y su integración con GitHub despliega los cambios de `main`.

La verificación pública comprobó las seis selecciones editoriales completas, una búsqueda real y reproducción de un video en el iframe. YouTube ya estaba configurado en producción; la configuración local puede seguir vacía.

Supabase `wave-fm` ya tiene aplicada la migración, RLS y el retorno a `https://wave-fm-five.vercel.app/biblioteca`. Las dos variables públicas están guardadas en Production de Vercel. La republicación del 29 de noviembre terminó correctamente y la biblioteca pública muestra el acceso por correo. El acceso y la sincronización con una cuenta real siguen pendientes de comprobar. El proyecto usa el remitente de pruebas de Supabase; antes de admitir usuarios externos necesita SMTP propio.

La disponibilidad, anuncios, restricciones regionales y reproducción en segundo plano dependen de YouTube y del navegador. No se extrae audio ni se promete reproducción offline. Los resultados y límites de la verificación están en [docs/ENTREGA.md](docs/ENTREGA.md).

## Descubrimiento y copias locales

Inicio muestra hasta tres recomendaciones cuando hay waves guardadas o favoritos compatibles con las selecciones editoriales. Cada tarjeta explica el motivo: videos en común, momento o energía. Se excluyen las waves ya guardadas; el cálculo se hace en el navegador y no envía favoritos al servidor.

Explorar encuentra waves por nombre, descripción corta o ambiente, incluso si la búsqueda de videos no está configurada. El buscador global permite flechas, Enter y Escape. Reproducir un resultado crea una selección personal con el conjunto de resultados, sin atribuirlo a una wave anterior. Las consultas canceladas no pueden reemplazar resultados nuevos; los fallos tienen un botón para reintentar.

En Biblioteca → Colecciones → Copia de seguridad y traslado puedes exportar e importar un JSON con colecciones activas y archivadas. La copia contiene nombres, portadas y metadatos de los videos en su orden; no contiene audio, favoritos, historial ni credenciales. El archivo se procesa en el navegador, admite hasta 2 MB y exige una versión y estructura válidas. La importación requiere revisar y confirmar, asigna nuevas identidades y resuelve nombres repetidos con «(copia)». Conserva todas las colecciones actuales y rechaza la operación completa si supera las 20 colecciones. No sustituye la sincronización entre cuentas; permite trasladar manualmente las colecciones a otro navegador.


La última selección personal también puede recuperarse desde Inicio y el reproductor después de recargar. Se conserva localmente su orden, video y posición confirmada; solo se reanuda cuando pulsas Retomar. Los videos por enlace crean una selección personal independiente.
