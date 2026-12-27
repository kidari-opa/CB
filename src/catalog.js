// 사이트에 표시되는 강사, 분야, 정기클래스 내용입니다. focus는 좁은 칸에서 사진을 자를 때 가운데에 둘 가로 위치입니다. 서버의 문의 검증에서도 이 목록을 사용합니다.

export const audiences = ['어르신', '장애인', '아동', '청소년', '일반단체', '종교단체', '기업체', '관공서']

export const fields = [
  {
    name: '레크리에이션', photo: '/photos/field-recreation.webp', focus: '42%',
    text: '박수와 짝꿍 놀이로 어색함을 풀고, 공과 스카프 같은 도구로 함께 움직입니다. 인원과 공간에 맞춰 규칙을 조절합니다.',
    programs: ['실버 레크리에이션', '협동 놀이', '기관 행사 진행'],
  },
  {
    name: '음악·실버합창', photo: '/photos/field-music.webp', focus: '60%',
    text: '귀에 익은 노래를 함께 부르고 리듬 악기로 합주합니다. 발표회를 준비하는 합창반도 상담할 수 있습니다.',
    programs: ['노래 교실', '실버합창', '타악기·컵타 합주'],
  },
  {
    name: '건강·체조', photo: '/photos/field-exercise.webp', focus: '50%',
    text: '의자에 앉아서 하는 동작부터 밴드와 공을 쓰는 운동까지, 참여자의 움직임에 맞춰 강도를 정합니다.',
    programs: ['의자 체조', '밴드 체조', '바른 자세 교실'],
  },
  {
    name: '공예·미술', photo: '/photos/field-craft.webp', focus: '40%',
    text: '한지와 물감, 계절 재료로 작품을 완성합니다. 손을 쓰고 색을 고르는 과정이 이야기로 이어집니다.',
    programs: ['인지 미술', '한지 공예', '계절 소품 만들기'],
  },
  {
    name: '웃음치료·소통', photo: '/photos/field-laughter.webp', focus: '52%',
    text: '웃음 인사와 짝 활동으로 마음을 열고, 서로의 말을 듣고 반응하는 방법을 연습합니다.',
    programs: ['웃음치료 교실', '소통 특강', '세대 공감 대화'],
  },
  {
    name: '디지털 문해력', photo: '/photos/field-recreation.webp', focus: '42%',
    text: '디지털의 속성과 구조를 파악하고 디지털 문법을 이해·사용하는 능력으로, 현대 사회의 필수 교양으로 제안됩니다.',
    programs: ['IT(Information Technology)와 친해지기', 'AI(Artificial Intelligence)란?', '키오스크(Kiosk)와 친해지기'],
  },
]

export function mergeFields(people = []) {
  const known = new Set(fields.map(field => field.name))
  const custom = [...new Set(people.flatMap(person => person.categories?.length ? person.categories : person.category ? [person.category] : []))]
    .filter(name => !known.has(name))
    .map(name => ({ name, photo: '/photos/field-recreation.webp', focus: '50%', text: `${name}에 맞는 전문 강사를 연결합니다.`, programs: [] }))
  return [...fields, ...custom]
}

// 실제 등록 강사와 사진으로 교체한 뒤 false로 바꾸면 '예시' 표기가 사라집니다.
export const sampleProfiles = true

export const instructors = [
  {
    id: '01', name: '오성운', photo: '/photos/portrait-1.webp', category: '디지털 문해력',
    title: '놀이로 여는 활기찬 하루',
    description: '미디어를 통해 얻는 정보를 비판적으로 이해하고, 미디어를 활용하여 분별 있게 소통하는 역량을 기릅니다.',
    audience: ['어르신'], programs: ['AI 프로그램 사용하기', '키오스크와 친해지기', 'AI를 이용한 게임 활'],
    certifications: ['오성운 자격증1', '오성운 자격증2', '오성운 자격증3', '오성운 자격증4', '오성운 자격증5'],
    educationCareer: ['오성운 학력1', '오성운 학력2', '오성운 경력1', '오성운 경력2', '오성운 경력3'],
  },
  {
    id: '02', name: '박영숙', photo: '/photos/portrait-2.png', category: '음악·실버합창',
    title: '추억을 함께 부르는 실버합창',
    description: '익숙한 가요에 얽힌 추억을 나누고 기타 반주에 맞춰 노래합니다. 한 소절씩 따라 부르며 자연스럽게 화음을 만듭니다.',
    audience: ['어르신'], programs: ['실버합창 교실', '통기타 노래 교실', '세대 공감 음악회'],
    certifications: ['박영숙 자격증1', '박영숙 자격증2', '박영숙 자격증3', '박영숙 자격증4', '박영숙 자격증5'],
    educationCareer: ['박영숙 학력1', '박영숙 학력2', '박영숙 경력1', '박영숙 경력2', '박영숙 경력3'],
  },
  {
    id: '03', name: '한애선', photo: '/photos/portrait-3.png', category: '건강·체조',
    title: '의자에서 시작하는 생활 체조',
    description: '참여자의 움직임에 맞춰 스트레칭 강도를 조절합니다. 의자와 수건으로 일상에서 반복할 수 있는 짧은 동작을 익힙니다.',
    audience: ['어르신', '장애인'], programs: ['의자 체조', '실버 스트레칭', '수건 활용 건강 체조'],
    certifications: ['한애선 자격증1', '한애선 자격증2', '한애선 자격증3', '한애선 자격증4', '한애선 자격증5'],
    educationCareer: ['한애선 학력1', '한애선 학력2', '한애선 경력1', '한애선 경력2', '한애선 경력3'],
  },
  {
    id: '04', name: '유명순', photo: '/photos/portrait-4.png', category: '공예·미술',
    title: '꽃과 색으로 기록하는 계절',
    description: '계절에 맞는 꽃과 잎을 골라 작품에 담습니다. 재료를 만지고 색을 조합하면서 각자의 이야기를 나눕니다.',
    audience: ['어르신', '장애인', '아동'], programs: ['계절 꽃꽂이', '압화 부채 만들기', '식물 수채화'],
    certifications: ['유명순 자격증1', '유명순 자격증2', '유명순 자격증3', '유명순 자격증4', '유명순 자격증5'],
    educationCareer: ['유명순 학력1', '유명순 학력2', '유명순 경력1', '유명순 경력2', '유명순 경력3'],
  },
  {
    id: '05', name: '박형숙', photo: '/photos/portrait-5.png', category: '웃음치료·소통',
    title: '웃음으로 잇는 마음과 마음',
    description: '웃음 인사와 몸짓 놀이로 수업을 시작합니다. 상대의 말을 듣고 따뜻하게 반응하는 방법을 짝 활동으로 연습합니다.',
    audience: ['어르신', '청소년'], programs: ['웃음치료 교실', '공감 소통 특강', '세대 간 대화 연습'],
    certifications: ['박형숙 자격증1', '박형숙 자격증2', '박형숙 자격증3', '박형숙 자격증4', '박형숙 자격증5'],
    educationCareer: ['박형숙 학력1', '박형숙 학력2', '박형숙 경력1', '박형숙 경력2', '박형숙 경력3'],
  },
  {
    id: '06', name: '최상은', photo: '/photos/choise.png', category: '음악·실버합창',
    title: '서로의 소리에 귀 기울이는 합주',
    description: '쉽게 소리를 낼 수 있는 리듬 악기부터 시작합니다. 돌아가며 짧은 리듬을 만들고 모둠별로 한 곡을 완성합니다.',
    audience: ['장애인', '아동', '청소년'], programs: ['핸드벨 합주', '리듬 악기 첫걸음', '어린이 합창'],
    certifications: ['최상은 자격증1', '최상은 자격증2', '최상은 자격증3', '최상은 자격증4', '최상은 자격증5'],
    educationCareer: ['최상은 학력1', '최상은 학력2', '최상은 경력1', '최상은 경력2', '최상은 경력3'],
  },
  {
    id: '07', name: '김현기', photo: '/photos/portrait-7.webp', category: '레크리에이션',
    title: '친구와 함께 만드는 팀 놀이',
    description: '함께 규칙을 정하고 역할을 나누는 활동을 진행합니다. 소규모 교실부터 학교 행사까지 공간과 인원에 맞춰 구성합니다.',
    audience: ['아동', '청소년'], programs: ['학교 공동체 놀이', '청소년 팀 빌딩', '미니 운동회'],
    certifications: ['김현기 자격증1', '김현기 자격증2', '김현기 자격증3', '김현기 자격증4', '김현기 자격증5'],
    educationCareer: ['김현기 학력1', '김현기 학력2', '김현기 경력1', '김현기 경력2', '김현기 경력3'],
  },
  {
    id: '08', name: '백혜원', photo: '/photos/portrait-9.png', category: '공예·미술',
    title: '손끝에서 피어나는 한지 공예',
    description: '한지를 찢고 겹쳐 붙여 일상에서 쓸 수 있는 소품을 만듭니다. 가위 없이도 참여할 수 있도록 재료를 준비합니다.',
    audience: ['어르신', '아동'], programs: ['한지 공예', '전통 문양 콜라주', '나만의 책갈피 만들기'],
    certifications: ['백혜원 자격증1', '백혜원 자격증2', '백혜원 자격증3', '백혜원 자격증4', '백혜원 자격증5'],
    educationCareer: ['백혜원 학력1', '백혜원 학력2', '백혜원 경력1', '백혜원 경력2', '백혜원 경력3'],
  },
  {
    id: '09', name: '최영희', photo: '/photos/portrait-7.png', category: '공예·미술',
    title: '신명나는 우리가락 장구 공연',
    description: '우리 전통 가락의 구수한 멋과 향연을 풍요로운 장구소리로 들려 드립니다.',
    audience: ['어르신', '아동'], programs: ['장구 공연', '전통 소리 첫걸음', '장구 알아가기'],
    certifications: ['최영희 자격증1', '최영희 자격증2', '최영희 자격증3', '최영희 자격증4', '최영희 자격증5'],
    educationCareer: ['최영희 학력1', '최영희 학력2', '최영희 경력1', '최영희 경력2', '최영희 경력3'],
  },
  {
    id: '10', name: '박송이', photo: '/photos/portrait-8.png', category: '레크리에이션',
    title: '어르신들의 신명나는 춤사위',
    description: '손가락 부터 발끝 그리고 어깨까지 흥겨운 시간을 선사합니다.',
    audience: ['어르신', '장애인'], programs: ['웃음치료 교실', '공감 소통', '미니 운동회'],
    certifications: ['박송이 자격증1', '박송이 자격증2', '박송이 자격증3', '박송이 자격증4', '박송이 자격증5'],
    educationCareer: ['박송이 학력1', '박송이 학력2', '박송이 경력1', '박송이 경력2', '박송이 경력3'],
  },
]

// 2026년에 진행한 정기클래스. 사진은 public/photos/class-<id>.webp를 사용합니다.
export const classes = [
  {
    id: '3', month: '3월', title: '신나는 건강체조', date: '3월 16일(월) 오후 7시',
    text: '나이가 들수록 근육만큼 중요한 ‘활짝 웃는 마음’. 시니어의 몸과 마음을 어루만지는 체조 시간이었습니다.',
    teacher: '오정화 대표', role: '한국평생교육복지센터',
  },
  {
    id: '4', month: '4월', title: '바른자세, 평생건강', date: '4월 20일(월) 오후 7시',
    text: '거북목과 허리·관절 통증, 오십견, 발바닥 통증까지. 일상에서 몸을 지키는 바른 자세를 배웠습니다.',
    teacher: '이상준 상임이사', role: '(사)몸펴기생활운동협회',
  },
  {
    id: '5', month: '5월', title: '치매예방 레크리에이션', date: '5월 18일(월) 오후 7시~9시',
    text: '함께 웃으며 기억력을 지키는 레크리에이션. 몸과 마음이 젊어지는 활기찬 활동을 나눴습니다.',
    teacher: '이순자 대표', role: '대한백세웃음체조연구소',
  },
  {
    id: '6', month: '6월', title: '시니어운동 지도자 실무특강', date: '6월 15일(월) 오후 7시',
    text: '어르신 맞춤형 수업 노하우와 체어댄스·밴드체조·레크리에이션 실습. 현장에 바로 쓰는 프로그램 구성을 다뤘습니다.',
    teacher: '이희숙 이사', role: '서울 코리아노블라인댄스협회 성북지부장',
  },
  { id: '7', month: '7–8월', title: '여름 휴강', text: '무더운 여름, 재충전의 시간을 가졌습니다.', rest: true },
  {
    id: '9', month: '9월', title: '어르신을 위한 실버인지미술', date: '9월 21일(월) 오후 7시',
    text: '오감을 자극하는 미술 활동으로 기억력과 소근육을 쓰고, 협동 작품을 만들며 교류했습니다.',
    teacher: '윤숙진 강사', role: '실버인지미술',
  },
  {
    id: '10', month: '10월', title: '시니어 레크리에이션 스킬', date: '10월 19일(월) 오후 7시',
    text: '누구나 쉽게 따라 하고 현장에서 바로 활용하는 소통과 즐거움의 기술. 분위기를 바꾸는 진행법을 익혔습니다.',
    teacher: '위수복 강사', role: '피움스토리 시니어 강사',
  },
  {
    id: '11', month: '11월', title: '힐링 뮤직테라피', date: '11월 16일(월) 오후 7시',
    text: '타악기와 컵타 연주로 리듬을 나누며 스트레스를 풀고, 음악으로 소통하는 시간을 가졌습니다.',
    teacher: '최상은 이사', role: '충북여가문화협회 · 여가문화연구소 수석강사',
  },
]
