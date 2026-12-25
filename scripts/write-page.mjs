// Writes the page into dist/index.html, so it can be read before the scripts load, or without them.
// The picture for shared links needs a full address, which only a build on Vercel knows.
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

await build({
  logLevel: 'warn',
  build: { ssr: 'src/render.tsx', outDir: 'dist-ssr', emptyOutDir: true, copyPublicDir: false },
})
const { html } = await import('../dist-ssr/render.js')

const { VERCEL_PROJECT_PRODUCTION_URL: domain } = process.env
const address = domain
  ? `<link rel="canonical" href="https://${domain}/" />
    <meta property="og:url" content="https://${domain}/" />
    <meta property="og:image" content="https://${domain}/share.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />`
  : ''

const file = 'dist/index.html'
const fill = (text, place, content) => {
  if (!text.includes(place)) throw new Error(`${file} has no ${place}`)
  return text.replace(place, () => content)
}
const empty = readFileSync(file, 'utf8')
writeFileSync(file, fill(fill(empty, '<!--address-->', address), '<!--page-->', html))
console.log(`The page is in ${file}`)
