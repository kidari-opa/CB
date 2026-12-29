import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Check, ImagePlus, LogOut, Mail, Plus, Save, Trash2, Upload } from 'lucide-react'
import { audiences, fields } from './catalog'
import { defaultHomeFields } from './homeFields'
import { defaultHomeContent } from './homeContent'
import { associationUpdate, defaultAboutContent, defaultStory } from './aboutContent'
import { defaultClassContent } from './classContent'
import { defaultPrivacyContent } from './privacyContent'
import { defaultFaqContent } from './faqContent'
import { pages } from './pages'

const MIN_IMAGE_DIMENSION = 600
const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024
const MAX_STORED_IMAGE_DIMENSION = 1200

const blank = () => ({ id: String(Date.now()).slice(-4), name: '', photo: '/photos/portrait-1.webp', category: '레크리에이션', categories: ['레크리에이션'], title: '', description: '', email: '', phone: '', audience: ['어르신'], programs: [], certifications: [], educationCareer: [] })

function Field({ label, value, onChange, wide = false, type = 'text' }) { return <label className={wide ? 'admin-wide' : ''}><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} /></label> }
function FiveFields({ label, value, onChange }) { const items = Array.from({ length: 5 }, (_, i) => value?.[i] || ''); return <fieldset className="admin-wide admin-five"><legend>{label} <small>필요한 칸만 입력</small></legend>{items.map((item, index) => <input key={index} placeholder={`${label} ${index + 1}`} value={item} onChange={e => { const next = [...items]; next[index] = e.target.value; onChange(next.filter(Boolean)) }} />)}</fieldset> }
function CustomOptionAdder({ label, placeholder, onAdd }) { const [value, setValue] = useState(''); const add = () => { const next = value.trim(); if (!next) return; onAdd(next); setValue('') }; return <div className="admin-custom-option"><input value={value} placeholder={placeholder} aria-label={label} onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} /><button type="button" className="button outline small" onClick={add}>추가하기</button></div> }
function RemoveSelected({ label, values, onChange }) { return <button type="button" className="admin-remove-selected" disabled={!values.length} onClick={() => onChange([])}>선택된 {label} 삭제</button> }
function ProgramPicker({ value, onChange, extraOptions = [] }) { const options = useMemo(() => [...new Set([...fields.flatMap(field => field.programs), ...extraOptions, ...value])], [extraOptions, value]); return <fieldset className="admin-wide admin-programs"><legend>진행 프로그램 <small>목록에서 선택하거나 아래에서 직접 추가하세요</small></legend><div>{options.map(program => <label key={program}><input type="checkbox" checked={value.includes(program)} onChange={e => onChange(e.target.checked ? [...value, program] : value.filter(item => item !== program))} /><span><Check size={15} />{program}</span></label>)}</div><CustomOptionAdder label="새 진행 프로그램" placeholder="새 진행 프로그램 입력" onAdd={program => onChange(value.includes(program) ? value : [...value, program])} /><RemoveSelected label="진행 프로그램" values={value} onChange={onChange} /></fieldset> }
function Settings({ settings, setSettings, onSave, message }) { const emailValues = key => Array.from({ length: 2 }, (_, index) => Array.isArray(settings[key]) ? settings[key][index] || '' : index === 0 ? settings[key] || '' : ''); const updateEmail = (key, index, value) => { const next = emailValues(key); next[index] = value; setSettings({ ...settings, [key]: next }) }; const emailField = (key, label) => <fieldset className="admin-wide admin-email-fields"><legend>{label} <small>최소 1개, 최대 2개</small></legend>{emailValues(key).map((value, index) => <input key={index} type="email" placeholder={`${label} ${index + 1}`} value={value} onChange={event => updateEmail(key, index, event.target.value)} required={index === 0} />)}</fieldset>; const phoneField = (key, label) => <label><span>{label}</span><input type="tel" inputMode="tel" placeholder="010-0000-0000" value={settings[key] || ''} onChange={event => setSettings({ ...settings, [key]: event.target.value })} required /></label>; return <section className="admin-editor admin-settings"><div className="admin-editor-head"><div><span className="field">문의 발송 설정</span><h2>대표 메일·전화 관리</h2></div><Mail size={28} /></div><p>협회 추천 문의와 정기클래스 회원 문의를 각각 대표 메일과 휴대폰으로 받습니다. 선택한 강사에게 정보 전달에 동의한 문의는 강사별 메일과 휴대폰으로 발송됩니다.</p><div className="admin-form">{emailField('matchingEmail', '협회 추천 대표 메일 주소')}{phoneField('matchingPhone', '협회 추천 담당자 전화번호')}{emailField('memberEmail', '정기클래스 회원 메일 주소')}{phoneField('memberPhone', '정기클래스 담당자 전화번호')}</div><div className="admin-actions"><button className="button dark" onClick={onSave}><Save size={18} /> 문의 발송 설정 저장</button>{message && <p className="admin-message">{message}</p>}</div></section> }
function AboutSettings({ content, setContent, onSave, message }) {
  const story = content.story || defaultStory
  const update = (key, value) => setContent({ ...content, story: { ...story, [key]: value } })
  const updateMilestone = (index, key, value) => update('milestones', story.milestones.map((entry, i) => i === index ? { ...entry, [key]: value } : entry))
  const addMilestone = () => update('milestones', [...story.milestones, { date: '', title: '', event: '', description: '' }])
  const paragraph = (label, key, rows) => <label className="admin-wide"><span>{label}</span>
    <textarea rows={rows} value={story[key]} onChange={event => update(key, event.target.value)} /></label>

  return <section className="admin-editor admin-about-settings">
    <div className="admin-editor-head"><div><span className="field">사이트 콘텐츠</span><h2>협회 소개 수정</h2></div><button type="button" className="button outline small" onClick={addMilestone}><Plus size={17} /> 연혁 추가</button></div>
    <p>소개글과 연혁, 맺음말을 수정할 수 있습니다. 빈 줄을 넣으면 문단이 나뉩니다. 소개글에서 비워 둔 항목에는 기본 문구가 표시됩니다.</p>
    <div className="admin-form">
      {paragraph('슬로건', 'slogan', 2)}
      {paragraph('인사말과 협회 소개', 'introduction', 8)}
      {story.milestones.map((entry, i) => <fieldset key={i} className="admin-wide admin-about-fact">
        <legend>연혁 {i + 1}</legend>
        <Field label="시기" value={entry.date} onChange={value => updateMilestone(i, 'date', value)} />
        <Field label="제목" value={entry.title} onChange={value => updateMilestone(i, 'title', value)} />
        <Field label="주요 활동" value={entry.event} onChange={value => updateMilestone(i, 'event', value)} />
        <label><span>내용</span><textarea rows="6" value={entry.description} onChange={event => updateMilestone(i, 'description', event.target.value)} /></label>
      </fieldset>)}
      <Field wide label="맺음말 제목" value={story.invitationTitle} onChange={value => update('invitationTitle', value)} />
      {paragraph('초대 글', 'invitation', 5)}
      {paragraph('강조 문구', 'motto', 3)}
      {paragraph('마무리 인사', 'thanks', 2)}
    </div>
    <div className="admin-actions"><button className="button dark" onClick={onSave}><Save size={18} /> 협회 소개 저장</button>{message && <p className="admin-message">{message}</p>}</div>
  </section>
}

function ActivityFact({ title, index, content, setContent }) {
  const fact = content.facts[index]
  const update = (key, value) => setContent(previous => ({
    ...previous,
    facts: previous.facts.map((item, i) => i === index ? { ...item, [key]: value } : item),
  }))
  return <fieldset className="admin-wide admin-about-fact">
    <legend>{title}</legend>
    <Field label="항목 제목" value={fact.label} onChange={value => update('label', value)} />
    <Field label="강조 문구" value={fact.headline} onChange={value => update('headline', value)} />
    <label><span>설명</span><textarea rows="3" value={fact.description} onChange={event => update('description', event.target.value)} /></label>
  </fieldset>
}

function MatchingSettings({ content, setContent, onSave, message }) {
  return <section className="admin-editor admin-about-settings">
    <div className="admin-editor-head"><div><span className="field">사이트 콘텐츠</span><h2>강사 매칭 안내</h2></div></div>
    <div className="admin-form">
      <label className="admin-wide"><span>강사 매칭 소개 문구</span>
        <textarea rows="4" value={content.purpose} onChange={event => setContent({ ...content, purpose: event.target.value })} /></label>
      <ActivityFact title="매칭 분야" index={0} content={content} setContent={setContent} />
      <ActivityFact title="참여 대상" index={1} content={content} setContent={setContent} />
    </div>
    <div className="admin-actions"><button className="button dark" onClick={onSave}><Save size={18} /> 강사 매칭 안내 저장</button>{message && <p className="admin-message">{message}</p>}</div>
  </section>
}

function RecruitmentSettings({ content, setContent, aboutContent, setAboutContent, onSave, message }) {
  const audiencesValue = content.audiences || defaultClassContent.audiences
  const update = (key, value) => setContent({ ...content, [key]: value })
  const updateAudience = (index, key, value) => setContent({ ...content, audiences: audiencesValue.map((audience, audienceIndex) => audienceIndex === index ? { ...audience, [key]: value } : audience) })
  return <section className="admin-editor admin-class-settings"><div className="admin-editor-head"><div><span className="field">정기클래스</span><h2>회원모집 수정</h2></div></div><p>회원모집에 표시되는 문구와 모집 대상 내용을 수정합니다. 입력한 글자와 줄바꿈이 홈페이지에 그대로 표시됩니다.</p><div className="admin-form"><label className="admin-wide"><span>회원모집 제목</span><textarea rows="3" value={content.recruitTitle} onChange={event => update('recruitTitle', event.target.value)} /></label>{content.recruitParagraphs.map((paragraph, index) => <label className="admin-wide" key={index}><span>회원모집 설명 {index + 1}</span><textarea rows="4" value={paragraph} onChange={event => update('recruitParagraphs', content.recruitParagraphs.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} /></label>)}<Field label="회원 등록 버튼" value={content.recruitButton} onChange={value => update('recruitButton', value)} /><Field wide label="회원모집 하단 안내" value={content.recruitNote} onChange={value => update('recruitNote', value)} /><label className="admin-wide"><span>모집 대상 제목</span><input value={content.audienceTitle} onChange={event => update('audienceTitle', event.target.value)} /></label>{audiencesValue.map((audience, index) => <fieldset key={index} className="admin-wide admin-class-audience"><legend>모집 대상 {index + 1}</legend><Field label="대상 제목" value={audience.title} onChange={value => updateAudience(index, 'title', value)} /><label><span>대상 설명</span><textarea rows="3" value={audience.text} onChange={event => updateAudience(index, 'text', event.target.value)} /></label></fieldset>)}
    <ActivityFact title="정기클래스 회원 모집 안내" index={2} content={aboutContent} setContent={setAboutContent} />
  </div><div className="admin-actions"><button className="button dark" onClick={onSave}><Save size={18} /> 회원모집 내용 저장</button>{message && <p className="admin-message">{message}</p>}</div></section>
}

function HistorySettings({ content, setContent, onSave, message }) {
  const historyItems = content.historyItems || defaultClassContent.historyItems
  const update = (key, value) => setContent({ ...content, [key]: value })
  const updateHistory = (index, key, value) => setContent({ ...content, historyItems: historyItems.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item) })
  return <section className="admin-editor admin-class-settings"><div className="admin-editor-head"><div><span className="field">정기클래스</span><h2>수업 이력 수정</h2></div></div><p>월별 수업을 수정합니다. 강의가 없는 달은 항목을 삭제하지 않고 ‘홈페이지에 표시’ 체크를 해제하면 홈페이지에서만 숨길 수 있습니다. 나중에 다시 체크하면 복원됩니다.</p><div className="admin-form"><label className="admin-wide"><span>수업 이력 제목</span><input value={content.historyTitle} onChange={event => update('historyTitle', event.target.value)} /></label><label className="admin-wide"><span>수업 이력 안내</span><textarea rows="4" value={content.historyIntro} onChange={event => update('historyIntro', event.target.value)} /></label><div className="admin-wide admin-history-list"><h3>월별 수업</h3><p className="admin-history-help">7월과 8월은 각각 입력할 수 있습니다. 제목과 설명은 선택 입력이며, 표시하지 않을 달은 상단 체크를 해제하세요.</p>{historyItems.map((item, index) => <fieldset key={item.id || index} className="admin-history-item"><legend><label><input type="checkbox" checked={item.visible !== false} onChange={event => updateHistory(index, 'visible', event.target.checked)} /> 홈페이지에 표시 · {item.month}</label></legend><Field label="월 표시" value={item.month} onChange={value => updateHistory(index, 'month', value)} /><Field label="수업 제목" value={item.title} onChange={value => updateHistory(index, 'title', value)} /><PhotoUpload label="수업 사진" photo={item.photo} onChange={photo => updateHistory(index, 'photo', photo)} onError={() => {}} /><label className="admin-wide"><span>수업 설명</span><textarea rows="3" value={item.text} onChange={event => updateHistory(index, 'text', event.target.value)} /></label><Field label="일시" value={item.date || ''} onChange={value => updateHistory(index, 'date', value)} /><Field label="강사" value={item.teacher || ''} onChange={value => updateHistory(index, 'teacher', value)} /><Field label="강사 소속" value={item.role || ''} onChange={value => updateHistory(index, 'role', value)} /></fieldset>)}</div></div><div className="admin-actions"><button className="button dark" onClick={onSave}><Save size={18} /> 수업 이력 저장</button>{message && <p className="admin-message">{message}</p>}</div></section>
}

function PrivacySettings({ content, setContent, onSave, message }) {
  const sections = content.sections || defaultPrivacyContent.sections
  const updateSection = (index, key, value) => setContent({ ...content, sections: sections.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item) })
  return <section className="admin-editor admin-about-settings"><div className="admin-editor-head"><div><span className="field">사이트 콘텐츠</span><h2>개인정보처리방침 수정</h2></div></div><p>개인정보처리방침의 안내 문구와 1번부터 20번까지의 항목을 수정할 수 있습니다. 체크를 해제한 항목은 공개 페이지에 표시되지 않습니다. 1번과 5번은 한 줄에 열 내용을 `|`로 구분해 입력하면 표로 표시됩니다. 20번은 `버전 | 내용` 형식으로 입력하면 버전·내용 표로 표시됩니다.</p><div className="admin-form"><label className="admin-wide"><span>처리방침 도입 문구</span><textarea rows="4" value={content.intro || ''} onChange={event => setContent({ ...content, intro: event.target.value })} /></label><div className="admin-wide admin-history-list"><h3>개인정보처리방침 항목</h3>{sections.map((item, index) => <fieldset key={item.id || index} className="admin-history-item"><legend><label><input type="checkbox" checked={item.visible !== false} onChange={event => updateSection(index, 'visible', event.target.checked)} /> 홈페이지에 표시 · {index + 1}번</label></legend><Field label="항목 제목" value={item.title || ''} onChange={value => updateSection(index, 'title', value)} /><label className="admin-wide"><span>항목 내용</span><textarea rows="6" value={item.body || ''} onChange={event => updateSection(index, 'body', event.target.value)} /></label></fieldset>)}</div></div><div className="admin-actions"><button className="button dark" onClick={onSave}><Save size={18} /> 개인정보처리방침 저장</button>{message && <p className="admin-message">{message}</p>}</div></section>
}

function FaqSettings({ items, setItems, onSave, message }) {
  const addItem = () => setItems(current => [...current, { id: `faq-${Date.now()}`, question: '', answer: '' }])
  const updateItem = (index, key, value) => setItems(current => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item))
  const removeItem = index => { if (confirm('이 자주 묻는 질문을 삭제할까요?')) setItems(current => current.filter((_, itemIndex) => itemIndex !== index)) }
  return <section className="admin-editor admin-faq-settings"><div className="admin-editor-head"><div><span className="field">사이트 콘텐츠</span><h2>자주 묻는 질문 관리</h2></div><button type="button" className="button outline small" onClick={addItem}><Plus size={17} /> 질문 추가</button></div><p>홈페이지의 자주 묻는 질문을 자유롭게 추가, 수정, 삭제할 수 있습니다. 질문과 답변을 입력한 뒤 저장하세요.</p><div className="admin-faq-list">{items.map((item, index) => <fieldset key={item.id || index} className="admin-faq-item"><legend>질문 {index + 1}<button type="button" className="admin-remove-selected" onClick={() => removeItem(index)}>삭제</button></legend><label><span>질문</span><input value={item.question} onChange={event => updateItem(index, 'question', event.target.value)} placeholder="질문을 입력하세요" /></label><label><span>답변</span><textarea rows="5" value={item.answer} onChange={event => updateItem(index, 'answer', event.target.value)} placeholder="답변을 입력하세요" /></label></fieldset>)}</div><div className="admin-actions"><button type="button" className="button outline small" onClick={addItem}><Plus size={17} /> 질문 추가</button><button type="button" className="button dark" onClick={onSave}><Save size={18} /> FAQ 저장</button>{message && <p className="admin-message">{message}</p>}</div></section>
}

function HomeFieldsSettings({ fields: homeFields, setFields, homeContent, setHomeContent, onSave, message }) { const [selectedFields, setSelectedFields] = useState(new Set()); const addField = () => setFields(items => [...items, { name: '', photo: '/photos/field-recreation.webp', focus: '50%', text: '', programs: ['', '', '', '', ''] }]); const update = (index, key, value) => setFields(items => items.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item)); const updateProgram = (index, programIndex, value) => setFields(items => items.map((item, itemIndex) => { if (itemIndex !== index) return item; const programs = Array.from({ length: 5 }, (_, valueIndex) => item.programs?.[valueIndex] || ''); programs[programIndex] = value; return { ...item, programs } })); const toggleField = index => setSelectedFields(current => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next }); const removeSelectedFields = () => { if (!selectedFields.size) return; setFields(items => items.filter((_, index) => !selectedFields.has(index))); setSelectedFields(new Set()) }; return <section className="admin-editor admin-home-fields"><div className="admin-editor-head"><div><span className="field">첫 화면 콘텐츠</span><h2>홈페이지 분야 화면 관리</h2></div><button type="button" className="button outline small" onClick={addField}><Plus size={17} /> 분야카드 추가</button></div><p>홈페이지 첫 화면의 문구와 분야 카드마다 그림·소제목을 수정할 수 있습니다.</p><fieldset className="admin-wide admin-about-fact"><legend>홈페이지 첫 화면 문구</legend><Field label="첫 줄" value={homeContent.heroLead} onChange={value => setHomeContent({ ...homeContent, heroLead: value })} /><Field label="강조 기관명" value={homeContent.heroBrand} onChange={value => setHomeContent({ ...homeContent, heroBrand: value })} /><Field label="강조 기관명 뒤 문구" value={homeContent.heroTail} onChange={value => setHomeContent({ ...homeContent, heroTail: value })} /><label className="admin-wide"><span>홈페이지 소개 문구</span><textarea rows="3" value={homeContent.heroDescription || ''} onChange={event => setHomeContent({ ...homeContent, heroDescription: event.target.value })} /></label></fieldset><div className="admin-home-field-list">{homeFields.map((item, index) => <fieldset key={`home-field-${index}`} className="admin-home-field"><legend><label><input type="checkbox" checked={selectedFields.has(index)} onChange={() => toggleField(index)} /> {index + 1}. 분야 카드 선택</label></legend><Field label="분야명" value={item.name} onChange={value => update(index, 'name', value)} /><PhotoUpload label="사진" photo={item.photo} onChange={photo => update(index, 'photo', photo)} onError={() => {}} /><div className="admin-subtitles"><span>소제목 <small>최대 5개</small></span>{Array.from({ length: 5 }, (_, programIndex) => <input key={programIndex} placeholder={`소제목 ${programIndex + 1}`} value={item.programs?.[programIndex] || ''} onChange={event => updateProgram(index, programIndex, event.target.value)} />)}</div></fieldset>)}</div><div className="admin-actions"><button type="button" className="button outline small" disabled={!selectedFields.size} onClick={removeSelectedFields}><Trash2 size={17} /> 선택된 분야카드 삭제</button><button type="button" className="button dark" onClick={onSave}><Save size={18} /> 홈페이지 분야 저장</button>{message && <p className="admin-message">{message}</p>}</div></section> }

function optimizeImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    const url = URL.createObjectURL(file)
    image.onload = () => {
      URL.revokeObjectURL(url)
      if (image.naturalWidth < MIN_IMAGE_DIMENSION || image.naturalHeight < MIN_IMAGE_DIMENSION) {
        reject(new Error(`사진은 가로·세로 각각 ${MIN_IMAGE_DIMENSION}px 이상이어야 합니다.`))
        return
      }
      const scale = Math.min(1, MAX_STORED_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.naturalWidth * scale)
      canvas.height = Math.round(image.naturalHeight * scale)
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.86))
    }
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('이미지를 읽을 수 없습니다.')) }
    image.src = url
  })
}

function PhotoUpload({ label = '강사 사진', photo, onChange, onError }) {
  const select = async event => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) { onError('PNG 또는 JPG(JPEG) 파일만 올릴 수 있습니다.'); return }
    if (file.size > MAX_IMAGE_FILE_SIZE) { onError('원본 사진은 5MB 이하로 올려 주세요.'); return }
    try { onChange(await optimizeImage(file)); onError('') } catch (error) { onError(error.message) }
  }
  return <fieldset className="admin-wide admin-photo"><legend>{label}</legend><div className="admin-photo-grid"><div className="admin-photo-preview">{photo ? <img src={photo} alt="현재 강사 사진 미리보기" /> : <ImagePlus size={30} />}</div><div><label className="button outline admin-upload-button"><Upload size={17} /> PNG/JPG 사진 올리기<input type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" onChange={select} /></label><p className="admin-photo-help">PNG, JPG(JPEG) 가능 · 원본 5MB 이하 · 가로·세로 각각 600px 이상<br />업로드한 사진은 사이트에 맞게 최대 1200px JPEG로 자동 최적화됩니다.</p></div></div></fieldset>
}

export default function Admin() {
  const savedAbout = useRef(defaultAboutContent)
  const savedClasses = useRef(defaultClassContent)
  const saving = useRef(false)
  const [logged, setLogged] = useState(false), [id, setId] = useState(''), [password, setPassword] = useState(''), [list, setList] = useState([]), [selected, setSelected] = useState(null), [message, setMessage] = useState(''), [photoError, setPhotoError] = useState(''), [view, setView] = useState('instructors'), [settings, setSettings] = useState({ matchingEmail: [''], memberEmail: [''] }), [homeFields, setHomeFields] = useState(defaultHomeFields), [homeContent, setHomeContent] = useState(defaultHomeContent), [aboutContent, setAboutContent] = useState(defaultAboutContent), [classContent, setClassContent] = useState(defaultClassContent), [privacyContent, setPrivacyContent] = useState(defaultPrivacyContent), [faqContent, setFaqContent] = useState(defaultFaqContent)
  const load = () => Promise.all([fetch('/api/admin/instructors'), fetch('/api/admin/settings'), fetch('/api/admin/home-fields'), fetch('/api/admin/about-content'), fetch('/api/admin/class-content'), fetch('/api/admin/privacy-content'), fetch('/api/admin/home-content'), fetch('/api/admin/faq-content')]).then(async ([people, mail, home, about, classesContent, privacy, homeContentResponse, faq]) => { if (!people.ok || !mail.ok || !home.ok || !about.ok || !classesContent.ok || !privacy.ok || !homeContentResponse.ok || !faq.ok) throw Error(); const profiles = await people.json(); const savedClassContent = await classesContent.json(); setList(profiles); setSettings(await mail.json()); setHomeFields(await home.json()); savedAbout.current = await about.json(); setAboutContent(savedAbout.current); setPrivacyContent(await privacy.json()); setHomeContent({ ...defaultHomeContent, ...(await homeContentResponse.json()) }); setFaqContent(await faq.json()); savedClasses.current = { ...defaultClassContent, ...savedClassContent, recruitParagraphs: savedClassContent.recruitParagraphs?.length === 2 ? savedClassContent.recruitParagraphs : defaultClassContent.recruitParagraphs, audiences: savedClassContent.audiences?.length === 3 ? savedClassContent.audiences : defaultClassContent.audiences, historyItems: savedClassContent.historyItems?.length ? savedClassContent.historyItems : defaultClassContent.historyItems }; setClassContent(savedClasses.current); setSelected(profiles[0]?.id || null); setLogged(true) }).catch(() => setMessage('관리자 데이터를 불러오지 못했습니다.'))
  const login = async e => { e.preventDefault(); const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, password }) }); if (response.ok) { setPassword(''); load() } else setMessage('관리자 ID 또는 비밀번호가 올바르지 않습니다.') }
  const current = list.find(p => p.id === selected)
  const currentCategories = current?.categories?.length ? current.categories : current?.category ? [current.category] : []
  const availableCategories = useMemo(() => [...new Set([...fields.map(field => field.name), ...list.flatMap(p => p.categories?.length ? p.categories : p.category ? [p.category] : [])])], [list])
  const availableAudiences = useMemo(() => [...new Set([...audiences, ...list.flatMap(p => p.audience || [])])], [list])
  const availablePrograms = useMemo(() => [...new Set([...fields.flatMap(field => field.programs), ...list.flatMap(p => p.programs || [])])], [list])
  const update = (key, value) => setList(items => items.map(p => p.id === selected ? { ...p, [key]: value } : p))
  const save = async () => { const response = await fetch('/api/admin/instructors', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instructors: list }) }); setMessage(response.ok ? '저장했습니다. 공개 강사 목록에도 반영됩니다.' : '저장에 실패했습니다. 운영 저장소 설정을 확인해 주세요.') }
  const saveSettings = async () => { const response = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) }); setMessage(response.ok ? '문의 발송 설정을 저장했습니다.' : '메일 주소와 전화번호를 확인하거나 저장소 설정을 확인해 주세요.') }
  const saveContent = async () => {
    if (saving.current) return
    saving.current = true
    const label = { about: '협회 소개', matching: '강사 매칭 안내', recruitment: '회원모집 내용', history: '수업 이력' }[view]
    let classesSaved = false
    const put = async (path, content) => {
      const response = await fetch('/api/admin/' + path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) })
      if (!response.ok) throw Error()
    }
    try {
      if (view === 'recruitment' || view === 'history') {
        const keys = view === 'history'
          ? ['historyTitle', 'historyIntro', 'historyItems']
          : ['recruitTitle', 'recruitParagraphs', 'recruitButton', 'recruitNote', 'audienceTitle', 'audiences']
        if (keys.some(key => classContent[key] !== savedClasses.current[key])) {
          const next = { ...savedClasses.current }
          for (const key of keys) next[key] = classContent[key]
          await put('class-content', next)
          savedClasses.current = next
          classesSaved = true
        }
      }
      if (view === 'about' || view === 'matching' || (view === 'recruitment' && aboutContent.facts[2] !== savedAbout.current.facts[2])) {
        const next = associationUpdate(savedAbout.current, aboutContent, view)
        await put('about-content', next)
        savedAbout.current = next
      }
      setMessage(label + (view === 'about' || view === 'matching' ? '를' : '을') + ' 저장했습니다.')
    } catch {
      setMessage(classesSaved ? '모집 본문은 저장했지만 하단 안내를 저장하지 못했습니다. 입력 내용을 확인하고 다시 저장해 주세요.' : label + ' 저장에 실패했습니다.')
    } finally {
      saving.current = false
    }
  }
  const savePrivacy = async () => { const response = await fetch('/api/admin/privacy-content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(privacyContent) }); setMessage(response.ok ? '개인정보처리방침을 저장했습니다.' : `개인정보처리방침 저장에 실패했습니다. (${response.status})`) }
  const saveFaq = async () => { const response = await fetch('/api/admin/faq-content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(faqContent) }); setMessage(response.ok ? '자주 묻는 질문을 저장했습니다.' : `자주 묻는 질문 저장에 실패했습니다. (${response.status})`) }
  const saveHomeFields = async () => { const [fieldsResponse, contentResponse] = await Promise.all([fetch('/api/admin/home-fields', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(homeFields) }), fetch('/api/admin/home-content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(homeContent) })]); setMessage(fieldsResponse.ok && contentResponse.ok ? '홈페이지 분야 화면을 저장했습니다.' : '홈페이지 분야 화면 저장에 실패했습니다.'); return }
  const saveHomeFieldsLegacy = async () => { const response = await fetch('/api/admin/home-fields', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(homeFields) }); setMessage(response.ok ? '홈페이지 분야 화면을 저장했습니다.' : '홈페이지 분야 화면 저장에 실패했습니다.') }
  const add = () => { const item = blank(); setList(items => [...items, item]); setSelected(item.id); setView('instructors') }
  const remove = () => { if (!current || !confirm(`${current.name || '이 강사'}를 삭제할까요?`)) return; const next = list.filter(p => p.id !== selected); setList(next); setSelected(next[0]?.id || null) }
  const primaryViews = { home: 'home-fields', about: 'about', classes: 'recruitment', matching: 'instructors', contact: 'faq' }
  const openPrimary = id => { setMessage(''); setView(primaryViews[id]) }
  const isPrimaryActive = id => id === 'classes' ? ['recruitment', 'history'].includes(view) : id === 'matching' ? ['instructors', 'matching'].includes(view) : view === primaryViews[id]
  if (!logged) return <main className="admin-page"><a className="text-link" href="/"><ArrowLeft size={18} /> 사이트로 돌아가기</a><form className="admin-login" onSubmit={login}><h1>관리자</h1><p>강사 정보를 관리하려면 관리자 계정으로 로그인하세요.</p><label><span>관리자 ID</span><input autoComplete="username" value={id} onChange={e => setId(e.target.value)} required /></label><label><span>비밀번호</span><input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label><button className="button dark" type="submit">로그인</button>{message && <p className="admin-message">{message}</p>}</form></main>
  return <main className="admin-page"><header className="admin-head"><div><a className="text-link" href="/"><ArrowLeft size={18} /> 사이트로 돌아가기</a><h1>강사 관리</h1></div><div className="admin-head-actions">
      <nav className="admin-primary-nav" aria-label="관리자 주요 메뉴">{pages.map(page => <button key={page.id} type="button" className={`button ${isPrimaryActive(page.id) ? 'dark' : 'outline'} small`} onClick={() => openPrimary(page.id)}>{page.label}</button>)}</nav>
      <nav className="admin-utility-nav" aria-label="관리자 도구">
        <button type="button" className={`button ${view === 'matching' ? 'dark' : 'outline'} small`} onClick={() => { setMessage(''); setView('matching') }}>매칭 안내 수정</button>
        <button type="button" className={`button ${view === 'recruitment' ? 'dark' : 'outline'} small`} onClick={() => { setMessage(''); setView('recruitment') }}>회원모집 수정</button>
        <button type="button" className={`button ${view === 'history' ? 'dark' : 'outline'} small`} onClick={() => { setMessage(''); setView('history') }}>수업 이력 수정</button>
        <button type="button" className={`button ${view === 'settings' ? 'dark' : 'outline'} small`} onClick={() => { setMessage(''); setView('settings') }}><Mail size={17} /> 문의 메일 설정</button>
        <button type="button" className={`button ${view === 'privacy' ? 'dark' : 'outline'} small`} onClick={() => { setMessage(''); setView('privacy') }}>개인정보처리방침</button>
        <button type="button" className="button outline small" onClick={() => { fetch('/api/admin/logout', { method: 'POST' }); setLogged(false) }}><LogOut size={17} /> 로그아웃</button>
      </nav>
    </div></header>{view === 'settings' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><Settings settings={settings} setSettings={setSettings} onSave={saveSettings} message={message} /></div> : view === 'home-fields' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><HomeFieldsSettings fields={homeFields} setFields={setHomeFields} homeContent={homeContent} setHomeContent={setHomeContent} onSave={saveHomeFields} message={message} /></div> : view === 'about' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><AboutSettings content={aboutContent} setContent={setAboutContent} onSave={saveContent} message={message} /></div> : view === 'matching' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><MatchingSettings content={aboutContent} setContent={setAboutContent} onSave={saveContent} message={message} /></div> : view === 'privacy' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><PrivacySettings content={privacyContent} setContent={setPrivacyContent} onSave={savePrivacy} message={message} /></div> : view === 'recruitment' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><RecruitmentSettings aboutContent={aboutContent} setAboutContent={setAboutContent} content={classContent} setContent={setClassContent} onSave={saveContent} message={message} /></div> : view === 'history' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><HistorySettings content={classContent} setContent={setClassContent} onSave={saveContent} message={message} /></div> : view === 'faq' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><FaqSettings items={faqContent} setItems={setFaqContent} onSave={saveFaq} message={message} /></div> : <div className="admin-layout"><aside><button className="button dark small" onClick={add}><Plus size={17} /> 강사 추가</button><ul>{list.map(p => <li key={p.id}><button className={p.id === selected ? 'selected' : ''} onClick={() => setSelected(p.id)}>{p.name || '새 강사'}<small>{(p.categories?.length ? p.categories : [p.category]).join(' · ')}</small></button></li>)}</ul></aside>{current ? <section className="admin-editor"><div className="admin-editor-head"><div><span className="field">ID {current.id}</span><h2>{current.name || '새 강사'}</h2></div><button className="icon-button" title="강사 삭제" onClick={remove}><Trash2 size={19} /></button></div><div className="admin-form"><Field label="이름" value={current.name} onChange={v => update('name', v)} /><Field label="강사 메일 주소" type="email" value={current.email || ''} onChange={v => update('email', v)} /><Field label="강사 휴대폰 번호 (010-1111-2222 또는 01011112222)" type="tel" value={current.phone || ''} onChange={v => update('phone', v)} /><PhotoUpload photo={current.photo} onChange={photo => update('photo', photo)} onError={setPhotoError} />{photoError && <p className="admin-photo-error admin-wide" role="alert">{photoError}</p>}<p className="admin-photo-path admin-wide">현재 사진: {current.photo.startsWith('data:image/') ? '업로드한 사진' : current.photo}</p><fieldset className="admin-wide admin-categories"><legend>분야 <small>여러 분야를 선택할 수 있습니다</small></legend><div>{availableCategories.map(category => <label key={category}><input type="checkbox" checked={currentCategories.includes(category)} onChange={e => { const next = e.target.checked ? [...currentCategories, category] : currentCategories.filter(item => item !== category); update('categories', next); update('category', next[0] || '') }} /><span><Check size={15} />{category}</span></label>)}</div><CustomOptionAdder label="새 분야" placeholder="새 분야 입력" onAdd={category => { const next = currentCategories.includes(category) ? currentCategories : [...currentCategories, category]; update('categories', next); update('category', next[0] || '') }} /><RemoveSelected label="분야" values={currentCategories} onChange={next => { update('categories', next); update('category', next[0] || '') }} /></fieldset><Field label="프로필 제목" value={current.title} onChange={v => update('title', v)} /><Field wide label="소개" value={current.description} onChange={v => update('description', v)} /><fieldset className="admin-wide admin-audience"><legend>참여 대상</legend><div>{availableAudiences.map(audience => <label key={audience}><input type="checkbox" checked={current.audience.includes(audience)} onChange={e => update('audience', e.target.checked ? [...current.audience, audience] : current.audience.filter(item => item !== audience))} /><span><Check size={15} />{audience}</span></label>)}</div><CustomOptionAdder label="새 참여 대상" placeholder="새 참여 대상 입력" onAdd={audience => update('audience', current.audience.includes(audience) ? current.audience : [...current.audience, audience])} /><RemoveSelected label="참여 대상" values={current.audience} onChange={value => update('audience', value)} /></fieldset><ProgramPicker value={current.programs} extraOptions={availablePrograms} onChange={v => update('programs', v)} /><FiveFields label="자격증" value={current.certifications} onChange={v => update('certifications', v)} /><FiveFields label="학력·경력" value={current.educationCareer} onChange={v => update('educationCareer', v)} /></div><div className="admin-actions"><button className="button dark" onClick={save}><Save size={18} /> 전체 저장</button>{message && <p className="admin-message">{message}</p>}</div></section> : <p>강사를 추가해 주세요.</p>}</div>}</main>
}
