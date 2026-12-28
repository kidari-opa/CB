import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Plus } from 'lucide-react'
import { mergeFields } from './catalog'
import { defaultHomeFields, filterHomeFields } from './homeFields'
import { Reveal } from './ui'

export default function Fields({ browse }) {
  const [active, setActive] = useState(0)
  const [people, setPeople] = useState([]), [homeFields, setHomeFields] = useState(defaultHomeFields)
  useEffect(() => { Promise.all([fetch('/api/instructors'), fetch('/api/home-fields')]).then(async ([instructorsResponse, fieldsResponse]) => { const peopleValue = instructorsResponse.ok ? await instructorsResponse.json() : []; const fieldsValue = fieldsResponse.ok ? await fieldsResponse.json() : null; if (Array.isArray(peopleValue)) setPeople(peopleValue); const visibleFields = filterHomeFields(fieldsValue); if (visibleFields.length) setHomeFields(visibleFields) }).catch(() => {}) }, [])
  const allFields = homeFields.length ? homeFields : mergeFields(people)
  const field = allFields[active] || allFields[0]
  return <section id="fields" className="fields wrap">
    <Reveal className="section-head">
      <h2>매칭 분야</h2>
      <p>어르신, 장애인, 아동, 청소년과 기관에 맞춘 분야별 수업을 연결합니다.</p>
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
