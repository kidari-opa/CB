import { audiences, fields } from './catalog.js'

export const defaultAboutContent = {
  purpose: '충북 지역 사회복지시설과 주민에게 질 높은 여가·문화·건강 교육 프로그램을 보급하고, 현장 경험이 풍부한 전문 강사의 활동을 지원합니다.',
  facts: [
    { label: '매칭 분야', headline: `${fields.length}개 분야`, description: `${fields.map(field => field.name).join(', ')}.` },
    { label: '참여 대상', headline: '대상별 맞춤 수업', description: `${audiences.join(', ')}에 맞춰 수업을 구성합니다.` },
    { label: '2027년 정기클래스 회원 모집', headline: '기초부터 전문과정까지', description: '2026년에는 정기클래스 7회, 특별클래스 1회, 전문클래스 1회를 운영하며 배움의 폭을 넓혔습니다.' },
  ],
}

// 기존 활동 안내(purpose, facts)를 그대로 두고 소개글과 연혁을 별도로 관리합니다.
export const defaultStory = {
  slogan: '여가로 자유롭고, 건강하며,\n행복한 세상을 만들자.',
  introduction: '어르신들에게 더욱 즐겁고 건강한 여가문화를 선물하고 싶다는 작은 마음에서 시작된 우리 협회는 이제 모든 세대의 행복한 여가생활을 위해 함께하는 충북여가문화협회로 성장했습니다.\n\n충북여가문화협회는 여가·문화·건강 분야의 교육 프로그램을 연구하고 보급하며, 전문 지도자를 양성하고 지역사회에 건강한 여가문화를 나누는 비영리단체입니다.',
  milestones: [
    {
      date: '2013년',
      title: '작은 마음들이 모이다',
      event: '노인여가문화지도자협회 다음 카페 개설',
      description: '12월 31일, 현장에서 활동하던 지도자들이 뜻을 모아 다음 카페 ‘노인여가문화지도자협회’를 개설했습니다.\n\n서로의 경험과 뜻을 나누며 우리 협회의 첫 시작을 열었습니다.',
    },
    {
      date: '2014년',
      title: '협회의 공식적인 첫걸음',
      event: '로고 제작과 창립총회, 공식 출범',
      description: '1월 10일 협회 로고를 제작하고, 1월 18일 창립총회를 개최하며 공식적으로 출범했습니다.\n\n어르신들을 위한 치료 레크리에이션 강습회를 시작하며 현장 중심의 배움도 함께 열었습니다.',
    },
    {
      date: '2015년',
      title: '전문 지도자 양성의 시작',
      event: '노인여가지도사 자격증 검정 실시',
      description: '노인여가지도사 자격증 검정을 실시하며 체계적인 교육을 시작했습니다.\n\n현장에 필요한 이론과 실무를 갖춘 전문 여가문화 지도자를 양성하는 기반을 마련했습니다.',
    },
    {
      date: '2016년',
      title: '배움을 나눔으로 실천하다',
      event: '생명나눔 콘서트 등 지역사회 봉사활동',
      description: '‘생명나눔 콘서트’를 비롯한 다양한 봉사활동을 통해 회원들이 가진 재능과 따뜻한 마음을 지역사회에 나누기 시작했습니다.\n\n배움을 개인의 성장에 머물지 않고 이웃을 위한 실천으로 이어갔습니다.',
    },
    {
      date: '2018년',
      title: '모든 세대를 위한 여가문화로',
      event: '충북여가포럼으로 명칭 변경 및 비영리단체 등록',
      description: '활동 대상을 어르신에서 모든 세대로 확대하고, 협회 명칭을 ‘충북여가포럼’으로 변경했습니다. 비영리단체로 등록한 뒤 보건소 및 병원과 협력하여 치매 예방 프로그램 등 다양한 활동을 펼쳤습니다.',
    },
    {
      date: '2019년',
      title: '충북도민 3,000명과 함께하다',
      event: '충북평생교육진흥원 공모사업 선정',
      description: '충북평생교육진흥원 공모사업에 선정되어 3,000명이 넘는 충북도민에게 다양한 여가문화 프로그램을 제공했습니다.\n\n여가문화가 더 많은 도민의 일상에 닿을 수 있도록 활동의 지평을 넓혔습니다.',
    },
    {
      date: '2020~2022년',
      title: '어려움 속에서도 이어진 배움',
      event: '온라인 총회와 회원 자율학습',
      description: '코로나19로 대면 활동이 어려운 상황에서도 줌(Zoom)을 활용한 온라인 총회와 회원들의 자율학습을 이어갔습니다.\n\n어려움 속에서도 배움과 소통을 멈추지 않으며 다음 도약을 준비했습니다.',
    },
    {
      date: '2023년',
      title: '새로운 이름, 새로운 도약',
      event: '충북여가문화협회로 명칭 변경',
      description: '창립 10주년을 맞아 지금의 ‘충북여가문화협회’로 명칭을 변경하고, 더욱 폭넓은 여가문화 발전을 위한 새로운 출발을 시작했습니다.\n\n정기클래스와 특별클래스, 전문 교육을 통해 지도자의 역량을 높이고 건강한 여가문화를 일상에 전하고 있습니다.',
    },
    {
      date: '2025년',
      title: '함께 배우고 성장하는 정기클래스',
      event: '정기클래스와 전문클래스 운영',
      description: '매월 정기클래스를 통해 도구체조, 웃음치료, 아로마테라피, 레크리에이션 등 현장에서 바로 활용할 수 있는 다양한 교육 기법을 나누었습니다.\n\n전문클래스에서는 강의 제안서 작성법을 함께 익히며 회원들의 실천 역량을 키웠습니다.',
    },
    {
      date: '2026년',
      title: '전문성을 더하는 새로운 도전',
      event: '정기·특별·전문클래스 총 9회 운영',
      description: '전문클래스 | 1월 · 레저 아카데미(4회기)\n\n정기클래스 | 7회\n· 3월 신나는 건강체조\n· 4월 바른자세, 평생건강\n· 5월 치매예방 레크리에이션\n· 6월 시니어운동 지도자 실무특강\n· 9월 어르신을 위한 실버인지 미술\n· 10월 시니어 레크리에이션 스킬\n· 11월 힐링 뮤직 테라피\n\n특별클래스 | 7월 · AI 첫걸음, 두려움 없이 시작하기\n\n배움의 영역을 여가문화에서 AI 활용까지 넓히며, 회원들이 변화하는 현장에 자신 있게 설 수 있도록 새로운 도전을 이어갔습니다.',
    },
  ],
  invitationTitle: '앞으로의 10년, 여러분과 함께',
  invitation: '지난 10여 년간 회원들의 열정과 나눔으로 성장해 온 충북여가문화협회가 이제 새로운 미래를 준비합니다.\n\n누구나 행복한 여가문화를 누릴 수 있는 세상을 여러분과 함께 만들어 가겠습니다.',
  motto: '여가로 더욱 건강하게,\n문화로 더욱 풍요롭게,\n함께해서 더욱 행복하게.',
  thanks: '충북여가문화협회가 여러분과 함께하겠습니다.\n감사합니다.',
}

// 이전 저장본에 없는 항목만 기본 문안으로 채우고 허용된 텍스트만 내보냅니다.
export function readStory(value) {
  const text = (input, fallback, limit) => typeof input === 'string' && input.trim() ? input.slice(0, limit) : fallback
  const readMilestone = (entry, fallback) => ({
    date: text(entry?.date, fallback.date, 50),
    title: text(entry?.title, fallback.title, 200),
    event: text(entry?.event, fallback.event, 200),
    description: text(entry?.description, fallback.description, 3000),
  })
  const milestones = defaultStory.milestones.map((item, index) => readMilestone(value?.milestones?.[index], item))
  const extraMilestones = Array.isArray(value?.milestones) && value.milestones.length > defaultStory.milestones.length
    ? value.milestones.slice(defaultStory.milestones.length).map(entry => readMilestone(entry, { date: '', title: '', event: '', description: '' }))
    : []
  return {
    slogan: text(value?.slogan, defaultStory.slogan, 200),
    introduction: text(value?.introduction, defaultStory.introduction, 5000),
    milestones: [...milestones, ...extraMilestones],
    invitationTitle: text(value?.invitationTitle, defaultStory.invitationTitle, 200),
    invitation: text(value?.invitation, defaultStory.invitation, 3000),
    motto: text(value?.motto, defaultStory.motto, 500),
    thanks: text(value?.thanks, defaultStory.thanks, 500),
  }
}

// 이전 안내의 참여 대상 수와 지난 수업 일정은 공개 화면에서만 정리합니다.
// 관리자가 새로 작성한 문구와 저장 원본은 그대로 둡니다.
export function readActivityGuide(content) {
  const [fields, audience, membership] = content.facts
  const oldAudience = audience.headline === '8개 대상 맞춤'
    && audience.description === '어르신, 장애인, 아동, 청소년, 일반단체, 종교단체, 기업체, 관공서, 군부대에 맞춰 수업을 구성합니다.'
  const oldSchedule = membership.description === '7·8월을 뺀 3월부터 11월까지, 매달 셋째 월요일 저녁에 진행하였습니다.'
  return {
    purpose: content.purpose,
    fields: { ...fields, description: fields.description.replace(/[,，、]?\s*우리\s*가락\s*배우기(?:\s*\(민요\))?/gu, '') },
    audience: oldAudience ? { ...audience, headline: defaultAboutContent.facts[1].headline } : audience,
    membership: oldSchedule ? { ...membership, description: defaultAboutContent.facts[2].description } : membership,
  }
}

// 같은 저장 문서를 쓰는 세 화면 중 현재 화면에서 수정한 부분만 반영합니다.
export function associationUpdate(saved, draft, view) {
  if (view === 'about') return { ...saved, story: draft.story }
  if (view === 'matching') return {
    ...saved,
    purpose: draft.purpose,
    facts: [draft.facts[0], draft.facts[1], saved.facts[2]],
  }
  if (view === 'recruitment') return {
    ...saved,
    facts: [saved.facts[0], saved.facts[1], draft.facts[2]],
  }
  throw new Error('Unknown association content view')
}
