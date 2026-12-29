import { useState } from 'react'
import { ArrowUpRight, Menu } from 'lucide-react'
import { Brand, Modal } from './ui'
import { pages } from './pages'

export function Navigation({ page, onClose }) {
  return pages.map(({ id, path, label }, i) =>
    <a key={id} href={page.id === id ? '#main' : path} aria-current={page.id === id ? 'page' : undefined}
      style={{ '--i': i }} onClick={onClose}>{label}{onClose && <ArrowUpRight />}</a>)
}

export default function Header({ page, contactHref }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return <header className="site-header">
    <div className="bar">
      <Brand />
      <nav aria-label="주요 메뉴"><Navigation page={page} /></nav>
      <a className="button dark small" href={contactHref}>문의하기</a>
      <button type="button" className="icon-button" aria-label="전체 메뉴 열기" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={25} /></button>
    </div>
    {open && <Modal label="전체 메뉴" className="menu" onClose={close}>
      <nav aria-label="전체 메뉴">
        <Navigation page={page} onClose={close} />
        <a href={contactHref} onClick={close}>문의하기<ArrowUpRight /></a>
      </nav>
      <p>강사 선택이 어려우면 문의하기에서 ‘협회 추천’을 선택해 주세요.</p>
    </Modal>}
  </header>
}
