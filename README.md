# Wave.fm

Descubre videos musicales por mood y energía, busca canciones y organiza tu cola de YouTube. Favoritos, historial y estadísticas se guardan en el dispositivo; no hay cuentas ni sincronización remota.

## Abrir la vista local en Windows

Haz doble clic en `ABRIR-WAVE-FM.cmd` y abre http://127.0.0.1:3005. El lanzador comprueba si Wave.fm está activa y, si hace falta, inicia el servidor. Mantén su ventana abierta mientras uses la aplicación. El enlace local deja de responder cuando se detiene ese proceso o se reinicia el equipo. No es una URL publicada.

Para cargar música configura `YOUTUBE_API_KEY` en `.env.local` y reinicia el servidor. El lanzador no añade datos de ejemplo ni sustituye una credencial ausente.

## Ejecutar

Requiere Node.js 24 y npm. `.nvmrc` indica la versión principal; el proyecto también incluye un runtime de desarrollo en sus dependencias para reproducir las verificaciones.

```sh
npm ci
```

Copia `.env.example` a `.env.local` y configura `YOUTUBE_API_KEY` únicamente en el servidor. Habilita YouTube Data API v3 en tu proyecto de Google Cloud y restringe la credencial a esa API. Las restricciones deben ser compatibles con llamadas desde el servidor; una restricción de referente de navegador no sirve para este proxy. No uses prefijos `NEXT_PUBLIC_`, no pegues claves en el chat ni las subas al repositorio.

```sh
npm run dev
```

Abre http://localhost:3000. Sin clave puedes abrir enlaces públicos de YouTube y favoritos guardados. Las waves y las búsquedas mostrarán un error de configuración con reintento. No incorpora un catálogo falso como alternativa.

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

Este flujo usa el [endpoint oEmbed registrado por YouTube](https://oembed.com/providers.json) y no necesita `YOUTUBE_API_KEY`. No busca videos ni reemplaza la configuración del catálogo: waves, búsqueda y recomendaciones siguen usando YouTube Data API. Los videos privados, eliminados, con restricciones o sin permiso de inserción pueden no reproducirse. El flujo respeta las restricciones del proveedor.

Se aceptan enlaces de video `watch`, `youtu.be`, `shorts`, `live` y `embed` de los hosts admitidos. El servidor valida el host y el ID y consulta solo una dirección fija de YouTube, sin seguir redirecciones ni insertar el HTML devuelto. Se descartan los parámetros de seguimiento. No se consultan las URLs arbitrarias que introduzca el usuario.

La duración se obtiene del reproductor cuando está listo. Los enlaces se pueden guardar como favoritos y aparecen en el historial tras confirmar reproducción. Una selección personal no inventa una wave ni un estado de ánimo; las estadísticas de tiempo continúan correspondiendo a waves.

`/api/status` indica únicamente si existe la configuración del catálogo; no certifica validez de clave, cuota o disponibilidad. La interfaz avisa cuando falta la configuración y permite abrir un enlace de forma explícita.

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

1. Revisa la rama y sus cambios.
2. Configura Node.js 24 y `YOUTUBE_API_KEY` en las variables de entorno del alojamiento, con los entornos Preview/Production que correspondan.
3. Compila con `npm ci` y `npm run build`; en Vercel utiliza el preset Next.js.
4. Tras autorizar el despliegue, comprueba en la URL publicada carga real, errores, gesto de autoplay y controles.
5. Conserva `Referrer-Policy: strict-origin-when-cross-origin`; no uses `no-referrer` para el iframe de YouTube.

Esta reparación es local. No se ha publicado, mezclado ni enviado a `main`. La disponibilidad, anuncios, restricciones regionales y reproducción en segundo plano dependen de YouTube y del navegador. No se extrae audio ni se promete reproducción offline.
