import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { defaultHomeContent } from './homeContent'
import useHomeFields from './useHomeFields'
import { inquiryLink, profilesLink } from './pages'

function Arch({ field, index }) {
  return <li style={{ '--i': index }}>
    <a href={profilesLink(field.name)} aria-label={`${field.name} 강사 보기`}>
      <span className="arch"><img src={field.photo} alt="" style={{ objectPosition: `${field.focus} 0` }} /></span>
      <span className="plinth"><b>{field.name}<ArrowUpRight size={20} aria-hidden="true" /></b><small>{field.programs.map(p => <span key={p}>{p}</span>)}</small></span>
    </a>
  </li>
}

export default function Hero() {
  const fields = useHomeFields()
  const [homeContent, setHomeContent] = useState(defaultHomeContent)
  const [featuredIndex, setFeaturedIndex] = useState(0)
  const featuredField = fields[featuredIndex % Math.max(fields.length, 1)]
  useEffect(() => {
    if (fields.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => setFeaturedIndex(index => (index + 1) % fields.length), 3000)
    return () => window.clearInterval(timer)
  }, [fields.length])
  useEffect(() => {
    fetch('/api/home-content').then(r => r.ok ? r.json() : null).then(value => {
      if (value) setHomeContent({ ...defaultHomeContent, ...value })
    }).catch(() => {})
  }, [])

  return <section id="home" className="hero" aria-label="강사 매칭 서비스">
    <div className="hero-frame">
      <svg className="hero-arcs" viewBox="0 0 1400 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true" fill="none">
        <g stroke="#C9930F" strokeWidth="74" opacity=".5"><circle cx="330" cy="900" r="560" /><circle cx="330" cy="900" r="410" /></g>
        <g stroke="#EDC25A" strokeWidth="74" opacity=".6"><circle cx="1090" cy="900" r="700" /><circle cx="1090" cy="900" r="550" /></g>
      </svg>
      <div className="hero-copy">
        <h1><span>{homeContent.heroLead}</span><span><em>{homeContent.heroBrand}</em>{homeContent.heroTail}</span></h1>
        <p>{homeContent.heroDescription}</p>
        <div className="actions">
          <a className="button dark" href={profilesLink()}>강사 프로필 <ArrowRight size={20} /></a>
          <a className="button light" href={inquiryLink()}>문의하기</a>
        </div>
      </div>
      {featuredField && <a className="hero-feature" href={profilesLink(featuredField.name)} aria-label={`${featuredField.name} 분야 강사 보기`}>
        <span className="hero-feature-photo"><img key={featuredField.name} src={featuredField.photo} alt="" style={{ objectPosition: `${featuredField.focus} 0` }} /></span>
        <span className="hero-feature-copy" key={featuredField.name}>
          <small>여가문화 분야</small>
          <strong>{featuredField.name}<ArrowUpRight size={19} aria-hidden="true" /></strong>
          <span>{featuredField.text}</span>
        </span>
        <span className="hero-feature-progress" aria-hidden="true"><i style={{ width: `${((featuredIndex % fields.length) + 1) / fields.length * 100}%` }} /></span>
      </a>}
      <ul className="arcade" aria-label="매칭 분야">
        {fields.map((field, i) => <Arch key={field.name} field={field} index={i} />)}
      </ul>
    </div>
  </section>
}
