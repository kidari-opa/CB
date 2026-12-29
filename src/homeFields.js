import { fields } from './catalog.js'

const removedHomeFieldNames = new Set(['우리가락 배우기(민요)', '우리가락 배우기'])

export const filterHomeFields = value => Array.isArray(value)
  ? value.filter(field => !removedHomeFieldNames.has(field?.name))
  : []

const extraFields = [
  { name: '책읽기', photo: '/photos/field-recreation.webp', focus: '50%', text: '책을 함께 읽고 이야기를 나누며 생각과 경험을 자연스럽게 나눕니다.', programs: [] },
]

export const defaultHomeFields = filterHomeFields([...fields, ...extraFields]).map(field => ({
  name: field.name,
  photo: field.photo,
  focus: field.focus || '50%',
  text: field.text || '',
  programs: (field.programs || []).slice(0, 5),
}))
