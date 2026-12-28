import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu } from 'lucide-react'
import { Brand, Modal } from './ui'

export const nav = [
  ['about', '협회 소개'], ['classes', '정기클래스'], ['fields', '매칭 분야'],
  ['instructors', '강사 프로필'], ['steps', '매칭 절차'], ['faq', '자주 묻는 질문'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    const sections = ['home', ...nav.map(([id]) => id), 'contact'].map(id => document.getElementById(id))
    const update = () => setActive(sections.findLast(s => s.getBoundingClientRect().top < innerHeight * .4)?.id || '')
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [])

  return <header className="site-header">
    <div className="bar">
      <Brand />
      <nav aria-label="주요 메뉴">
        {nav.slice(0, 5).map(([id, title]) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{title}</a>)}
      </nav>
      <a className="button dark small" href="#contact">문의하기</a>
      <button type="button" className="icon-button" aria-label="전체 메뉴 열기" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={25} /></button>
    </div>
    {open && <Modal label="전체 메뉴" className="menu" onClose={() => setOpen(false)}>
      <nav aria-label="전체 메뉴">
        {[...nav, ['contact', '문의하기']].map(([id, title], i) =>
          <a key={id} href={'#' + id} style={{ '--i': i }} onClick={() => setOpen(false)}>{title}<ArrowUpRight /></a>)}
      </nav>
      <p>강사 선택이 어려우면 문의하기에서 ‘협회 추천’을 선택해 주세요.</p>
    </Modal>}
  </header>
}
