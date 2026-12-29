import { useEffect, useState } from 'react'
import { defaultAboutContent, readActivityGuide } from './aboutContent'

// 기존 저장 형식을 유지합니다. 소개글과 세 가지 안내의 표시 위치는 페이지별로 다릅니다.
export default function useAssociationContent() {
  const [content, setContent] = useState(defaultAboutContent)
  useEffect(() => {
    fetch('/api/about-content').then(response => response.ok ? response.json() : null).then(value => {
      if (value?.purpose && Array.isArray(value.facts) && value.facts.length === 3) setContent(value)
    }).catch(() => {})
  }, [])
  return { story: content.story, ...readActivityGuide(content) }
}
