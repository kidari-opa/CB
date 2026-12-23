import { Fragment, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { audiences, classes, fields } from './catalog'
import { Reveal, useStill } from './ui'

const purpose = '충북 지역 사회복지시설과 주민에게 질 높은 여가·문화·건강 교육 프로그램을 보급하고, 현장 경험이 풍부한 전문 강사의 활동을 지원합니다.'

function Word({ progress, range, children }) {
  const color = useTransform(progress, range, ['#C9BFB6', '#2A1A10'])
  return <><motion.span style={{ color }}>{children}</motion.span>{' '}</>
}

// 스크롤에 맞춰 사진이 아치 안에서 천천히 움직입니다.
function AboutPhoto({ progress, still }) {
  const scale = useTransform(progress, [0, 1], [1.22, 1])
  return <div className="about-photo"><motion.img src="/photos/about.webp" alt="꽃꽂이 수업에서 강사와 어르신이 함께 웃는 모습" loading="lazy" style={still ? undefined : { scale }} /></div>
}

export default function About() {
  const text = useRef(null)
  const still = useStill()
  const { scrollYProgress } = useScroll({ target: text, offset: ['start .85', 'end .45'] })
  const words = purpose.split(' ')
  const held = classes.filter(c => !c.rest).length
  return <section id="about" className="about">
    <div className="wrap">
      <Reveal as="h2" className="lead-title">협회 소개</Reveal>
      <div className="about-grid">
        <p className="words" ref={text}>
          {still ? purpose : words.map((word, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{word}</Word>)}
        </p>
        <AboutPhoto progress={scrollYProgress} still={still} />
      </div>
      <dl className="facts">
        <Reveal><dt>매칭 분야</dt><dd><b>{fields.length}개 분야</b>{fields.map((f, i) => <Fragment key={f.name}><span className="nowrap">{f.name}{i < fields.length - 1 && ','}</span>{' '}</Fragment>)}</dd></Reveal>
        <Reveal delay={.08}><dt>참여 대상</dt><dd><b>{audiences.length}개 대상 맞춤</b>{audiences.join(', ')}에 맞춰 수업을 구성합니다.</dd></Reveal>
        <Reveal delay={.16}><dt>2026년 정기클래스</dt><dd><b>{held}회 진행</b>7·8월을 뺀 3월부터 11월까지, 매달 셋째 월요일 저녁에 열었습니다.</dd></Reveal>
      </dl>
    </div>
  </section>
}
