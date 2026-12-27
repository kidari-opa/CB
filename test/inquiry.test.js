import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mailConfig, sendInquiry, validate } from '../server/mailer.js'
import { composeMessage } from '../server/inquiry.js'
import inquiry from '../api/inquiry.js'

const data = {
  organization: ' 테스트 기관 ', manager: '담당자', phone: '043-000-0000',
  instructor: '01', message: '고령자 프로그램\n문의합니다.', consent: 'yes', website: '',
}
const env = {
  SMTP_USER: 'test', SMTP_PASSWORD: 'invalid',
  CONTACT_TO: 'admin@example.org',
}

test('only known fields and instructor IDs reach the fixed mailbox', async () => {
  const fields = validate({ ...data, to: 'another@example.org', from: 'user@example.org' })
  assert.equal(fields.organization, '테스트 기관')
  assert.match(fields.instructor, /오성운/)
  assert.equal(fields.to, undefined)
  assert.equal(validate({ ...data, instructor: '' }).instructor, '협회 추천')
  const config = mailConfig(env)
  await sendInquiry(fields, config, () => ({
    sendMail(message) {
      assert.equal(message.to, env.CONTACT_TO)
      assert.equal(message.from.address, env.CONTACT_TO)
      assert.ok(message.text.includes(fields.message))
      assert.equal(message.html, undefined)
      return { accepted: [message.to] }
    },
  }))
  await assert.rejects(sendInquiry(fields, config, () => ({ sendMail: () => ({ accepted: [] }) })))
})

test('a chosen instructor receives the inquiry only after sharing consent', () => {
  const config = mailConfig({ ...env, INSTRUCTOR_EMAILS: '{"01":"instructor@example.org"}' })
  const direct = composeMessage(validate({ ...data, share: 'yes' }), config)
  assert.equal(direct.to, 'instructor@example.org')
  assert.equal(direct.cc, env.CONTACT_TO)
  const office = composeMessage(validate(data), config)
  assert.equal(office.to, env.CONTACT_TO)
  assert.equal(office.cc, undefined)
})

test('bad contact details, bot submissions, oversized requests and missing consent are rejected', () => {
  for (const change of [
    { consent: undefined }, { consent: 'no' }, { phone: 'abcd' }, { phone: '010\n00000000' },
    { message: ' ' }, { message: '한'.repeat(1501) }, { manager: [] }, { organization: '\n이름' },
    { instructor: 'not-registered' }, { website: 'bot' },
  ]) assert.equal(validate({ ...data, ...change }), null)
})

test('topic and audience accept only published choices, and sharing needs a chosen instructor and consent', () => {
  const chosen = validate({ ...data, topic: '건강·체조', audience: '어르신', share: 'yes' })
  assert.equal(chosen.topic, '건강·체조')
  assert.equal(chosen.audience, '어르신')
  assert.equal(chosen.share, true)
  const plain = validate(data)
  assert.deepEqual([plain.topic, plain.audience, plain.share], ['미정', '미정', false])
  assert.equal(validate({ ...data, instructor: '', share: 'yes' }).share, false)
  for (const change of [{ topic: '기타\nBcc: x' }, { audience: '임의 값' }, { topic: ['건강·체조'] }]) {
    assert.equal(validate({ ...data, ...change }), null)
  }
  const text = value => composeMessage(validate({ ...data, share: value }), mailConfig(env)).text
  assert.match(text('yes'), /희망 강사에게 정보 전달: 동의\n/)
  assert.match(text(undefined), /희망 강사에게 정보 전달: 동의하지 않음/)
})

test('membership questions need no organization and never carry matching choices', () => {
  const member = { kind: 'member', manager: '홍길동', phone: '043-000-0000', message: '회원 등록 문의', consent: 'yes', website: '' }
  assert.equal(validate(member), null)
  const fields = validate({ ...member, organization: '', instructor: '01', share: 'yes' })
  assert.deepEqual(fields, { kind: 'member', organization: '', manager: '홍길동', phone: '043-000-0000', message: '회원 등록 문의' })
  const mail = composeMessage(fields, mailConfig(env))
  assert.match(mail.subject, /정기클래스 회원 등록/)
  assert.match(mail.text, /이름: 홍길동\n연락처: 043-000-0000\n소속: 미기재/)
  assert.doesNotMatch(mail.text, /희망 강사/)
  assert.match(composeMessage(validate({ ...member, organization: ' 복지관 ' }), mailConfig(env)).text, /소속: 복지관/)
  for (const change of [{ manager: ' ' }, { consent: 'no' }, { kind: 'other' }, { kind: ['member'] }, { organization: '가\n나' }]) {
    assert.equal(validate({ ...member, organization: '', ...change }), null)
  }
  assert.equal(validate({ ...data, organization: '' }), null)
  assert.match(composeMessage(validate(data), mailConfig(env)).subject, /강사 매칭/)
})

test('the server defaults to encrypted SMTP and requires credentials', () => {
  assert.equal(mailConfig({}), null)
  assert.equal(mailConfig({ ...env, SMTP_PASSWORD: '' }), null)
  assert.equal(mailConfig({ ...env, CONTACT_TO: 'a@example.org,b@example.org' }), null)
  assert.equal(mailConfig(env).options.secure, true)
  assert.equal(mailConfig({ ...env, SMTP_PORT: '587' }).options.requireTLS, true)
})

test('HTTP handler fails closed, hides configuration and limits repeated attempts', async () => {
  const send = async (method, headers) => {
    const response = {
      setHeader() {},
      status(status) { this.code = status; return this },
      json(body) { this.body = body },
      end() {},
    }
    await inquiry({ method, headers, ip: 'test', body: {} }, response)
    return response
  }
  const json = { 'content-type': 'application/json' }
  delete process.env.SMTP_PASSWORD
  assert.deepEqual((await send('GET')).body, { ready: false })
  assert.equal((await send('POST', json)).code, 503)
  Object.assign(process.env, env, { SMTP_FROM: 'sender@example.org' })
  assert.deepEqual((await send('GET')).body, { ready: true })
  assert.equal((await send('PUT', {})).code, 405)
  assert.equal((await send('POST', {})).code, 415)
  assert.equal((await send('POST', { ...json, 'content-length': '65535' })).code, 413)
  assert.equal((await send('POST', { ...json, 'sec-fetch-site': 'cross-site' })).code, 403)
  for (let n = 0; n < 5; n++) assert.equal((await send('POST', json)).code, 400)
  assert.equal((await send('POST', json)).code, 429)
})

test('two independent inboxes are required when a copy is configured', async () => {
  const config = mailConfig({ ...env, CONTACT_CC: 'other@example.org' })
  assert.equal(mailConfig({ ...env, CONTACT_CC: env.CONTACT_TO }), null)
  assert.equal(mailConfig({ ...env, CONTACT_CC: 'one@example.org,two@example.org' }), null)
  const fields = validate(data)
  await assert.rejects(sendInquiry(fields, config, () => ({ sendMail: () => ({ accepted: [env.CONTACT_TO] }) })))
  await sendInquiry(fields, config, () => ({
    sendMail({ to, cc }) {
      assert.equal(cc, 'other@example.org')
      return { accepted: [to, cc] }
    },
  }))
})
