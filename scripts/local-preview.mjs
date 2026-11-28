import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const url = 'http://127.0.0.1:3005'
try {
  const response = await fetch(url, { signal: AbortSignal.timeout(2000) })
  if (response.ok && (await response.text()).includes('Wave.fm')) {
    console.log(`Wave.fm ya está abierta en ${url}`)
    console.log('Si acabas de configurar la clave, reinicia el servidor para aplicarla.')
    process.exit(0)
  }
} catch { /* Start the local server if no preview is available. */ }
const next = path.join(root, 'node_modules/next/dist/bin/next')
if (!existsSync(next)) {
  console.error('Faltan dependencias. Ejecuta npm ci dentro de esta carpeta y vuelve a abrir el lanzador.')
  process.exit(1)
}
if (!existsSync(path.join(root, '.next/BUILD_ID'))) {
  const build = spawnSync(process.execPath, [next, 'build', '--webpack'], { cwd: root, stdio: 'inherit' })
  if (build.status !== 0) process.exit(build.status ?? 1)
}
console.log(`Abre ${url}. Mantén esta ventana abierta mientras uses la aplicación.`)
console.log('Las seis selecciones editoriales funcionan sin clave. La búsqueda general requiere YOUTUBE_API_KEY en .env.local.')
const server = spawn(process.execPath, [next, 'start', '-H', '127.0.0.1', '-p', '3005'], { cwd: root, stdio: 'inherit' })
server.on('error', () => { console.error('No se pudo iniciar el servidor local.'); process.exitCode = 1 })
server.on('exit', code => { process.exitCode = code ?? 0 })
