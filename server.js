import express from 'express'
import inquiry from './api/inquiry.js'
import { handleAdmin } from './server/admin.js'

const app = express()
app.disable('x-powered-by')
if (process.env.TRUST_PROXY_HOPS) app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS))

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'same-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  next()
})
app.all('/api/inquiry', express.json({ limit: '16kb' }), inquiry)
app.all(['/api/instructors', '/api/faq-content'], express.json({ limit: '256kb' }), adminRoute)
app.all('/api/admin/:action', express.json({ limit: '256kb' }), adminRoute)
app.use('/api', (_req, res) => res.status(404).end())
app.use((error, _req, res, _next) => {
  res.status(error.status === 413 ? 413 : error.status === 400 ? 400 : 500).end()
})

if (process.argv.includes('--dev')) {
  const { createServer } = await import('vite')
  const vite = await createServer({ server: { middlewareMode: true } })
  app.use(vite.middlewares)
} else {
  app.use(express.static('dist', { dotfiles: 'deny' }))
  app.get(['/admin', '/admin/'], (_req, res) => res.sendFile('index.html', { root: 'dist' }))
}

async function adminRoute(req, res, next) {
  try {
    const headers = new Headers()
    for (const [key, value] of Object.entries(req.headers)) if (typeof value === 'string') headers.set(key, value)
    const request = new Request(`http://${req.headers.host || 'localhost'}${req.originalUrl}`, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body) })
    const response = await handleAdmin(request, process.env)
    if (!response) return res.status(404).end()
    response.headers.forEach((value, key) => res.setHeader(key, value))
    res.status(response.status).send(Buffer.from(await response.arrayBuffer()))
  } catch (error) { next(error) }
}

app.listen(Number(process.env.PORT || 3000), '0.0.0.0')
