import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { CalendarDays, UserRound } from 'lucide-react'
import { classes } from './catalog'
import { ClassArt } from './art'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// 넓은 화면에서는 세로 스크롤로 카드가 가로로 흐르고, 그 외에는 손으로 넘깁니다.
export default function Classes() {
  const section = useRef(null)
  const track = useRef(null)
  const [travel, setTravel] = useState(0)
  const [current, setCurrent] = useState(0)

  useIsoLayoutEffect(() => {
    const wide = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')
    // 제목부터 월 버튼까지 한 화면에 들어갈 때만 고정합니다.
    const fits = () => [...track.current.parentElement.parentElement.children].reduce((sum, el) => sum + el.offsetHeight, 84 + 2 * 18 + 8) <= innerHeight
    const measure = () => setTravel(wide.matches && fits() ? Math.max(0, track.current.scrollWidth - track.current.parentElement.clientWidth) : 0)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track.current.parentElement)
    wide.addEventListener('change', measure)
    addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => { observer.disconnect(); wide.removeEventListener('change', measure); removeEventListener('resize', measure) }
  }, [])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, value => -value * travel)
  const mark = value => setCurrent(Math.round(Math.min(1, Math.max(0, value)) * (classes.length - 1)))
  useMotionValueEvent(scrollYProgress, 'change', value => { if (travel) mark(value) })

  function go(index) {
    const ratio = index / (classes.length - 1)
    if (travel) window.scrollTo({ top: section.current.offsetTop + ratio * travel, behavior: 'smooth' })
    else {
      const box = track.current.parentElement
      box.scrollTo({ left: ratio * (box.scrollWidth - box.clientWidth), behavior: 'smooth' })
    }
  }

  return <section id="classes" className="classes" ref={section} style={travel ? { height: `calc(100svh + ${travel}px)` } : undefined}>
    <div className={travel ? 'pin' : 'free'}>
      <div className="wrap classes-head">
        <h2>2026년 정기클래스</h2>
        <p>충북시민사회지원센터 2층에서 강사와 회원이 함께 배운 수업입니다.</p>
      </div>
      <div className="rail" tabIndex={travel ? undefined : 0} role="group" aria-label="정기클래스 목록"
        onScroll={e => { const el = e.currentTarget; if (!travel) mark(el.scrollLeft / (el.scrollWidth - el.clientWidth)) }}>
        <motion.ol ref={track} style={{ x }}>
          {classes.map(c => <li key={c.id} className={c.rest ? 'class-card rest' : 'class-card'}>
            <div className="class-top" style={{ background: c.color }}><ClassArt id={c.id} /></div>
            <div className="class-text">
              <strong>{c.month}</strong>
              <h3>{c.title}</h3>
              <p>{c.text.replaceAll('·', '\u2060·')}</p>
              {!c.rest && <ul>
                <li><CalendarDays size={18} aria-hidden="true" />{c.date}</li>
                <li><UserRound size={18} aria-hidden="true" /><span>{c.teacher} <small>{c.role}</small></span></li>
              </ul>}
            </div>
          </li>)}
        </motion.ol>
      </div>
      <div className="wrap months" role="group" aria-label="월별로 이동">
        {classes.map((c, i) => <button key={c.id} type="button" aria-current={i === current || undefined} onClick={() => go(i)}>{c.month}</button>)}
      </div>
    </div>
  </section>
}
