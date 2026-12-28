import { composeMessage, instructorEmailsFromProfiles, mailConfig, validate } from '../server/inquiry.js'

const headers = { 'Cache-Control': 'no-store' }
const empty = status => new Response(null, { status, headers })
const maxBytes = 16384

async function readBody(request) {
  if (!request.body) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let body = ''
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.length
    if (size > maxBytes) {
      await reader.cancel()
      return null
    }
    body += decoder.decode(value, { stream: true })
  }
  return body + decoder.decode()
}

export async function handleInquiry(request, env, deliver, deliverSms) {
  const config = mailConfig(env)
  const ready = config?.options.port === 465
  if (request.method === 'GET') return Response.json({ ready }, { headers })
  if (request.method !== 'POST') return empty(405)
  const origin = request.headers.get('Origin')
  if ((origin && origin !== new URL(request.url).origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site') return empty(403)
  if (!/^application\/json\s*(;|$)/i.test(request.headers.get('Content-Type') || '')) return empty(415)
  if (Number(request.headers.get('Content-Length')) > maxBytes) return empty(413)
  if (!ready) return empty(503)
  const key = request.headers.get('CF-Connecting-IP') || 'local'
  if (!(await env.INQUIRY_LIMITER.limit({ key })).success) return empty(429)
  let fields
  try {
    const raw = await readBody(request)
    if (raw === null) return empty(413)
    const profiles = env.INSTRUCTORS_KV ? JSON.parse(await env.INSTRUCTORS_KV.get('instructors') || '[]') : undefined
    fields = validate(JSON.parse(raw), profiles)
  } catch {
    return empty(400)
  }
  if (!fields) return empty(400)
  try {
    const profiles = env.INSTRUCTORS_KV ? JSON.parse(await env.INSTRUCTORS_KV.get('instructors') || '[]') : []
    const settings = env.INSTRUCTORS_KV ? JSON.parse(await env.INSTRUCTORS_KV.get('contact_settings') || JSON.stringify({ matchingEmail: env.CONTACT_TO || '', memberEmail: env.CONTACT_TO || '' })) : { matchingEmail: env.CONTACT_TO || '', memberEmail: env.CONTACT_TO || '' }
    const message = composeMessage(fields, { ...config, to: settings.matchingEmail?.length ? settings.matchingEmail : config.to, memberTo: settings.memberEmail?.length ? settings.memberEmail : config.to, matchingPhone: settings.matchingPhone, memberPhone: settings.memberPhone, instructorEmails: { ...config.instructorEmails, ...instructorEmailsFromProfiles(profiles) }, instructorProfiles: Object.fromEntries(profiles.map(profile => [profile.id, { phone: profile.phone }])) })
    await deliver(message, config.options)
    if (config.sms && message.recipientPhone && deliverSms) await deliverSms({ to: message.recipientPhone, text: message.smsText }, config.sms).catch(() => {})
    return Response.json({ ok: true }, { headers })
  } catch {
    return empty(502)
  }
}
