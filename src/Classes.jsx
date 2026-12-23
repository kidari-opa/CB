import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { ArrowRight, CalendarDays, UserRound } from 'lucide-react'
import { classes } from './catalog'
import { Reveal } from './ui'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const audiences = [
  ['사회복지 현장에서 강의하는 강사', '다른 강사의 프로그램과 진행법을 배워 내 수업에 활용합니다.'],
  ['사회복지 강사로 성장하고 싶은 분', '현장에서 활동하는 강사에게 직접 배우며 실력을 쌓습니다.'],
  ['정기클래스를 듣고 싶은 모든 분', '관심 있는 수업이 있다면 누구나 회원 등록을 문의할 수 있습니다.'],
]
const months = [...classes.map(c => [c.id, c.month]), ['next', '2027년']]

function Recruit({ join }) {
  return <div className="wrap recruit">
    <Reveal>
      <h2><span className="nowrap">2027년 정기클래스</span> <span className="nowrap">회원을 모집합니다</span></h2>
      <p>협회는 2026년에 건강체조, 치매예방 레크리에이션, 실버인지미술, 뮤직테라피 등 정기클래스를 일곱 번 열었습니다. 2027년에도 현장에서 바로 활용할 수 있는 프로그램으로 수업을 이어갑니다.</p>
      <p>회원으로 등록하면 저렴한 비용으로 수업을 듣고 강의 실력을 키울 수 있습니다. 사회복지 강사로 성장하고 싶은 분에게도 좋은 기회입니다.</p>
      <a className="button gold" href="#contact" onClick={join}>회원 등록 문의하기 <ArrowRight size={20} /></a>
      <small>2027년 일정과 회원비는 문의하시면 안내해 드립니다.</small>
    </Reveal>
    <Reveal delay={.12}>
      <h3>이런 분을 기다립니다</h3>
      <ul>{audiences.map(([title, text]) => <li key={title}><b>{title}</b>{text}</li>)}</ul>
    </Reveal>
  </div>
}

// 넓은 화면에서는 세로 스크롤로 카드가 가로로 흐르고, 그 외에는 손으로 넘깁니다.
export default function Classes({ join }) {
  const section = useRef(null)
  const track = useRef(null)
  const bar = useRef(null)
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
  const mark = value => setCurrent(Math.round(Math.min(1, Math.max(0, value)) * (months.length - 1)))
  useMotionValueEvent(scrollYProgress, 'change', value => { if (travel) mark(value) })

  // 좁은 화면에서는 지금 보는 달의 버튼이 보이도록 월 표시줄도 함께 넘깁니다.
  useEffect(() => {
    const button = bar.current.children[current]
    bar.current.scrollTo({ left: button.offsetLeft - bar.current.offsetLeft - (bar.current.clientWidth - button.offsetWidth) / 2, behavior: 'smooth' })
  }, [current])

  function go(index) {
    const ratio = index / (months.length - 1)
    if (travel) window.scrollTo({ top: section.current.getBoundingClientRect().top + scrollY + ratio * travel, behavior: 'smooth' })
    else {
      const box = track.current.parentElement
      box.scrollTo({ left: ratio * (box.scrollWidth - box.clientWidth), behavior: 'smooth' })
    }
  }

  return <section id="classes" className="classes">
    <Recruit join={join} />
    <div ref={section} style={travel ? { height: `calc(100svh + ${travel}px)` } : undefined}>
      <div className={travel ? 'pin' : 'free'}>
        <div className="wrap classes-head">
          <h3>2026년에는 이런 수업을 했습니다</h3>
          <p>2027년에도 풍요로운 수업으로 함께 하겠습니다. 정기클래스 회원으로 가입해 주세요. 감사합니다.</p>
        </div>
        <div className="rail" tabIndex={travel ? undefined : 0} role="group" aria-label="2026년 정기클래스 목록"
          onScroll={e => { const el = e.currentTarget; if (!travel) mark(el.scrollLeft / (el.scrollWidth - el.clientWidth)) }}>
          <motion.ol ref={track} style={{ x }}>
            {classes.map(c => <li key={c.id} className={c.rest ? 'class-card rest' : 'class-card'}>
              <img src={`/photos/class-${c.id}.webp`} alt="" loading="lazy" />
              <div className="class-text">
                <strong>{c.month}</strong>
                <h4>{c.title}</h4>
                <p>{c.text.replaceAll('·', '\u2060·')}</p>
                {!c.rest && <ul>
                  <li><CalendarDays size={18} aria-hidden="true" />{c.date}</li>
                  <li><UserRound size={18} aria-hidden="true" /><span>{c.teacher} <small>{c.role}</small></span></li>
                </ul>}
              </div>
            </li>)}
            <li className="class-card next">
              <strong>2027년</strong>
              <h4>다음 수업은 회원으로 함께하세요</h4>
              <p>정기클래스 회원 등록을 받고 있습니다. 궁금한 점은 문의하기에 남겨 주세요.</p>
              <a className="button dark" href="#contact" onClick={join}>회원 등록 문의 <ArrowRight size={20} /></a>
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
