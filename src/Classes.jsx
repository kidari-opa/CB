import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { ArrowRight, CalendarDays, UserRound } from 'lucide-react'
import { membershipLink } from './pages'
import { defaultClassContent } from './classContent'
import useAssociationContent from './useAssociationContent'
import { Reveal } from './ui'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function Recruit({ content }) {
  const titleLines = content.recruitTitle.split('\n')
  return <div className="wrap recruit">
    <Reveal>
      <h1>{titleLines.map((line, index) => <span key={index}>{line}</span>)}</h1>
      {content.recruitParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      <a className="button gold" href={membershipLink}>{content.recruitButton} <ArrowRight size={20} /></a>
      <small>{content.recruitNote}</small>
    </Reveal>
    <Reveal delay={.12}>
      <h3>{content.audienceTitle}</h3>
      <ul>{content.audiences.map(audience => <li key={audience.title}><b>{audience.title}</b>{audience.text}</li>)}</ul>
    </Reveal>
  </div>
}

function MembershipGuide() {
  const { membership } = useAssociationContent()
  return <aside className="wrap membership-guide" aria-label={membership.label}>
    <div>
      <span>{membership.label}</span>
      <h2>{membership.headline}</h2>
    </div>
    <p><CalendarDays size={22} aria-hidden="true" />{membership.description}</p>
  </aside>
}

// 넓은 화면에서는 세로 스크롤로 카드가 가로로 흐르고, 그 외에는 손으로 넘깁니다.
export default function Classes() {
  const section = useRef(null)
  const track = useRef(null)
  const bar = useRef(null)
  const [travel, setTravel] = useState(0)
  const [current, setCurrent] = useState(0)
  const [content, setContent] = useState(defaultClassContent)
  const visibleItems = content.historyItems.filter(c => c.visible !== false)
  const months = [...visibleItems.map(c => [c.id, c.month]), ['next', '2027년']]

  useEffect(() => { fetch('/api/class-content').then(response => response.ok ? response.json() : null).then(value => { if (value?.recruitTitle) setContent({ ...defaultClassContent, ...value, historyItems: Array.isArray(value.historyItems) ? value.historyItems : defaultClassContent.historyItems }) }).catch(() => {}) }, [])

  useIsoLayoutEffect(() => {
    const wide = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    // 제목부터 월 버튼까지 한 화면에 들어갈 때만 고정합니다.
    const fits = () => {
      const rows = track.current.parentElement.parentElement.children
      const railMargin = Math.min(34, Math.max(18, innerHeight * .03))
      const contentHeight = [...rows].reduce((sum, el) => sum + el.offsetHeight, 0)
      return 96 + contentHeight + 2 * railMargin + 8 <= innerHeight
    }
    const measure = () => setTravel(wide.matches && fits() ? Math.max(0, track.current.scrollWidth - track.current.parentElement.clientWidth) : 0)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track.current.parentElement)
    wide.addEventListener('change', measure)
    addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => { observer.disconnect(); wide.removeEventListener('change', measure); removeEventListener('resize', measure) }
  }, [content])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, value => -value * travel)
  const mark = value => setCurrent(Math.round(Math.min(1, Math.max(0, value)) * (months.length - 1)))
  useMotionValueEvent(scrollYProgress, 'change', value => { if (travel) mark(value) })

  // 좁은 화면에서는 지금 보는 달의 버튼이 보이도록 월 표시줄도 함께 넘깁니다.
  useEffect(() => {
    const button = bar.current.children[current]
    if (!button) return
    bar.current.scrollTo({ left: button.offsetLeft - bar.current.offsetLeft - (bar.current.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' })
  }, [current])

  function go(index) {
    const ratio = index / Math.max(1, months.length - 1)
    if (travel) window.scrollTo({ top: section.current.getBoundingClientRect().top + scrollY + ratio * travel, behavior: 'smooth' })
    else {
      const box = track.current.parentElement
      box.scrollTo({ left: ratio * (box.scrollWidth - box.clientWidth), behavior: 'smooth' })
    }
  }

  return <section id="classes" className="classes">
    <Recruit content={content} />
    <MembershipGuide />
    <div ref={section} style={travel ? { height: `calc(100svh + ${travel}px)` } : undefined}>
      <div className={travel ? 'pin' : 'free'}>
        <div className="wrap classes-head">
          <h3>{content.historyTitle}</h3>
          <p>{content.historyIntro}</p>
        </div>
        <div className="rail" tabIndex={travel ? undefined : 0} role="group" aria-label="2026년 정기클래스 목록"
          onScroll={e => { const el = e.currentTarget; if (!travel) mark(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) }}>
          <motion.ol ref={track} style={{ x }}>
            {visibleItems.map(c => <li key={c.id} className={c.rest ? 'class-card rest' : 'class-card'}>
              <img src={c.photo || `/photos/class-${c.id}.webp`} alt="" loading="lazy" onError={event => { event.currentTarget.src = '/photos/class-3.webp' }} />
              <div className="class-text">
                <strong>{c.month}</strong>
                <h4>{c.title}</h4>
                <p>{c.text.replaceAll('·', '\u2060·')}</p>
                {(c.date || c.teacher || c.role) && <ul>
                  {c.date && <li><CalendarDays size={18} aria-hidden="true" />{c.date}</li>}
                  {(c.teacher || c.role) && <li><UserRound size={18} aria-hidden="true" /><span>{c.teacher} <small>{c.role}</small></span></li>}
                </ul>}
              </div>
            </li>)}
            <li className="class-card next">
              <strong>2027년</strong>
              <h4>{content.nextTitle}</h4>
              <p>{content.nextText}</p>
              <a className="button dark" href={membershipLink}>{content.nextButton} <ArrowRight size={20} /></a>
            </li>
          </motion.ol>
        </div>
        <div className="wrap months" ref={bar} role="group" aria-label="월별로 이동">
          {months.map(([id, name], i) => <button key={id} type="button" aria-current={i === current || undefined} onClick={() => go(i)}>{name}</button>)}
        </div>
      </div>
    </div>
  </section>
}
