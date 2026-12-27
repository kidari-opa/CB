import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css'
import './style.css'
import { defaultPrivacyContent } from './privacyContent.js'

const root = document.querySelector('main')
const esc = value => String(value || '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
const render = content => {
  const sections = (content.sections || []).filter(item => item.visible !== false && item.title?.trim())
  root.innerHTML = `<h1>개인정보처리방침</h1><p>${esc(content.intro)}</p>${sections.map(item => `<section class="policy-section"><h2>${esc(item.title)}</h2>${String(item.body || '').split(/\n\s*\n|\n/).filter(Boolean).map(line => `<p>${esc(line)}</p>`).join('')}</section>`).join('')}`
}
render(defaultPrivacyContent)
fetch('/api/privacy-content', { cache: 'no-store' }).then(response => response.ok ? response.json() : null).then(value => { if (value?.sections) render(value) }).catch(() => {})
