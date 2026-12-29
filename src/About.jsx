import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Plus } from 'lucide-react'
import { defaultAboutContent, readStory } from './aboutContent'
import AboutPlayer from './AboutPlayer'
import { Reveal, useStill } from './ui'

const removeDeletedFieldMention = value => value.replace(/[,，、]?\s*우리\s*가락\s*배우기(?:\s*\(민요\))?/gu, '')

function AboutPhoto() {
  const ref = useRef(null)
  const still = useStill()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1.14, 1])
  return <div ref={ref} className="about-photo">
    <div><motion.img src="/photos/about.webp" alt="꽃꽂이 수업에서 강사와 어르신이 함께 웃는 모습" style={still ? undefined : { scale }} /></div>
  </div>
}

function Paragraphs({ text }) {
  return text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
}

function ActivityInfo({ purpose, facts }) {
  return <details className="about-info">
    <summary>협회 활동 안내 <Plus size={24} aria-hidden="true" /></summary>
    <p>{purpose}</p>
    <dl className="facts">{facts.map((fact, index) => <div key={index}>
      <dt>{fact.label}</dt>
      <dd><b>{fact.headline}</b>{fact.label === '매칭 분야' ? removeDeletedFieldMention(fact.description) : fact.description}</dd>
    </div>)}</dl>
  </details>
}

export default function About() {
  const [content, setContent] = useState(defaultAboutContent)
  useEffect(() => {
    fetch('/api/about-content').then(response => response.ok ? response.json() : null).then(value => {
      if (value?.purpose && Array.isArray(value.facts) && value.facts.length === 3) setContent(value)
    }).catch(() => {})
  }, [])
  const story = readStory(content.story)
  return <section id="about" className="about">
    <div className="wrap">
      <div className="about-grid">
        <div>
          <h1 className="lead-title">충북여가문화협회 소개</h1>
          <p className="about-slogan">{story.slogan}</p>
          <AboutPlayer />
          <div className="about-prose"><Paragraphs text={story.introduction} /></div>
        </div>
        <AboutPhoto />
      </div>
      <ol className="about-history" aria-label="협회 연혁">
        {story.milestones.map((entry, index) => <Reveal as="li" key={index}>
          <strong className="history-date">{entry.date}</strong>
          <div className="about-prose">
            <h2>{entry.title}</h2>
            <strong className="history-event">{entry.event}</strong>
            <Paragraphs text={entry.description} />
          </div>
        </Reveal>)}
      </ol>
      <ActivityInfo purpose={content.purpose} facts={content.facts} />
    </div>
    <div className="invitation">
      <div className="wrap">
        <div className="about-prose">
          <h2>{story.invitationTitle}</h2>
          <Paragraphs text={story.invitation} />
        </div>
        <div>
          <strong>{story.motto}</strong>
          <p>{story.thanks}</p>
        </div>
      </div>
    </div>
  </section>
}
