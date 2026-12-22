// Просмотр собранного сайта под тем же адресом, что и на GitHub Pages: /sufler-app/
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml' }
const port = Number(process.env.PORT) || 4321
createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (!path.startsWith('/sufler-app/')) return res.writeHead(302, { location: '/sufler-app/' }).end()
  path = normalize(path.slice(12)).replace(/^(\.\.[\\/])+/, '').replace(/^\.$/, '')
  if (path === '' || /[\\/]$/.test(path)) path += 'index.html'
  for (const p of [path, path + '.html']) {
    const body = await readFile(join(import.meta.dirname, 'dist', p)).catch(() => null)
    if (body) return res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(body)
  }
  res.writeHead(404).end('404')
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/sufler-app/`))
