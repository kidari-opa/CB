import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { inquiryLink, legacyDestination, membershipLink, pageForPath, pages, profilesLink } from '../src/pages.js'

const sections = {
  '/': ['home'],
  '/about/': ['about'],
  '/classes/': ['classes'],
  '/matching/': ['fields', 'instructors', 'steps'],
  '/contact/': ['faq', 'contact'],
}

test('each public page renders only its own sections, in order', async () => {
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { render } = await vite.ssrLoadModule('/src/entry-server.jsx')
    assert.deepEqual(pages.map(p => p.path), Object.keys(sections))
    for (const [path, ids] of Object.entries(sections)) {
      const page = pageForPath(path)
      assert.equal(pageForPath(path + 'index.html'), page)
      assert.equal(pageForPath(path.slice(0, -1) || '/'), page)
      const html = render(page)
      assert.deepEqual([...html.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]), ids)
      assert.equal(html.match(/<h1\b/g)?.length, 1)
      if (path === '/about/') {
        assert.match(html, /<audio [^>]*src="\/audio\/together\.mp3"/)
        assert.doesNotMatch(html, /autoplay/i)
        assert.match(html, /2014년 1월[\s\S]+2018년[\s\S]+2023년/)
        assert.match(html, /여러분과 함께 만들어 갈 내일/)
      } else assert.doesNotMatch(html, /<audio\b/)
      assert.match(html, /href="\/admin"/)
      assert.match(html, /href="\/privacy.html"/)
      for (const [, hash] of html.matchAll(/href="#([^"]+)"/g)) {
        assert.ok(html.includes(`id="${hash}"`), path + '#' + hash)
      }
    }
  } finally {
    await vite.close()
  }
})

test('old links keep their query and section, without redirect loops', () => {
  for (const [path, ids] of Object.entries(sections)) {
    for (const id of ids) {
      const old = new URL(`https://example.org/?via=bookmark#${id}`)
      const dest = legacyDestination(old)
      if (path === '/') assert.equal(dest, undefined)
      else {
        assert.equal(dest, path + old.search + old.hash)
        assert.equal(legacyDestination(new URL(dest, old)), undefined)
      }
    }
  }
  assert.equal(legacyDestination(new URL('https://example.org/#other')), undefined)
  assert.equal(pageForPath('/admin/'), undefined)
})

test('links carry only the selected field, instructor ID or membership type', () => {
  const origin = 'https://example.org'
  const field = '음악 & 건강 + 운동'
  const profile = new URL(profilesLink(field), origin)
  assert.equal(profile.pathname + profile.hash, '/matching/#instructors')
  assert.deepEqual([...profile.searchParams], [['field', field]])
  assert.equal(profilesLink(), '/matching/#instructors')
  const contact = new URL(inquiryLink('01'), origin)
  assert.equal(contact.pathname + contact.hash, '/contact/#contact')
  assert.deepEqual([...contact.searchParams], [['instructor', '01']])
  assert.equal(inquiryLink(), '/contact/#contact')
  assert.equal(membershipLink, '/contact/?kind=member#contact')
})
