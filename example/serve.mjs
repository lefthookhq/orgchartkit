import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const files = new Set(['/example/app.mjs','/example/sample.mjs','/ui/chart.css','/ui/chart.mjs','/src/index.mjs','/example/index.html'])
const server = createServer(async (req,res) => {
  const path = req.url === '/' ? '/example/index.html' : req.url
  if (req.method !== 'GET' || !files.has(path) || req.headers.host !== '127.0.0.1:4793')
    return res.writeHead(404).end()
  const type = path.endsWith('css') ? 'css' : path.endsWith('html') ? 'html' : 'javascript'
  try {
    const content = await readFile(new URL('..'+path,import.meta.url))
    res.writeHead(200,{'Content-Type':'text/'+type+'; charset=utf-8','Cache-Control':'no-store',
      'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"}).end(content)
  } catch {res.writeHead(404).end()}
})
server.listen(4793,'127.0.0.1',()=>console.log('Open http://127.0.0.1:4793/'))
