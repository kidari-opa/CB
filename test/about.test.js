import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { associationUpdate, defaultAboutContent, defaultStory, readActivityGuide, readStory } from '../src/aboutContent.js'
import { defaultClassContent } from '../src/classContent.js'
import { handleAdmin } from '../worker/admin.js'
import { serveAboutAudio } from '../worker/aboutAudio.js'

test('the about MP3 supports seeking even if the static server returns the full file', async () => {
  const track = readFileSync(new URL('../public/audio/together.mp3', import.meta.url))
  assert.equal(track.toString('ascii', 0, 3), 'ID3')
  const assets = { fetch: () => new Response(track, { headers: { 'Content-Type': 'audio/mpeg' } }) }
  const request = (headers = {}) => serveAboutAudio(new Request('https://example.org/audio/together.mp3', { headers }), assets)
  const full = await request()
  assert.equal(full.status, 200)
  assert.equal(full.headers.get('Accept-Ranges'), 'bytes')
  assert.deepEqual(Buffer.from(await full.arrayBuffer()), track)
  for (const [range, start, end] of [['0-1', 0, 1], ['124-511', 124, 511], ['2048-', 2048, track.length - 1], ['-26', track.length - 26, track.length - 1]]) {
    const response = await request({ Range: 'bytes=' + range })
    assert.equal(response.status, 206)
    assert.equal(response.headers.get('Content-Range'), `bytes ${start}-${end}/${track.length}`)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), track.subarray(start, end + 1))
  }
  assert.equal((await request({ Range: 'bytes=' + track.length + '-' })).status, 416)
})

test('older activity information loads alongside the new introduction without rewriting saved data', async () => {
  const legacy = { ...defaultAboutContent, purpose: '기존 활동 안내' }
  const env = { INSTRUCTORS_KV: { get: async key => {
    assert.equal(key, 'about_content')
    return JSON.stringify(legacy)
  } } }
  const response = await handleAdmin(new Request('https://example.org/api/about-content'), env)
  assert.deepEqual(await response.json(), { ...legacy, story: defaultStory })
})

test('the editor can update the introduction and history without changing the activity information', async () => {
  const data = new Map()
  const env = {
    ADMIN_ID: 'test', ADMIN_PASSWORD: crypto.randomUUID(), ADMIN_SESSION_SECRET: crypto.randomUUID(),
    INSTRUCTORS_KV: { get: key => data.get(key), put: (key, value) => data.set(key, value) },
  }
  const request = (path, init) => handleAdmin(new Request('https://example.org/api/' + path, init), env)
  const session = await request('admin/login', {
    method: 'POST', body: JSON.stringify({ id: env.ADMIN_ID, password: env.ADMIN_PASSWORD }),
  })
  const headers = { Cookie: session.headers.get('Set-Cookie').split(';')[0] }
  const about = await (await request('admin/about-content', { headers })).json()
  about.story.introduction = '새로운 인사말'
  about.story.milestones[1].description = '연혁 수정'
  const saved = await request('admin/about-content', { method: 'PUT', headers, body: JSON.stringify(about) })
  assert.equal(saved.status, 200)
  assert.deepEqual(await (await request('about-content')).json(), about)
  assert.equal((await request('admin/about-content', { method: 'PUT', body: '{}' })).status, 401)
})

test('saving one page excludes unsaved edits to the other two pages', () => {
  const saved = { ...defaultAboutContent, story: defaultStory }
  const draft = {
    story: { ...defaultStory, slogan: '새 슬로건' },
    purpose: '새 소개 문구',
    facts: saved.facts.map(fact => ({ ...fact, headline: fact.headline + ' 수정' })),
  }
  const matching = associationUpdate(saved, draft, 'matching')
  assert.deepEqual(matching, {
    story: saved.story, purpose: draft.purpose, facts: [draft.facts[0], draft.facts[1], saved.facts[2]],
  })
  const classes = associationUpdate(matching, draft, 'recruitment')
  assert.deepEqual(classes, { ...draft, story: saved.story })
  assert.deepEqual(associationUpdate(classes, draft, 'about'), draft)
  assert.deepEqual(associationUpdate(saved, draft, 'about'), { ...saved, story: draft.story })
})

test('the public guide clarifies legacy copy while preserving saved and custom text', () => {
  const content = structuredClone(defaultAboutContent)
  const [fields, audience, membership] = content.facts
  fields.description = '음악, 우리 가락 배우기(민요)'
  audience.headline = '8개 대상 맞춤'
  audience.description = '어르신, 장애인, 아동, 청소년, 일반단체, 종교단체, 기업체, 관공서, 군부대에 맞춰 수업을 구성합니다.'
  membership.description = '7·8월을 뺀 3월부터 11월까지, 매달 셋째 월요일 저녁에 진행하였습니다.'
  const original = structuredClone(content)
  const guide = readActivityGuide(content)
  assert.equal(guide.fields.description, '음악')
  assert.equal(guide.audience.headline, '대상별 맞춤 수업')
  assert.match(guide.membership.description, /^2026년/)
  assert.deepEqual(content, original)
  audience.headline = '모두를 위한 수업'
  membership.description = '정확한 일정은 문의해 주세요.'
  assert.deepEqual(readActivityGuide(content).audience, audience)
  assert.deepEqual(readActivityGuide(content).membership, membership)
})

test('the association history gives 2026 activities a clear class breakdown', () => {
  assert.equal(defaultStory.milestones.length, 10)
  const latest = defaultStory.milestones.at(-1)
  assert.equal(latest.date, '2026년')
  assert.equal(latest.event, '정기·특별·전문클래스 총 9회 운영')
  for (const title of ['신나는 건강체조', '바른자세, 평생건강', '치매예방 레크리에이션', '시니어운동 지도자 실무특강', '어르신을 위한 실버인지 미술', '시니어 레크리에이션 스킬', '힐링 뮤직 테라피']) assert.match(latest.description, new RegExp(title))
  assert.match(latest.description, /AI 첫걸음, 두려움 없이 시작하기/)
  assert.match(latest.description, /레저 아카데미\(4회기\)/)
  assert.match(defaultAboutContent.facts[2].description, /정기클래스 7회/)
  assert.match(defaultClassContent.recruitParagraphs[0], /특별클래스와 전문클래스도 각각 한 번씩/)
})

test('additional association history entries survive content normalization', () => {
  const extra = { date: '2027년', title: '새로운 연혁', event: '새로운 활동', description: '새로운 활동 내용' }
  const story = readStory({ ...defaultStory, milestones: [...defaultStory.milestones, extra] })
  assert.equal(story.milestones.length, defaultStory.milestones.length + 1)
  assert.deepEqual(story.milestones.at(-1), extra)
})
