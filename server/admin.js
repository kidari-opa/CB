import { createHmac, pbkdf2Sync, timingSafeEqual } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { instructors as fallback } from '../src/catalog.js'
import { defaultFaqContent } from '../src/faqContent.js'

const file = resolve('data/instructors.json')
const settingsFile = resolve('data/contact-settings.json')
const faqFile = resolve('data/faq-content.json')
const cookie = 'cb_admin'
const emailPattern = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/
const mobilePattern = /^01[016789][ -]?\d{3,4}[ -]?\d{4}$/
const enc = value => Buffer.from(value).toString('base64url')
const dec = value => Buffer.from(value, 'base64url').toString()
const secret = env => env.ADMIN_SESSION_SECRET || ''
const sign = (value, env) => createHmac('sha256', secret(env)).update(value).digest('base64url')
function token(env) { const exp = Date.now() + 8 * 60 * 60 * 1000; const value = `admin.${exp}`; return `${enc(value)}.${sign(value, env)}` }
const contactEmails = (value, fallback = '') => [...new Set((Array.isArray(value) ? value : [value || fallback]).filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean))].slice(0, 2)
const contactPhone = value => typeof value === 'string' && mobilePattern.test(value.replace(/\D/g, '')) ? value.replace(/\D/g, '') : ''
function valid(req, env) {
  const value = (req.headers.cookie || '').match(new RegExp(`${cookie}=([^;]+)`))?.[1]
  if (!value || !secret(env)) return false
  const [raw, signature] = value.split('.'); if (!raw || !signature) return false
  const text = dec(raw); const [role, exp] = text.split('.')
  if (role !== 'admin' || Number(exp) < Date.now()) return false
  const a = Buffer.from(signature), b = Buffer.from(sign(text, env)); return a.length === b.length && timingSafeEqual(a, b)
}
function passwordMatches(password, encoded) {
  const [algorithm, rounds, saltText, hashText] = String(encoded || '').split('$')
  if (algorithm !== 'pbkdf2_sha256' || !Number.isInteger(Number(rounds)) || Number(rounds) < 300000 || !saltText || !hashText) return false
  try {
    const expected = Buffer.from(hashText, 'base64url')
    const actual = pbkdf2Sync(password, Buffer.from(saltText, 'base64url'), Number(rounds), expected.length, 'sha256')
    return actual.length === expected.length && timingSafeEqual(actual, expected)
  } catch { return false }
}
function clean(list) {
  if (!Array.isArray(list) || list.length > 200) throw new Error('invalid')
  return list.map((p, index) => {
    const text = key => typeof p[key] === 'string' ? p[key].trim().slice(0, 1000) : ''
    const array = key => Array.isArray(p[key]) ? p[key].filter(x => typeof x === 'string').map(x => x.trim().slice(0, 200)).filter(Boolean).slice(0, 50) : []
    const email = text('email')
    const phone = text('phone').replace(/\D/g, '')
    const item = { id: text('id') || String(index + 1).padStart(2, '0'), name: text('name'), photo: text('photo'), category: text('category'), title: text('title'), description: text('description'), audience: array('audience'), programs: array('programs'), certifications: array('certifications'), educationCareer: array('educationCareer'), ...(email && emailPattern.test(email) ? { email } : {}), ...(phone && mobilePattern.test(phone) ? { phone } : {}) }
    if (!item.name || !item.category || !item.title || !item.description || !item.photo || !item.audience.length || !item.programs.length) throw new Error('invalid')
    return item
  })
}
async function readData() { try { return JSON.parse(await readFile(file, 'utf8')) } catch { return fallback } }
async function writeData(list) { await mkdir(dirname(file), { recursive: true }); await writeFile(file, JSON.stringify(list, null, 2) + '\n') }
async function readSettings(env = {}) { try { const value = JSON.parse(await readFile(settingsFile, 'utf8')); return { matchingEmail: contactEmails(value.matchingEmail, env.CONTACT_TO), memberEmail: contactEmails(value.memberEmail, env.CONTACT_TO), matchingPhone: contactPhone(value.matchingPhone), memberPhone: contactPhone(value.memberPhone) } } catch { return { matchingEmail: contactEmails('', env.CONTACT_TO), memberEmail: contactEmails('', env.CONTACT_TO), matchingPhone: '', memberPhone: '' } } }
async function writeSettings(settings) { await mkdir(dirname(settingsFile), { recursive: true }); await writeFile(settingsFile, JSON.stringify(settings, null, 2) + '\n') }
function cleanFaq(list) { if (!Array.isArray(list) || list.length > 100) throw new Error('invalid'); return list.map((item, index) => { const text = (key, limit) => typeof item?.[key] === 'string' ? item[key].trim().slice(0, limit) : ''; const value = { id: text('id', 100) || `faq-${index + 1}`, question: text('question', 300), answer: text('answer', 3000) }; if (!value.question || !value.answer) throw new Error('invalid'); return value }) }
async function readFaq(env = {}) { try { const value = env.INSTRUCTORS_KV ? await env.INSTRUCTORS_KV.get('faq_content') : await readFile(faqFile, 'utf8'); return cleanFaq(JSON.parse(value || JSON.stringify(defaultFaqContent))) } catch { return defaultFaqContent } }
async function writeFaq(env = {}, list) { const value = cleanFaq(list); if (env.INSTRUCTORS_KV) await env.INSTRUCTORS_KV.put('faq_content', JSON.stringify(value)); else { await mkdir(dirname(faqFile), { recursive: true }); await writeFile(faqFile, JSON.stringify(value, null, 2) + '\n') } return value }
export async function getContactSettings(env = {}) { if (env.INSTRUCTORS_KV) { const value = JSON.parse(await env.INSTRUCTORS_KV.get('contact_settings') || '{}'); return { matchingEmail: contactEmails(value.matchingEmail, env.CONTACT_TO), memberEmail: contactEmails(value.memberEmail, env.CONTACT_TO), matchingPhone: contactPhone(value.matchingPhone), memberPhone: contactPhone(value.memberPhone) } } return readSettings(env) }
export async function setContactSettings(env = {}, input) { const value = { matchingEmail: contactEmails(input?.matchingEmail), memberEmail: contactEmails(input?.memberEmail), matchingPhone: contactPhone(input?.matchingPhone), memberPhone: contactPhone(input?.memberPhone) }; if (!value.matchingEmail.length || !value.memberEmail.length || [...value.matchingEmail, ...value.memberEmail].some(email => !emailPattern.test(email)) || !value.matchingPhone || !value.memberPhone) throw new Error('invalid'); if (env.INSTRUCTORS_KV) await env.INSTRUCTORS_KV.put('contact_settings', JSON.stringify(value)); else await writeSettings(value); return value }
const publicProfile = ({ email, phone, ...profile }) => profile
export async function getInstructors(env = {}) { if (env.INSTRUCTORS_KV) return JSON.parse(await env.INSTRUCTORS_KV.get('instructors') || JSON.stringify(fallback)); return readData() }
export async function getInstructorEmails(env = {}) { const list = await getInstructors(env); return Object.fromEntries(list.filter(p => p.email && emailPattern.test(p.email)).map(p => [p.id, p.email])) }
export async function getInstructorProfiles(env = {}) { const list = await getInstructors(env); return Object.fromEntries(list.map(p => [p.id, { phone: p.phone }])) }
export async function setInstructors(env = {}, list) { const value = clean(list); if (env.INSTRUCTORS_KV) await env.INSTRUCTORS_KV.put('instructors', JSON.stringify(value)); else await writeData(value); return value }
export async function handleAdmin(req, env = {}) {
  const url = new URL(req.url); const path = url.pathname
  if (path === '/api/faq-content' && req.method === 'GET') return Response.json(await readFaq(env), { headers: { 'Cache-Control': 'no-store' } })
  if (path === '/api/instructors' && req.method === 'GET') return Response.json((await getInstructors(env)).map(publicProfile), { headers: { 'Cache-Control': 'no-store' } })
  if (path === '/api/admin/login' && req.method === 'POST') {
    const body = await req.json().catch(() => ({}))
    if (!env.ADMIN_ID || !env.ADMIN_PASSWORD_HASH || body.id !== env.ADMIN_ID || typeof body.password !== 'string' || !passwordMatches(body.password, env.ADMIN_PASSWORD_HASH)) return new Response('', { status: 401 })
    return Response.json({ ok: true }, { headers: { 'Set-Cookie': `${cookie}=${token(env)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800` } })
  }
  if (path === '/api/admin/logout' && req.method === 'POST') return new Response('', { status: 204, headers: { 'Set-Cookie': `${cookie}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict` } })
  if (path === '/api/admin/instructors' && req.method === 'GET') { if (!valid(req, env)) return new Response('', { status: 401 }); return Response.json(await getInstructors(env), { headers: { 'Cache-Control': 'no-store' } }) }
  if (path === '/api/admin/settings' && req.method === 'GET') { if (!valid(req, env)) return new Response('', { status: 401 }); return Response.json(await getContactSettings(env), { headers: { 'Cache-Control': 'no-store' } }) }
  if (path === '/api/admin/settings' && req.method === 'PUT') { if (!valid(req, env)) return new Response('', { status: 401 }); try { return Response.json(await setContactSettings(env, await req.json())) } catch { return new Response('', { status: 400 }) } }
  if (path === '/api/admin/faq-content' && req.method === 'GET') { if (!valid(req, env)) return new Response('', { status: 401 }); return Response.json(await readFaq(env), { headers: { 'Cache-Control': 'no-store' } }) }
  if (path === '/api/admin/faq-content' && req.method === 'PUT') { if (!valid(req, env)) return new Response('', { status: 401 }); try { return Response.json(await writeFaq(env, await req.json())) } catch { return new Response('', { status: 400 }) } }
  if (path === '/api/admin/instructors' && req.method === 'PUT') {
    if (!valid(req, env)) return new Response('', { status: 401 })
    const body = await req.json().catch(() => null); if (!body) return new Response('', { status: 400 })
    try { return Response.json({ instructors: await setInstructors(env, body.instructors) }) } catch { return new Response('', { status: 400 }) }
  }
  return null
}
