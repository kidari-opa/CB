import { Plus } from 'lucide-react'
import { Reveal } from './ui'

const questions = [
  ['어떤 기관이 신청할 수 있나요?', '충북 지역의 복지관, 주간보호센터, 요양시설, 경로당, 장애인시설, 학교, 지역아동센터처럼 여가·문화·건강 교육이 필요한 기관과 사업자가 문의할 수 있습니다.'],
  ['강사를 직접 고르지 않아도 되나요?', '네. 희망 강사를 ‘협회 추천’으로 두고 수업 대상과 목적을 적어 주세요. “어르신 15명이 의자에 앉아서 할 수 있는 음악 활동”처럼 알려주시면 맞는 수업을 제안합니다.'],
  ['강사료와 재료비는 어떻게 정해지나요?', '강사료는 수업 시간과 횟수, 진행 지역에 따라 달라집니다. 공예나 미술처럼 재료가 필요한 수업은 참여 인원을 확인한 뒤 재료비를 함께 안내합니다.'],
  ['한 번만 진행하는 특강도 가능한가요?', '단회 특강과 행사, 매주 진행하는 정기 프로그램 모두 상담할 수 있습니다. 희망 날짜와 횟수를 남겨주시면 강사 일정을 확인해 연락드립니다.'],
  ['문의하면 바로 예약되나요?', '문의는 상담 신청 단계입니다. 수업 구성, 강사, 비용, 일정을 함께 확인한 뒤에 예약이 확정됩니다.'],
]

export default function Faq() {
  return <section id="faq" className="faq wrap">
    <Reveal as="h2">자주 묻는 질문</Reveal>
    <div>{questions.map(([title, text], i) => <details key={title} name="faq" open={i === 0}>
      <summary>{title}<Plus size={24} aria-hidden="true" /></summary><p>{text}</p>
    </details>)}</div>
  </section>
}
