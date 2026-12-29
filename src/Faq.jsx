import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Reveal } from './ui'
import { defaultFaqContent } from './faqContent'

export default function Faq() {
  const [questions, setQuestions] = useState(defaultFaqContent)
  useEffect(() => { fetch('/api/faq-content').then(response => response.ok ? response.json() : null).then(value => { if (Array.isArray(value)) setQuestions(value) }).catch(() => {}) }, [])
  return <section id="faq" className="faq wrap">
    <Reveal as="h1">자주 묻는 질문</Reveal>
    <div>{questions.map((item, i) => <details key={item.id || i} name="faq" open={i === 0}>
      <summary>{item.question}<Plus size={24} aria-hidden="true" /></summary><p>{item.answer}</p>
    </details>)}</div>
  </section>
}
