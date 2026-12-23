import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'

export function Reveal({ as = 'div', delay = 0, y = 28, children, ...props }) {
  const Tag = motion[as]
  return <Tag initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    transition={{ duration: .7, delay, ease: [.2, .7, .2, 1] }} {...props}>{children}</Tag>
}

// 미리 만들어 둔 HTML과 첫 화면이 같도록, 동작 줄이기 설정은 화면이 연결된 뒤에 반영합니다.
export function useStill() {
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return ready && reduced
}

export function Brand() {
  return <a className="brand" href="#home"><img src="/association-logo.png?v=2" width="34" height="34" alt="" />충북여가문화협회</a>
}

// 열려 있는 동안 배경 스크롤과 포커스를 막고, Esc와 바깥 클릭으로 닫습니다.
export function Modal({ label, className, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={ref} aria-label={label} className={className} onCancel={onClose}
    onClick={event => { if (event.target === ref.current) onClose() }}>
    <div className="modal-body">
      <button type="button" className="icon-button close" aria-label="닫기" onClick={onClose}><X size={24} /></button>
      {children}
    </div>
  </dialog>
}
