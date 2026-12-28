import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import Header, { nav } from './Header'
import Hero from './Hero'
import About from './About'
import Classes from './Classes'
import Fields from './Fields'
import Directory from './Directory'
import Steps from './Steps'
import Faq from './Faq'
import Contact from './Contact'
import { Brand } from './ui'
import Admin from './Admin'

export default function App() {
  if (typeof location !== 'undefined' && location.pathname === '/admin') return <Admin />
  const [field, setField] = useState('')
  const [person, setPerson] = useState('')
  const [kind, setKind] = useState('matching')
  const [request, setRequest] = useState(0)
  const ask = (kind, id = '') => { setKind(kind); setPerson(id); setRequest(n => n + 1) }

  // 정기클래스 구간의 높이가 정해진 뒤에 주소의 위치(#contact 등)로 맞춥니다.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (!id) return
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }), 250)
    return () => clearTimeout(timer)
  }, [])

  return <MotionConfig reducedMotion="user">
    <a className="skip" href="#instructors">강사 프로필로 바로가기</a>
    <Header />
    <main>
      <div className="curtain"><Hero browse={setField} /><About /></div>
      <Classes join={() => ask('member')} />
      <Fields browse={setField} />
      <Directory field={field} setField={setField} choose={id => ask('matching', id)} />
      <Steps />
      <Faq />
      <Contact kind={kind} setKind={setKind} person={person} setPerson={setPerson} request={request} />
    </main>
    <footer>
      <div className="wrap">
        <div><Brand /><p>충북 지역 사회복지시설과 기관을 위한 전문 강사 매칭</p></div>
        <nav aria-label="바닥글 메뉴">{nav.map(([id, title]) => <a key={id} href={'#' + id}>{title}</a>)}<a href="#contact">문의하기</a></nav>
        <div className="legal"><a href="/privacy.html"><b>개인정보처리방침</b></a><small>© 2026 충북여가문화협회</small><a className="admin-link" href="/admin">관리자</a></div>
        <a className="icon-button top" href="#home" aria-label="맨 위로"><ArrowUp size={22} /></a>
      </div>
    </footer>
  </MotionConfig>
}
