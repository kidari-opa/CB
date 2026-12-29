// 각 주소를 직접 열거나 새로고침해도 해당 페이지의 본문부터 표시합니다.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'
import { pages } from '../src/pages.js'

const slot = '<div id="root"></div>'
await build({ logLevel: 'error', build: { ssr: 'src/entry-server.jsx', outDir: '.ssr', copyPublicDir: false, rolldownOptions: { input: 'src/entry-server.jsx' } } })
const { render } = await import('../.ssr/entry-server.js')
const template = readFileSync('dist/index.html', 'utf8')
if (!template.includes(slot)) throw new Error('Root element not found in dist/index.html')

for (const page of pages) {
  const dir = 'dist' + page.path
  mkdirSync(dir, { recursive: true })
  let html = template
  if (page.id !== 'home') {
    const title = (page.id === 'contact' ? '자주 묻는 질문과 문의하기' : page.label) + ' | 충북여가문화협회'
    html = html.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
      .replace(/(property="og:title" content=")[^"]*"/, `$1${title}"`)
      .replace(/((?:name="description"|property="og:description") content=")[^"]*"/g, `$1${page.description}"`)
      .replaceAll('https://cb-instructors.cb-leisure.workers.dev/"', `https://cb-instructors.cb-leisure.workers.dev${page.path}"`)
  }
  writeFileSync(dir + 'index.html', html.replace(slot, () => `<div id="root">${render(page)}</div>`))
}
rmSync('.ssr', { recursive: true, force: true })
