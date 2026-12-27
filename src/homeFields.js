import { fields } from './catalog'

const extraFields = [
  { name: '책읽기', photo: '/photos/field-recreation.webp', focus: '50%', text: '책을 함께 읽고 이야기를 나누며 생각과 경험을 자연스럽게 나눕니다.', programs: [] },
  { name: '우리가락 배우기(민요)', photo: '/photos/field-music.webp', focus: '50%', text: '우리 가락과 민요를 배우며 노래와 장단으로 즐겁게 소통합니다.', programs: [] },
]

export const defaultHomeFields = [...fields, ...extraFields].map(field => ({
  name: field.name,
  photo: field.photo,
  focus: field.focus || '50%',
  text: field.text || '',
  programs: (field.programs || []).slice(0, 5),
}))
