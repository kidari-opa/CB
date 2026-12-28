import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { defaultAboutContent } from './aboutContent'
import { Reveal, useStill } from './ui'

const removeDeletedFieldMention = value => value.replace(/[,，、]?\s*우리\s*가락\s*배우기(?:\s*\(민요\))?/gu, '')

function Word({ progress, range, children }) {
  const color = useTransform(progress, range, ['#C9BFB6', '#2A1A10'])
  return <motion.span style={{ color }}>{children}</motion.span>
}

// 스크롤에 맞춰 사진이 아치 안에서 천천히 움직입니다.
function AboutPhoto({ progress, still }) {
  const scale = useTransform(progress, [0, 1], [1.22, 1])
  return <div className="about-photo"><motion.img src="/photos/about.webp" alt="꽃꽂이 수업에서 강사와 어르신이 함께 웃는 모습" loading="lazy" style={still ? undefined : { scale }} /></div>
}

export default function About() {
  const text = useRef(null)
  const still = useStill()
  const [content, setContent] = useState(defaultAboutContent)
  const { scrollYProgress } = useScroll({ target: text, offset: ['start .85', 'end .45'] })
  useEffect(() => { fetch('/api/about-content').then(response => response.ok ? response.json() : null).then(value => { if (value?.purpose) { const facts = value.facts?.length ? value.facts.map(fact => fact.label === '매칭 분야' ? { ...fact, description: removeDeletedFieldMention(fact.description || '') } : fact) : defaultAboutContent.facts; setContent({ ...defaultAboutContent, ...value, facts }) } }).catch(() => {}) }, [])
  const purpose = content.purpose
  const tokens = purpose.split(/(\s+)/)
  const wordCount = tokens.filter(token => /\S/.test(token)).length
  let wordIndex = 0
  return <section id="about" className="about">
    <div className="wrap">
      <Reveal as="h2" className="lead-title">협회 소개</Reveal>
      <div className="about-grid">
        <p className="words" ref={text}>
          {still ? purpose : tokens.map((token, i) => /\s+/.test(token) ? token : <Word key={i} progress={scrollYProgress} range={[wordIndex++ / wordCount, wordIndex / wordCount]}>{token}</Word>)}
        </p>
        <AboutPhoto progress={scrollYProgress} still={still} />
      </div>
      <dl className="facts">{content.facts.map((fact, index) => <Reveal key={index} delay={index * .08}><dt>{fact.label}</dt><dd><b>{fact.headline}</b>{fact.description}</dd></Reveal>)}</dl>
    </div>
  </section>
}
