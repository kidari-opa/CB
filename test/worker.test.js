import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleInquiry } from '../worker/inquiry.js'

const endpoint = 'https://example.org/api/inquiry'
const env = {
  SMTP_USER: 'sample', SMTP_PASSWORD: 'mock', CONTACT_TO: 'office@example.org',
  INQUIRY_LIMITER: { limit: async () => ({ success: true }) },
}
const data = {
  organization: '테스트 기관', manager: '담당자', phone: '043-000-0000',
  instructor: '03', message: '의자 체조 문의', consent: 'yes',
}
function post(body, headers = {}) {
  return new Request(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

test('Cloudflare uses the configured mailbox and returns no personal data', async () => {
  const get = await handleInquiry(new Request(endpoint), env)
  assert.deepEqual(await get.json(), { ready: true })
  let sent
  const res = await handleInquiry(post({ ...data, to: 'other@example.org' }), env,
    async (message, options) => { sent = { message, options } })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { ok: true })
  assert.equal(sent.message.to, env.CONTACT_TO)
  assert.equal(sent.options.port, 465)
  assert.match(sent.message.text, /박서윤/)
  assert.match(sent.message.text, /의자 체조 문의/)
})

test('Cloudflare rejects invalid, cross-site, unconfigured and rate-limited submissions', async () => {
  const inactive = { ...env, SMTP_PASSWORD: '' }
  assert.deepEqual(await (await handleInquiry(new Request(endpoint), inactive)).json(), { ready: false })
  assert.equal((await handleInquiry(post(data), inactive)).status, 503)
  assert.equal((await handleInquiry(post(data), { ...env, SMTP_PORT: '587' })).status, 503)
  assert.equal((await handleInquiry(post(data, { Origin: 'https://other.example.org' }), env)).status, 403)
  assert.equal((await handleInquiry(post({ ...data, consent: '' }), env)).status, 400)
  assert.equal((await handleInquiry(post({ ...data, message: '가'.repeat(6000) }), env)).status, 413)
  const denied = { ...env, INQUIRY_LIMITER: { limit: async () => ({ success: false }) } }
  assert.equal((await handleInquiry(post(data), denied)).status, 429)
})

test('Cloudflare reports delivery problems without leaking SMTP errors', async () => {
  const res = await handleInquiry(post(data), env, async () => { throw Error(env.CONTACT_TO) })
  assert.equal(res.status, 502)
  assert.equal(await res.text(), '')
})

test('Gmail authenticates only with Google, and both server-selected recipients get the same message', async () => {
  const gmail = {
    CONTACT_TO: 'office@example.org', CONTACT_CC: 'office@gmail.com',
    GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop', SMTP_HOST: 'other.example.org', SMTP_PORT: '25',
    INQUIRY_LIMITER: env.INQUIRY_LIMITER,
  }
  const result = await handleInquiry(post({ ...data, cc: 'attacker@example.org' }), gmail, async (message, options) => {
    assert.equal(options.host, 'smtp.gmail.com')
    assert.equal(options.port, 465)
    assert.equal(options.auth.user, gmail.CONTACT_CC)
    assert.equal(options.auth.pass, 'abcdefghijklmnop')
    assert.equal(message.from.address, gmail.CONTACT_CC)
    assert.equal(message.to, gmail.CONTACT_TO)
    assert.equal(message.cc, gmail.CONTACT_CC)
  })
  assert.equal(result.status, 200)
  const badCC = { ...gmail, CONTACT_CC: 'not-an-address' }
  assert.equal((await handleInquiry(post(data), badCC)).status, 503)
})
