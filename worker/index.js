import { LogLevel, WorkerMailer } from 'worker-mailer'
import { handleInquiry } from './inquiry.js'
import { handleAdmin } from './admin.js'

async function deliver(message, options) {
  // Use implicit TLS. Never send credentials over a plaintext socket.
  const transport = await WorkerMailer.connect({
    host: options.host, port: options.port, secure: true,
    credentials: { username: options.auth.user, password: options.auth.pass },
    authType: ['login', 'plain'], logLevel: LogLevel.NONE,
    socketTimeoutMs: 7000, responseTimeoutMs: 6000,
  })
  try {
    await transport.send({ ...message, from: { name: message.from.name, email: message.from.address } })
  } finally {
    await transport.close()
  }
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path === '/api/inquiry') return handleInquiry(request, env, deliver)
    if (path === '/api/instructors' || path === '/api/home-fields' || path === '/api/home-content' || path === '/api/about-content' || path === '/api/privacy-content' || path === '/api/class-content' || path === '/api/faq-content' || path.startsWith('/api/admin/')) {
      const response = await handleAdmin(request, env)
      if (response) return response
    }
    if (path.startsWith('/api/')) return new Response(null, { status: 404 })
    if (path === '/admin' || path === '/admin/') return env.ASSETS.fetch(new Request(new URL('/', request.url), request))
    return env.ASSETS.fetch(request)
  },
}
