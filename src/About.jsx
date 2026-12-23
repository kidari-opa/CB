import { Fragment, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { audiences, classes, fields } from './catalog'
import { Reveal, useStill } from './ui'
import { C } from './art'

const purpose = '충북 지역 사회복지시설과 주민에게 질 높은 여가·문화·건강 교육 프로그램을 보급하고, 현장 경험이 풍부한 전문 강사의 활동을 지원합니다.'

function Word({ progress, range, children }) {
  const color = useTransform(progress, range, ['#C9BFB6', C.ink])
  return <><motion.span style={{ color }}>{children}</motion.span>{' '}</>
}

// 협회 로고를 크게 옮겨 그린 그림. 스크롤에 맞춰 아치가 이어집니다.
function LogoArcs({ progress }) {
  const line = useTransform(progress, [0, .9], [.04, 1])
  const drop = useTransform(progress, [.75, 1], [0, 1])
  const arc = (x, r) => `M${x - r} 262A${r} ${r} 0 0 1 ${x + r} 262`
  const arcs = [
    [arc(40, 208), C.gold, 50], [arc(216, 208), C.gold, 50], [arc(40, 130), C.brown, 38], [arc(216, 58), C.brown, 34],
    [arc(216, 130), C.orange, 38], [arc(40, 58), C.orange, 34],
  ]
  return <svg className="logo-arcs" viewBox="0 0 256 256" aria-hidden="true" fill="none">
    {arcs.map(([d, stroke, width], i) => <motion.path key={i} d={d} stroke={stroke} strokeWidth={width} style={{ pathLength: line }} />)}
    <motion.path d="M128-18L164 13L128 42L92 13Z" fill={C.gold} style={{ opacity: drop }} />
  </svg>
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
        <LogoArcs progress={scrollYProgress} />
      </div>
      <dl className="facts">
        <Reveal><dt>매칭 분야</dt><dd><b>{fields.length}개 분야</b>{fields.map((f, i) => <Fragment key={f.name}><span className="nowrap">{f.name}{i < fields.length - 1 && ','}</span>{' '}</Fragment>)}</dd></Reveal>
        <Reveal delay={.08}><dt>참여 대상</dt><dd><b>{audiences.length}개 대상 맞춤</b>{audiences.join(', ')}에 맞춰 수업을 구성합니다.</dd></Reveal>
        <Reveal delay={.16}><dt>2026년 정기클래스</dt><dd><b>{held}회 진행</b>7·8월을 뺀 3월부터 11월까지, 매달 셋째 월요일 저녁에 열었습니다.</dd></Reveal>
      </dl>
    </div>
  </section>
}
