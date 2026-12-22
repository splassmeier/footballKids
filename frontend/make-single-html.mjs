#!/usr/bin/env node
// Erzeugt nach dem Build eine eigenständige HTML-Datei (CSS+JS inline),
// die sich per Doppelklick lokal ohne Server öffnen lässt.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendDir = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(frontendDir, 'dist')
const assetsDir = path.join(distDir, 'assets')

const indexPath = path.join(distDir, 'index.html')
if (!fs.existsSync(indexPath)) {
  console.error('[make-single-html] dist/index.html nicht gefunden – erst build ausführen.')
  process.exit(1)
}

let html = fs.readFileSync(indexPath, 'utf8')

const cssFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.css'))
const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'))

for (const file of cssFiles) {
  const css = fs.readFileSync(path.join(assetsDir, file), 'utf8')
  html = html.replace(/<link[^>]*href="\.\/assets\/[^"]*"[^>]*>\n?/g, '')
  html = html.replace('</head>', `<style>\n${css}\n</style>\n</head>`)
}

for (const file of jsFiles) {
  const js = fs.readFileSync(path.join(assetsDir, file), 'utf8')
  html = html.replace(/<script[^>]*src="\.\/assets\/[^"]*"[^>]*>\s*<\/script>\n?/g, '')
  html = html.replace('</body>', `<script type="module">\n${js}\n</script>\n</body>`)
}

const outPath = path.join(frontendDir, '..', 'tsv-st-juergen-u15.html')
fs.writeFileSync(outPath, html, 'utf8')
console.log(`[make-single-html] erstellt: ${outPath} (${(fs.statSync(outPath).size / 1024).toFixed(0)} KB)`)
