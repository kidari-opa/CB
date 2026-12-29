import { LogLevel, WorkerMailer } from 'worker-mailer'
import { handleInquiry } from './inquiry.js'
import { handleAdmin } from './admin.js'
import { serveAboutAudio } from './aboutAudio.js'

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

async function deliverSms(message, options) {
  const date = new Date().toISOString()
  const salt = crypto.randomUUID()
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(options.apiSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(date + salt))
  const signature = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('')
  const response = await fetch('https://api.solapi.com/messages/v4/send-many/detail', {
    method: 'POST',
    headers: { Authorization: `HMAC-SHA256 apiKey=${options.apiKey}, date=${date}, salt=${salt}, signature=${signature}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ to: message.to, from: options.sender, text: message.text }] }),
  })
  if (!response.ok) throw new Error('SMS delivery refused')
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    if (path === '/audio/together.mp3') return serveAboutAudio(request, env.ASSETS)
    if (path === '/api/inquiry') return handleInquiry(request, env, deliver, deliverSms)
    if (path === '/api/instructors' || path === '/api/home-fields' || path === '/api/home-content' || path === '/api/about-content' || path === '/api/privacy-content' || path === '/api/class-content' || path === '/api/faq-content' || path.startsWith('/api/admin/')) {
      const response = await handleAdmin(request, env)
      if (response) return response
    }
    if (path.startsWith('/api/')) return new Response(null, { status: 404 })
    if (path === '/admin' || path === '/admin/') return env.ASSETS.fetch(new Request(new URL('/', request.url), request))
    return env.ASSETS.fetch(request)
  },
}
