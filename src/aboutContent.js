import { audiences, classes, fields } from './catalog.js'

export const defaultAboutContent = {
  purpose: '충북 지역 사회복지시설과 주민에게 질 높은 여가·문화·건강 교육 프로그램을 보급하고, 현장 경험이 풍부한 전문 강사의 활동을 지원합니다.',
  facts: [
    { label: '매칭 분야', headline: `${fields.length}개 분야`, description: `${fields.map(field => field.name).join(', ')}.` },
    { label: '참여 대상', headline: `${audiences.length}개 대상 맞춤`, description: `${audiences.join(', ')}에 맞춰 수업을 구성합니다.` },
    { label: '2026년 정기클래스', headline: `${classes.filter(item => !item.rest).length}회 진행`, description: '7·8월을 뺀 3월부터 11월까지, 매달 셋째 월요일 저녁에 열었습니다.' },
  ],
}
