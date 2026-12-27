import 'wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css'
import './style.css'
import { defaultPrivacyContent } from './privacyContent.js'

const root = document.querySelector('main')
const esc = value => String(value || '').replace(/[&<>\"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', "'": '&#39;' }[char]))
const tableInfo = {
  '1': ['구분', '항목', '목적'],
  '5': ['업체(국가)', '맡기는 일', '항목', '보유 기간'],
  '20': ['버전', '내용'],
}
const renderBody = item => {
  const lines = String(item.body || '').split(/\n/).map(line => line.trim()).filter(Boolean)
  const headers = tableInfo[item.id]
  if (!headers) return lines.map(line => `<p>${esc(line)}</p>`).join('')
  const rows = lines.filter(line => line.split('|').length === headers.length)
  const notes = lines.filter(line => line.split('|').length !== headers.length)
  const table = rows.length ? `<div class="table"><table><thead><tr>${headers.map(header => `<th>${esc(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(line => `<tr>${line.split('|').map(cell => `<td>${esc(cell.trim())}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''
  return table + notes.map(line => `<p>${esc(line)}</p>`).join('')
}
const render = content => {
  const sections = (content.sections || []).filter(item => item.visible !== false && item.title?.trim())
  root.innerHTML = `<h1>개인정보처리방침</h1><p>${esc(content.intro)}</p>${sections.map(item => `<section class="policy-section"><h2>${esc(item.title)}</h2>${renderBody(item)}</section>`).join('')}`
}
render(defaultPrivacyContent)
fetch('/api/privacy-content', { cache: 'no-store' }).then(response => response.ok ? response.json() : null).then(value => { if (value?.sections) render(value) }).catch(() => {})
