import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { readStory } from './aboutContent'
import useAssociationContent from './useAssociationContent'
import AboutPlayer from './AboutPlayer'
import { Reveal, useStill } from './ui'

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

export default function About() {
  const story = readStory(useAssociationContent().story)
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
          <a className="button dark" href="/classes/">정기클래스 둘러보기 <ArrowRight size={20} aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  </section>
}
