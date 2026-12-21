import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Menu } from 'lucide-react'
import Dialog from './Dialog'

const nav = [
  ['about', '협회 소개'], ['instructors', '강사 찾기'], ['steps', '매칭 절차'],
  ['faq', '자주 묻는 질문'],
]
export function Brand() {
  return <a className="brand" href="#home"><img src="/association-logo.png?v=2" width="44" height="44" alt="" />충북여가문화협회</a>
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    const sections = [...document.querySelectorAll('main section[id]')]
    function currentSection() {
      setActive(sections.findLast(s => s.getBoundingClientRect().top < 140)?.id)
    }
    currentSection()
    window.addEventListener('scroll', currentSection, { passive: true })
    return () => window.removeEventListener('scroll', currentSection)
  }, [])

  return <header>
    <div className="wrap header-row">
      <Brand />
      <nav aria-label="주요 메뉴">
        {nav.map(([id, title]) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>{title}</a>)}
      </nav>
      <div className="right-tools">
        <a href="#contact" className="pill head-cta">문의하기 <ArrowUpRight size={18}/></a>
        <button className="menu" aria-label="전체 메뉴 열기" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <Menu size={30} strokeWidth={1.85} />
        </button>
      </div>
    </div>
    {open && <Dialog kind="drawer" label="전체 메뉴" onDismiss={() => setOpen(false)}>
      <div onClick={() => setOpen(false)}><Brand /></div>
      <nav aria-label="전체 메뉴">
        {[...nav, ['contact', '문의하기']].map(([id, title], index) =>
          <a key={id} href={'#' + id} onClick={() => setOpen(false)}>
            <small>0{index + 1}</small>{title}<ArrowUpRight />
          </a>)}
      </nav>
    </Dialog>}
  </header>
}

const slides = [
  { image: 'flowers', alt: '어르신과 강사가 함께하는 꽃꽂이 수업',
    lines: ['우리 기관에 꼭 맞는', '전문 강사를 만나보세요'],
    text: ['충북여가문화협회가 복지시설과 학교, 지역 기관에', '여가·문화·건강 분야의 전문 강사를 연결합니다.'] },
  { image: 'music', alt: '기타 반주에 맞춰 함께 노래하는 음악 교실',
    lines: ['추억의 노래로', '마음을 잇는 음악 교실'],
    text: ['익숙한 가요부터 악기 연주와 실버합창까지,', '함께 노래하는 즐거움을 나눠 보세요.'], category: '음악·합창' },
  { image: 'exercise', alt: '의자에 앉아 스트레칭을 배우는 어르신들',
    lines: ['가벼운 움직임으로', '활력을 더하는 건강 체조'],
    text: ['의자 체조부터 일상 속 스트레칭까지,', '참여자의 활동 범위에 맞는 수업을 찾아보세요.'], category: '건강·체조' },
]

function Shine() {
  return <svg className="shine" width="64" height="58" viewBox="0 0 64 58" fill="#FFCA54" aria-hidden="true">
    <path d="M5 30C4 20 5 9 8 4C10 0 16 1 16 6C16 10 11 26 9 31C8 33 5 33 5 30Z"/>
    <path d="M21 34C25 25 35 12 41 9C47 5 51 12 47 16L25 37C21 41 19 38 21 34Z"/>
    <path d="M29 48C36 44 53 39 59 40C64 41 63 48 59 49L31 53C27 54 25 51 29 48Z"/>
  </svg>
}

export function Hero({ browse }) {
  const [slide, setSlide] = useState(0)
  const [playing, setPlaying] = useState(false)
  const current = slides[slide]
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const start = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '15%'])

  function change(step) {
    setSlide(i => (i + step + slides.length) % slides.length)
  }
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      if (!document.hidden && ref.current.getBoundingClientRect().bottom > 120) change(1)
    }, 8000)
    return () => clearInterval(timer)
  }, [playing, slide])

  return <section aria-label="강사 매칭 서비스 소개" aria-roledescription="슬라이드" className="hero" ref={ref}
    onTouchStart={e => { start.current = e.touches[0] }}
    onTouchEnd={e => {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.clientX
      const dy = e.changedTouches[0].clientY - start.current.clientY
      if (Math.abs(dx) > Math.max(55, 2 * Math.abs(dy))) change(dx < 0 ? 1 : -1)
      start.current = null
    }}>
    <motion.div className="scenery" style={{ y: reduce ? 0 : y }}>
      {slides.map(({ image, alt }, i) =>
        <motion.img key={image} className={image} src={'/photos/' + image + '.webp'} alt={alt}
          fetchPriority={i === 0 ? 'high' : 'low'} aria-hidden={slide !== i}
          initial={false} animate={{ opacity: slide === i ? 1 : 0, scale: slide === i ? 1 : 1.055 }}
          transition={{ duration: reduce ? 0 : .65, scale: { duration: 1.4, ease: 'easeOut' } }} />)}
    </motion.div>
    <div className="wrap hero-body">
      <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
        <motion.div key={slide} initial={{opacity: 0, y: 14}} animate={{opacity: 1, y: 0}}
          transition={{duration: .52, ease: [.21,.7,.3,1]}}>
          <h1><span>{current.lines[0]}<Shine /></span><br />{current.lines[1]}</h1>
          <p>{current.text[0]}<br />{current.text[1]}</p>
        </motion.div>
      </div>
      <a className="pill light hero-cta" href="#instructors" onClick={() => browse(current.category)}>
        {current.category ? current.category + ' 강사 보기' : '강사 둘러보기'} <ArrowRight size={21} />
      </a>
      <div className="carousel">
        <span className="page">0{slide + 1}</span>
        <div className="track"><motion.span animate={{ x: 100 * slide + '%' }} /></div>
        <span className="page last">0{slides.length}</span>
        <button onClick={() => change(-1)} aria-label="이전 슬라이드"><ChevronLeft /></button>
        <button className="play" onClick={() => setPlaying(!playing)} aria-label={playing ? '자동 재생 멈춤' : '자동 재생 시작'}>
          {playing ? <Pause fill="currentColor" size={17} /> : <Play fill="currentColor" size={15} />}
        </button>
        <button onClick={() => change(1)} aria-label="다음 슬라이드"><ChevronRight /></button>
      </div>
    </div>
  </section>
}
