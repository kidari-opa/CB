import express from 'express'
import inquiry from './api/inquiry.js'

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
}

app.listen(Number(process.env.PORT || 3000), '0.0.0.0')
