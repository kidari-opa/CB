import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { defaultAboutContent, defaultStory } from '../src/aboutContent.js'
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
