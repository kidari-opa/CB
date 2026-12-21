import { useState } from 'react'
import { ArrowUp, ArrowRight, UserRoundSearch, ClipboardPenLine, PhoneCall, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { Header, Hero, Brand } from './Intro'
import Directory, { defaultFilter } from './Directory'
import Contact, { Privacy } from './Contact'

const steps = [
  [UserRoundSearch, '강사 둘러보기', '분야별 강사의 수업 내용과 참여 대상을 살펴보세요. 선택이 어렵다면 협회에 추천을 요청하셔도 됩니다.'],
  [ClipboardPenLine, '매칭 문의하기', '원하는 수업과 참여 인원, 장소, 희망 일정을 알려주세요. 아직 정해지지 않은 내용은 비워 두셔도 됩니다.'],
  [PhoneCall, '상담 및 일정 확정', '협회 담당자가 연락해 수업 구성과 비용을 안내합니다. 강사와 세부 일정을 조율한 뒤 수업을 확정합니다.'],
]

const questions = [
  ['어떤 기관이 강사 매칭을 신청할 수 있나요?', '충북 지역의 복지관, 주간보호센터, 경로당, 학교, 지역아동센터 등 여가·문화·건강 교육이 필요한 기관과 사업자가 문의할 수 있습니다.'],
  ['강사를 직접 선택하지 않아도 되나요?', '네. 희망 강사를 ‘협회 추천’으로 두고 수업 대상과 목적을 적어 주세요. 예를 들어 “어르신 15명이 의자에 앉아서 참여할 수 있는 음악 활동”처럼 알려주시면 적합한 수업을 제안합니다.'],
  ['강사료와 재료비는 어떻게 정해지나요?', '강사료는 수업 시간과 횟수, 진행 지역에 따라 달라집니다. 공예나 미술처럼 재료가 필요한 수업은 참여 인원을 확인하고 재료비를 함께 안내합니다.'],
  ['한 번만 진행하는 행사도 가능한가요?', '단회 특강이나 행사, 매주 진행하는 정기 프로그램 모두 상담할 수 있습니다. 희망 날짜와 횟수를 남겨 주시면 강사의 일정을 확인해 연락드립니다.'],
  ['문의하면 바로 예약되나요?', '문의는 상담 신청 단계입니다. 협회 담당자와 수업 구성, 강사, 비용, 일정을 확인한 뒤에 예약이 확정됩니다.'],
]

function About() {
  return <section id="about">
    <div className="wrap about-row">
      <div className="about-image">
        <motion.img src="/photos/workshop.webp" alt="압화로 한지 부채를 꾸미는 두 사람의 손" loading="lazy"
          initial={{ scale: 1.08 }} whileInView={{ scale: 1 }} viewport={{ once:true }} transition={{ duration: 1.2 }} />
      </div>
      <div>
        <span className="eyebrow">협회 소개</span>
        <h2>배움의 즐거움을<br />전국 곳곳에 전합니다.</h2>
        <p>충북여가문화협회는 지역 사회복지시설과 주민에게 여가·문화·건강 교육 프로그램을 보급하고, 현장 경험이 풍부한 전문 강사의 활동을 지원합니다.</p>
        <p>어르신과 장애인, 아동과 청소년이 각자의 속도로 참여할 수 있도록 기관의 여건과 참여자의 관심사에 맞는 수업을 함께 찾습니다.</p>
        <a className="text-link" href="#steps">매칭 절차 알아보기 <ArrowRight size={18} /></a>
      </div>
    </div>
  </section>
}

function Steps() {
  return <section id="steps" className="wrap split">
    <div><h2>매칭 절차</h2><a className="text-link" href="#contact">지금 문의하기 <ArrowRight size={18}/></a></div>
    <ol>
      {steps.map(([Icon, title, text], i) =>
        <motion.li key={title} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: .36, delay: i * .055 }}>
          <div className="step-icon"><Icon size={32} strokeWidth={1.6}/></div>
          <div><h3><span>0{i + 1}</span>{title}</h3><p>{text}</p></div>
        </motion.li>)}
    </ol>
  </section>
}

function FAQ() {
  return <section id="faq" className="wrap split">
    <h2>자주 묻는 질문</h2>
    <div>
      {questions.map(([title, text]) => <details key={title} name="faq">
        <summary><b>Q</b>{title}<Plus size={21}/></summary>
        <p>{text}</p>
      </details>)}
    </div>
  </section>
}

export default function App() {
  const [filter, setFilter] = useState(defaultFilter)
  const [privacy, setPrivacy] = useState(false)
  const [person, setPerson] = useState('')
  const [revision, setRevision] = useState(0)
  function select(id) {
    setPerson(id)
    setRevision(n => n + 1)
  }
  return <div id="home">
    <a className="skip" href="#instructors">강사 찾기로 바로가기</a>
    <Header />
    <main>
      <Hero browse={category => setFilter({ ...defaultFilter, topic: category || '전체' })} />
      <Directory filter={filter} setFilter={setFilter} select={select} />
      <About />
      <Steps />
      <FAQ />
      <Contact person={person} setPerson={setPerson} revision={revision} openPrivacy={() => setPrivacy(true)} />
    </main>
    <footer>
      <div className="wrap footer-row">
        <Brand />
        <small>© 2026 충북여가문화협회</small>
        <button onClick={() => setPrivacy(true)}>개인정보처리방침</button>
        <a className="top" href="#home" aria-label="맨 위로"><ArrowUp size={20}/></a>
      </div>
    </footer>
    {privacy && <Privacy onDismiss={() => setPrivacy(false)} />}
  </div>
}
