import nodemailer from 'nodemailer'
import { instructors, sampleProfiles } from '../src/catalog.js'

export function validate(data) {
  if (!data || data.website || data.consent !== 'yes') return null
  const result = {}
  for (const [key, limit] of Object.entries({ organization: 80, manager: 40, phone: 16, message: 1500 })) {
    const value = data[key]
    if (typeof value !== 'string' || !value.trim() || value.length > limit || value.includes('\0')) return null
    if (key !== 'message' && /[\r\n]/.test(value)) return null
    result[key] = value.trim()
  }
  if (!/^0\d{1,2}[ -]?\d{3,4}[ -]?\d{4}$/.test(result.phone)) return null
  const profile = instructors.find(p => p.id === data.instructor)
  if (!profile && data.instructor !== '') return null
  result.instructor = profile
    ? [profile.name, profile.category, sampleProfiles && '예시 프로필과 유사한 수업 요청'].filter(Boolean).join(' · ')
    : '협회 추천'
  return result
}

export function mailConfig(env) {
  const { SMTP_USER: user, SMTP_PASSWORD: pass, CONTACT_TO: to } = env
  const from = env.SMTP_FROM || to
  const address = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/
  if (!user || !pass || !to || !address.test(to) || !address.test(from)) return null
  const port = Number(env.SMTP_PORT || 465)
  return {
    to, from,
    options: {
      host: env.SMTP_HOST || 'smtp.daum.net', port,
      secure: port === 465, requireTLS: true, auth: { user, pass },
      connectionTimeout: 7000, greetingTimeout: 5000, socketTimeout: 10000,
      disableUrlAccess: true, disableFileAccess: true,
    },
  }
}

export async function sendInquiry(fields, config, createTransport = nodemailer.createTransport) {
  const transport = createTransport(config.options)
  const { organization, manager, phone, instructor, message } = fields
  const info = await transport.sendMail({
    from: { name: '충북여가문화협회', address: config.from },
    to: config.to,
    subject: '[충북여가문화협회] 새로운 강사 매칭 문의',
    text: [
      '기관명: ' + organization, '담당자: ' + manager, '연락처: ' + phone,
      '희망 강사: ' + instructor, '개인정보 수집·이용: 동의',
      '접수 시각: ' + new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
      '', '문의 내용', message,
    ].join('\n'),
  })
  if (!info.accepted?.length) throw new Error('Delivery refused')
}
