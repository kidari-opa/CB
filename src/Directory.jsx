import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ChevronDown, Search } from 'lucide-react'
import { audiences, instructors, sampleProfiles } from './catalog'
import { inquiryLink } from './pages'
import { Modal, Reveal } from './ui'

const categoriesOf = person => person.categories?.length ? person.categories : person.category ? [person.category] : []
const removedProfileFields = new Set(['우리가락 배우기(민요)', '우리가락 배우기'])
const filterInstructorFields = people => people.map(person => {
  const categories = categoriesOf(person).filter(category => !removedProfileFields.has(category))
  return { ...person, categories, category: categories[0] || '' }
})

function Profile({ person, onClose }) {
  return <Modal label={`${person.name} 강사 프로필`} className="profile" onClose={onClose}>
    <div className="profile-art"><img src={person.photo} alt={person.name + ' 강사' + (sampleProfiles ? ' 예시 사진' : '')} /></div>
    <div className="profile-text">
      <span className="field">{categoriesOf(person).join(' · ')}</span>
      <h2>{person.name} <small>강사</small></h2>
      <p className="profile-title">{person.title}</p>
      <p>{person.description}</p>
      <h3>진행 프로그램</h3>
      <ul className="tags">{person.programs.map(p => <li key={p}>{p}</li>)}</ul>
      <h3>참여 대상</h3>
      <ul className="tags">{person.audience.map(audience => <li key={audience}>{audience}</li>)}</ul>
      {person.certifications?.length > 0 && <>
        <h3>자격증</h3>
        <ul className="profile-list">{person.certifications.map(item => <li key={item}>{item}</li>)}</ul>
      </>}
      {person.educationCareer?.length > 0 && <>
        <h3>학력·경력</h3>
        <ul className="profile-list">{person.educationCareer.map(item => <li key={item}>{item}</li>)}</ul>
      </>}
      <a className="button dark" href={inquiryLink(person.id)} onClick={onClose}>이 강사로 문의하기 <ArrowRight size={20} /></a>
    </div>
  </Modal>
}

export default function Directory({ field, setField }) {
  const [audience, setAudience] = useState('')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(null)
  const [people, setPeople] = useState(instructors)
  useEffect(() => { fetch('/api/instructors').then(response => response.ok ? response.json() : null).then(value => { if (Array.isArray(value)) setPeople(filterInstructorFields(value)) }).catch(() => {}) }, [])
  const availableCategories = useMemo(() => [...new Set(people.flatMap(categoriesOf))], [people])
  const chips = useRef(null)
  useEffect(() => {
    const bar = chips.current
    const active = bar.querySelector('[aria-pressed="true"]')
    if (active && bar.scrollWidth > bar.clientWidth) {
      bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2
    }
  }, [field, availableCategories])
  const count = name => people.filter(p => !name || categoriesOf(p).includes(name)).length
  const availableAudiences = useMemo(() => [...new Set([...audiences, ...people.flatMap(p => p.audience || [])])], [people])
  const list = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return people.filter(p => (!field || categoriesOf(p).includes(field)) && (!audience || p.audience.includes(audience))
      && words.every(word => [p.name, ...categoriesOf(p), p.title, p.description, ...p.programs].join(' ').toLowerCase().includes(word)))
  }, [people, field, audience, query])
  const reset = () => { setField(''); setAudience(''); setQuery('') }

  return <section id="instructors" className="directory">
    <div className="wrap">
      <Reveal className="section-head">
        <h2>강사 프로필</h2>
        <p>프로필을 눌러 수업 내용을 확인하고, 마음에 드는 강사로 바로 문의하세요.</p>
      </Reveal>
      <div className="filters">
        <div ref={chips} className="chips" role="group" aria-label="분야 선택">
          {['', ...availableCategories].map(name => <button type="button" key={name} aria-pressed={field === name} onClick={() => setField(name)}>
            {name || '전체'} <small>{count(name)}</small></button>)}
        </div>
        <div className="search-row">
          <label className="select"><span className="sr-only">참여 대상</span>
            <select id="filter-audience" value={audience} onChange={e => setAudience(e.target.value)}>
              <option value="">모든 대상</option>{availableAudiences.map(a => <option key={a}>{a}</option>)}
            </select><ChevronDown size={18} aria-hidden="true" /></label>
          <label className="search"><span className="sr-only">강사 검색</span><Search size={19} aria-hidden="false" />
            <input id="filter-query" type="search" placeholder="이름, 프로그램 검색" value={query} onChange={e => setQuery(e.target.value)} /></label>
        </div>
      </div>
      <p className="sr-only" role="status">강사 {list.length}명</p>
      {list.length ? <ul className="people">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map(p => <motion.li key={p.id} layout initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .94 }} transition={{ duration: .35 }}>
            <button type="button" aria-haspopup="dialog" onClick={() => setOpen(p)}>
              <span className="person-art"><img src={p.photo} alt="" width="378" height="506" loading="lazy" /></span>
              <span className="field">{categoriesOf(p).join(' · ')}</span>
              <strong>{p.name} <small>강사</small></strong>
              <span className="person-title">{p.title}</span>
            </button>
          </motion.li>)}
        </AnimatePresence>
      </ul> : <div className="empty"><p>조건에 맞는 강사가 없습니다.</p><button type="button" className="button outline" onClick={reset}>조건 초기화</button></div>}
    </div>
    {open && <Profile person={open} onClose={() => setOpen(null)} />}
  </section>
}
