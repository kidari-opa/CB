// 메뉴, 이전 한 페이지 주소, 빌드할 HTML이 같은 경로를 사용합니다.
export const pages = [
  { id: 'home', path: '/', label: '홈', sections: ['home'] },
  {
    id: 'about', path: '/about/', label: '협회 소개', sections: ['about'],
    description: '2014년부터 이어 온 충북여가문화협회의 발자취와 여가·문화·건강 교육 활동을 소개합니다. ‘함께하는 우리’를 들어 보세요.',
  },
  {
    id: 'classes', path: '/classes/', label: '정기클래스', sections: ['classes'],
    description: '정기클래스 회원 모집 안내와 월별 수업 이력을 살펴보고 회원 등록을 문의하세요.',
  },
  {
    id: 'matching', path: '/matching/', label: '강사 매칭', sections: ['fields', 'instructors', 'steps'],
    description: '매칭 분야와 절차를 살펴보고, 수업 분야와 참여 대상에 맞는 강사 프로필을 찾아보세요.',
  },
  {
    id: 'contact', path: '/contact/', label: '자주 묻는 질문', sections: ['faq', 'contact'],
    description: '강사 매칭과 정기클래스에 대한 자주 묻는 질문을 확인하고 협회에 문의하세요.',
  },
]

export function pageForPath(pathname) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/')
  return pages.find(page => page.path === path)
}

export function legacyDestination({ pathname, hash, search }) {
  if (pageForPath(pathname)?.id !== 'home') return
  const page = pages.find(item => item.sections.includes(hash.slice(1)))
  if (page && page.id !== 'home') return page.path + search + hash
}

export const profilesLink = field => '/matching/' + (field ? '?' + new URLSearchParams({ field }) : '') + '#instructors'
export const inquiryLink = instructor => '/contact/' + (instructor ? '?' + new URLSearchParams({ instructor }) : '') + '#contact'
export const membershipLink = '/contact/?kind=member#contact'
