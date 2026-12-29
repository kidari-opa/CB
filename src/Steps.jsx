import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ClipboardPenLine, PhoneCall, UserRoundSearch } from 'lucide-react'
import { inquiryLink } from './pages'
import { C } from './colors'
import { Reveal } from './ui'

const steps = [
  [UserRoundSearch, '강사 선택', '강사 소개에서 희망 강사를 고르세요. 정하기 어렵다면 협회 추천을 선택하셔도 됩니다.', C.white],
  [ClipboardPenLine, '문의 남기기', '문의하기에 기관명과 연락처, 원하는 수업 내용을 남겨주세요.', C.orange],
  [PhoneCall, '확인 후 직접 연락', '협회 담당자 또는 해당 강사가 내용을 확인하고 직접 연락드립니다.', C.brown],
]

function Step({ step: [Icon, title, text, color], index, progress }) {
  const line = useTransform(progress, [index / 3, (index + 1) / 3], [0, 1])
  return <li>
    <div className="step-arch">
      <svg viewBox="0 0 400 220" fill="none" aria-hidden="true">
        <path d="M20 220A180 180 0 0 1 380 220" stroke={C.ink} strokeOpacity=".12" strokeWidth="36" />
        <motion.path d="M20 220A180 180 0 0 1 380 220" stroke={color} strokeWidth="36" style={{ pathLength: line }} />
      </svg>
      <Icon size={62} strokeWidth={1.5} aria-hidden="true" />
    </div>
    <h3>{index + 1}. {title}</h3>
    <p>{text}</p>
  </li>
}

export default function Steps() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start .85', 'end .75'] })
  return <section id="steps" className="steps">
    <div className="wrap">
      <Reveal className="section-head"><h2>매칭 절차</h2><p>문의를 남기면 협회가 수업 구성과 일정까지 함께 조율합니다.</p></Reveal>
      <ol ref={ref}>{steps.map((step, i) => <Step key={i} step={step} index={i} progress={scrollYProgress} />)}</ol>
      <a className="button dark" href={inquiryLink()}>문의하기 <ArrowRight size={20} /></a>
    </div>
  </section>
}
