import { audiences, fields } from './catalog.js'

export const defaultAboutContent = {
  purpose: '충북 지역 사회복지시설과 주민에게 질 높은 여가·문화·건강 교육 프로그램을 보급하고, 현장 경험이 풍부한 전문 강사의 활동을 지원합니다.',
  facts: [
    { label: '매칭 분야', headline: `${fields.length}개 분야`, description: `${fields.map(field => field.name).join(', ')}.` },
    { label: '참여 대상', headline: '대상별 맞춤 수업', description: `${audiences.join(', ')}에 맞춰 수업을 구성합니다.` },
    { label: '2027년 정기클래스 회원 모집', headline: '기초부터 전문과정까지', description: '2026년에는 7·8월을 제외하고 3월부터 11월까지 매달 셋째 월요일 저녁에 수업을 열었습니다.' },
  ],
}

// 기존 활동 안내(purpose, facts)를 그대로 두고 소개글과 연혁을 별도로 관리합니다.
export const defaultStory = {
  slogan: '여가로 자유롭고, 건강하며,\n행복한 세상을 만들자.',
  introduction: '충북여가문화협회를 찾아주신 여러분을 진심으로 환영합니다.\n\n충북여가문화협회는 누구나 일상에서 건강한 여가문화를 누리고, 배움과 나눔을 통해 더욱 풍요로운 삶을 살아갈 수 있도록 함께하는 비영리단체입니다.\n\n여가·문화·건강 분야의 다양한 교육 프로그램을 연구하고 보급하며, 전문 강사 양성과 지역사회 복지 증진에 힘쓰고 있습니다.',
  milestones: [
    {
      date: '2014년 1월',
      title: '작은 시작, 소중한 발걸음',
      event: '협회의 시작',
      description: '우리 협회는 ‘노인 여가 문화 지도자 협회’라는 이름으로 첫발을 내디뎠습니다.\n\n어르신들의 건강하고 행복한 노후를 위해 치료 레크리에이션과 여가문화를 연구하며 충북 지역의 노인복지와 여가문화 발전에 기여해 왔습니다.',
    },
    {
      date: '2018년',
      title: '세대를 넘어 모두를 위한 여가로',
      event: '비영리단체 등록 및 충북여가포럼 출범',
      description: '누구나 즐겁고 모두가 행복한 사회를 만들기 위해 활동 범위를 모든 세대로 확대했습니다.\n\n치매안심센터와 협력하여 소외된 이웃 3,000여 명에게 여가 서비스를 제공했으며, 코로나19 팬데믹 기간에도 화상 총회와 비대면 교육을 통해 배움과 소통을 이어왔습니다.',
    },
    {
      date: '2023년',
      title: '새로운 이름, 더 큰 꿈',
      event: '충북여가문화협회로 새롭게 출발',
      description: '충북여가문화협회라는 새로운 이름과 함께 더욱 폭넓은 여가문화 교육과 전문 인재 양성에 힘쓰고 있습니다.\n\n정기클래스와 특별클래스, 전문 자격증 과정을 통해 강사의 역량을 높이고, 사회복지시설과 각급 기관에 전문 강사를 연결하여 건강한 여가문화가 일상에 자리 잡도록 노력하고 있습니다.',
    },
  ],
  invitationTitle: '여러분과 함께 만들어 갈 내일',
  invitation: '지난 10여 년간 선배 회원들이 정성과 열정으로 닦아온 길 위에 이제 여러분을 초대합니다.\n\n나의 건강한 변화가 이웃의 행복으로 이어지고, 그 행복이 지역사회 곳곳으로 퍼져나가는 아름다운 여정에 함께해 주세요.',
  motto: '여가로 더욱 건강하게,\n문화로 더욱 풍요롭게,\n함께해서 더욱 행복하게.',
  thanks: '충북여가문화협회가 여러분과 함께하겠습니다.\n감사합니다.',
}

// 이전 저장본에 없는 항목만 기본 문안으로 채우고 허용된 텍스트만 내보냅니다.
export function readStory(value) {
  const text = (input, fallback, limit) => typeof input === 'string' && input.trim() ? input.slice(0, limit) : fallback
  return {
    slogan: text(value?.slogan, defaultStory.slogan, 200),
    introduction: text(value?.introduction, defaultStory.introduction, 5000),
    milestones: defaultStory.milestones.map((item, index) => {
      const entry = value?.milestones?.[index]
      return {
        date: text(entry?.date, item.date, 50),
        title: text(entry?.title, item.title, 200),
        event: text(entry?.event, item.event, 200),
        description: text(entry?.description, item.description, 3000),
      }
    }),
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
