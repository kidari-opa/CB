import { fields } from './catalog.js'

export const filterHomeFields = value => Array.isArray(value) ? value : []

const extraFields = [
  { name: '책읽기', photo: '/photos/field-recreation.webp', focus: '50%', text: '책을 함께 읽고 이야기를 나누며 생각과 경험을 자연스럽게 나눕니다.', programs: [] },
  { name: '우리 전통 배우기', photo: '/photos/field-music.webp', focus: '50%', text: '우리 소리와 전통 놀이를 배우며 세대와 세대를 잇는 즐거움을 만듭니다.', programs: ['민요 배우기', '전통 놀이', '우리 가락 함께 부르기'] },
]

export const defaultHomeFields = filterHomeFields([...fields, ...extraFields]).map(field => ({
  name: field.name,
  photo: field.photo,
  focus: field.focus || '50%',
  text: field.text || '',
  programs: (field.programs || []).slice(0, 5),
}))
