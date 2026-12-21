import { useState } from 'react'
import { motion } from 'motion/react'
import {
  Search, X, ArrowUpRight, PartyPopper, Palette, Music2, Smile, Dumbbell, LayoutGrid,
  ChevronDown, ArrowRight, Bookmark, UsersRound, BookOpen, RotateCcw, Info,
} from 'lucide-react'
import { categories, instructors, sampleProfiles } from './catalog'
import Dialog from './Dialog'

const filters = ['전체', ...categories]
const icons = [LayoutGrid, PartyPopper, Music2, Dumbbell, Palette, Smile]
const normalize = str => str.replace(/[\s·,./]/g, '').toLowerCase()

function Profile({ person, onDismiss, select }) {
  return <Dialog kind="profile" label={person.name + ' 강사 소개'} onDismiss={onDismiss}>
    <div className="bio">
      <img src={person.photo} alt={person.name + ' 강사 프로필'} />
      <div>
        <span className="topic">{person.category}</span>
        <h3>{person.name} <small>강사</small></h3>
        <p>{person.title}</p>
      </div>
    </div>
    <p>{person.description}</p>
    <h4><UsersRound size={18} /> 참여 대상</h4>
    <div className="audiences">{person.audience.join(' · ')}</div>
    <h4><BookOpen size={18} /> 주요 프로그램</h4>
    <ul>{person.programs.map(program => <li key={program}>{program}</li>)}</ul>
    {sampleProfiles && <p className="caption">예시 프로필입니다. 문의 시 비슷한 수업을 요청할 수 있습니다.</p>}
    <a className="pill full" href="#contact" onClick={() => { select(person.id); onDismiss() }}>
      이 강사로 문의하기 <ArrowRight size={20} />
    </a>
  </Dialog>
}

export const defaultFilter = { topic: '전체', query: '', onlySaved: false }

export default function Directory({ filter, setFilter, select }) {
  const [order, setOrder] = useState('기본순')
  const [saved, setSaved] = useState([])
  const [detail, setDetail] = useState(null)
  const { topic, query, onlySaved } = filter
  const update = changes => setFilter(prev => ({ ...prev, ...changes }))
  const words = query.trim().split(/\s+/).map(normalize)

  const people = instructors.filter(p => {
    if (topic !== '전체' && topic !== p.category) return false
    if (onlySaved && !saved.includes(p.id)) return false
    const text = normalize([p.name + ' 강사', p.category, p.title, p.description, ...p.audience, ...p.programs].join(' '))
    return words.every(word => text.includes(word))
  })
  if (order === '가나다순') people.sort((a, b) => a.name.localeCompare(b.name, 'ko'))

  return <section id="instructors" className="wrap directory">
    <div className="directory-head">
      <h2>강사 찾기</h2>
      <div className="search" role="search" onClick={e => e.currentTarget.querySelector("input").focus()}>
        <input type="search" placeholder="강사명, 프로그램 검색" aria-label="강사명, 프로그램, 대상 검색"
          maxLength={60} value={query} onChange={e => update({ query: e.target.value })} />
        {query && <button aria-label="검색어 지우기" onClick={() => update({ query: '' })}><X size={18}/></button>}
        <Search size={24} />
      </div>
    </div>
    <div className="filter-row">
      <div className="filters" role="group" aria-label="강의 분야">
        {filters.map((name, i) => {
          const Icon = icons[i]
          return <button key={name} aria-pressed={topic === name} onClick={() => update({ topic: name })}>
            <Icon size={19} /> {name}
          </button>
        })}
      </div>
      <div className="extras">
        <button className="saved" aria-pressed={onlySaved} onClick={() => update({ onlySaved: !onlySaved })}>
          <Bookmark size={17} fill={onlySaved ? 'currentColor' : 'none'}/> 관심 강사{saved.length > 0 && ' ' + saved.length}
        </button>
        <label className="sort">
          <select aria-label="강사 정렬" value={order} onChange={e => setOrder(e.target.value)}>
            <option>기본순</option><option>가나다순</option>
          </select>
          <ChevronDown size={17} />
        </label>
      </div>
    </div>
    <p className="sr-only" role="status">검색 결과 {people.length}명</p>
    <div className="grid">
      {people.map(p => (
        <motion.article key={p.id} layout="position" initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '100px' }}
          transition={{ duration: .36 }}>
          <button className="profile-card" onClick={() => setDetail(p)} aria-label={p.name + ' 강사 프로필 보기'} aria-haspopup="dialog">
            <span className="portrait"><img src={p.photo} alt="" loading="lazy" width="378" height="506" /></span>
            <span className="topic">{p.category}</span>
            <span className="name">{p.name} <small>강사</small> <ArrowUpRight size={23} /></span>
            <span className="class-title">{p.title}</span>
          </button>
          <button className="save" aria-label={p.name + ' 관심 강사'} aria-pressed={saved.includes(p.id)}
            onClick={() => setSaved(s => s.includes(p.id) ? s.filter(id => id !== p.id) : [...s, p.id])}>
            <Bookmark size={20} strokeWidth={1.8} fill={saved.includes(p.id) ? 'currentColor' : 'none'} />
          </button>
        </motion.article>
      ))}
    </div>
    {people.length === 0 ? <div className="empty">
      <p>{onlySaved && !saved.length ? '프로필의 북마크를 눌러 관심 강사를 모아 보세요.' : '조건에 맞는 강사가 없습니다. 다른 분야나 검색어로 찾아보세요.'}</p>
      <button onClick={() => setFilter(defaultFilter)}><RotateCcw size={16} /> 전체 강사 보기</button>
    </div> : <div className="caption">
      {sampleProfiles && <span><Info size={15} /> 강사 사진과 소개는 예시입니다. 실제 배정은 상담을 통해 안내합니다.</span>}
      {onlySaved && <span>관심 강사는 이 페이지를 열어 둔 동안 유지됩니다.</span>}
    </div>}
    {detail && <Profile person={detail} onDismiss={() => setDetail(null)} select={select} />}
  </section>
}
