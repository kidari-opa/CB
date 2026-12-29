import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Plus } from 'lucide-react'
import useHomeFields from './useHomeFields'
import useAssociationContent from './useAssociationContent'
import { Reveal } from './ui'

function MatchingGuide() {
  const { purpose, fields, audience } = useAssociationContent()
  return <>
    <p className="matching-purpose">{purpose}</p>
    <dl className="matching-guide">
      <div>
        <dt>{fields.label}</dt>
        <dd><strong>{fields.headline}</strong>{fields.description}</dd>
      </div>
      <div>
        <dt>{audience.label}</dt>
        <dd><strong>{audience.headline}</strong>{audience.description}</dd>
      </div>
    </dl>
  </>
}

export default function Fields({ browse }) {
  const [active, setActive] = useState(0)
  const allFields = useHomeFields()
  const field = allFields[active] || allFields[0]
  return <section id="fields" className="fields wrap">
    <Reveal className="section-head">
      <div className="fields-heading">
        <h1>강사 매칭</h1>
        <nav aria-label="강사 매칭 바로가기">
          <a className="text-link" href="#instructors">강사 프로필 <ArrowRight size={18} /></a>
          <a className="text-link" href="#steps">매칭 절차 <ArrowRight size={18} /></a>
        </nav>
      </div>
      <MatchingGuide />
    </Reveal>
    <div className="fields-grid">
      <ul>
        {allFields.map((f, i) => <li key={f.name} className={i === active ? 'open' : undefined}>
          <h3><button type="button" aria-expanded={i === active} aria-controls={'field-' + i} onClick={() => setActive(i)}>{f.name}<Plus size={26} aria-hidden="true" /></button></h3>
          <div className="fold" id={'field-' + i} inert={i !== active}><div>
            <span className="arch inline-arch"><img src={f.photo} alt="" loading="lazy" /></span>
            <p>{f.text}</p>
            <ul className="tags" aria-label="프로그램 예">{f.programs.map(p => <li key={p}>{p}</li>)}</ul>
            <a className="text-link" href="#instructors" onClick={() => browse(f.name)}>이 분야 강사 보기 <ArrowRight size={18} /></a>
          </div></div>
        </li>)}
      </ul>
      <div className="stage" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span key={field.name} className="arch"
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: .99 }}
            transition={{ duration: .65, ease: [.2, .8, .2, 1] }}>
            <motion.img src={field.photo} alt="" initial={{ scale: 1.18 }} animate={{ scale: 1 }} transition={{ duration: .9, ease: [.2, .8, .2, 1] }} />
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  </section>
}
