import { mailConfig, sendInquiry, validate } from '../server/mailer.js'
import { getContactSettings, getInstructorEmails, getInstructorProfiles, getInstructors } from '../server/admin.js'

const requests = new Map()
const windowMs = 600_000

function allowed(ip) {
  const entry = requests.get(ip)
  if (entry) return ++entry.count <= 5
  if (requests.size >= 10000) return false
  requests.set(ip, { count: 1 })
  setTimeout(() => requests.delete(ip), windowMs).unref()
  return true
}

export default async function inquiry(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const config = mailConfig(process.env)
  if (req.method === 'GET') return res.status(200).json({ ready: !!config })
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).end()
  }
  if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end()
  if (!/^application\/json\s*(;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).end()
  if (Number(req.headers['content-length']) > 16384) return res.status(413).end()
  if (!config) return res.status(503).end()
  const ip = (process.env.VERCEL && req.headers['x-real-ip']) || req.ip || req.socket.remoteAddress
  if (!allowed(ip)) return res.status(429).end()
  const profiles = await getInstructors(process.env)
  const fields = validate(req.body, profiles)
  if (!fields) return res.status(400).end()
  try {
    const settings = await getContactSettings(process.env)
    await sendInquiry(fields, { ...config, to: settings.matchingEmail || config.to, memberTo: settings.memberEmail || config.to, matchingPhone: settings.matchingPhone, memberPhone: settings.memberPhone, instructorEmails: { ...config.instructorEmails, ...await getInstructorEmails(process.env) }, instructorProfiles: await getInstructorProfiles(process.env) })
    return res.status(200).json({ ok: true })
  } catch {
    // SMTP errors may include the private mailbox. Do not echo or log them.
    return res.status(502).end()
  }
}
