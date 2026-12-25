// Writes the page into dist/index.html, so it can be read before the scripts load, or without them.
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

await build({
  logLevel: 'warn',
  build: { ssr: 'src/render.tsx', outDir: 'dist-ssr', emptyOutDir: true, copyPublicDir: false },
})
const { html } = await import('../dist-ssr/render.js')

const file = 'dist/index.html'
const empty = readFileSync(file, 'utf8')
if (!empty.includes('<!--page-->')) throw new Error(`${file} has no place for the page`)
writeFileSync(
  file,
  empty.replace('<!--page-->', () => html),
)
console.log(`The page is in ${file}`)
