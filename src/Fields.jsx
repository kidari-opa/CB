import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Plus } from 'lucide-react'
import { fields } from './catalog'
import { C, Scene, sceneColor } from './art'
import { Reveal } from './ui'

const color = name => sceneColor[name] === C.white ? '#F3B98A' : sceneColor[name]

export default function Fields({ browse }) {
  const [active, setActive] = useState(0)
  const field = fields[active]
  return <section id="fields" className="fields wrap">
    <Reveal className="section-head">
      <h2>매칭 분야</h2>
      <p>어르신, 장애인, 아동, 청소년에 맞춘 다섯 분야의 수업을 연결합니다.</p>
    </Reveal>
    <div className="fields-grid">
      <ul>
        {fields.map((f, i) => <li key={f.name} className={i === active ? 'open' : undefined}>
          <h3><button type="button" aria-expanded={i === active} aria-controls={'field-' + i} onClick={() => setActive(i)}>{f.name}<Plus size={26} aria-hidden="true" /></button></h3>
          <div className="fold" id={'field-' + i} inert={i !== active}><div>
            <span className="arch inline-arch" style={{ background: color(f.name) }}><Scene field={f.name} /></span>
            <p>{f.text}</p>
            <ul className="tags" aria-label="프로그램 예">{f.programs.map(p => <li key={p}>{p}</li>)}</ul>
            <a className="text-link" href="#instructors" onClick={() => browse(f.name)}>이 분야 강사 보기 <ArrowRight size={18} /></a>
          </div></div>
        </li>)}
      </ul>
      <div className="stage" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span key={field.name} className="arch" style={{ background: color(field.name) }}
            initial={{ clipPath: 'inset(100% 0% 0% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: .99 }}
            transition={{ duration: .65, ease: [.2, .8, .2, 1] }}>
            <motion.span initial={{ y: 90 }} animate={{ y: 0 }} transition={{ duration: .75, ease: [.2, .8, .2, 1] }}><Scene field={field.name} /></motion.span>
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  </section>
}
