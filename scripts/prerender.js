// 검색 엔진과 첫 화면을 위해 본문을 빌드 시점에 HTML로 넣습니다.
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

const slot = '<div id="root"></div>'
await build({ logLevel: 'error', build: { ssr: 'src/entry-server.jsx', outDir: '.ssr', copyPublicDir: false, rolldownOptions: { input: 'src/entry-server.jsx' } } })
const { render } = await import('../.ssr/entry-server.js')
const page = readFileSync('dist/index.html', 'utf8')
if (!page.includes(slot)) throw new Error('Root element not found in dist/index.html')
writeFileSync('dist/index.html', page.replace(slot, () => `<div id="root">${render()}</div>`))
rmSync('.ssr', { recursive: true, force: true })
