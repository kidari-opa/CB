import { useEffect, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { mergeFields } from './catalog'
import { defaultHomeFields, filterHomeFields } from './homeFields'
import { defaultHomeContent } from './homeContent'
import { useStill } from './ui'

function Arch({ field, index, scrollY, browse }) {
  const y = useTransform(scrollY, [0, 900], [0, -40 - index * 46])
  return <motion.li style={{ y, '--i': index }}>
    <a href="#instructors" onClick={() => browse(field.name)} aria-label={`${field.name} 강사 보기`}>
      <span className="arch"><img src={field.photo} alt="" style={{ objectPosition: `${field.focus} 0` }} /></span>
      <span className="plinth"><b>{field.name}<ArrowUpRight size={20} aria-hidden="true" /></b><small>{field.programs.map(p => <span key={p}>{p}</span>)}</small></span>
    </a>
  </motion.li>
}

export default function Hero({ browse }) {
  const still = useStill()
  const [people, setPeople] = useState([]), [homeFields, setHomeFields] = useState(defaultHomeFields), [homeContent, setHomeContent] = useState(defaultHomeContent)
  useEffect(() => { Promise.all([fetch('/api/instructors'), fetch('/api/home-fields'), fetch('/api/home-content')]).then(async ([instructorsResponse, fieldsResponse, contentResponse]) => { const peopleValue = instructorsResponse.ok ? await instructorsResponse.json() : []; const fieldsValue = fieldsResponse.ok ? await fieldsResponse.json() : null; if (Array.isArray(peopleValue)) setPeople(peopleValue); const visibleFields = filterHomeFields(fieldsValue); if (visibleFields.length) setHomeFields(visibleFields); if (contentResponse.ok) contentResponse.json().then(value => setHomeContent({ ...defaultHomeContent, ...value })) }).catch(() => {}) }, [])
  const allFields = homeFields.length ? homeFields : mergeFields(people)
  const { scrollY } = useScroll()
  const scale = useTransform(scrollY, [0, 900], [1, .88])
  const copyY = useTransform(scrollY, [0, 600], [0, -70])
  const copyOpacity = useTransform(scrollY, [120, 520], [1, 0])
  return <section id="home" className="hero" aria-label="강사 매칭 서비스">
    <motion.div className="hero-frame" style={still ? undefined : { scale }}>
      <svg className="hero-arcs" viewBox="0 0 1400 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true" fill="none">
        <g stroke="#C9930F" strokeWidth="74" opacity=".5"><circle cx="330" cy="900" r="560" /><circle cx="330" cy="900" r="410" /></g>
        <g stroke="#EDC25A" strokeWidth="74" opacity=".6"><circle cx="1090" cy="900" r="700" /><circle cx="1090" cy="900" r="550" /></g>
      </svg>
      <motion.div className="hero-copy" style={still ? undefined : { y: copyY, opacity: copyOpacity }}>
        <h1><span>{homeContent.heroLead}</span><span><em style={{ color: '#8A2A0B', fontStyle: 'normal' }}>{homeContent.heroBrand}</em>{homeContent.heroTail}</span></h1>
        <p>{homeContent.heroDescription}</p>
        <div className="actions">
          <a className="button dark" href="#instructors" onClick={() => browse('')}>강사 프로필 <ArrowRight size={20} /></a>
          <a className="button light" href="#contact">문의하기</a>
        </div>
      </motion.div>
      <ul className="arcade" aria-label="매칭 분야">
        {allFields.map((field, i) => <Arch key={field.name} field={field} index={i} scrollY={scrollY} browse={browse} />)}
      </ul>
    </motion.div>
  </section>
}
