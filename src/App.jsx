import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import Header, { Navigation } from './Header'
import Hero from './Hero'
import About from './About'
import Classes from './Classes'
import Fields from './Fields'
import Directory from './Directory'
import Steps from './Steps'
import Faq from './Faq'
import Contact from './Contact'
import { Brand } from './ui'
import { inquiryLink } from './pages'

// 이전 섹션의 사진·강사 목록을 받은 뒤에도 공유 링크가 가리킨 위치를 유지합니다.
// 사용자가 직접 이동하거나 뒤로 돌아온 경우에는 브라우저의 위치 복원을 따릅니다.
function useInitialAnchor(page) {
  useEffect(() => {
    const id = location.hash.slice(1)
    if (!page.sections.includes(id)) return
    const target = document.getElementById(id)
    if (!target?.previousElementSibling || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return
    const observer = new ResizeObserver(() => target.scrollIntoView({ behavior: 'instant' }))
    for (let el = target.previousElementSibling; el; el = el.previousElementSibling) observer.observe(el)
    const controller = new AbortController()
    const stop = () => {
      controller.abort()
      observer.disconnect()
    }
    for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'hashchange', 'pagehide']) {
      window.addEventListener(event, stop, { passive: true, signal: controller.signal })
    }
    return stop
  }, [page])
}

function Matching() {
  const [field, setField] = useState('')
  useEffect(() => {
    setField(new URLSearchParams(location.search).get('field') || '')
  }, [])

  function browse(value) {
    setField(value)
    const url = new URL(location.href)
    if (value) url.searchParams.set('field', value)
    else url.searchParams.delete('field')
    history.replaceState(history.state, '', url)
  }

  return <>
    <Fields browse={browse} />
    <Directory field={field} setField={browse} />
    <Steps />
  </>
}

function Support() {
  return <><Faq /><Contact /></>
}

const content = { home: Hero, about: About, classes: Classes, matching: Matching, contact: Support }

export default function App({ page }) {
  useInitialAnchor(page)
  const Content = content[page.id]
  const contactHref = page.id === 'contact' ? '#contact' : inquiryLink()
  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#main">본문 바로가기</a>
    <Header page={page} contactHref={contactHref} />
    <main id="main" tabIndex={-1}>
      <Content />
    </main>
    <footer>
      <div className="wrap">
        <div><Brand /><p>충북 지역 사회복지시설과 기관을 위한 전문 강사 매칭</p></div>
        <nav aria-label="바닥글 메뉴"><Navigation page={page} /><a href={contactHref}>문의하기</a></nav>
        <div className="legal"><a href="/privacy.html"><b>개인정보처리방침</b></a><small>© 2026 충북여가문화협회</small><a className="admin-link" href="/admin">관리자</a></div>
        <a className="icon-button top" href="#main" aria-label="맨 위로"><ArrowUp size={22} /></a>
      </div>
    </footer>
  </MotionConfig>
}
