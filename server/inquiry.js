import { audiences, fields as topics, instructors, sampleProfiles } from '../src/catalog.js'

const emailPattern = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/
const mobilePattern = /^01[016789][ -]?\d{3,4}[ -]?\d{4}$/
const senderPattern = /^\d{8,12}$/

function parseInstructorEmails(value) {
  if (!value) return {}
  try {
    const parsed = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return Object.fromEntries(Object.entries(parsed)
      .filter(([id, email]) => /^\d{2}$/.test(id) && typeof email === 'string' && emailPattern.test(email)))
  } catch {
    return {}
  }
}

export function instructorEmailsFromProfiles(profiles) {
  if (!Array.isArray(profiles)) return {}
  return Object.fromEntries(profiles
    .filter(profile => /^[A-Za-z0-9_-]{1,50}$/.test(profile?.id) && typeof profile.email === 'string' && emailPattern.test(profile.email))
    .map(profile => [profile.id, profile.email]))
}

export function validate(data, availableInstructors = instructors) {
  if (!data || data.website || data.consent !== 'yes') return null
  // Membership questions come from individuals, so an affiliation is optional there.
  const kind = data.kind ?? 'matching'
  if (kind !== 'matching' && kind !== 'member') return null
  const result = { kind }
  for (const [key, limit] of Object.entries({ organization: 80, manager: 40, phone: 16, message: 1500 })) {
    const value = data[key]
    if (typeof value !== 'string' || value.length > limit || value.includes('\0')) return null
    if (!value.trim() && !(kind === 'member' && key === 'organization')) return null
    if (key !== 'message' && /[\r\n]/.test(value)) return null
    result[key] = value.trim()
  }
  if (!/^0\d{1,2}[ -]?\d{3,4}[ -]?\d{4}$/.test(result.phone)) return null
  if (kind === 'member') return result
  const profile = availableInstructors.find(p => p.id === data.instructor)
  if (!profile && data.instructor !== '') return null
  result.instructor = profile
    ? [profile.name, profile.category, sampleProfiles && '예시 프로필과 유사한 수업 요청'].filter(Boolean).join(' · ')
    : '협회 추천'
  result.instructorId = profile?.id || ''
  // Optional choices must match the published lists. Blank means undecided.
  for (const [key, choices] of [['topic', topics.map(f => f.name)], ['audience', audiences]]) {
    const value = data[key] ?? ''
    if (value !== '' && !choices.includes(value)) return null
    result[key] = value || '미정'
  }
  // Contact details may go to the chosen instructor only with this separate consent.
  result.share = Boolean(profile) && data.share === 'yes'
  return result
}

export function mailConfig(env) {
  const { CONTACT_TO: to, CONTACT_CC: cc } = env
  const address = emailPattern
  if (!to || !address.test(to)) return null
  if (cc && (!address.test(cc) || cc.toLowerCase() === to.toLowerCase())) return null
  // One app password is sufficient. A Gmail login always uses Google's TLS endpoint.
  const gmail = env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '')
  const gmailAccount = [to, cc].find(value => value && /@gmail\.com$/i.test(value))
  const user = gmail ? gmailAccount : env.SMTP_USER
  const pass = gmail || env.SMTP_PASSWORD
  const from = gmail ? gmailAccount : env.SMTP_FROM || to
  if (!user || !pass || !address.test(from) || (gmail && gmail.length !== 16)) return null
  const port = gmail ? 465 : Number(env.SMTP_PORT || 465)
  return {
    to, cc, from, instructorEmails: parseInstructorEmails(env.INSTRUCTOR_EMAILS),
    sms: env.SOLAPI_API_KEY && env.SOLAPI_API_SECRET && env.SOLAPI_SENDER && senderPattern.test(env.SOLAPI_SENDER.replace(/\D/g, ''))
      ? { apiKey: env.SOLAPI_API_KEY, apiSecret: env.SOLAPI_API_SECRET, sender: env.SOLAPI_SENDER.replace(/\D/g, '') }
      : null,
    options: {
      host: gmail ? 'smtp.gmail.com' : env.SMTP_HOST || 'smtp.daum.net', port,
      secure: port === 465, requireTLS: true, auth: { user, pass },
      connectionTimeout: 7000, greetingTimeout: 5000, socketTimeout: 10000,
      disableUrlAccess: true, disableFileAccess: true,
    },
  }
}

export function composeMessage(fields, config) {
  const { kind, organization, manager, phone, instructor, topic, audience, share, message } = fields
  const member = kind === 'member'
  const instructorEmail = !member && share && fields.instructorId
    ? config.instructorEmails?.[fields.instructorId]
    : undefined
  const recipient = value => Array.isArray(value) ? value.join(',') : value
  const to = member ? recipient(config.memberTo || config.to) : (instructorEmail || recipient(config.to))
  const instructorProfile = !member && share && fields.instructorId ? config.instructorProfiles?.[fields.instructorId] : undefined
  const recipientPhone = member ? config.memberPhone : (instructorProfile?.phone || config.matchingPhone)
  const copies = [instructorEmail ? undefined : config.cc]
    .filter(Boolean)
    .filter((email, index, list) => list.findIndex(item => item.toLowerCase() === email.toLowerCase()) === index)
  const cc = copies.join(',')
  return {
    from: { name: '충북여가문화협회', address: config.from },
    to,
    ...(cc && { cc }),
    recipientPhone,
    smsText: `[충북여가문화협회] ${member ? '정기클래스 회원' : '강사 매칭'} 문의가 접수되었습니다. 담당자: ${manager}, 연락처: ${phone}. 상세 내용은 이메일을 확인해 주세요.`,
    subject: member ? '[충북여가문화협회] 정기클래스 회원 등록 문의' : '[충북여가문화협회] 새로운 강사 매칭 문의',
    text: [
      ...(member
        ? ['이름: ' + manager, '연락처: ' + phone, '소속: ' + (organization || '미기재'), '개인정보 수집·이용: 동의']
        : [
          '기관명: ' + organization, '담당자: ' + manager, '연락처: ' + phone,
          '희망 강사: ' + instructor, '희망 분야: ' + topic, '참여 대상: ' + audience,
          '개인정보 수집·이용: 동의', '희망 강사에게 정보 전달: ' + (share ? '동의' : '동의하지 않음'),
        ]),
      '접수 시각: ' + new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
      '', '문의 내용', message,
    ].join('\n'),
  }
}
