# Wave.fm

No eliges canciones. Entras a una wave.

## Setup

```bash
npx create-next-app@latest wave-fm --typescript --tailwind --app
cd wave-fm
npm install framer-motion @types/youtube
```

Copia todos los archivos de este proyecto sobre la estructura generada.

### Fuentes

Descarga Clash Display desde [fontshare.com](https://www.fontshare.com/fonts/clash-display) y coloca los archivos `.woff2` en `public/fonts/`:
- `ClashDisplay-Medium.woff2`
- `ClashDisplay-Semibold.woff2`
- `ClashDisplay-Bold.woff2`

### API Key de YouTube

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un proyecto nuevo
3. Habilita **YouTube Data API v3**
4. Crea credenciales de tipo **API Key**
5. Restringe la key a YouTube Data API v3

Crea `.env.local` en la raíz del proyecto:

```
YOUTUBE_API_KEY=tu_api_key_aqui
```

La key NUNCA se expone al cliente — solo se usa en las API Routes del servidor.

## Desarrollo

```bash
npm run dev
```

## Deploy en Vercel

1. Push a GitHub
2. Importa el repo en [vercel.com](https://vercel.com)
3. En Settings > Environment Variables agrega:
   - `YOUTUBE_API_KEY` → tu api key

Deploy automático en cada push a main.

## Arquitectura

- **AppShell**: shell global con sidebar, topbar y mini-player persistente
- **PlayerContext**: estado global del player — nunca se desmonta
- **lib/waves.ts**: fuente de verdad de todas las waves
- **API Routes**: proxy seguro a YouTube Data API — la key nunca sale al cliente
