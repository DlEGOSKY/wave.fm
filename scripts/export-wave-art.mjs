// Export the original React/SVG illustrations for editable design work.
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
const require = createRequire(import.meta.url)
async function load(relative) {
  const url = new URL(relative, import.meta.url)
  const source = await readFile(url, 'utf8')
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } })
  const exports = {}
  runInNewContext(compiled.outputText, { exports, require }, { filename: url.pathname })
  return exports
}
const [{ default: Artwork }, { WAVES }] = await Promise.all([load('../components/waves/WaveArtwork.tsx'), load('../lib/waves.ts')])
const ids = ['night-drive', 'focus-deep', 'chill-wave', 'jazz-cafe', 'good-vibes', 'gym-mode']
const directory = new URL('../design/wave-artwork/', import.meta.url)
await mkdir(directory, { recursive: true })
const assets = []
for (const id of ids) {
  const wave = WAVES.find(wave => wave.id === id)
  const svg = renderToStaticMarkup(React.createElement(Artwork, { wave })).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" ')
  await writeFile(new URL(`${id}.svg`, directory), svg + '\n')
  assets.push({ id, name: wave.name, svg })
}
console.log(process.argv.includes('--json') ? JSON.stringify(assets) : `Exported ${assets.length} original SVG illustrations to design/wave-artwork.`)
