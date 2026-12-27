import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, ImagePlus, LogOut, Mail, Plus, Save, Trash2, Upload } from 'lucide-react'
import { audiences, fields } from './catalog'

const MIN_IMAGE_DIMENSION = 600
const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024
const MAX_STORED_IMAGE_DIMENSION = 1200

const blank = () => ({ id: String(Date.now()).slice(-4), name: '', photo: '/photos/portrait-1.webp', category: '레크리에이션', categories: ['레크리에이션'], title: '', description: '', email: '', audience: ['어르신'], programs: [], certifications: [], educationCareer: [] })

function Field({ label, value, onChange, wide = false, type = 'text' }) { return <label className={wide ? 'admin-wide' : ''}><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} /></label> }
function FiveFields({ label, value, onChange }) { const items = Array.from({ length: 5 }, (_, i) => value?.[i] || ''); return <fieldset className="admin-wide admin-five"><legend>{label} <small>필요한 칸만 입력</small></legend>{items.map((item, index) => <input key={index} placeholder={`${label} ${index + 1}`} value={item} onChange={e => { const next = [...items]; next[index] = e.target.value; onChange(next.filter(Boolean)) }} />)}</fieldset> }
function CustomOptionAdder({ label, placeholder, onAdd }) { const [value, setValue] = useState(''); const add = () => { const next = value.trim(); if (!next) return; onAdd(next); setValue('') }; return <div className="admin-custom-option"><input value={value} placeholder={placeholder} aria-label={label} onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} /><button type="button" className="button outline small" onClick={add}>추가하기</button></div> }
function RemoveSelected({ label, values, onChange }) { return <button type="button" className="admin-remove-selected" disabled={!values.length} onClick={() => onChange([])}>선택된 {label} 삭제</button> }
function ProgramPicker({ value, onChange, extraOptions = [] }) { const options = useMemo(() => [...new Set([...fields.flatMap(field => field.programs), ...extraOptions, ...value])], [extraOptions, value]); return <fieldset className="admin-wide admin-programs"><legend>진행 프로그램 <small>목록에서 선택하거나 아래에서 직접 추가하세요</small></legend><div>{options.map(program => <label key={program}><input type="checkbox" checked={value.includes(program)} onChange={e => onChange(e.target.checked ? [...value, program] : value.filter(item => item !== program))} /><span><Check size={15} />{program}</span></label>)}</div><CustomOptionAdder label="새 진행 프로그램" placeholder="새 진행 프로그램 입력" onAdd={program => onChange(value.includes(program) ? value : [...value, program])} /><RemoveSelected label="진행 프로그램" values={value} onChange={onChange} /></fieldset> }
function Settings({ settings, setSettings, onSave, message }) { return <section className="admin-editor admin-settings"><div className="admin-editor-head"><div><span className="field">문의 발송 설정</span><h2>대표 메일 관리</h2></div><Mail size={28} /></div><p>협회 추천 문의와 정기클래스 회원 문의를 각각 받을 대표 메일 주소를 입력하세요. 강사를 직접 선택하고 전달에 동의한 문의는 강사별 메일 주소로 우선 발송됩니다.</p><div className="admin-form"><Field wide label="협회 추천 대표 메일 주소" type="email" value={settings.matchingEmail} onChange={value => setSettings({ ...settings, matchingEmail: value })} /><Field wide label="정기클래스 회원 문의 대표 메일 주소" type="email" value={settings.memberEmail} onChange={value => setSettings({ ...settings, memberEmail: value })} /></div><div className="admin-actions"><button className="button dark" onClick={onSave}><Save size={18} /> 메일 설정 저장</button>{message && <p className="admin-message">{message}</p>}</div></section> }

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

function PhotoUpload({ photo, onChange, onError }) {
  const select = async event => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) { onError('PNG 또는 JPG(JPEG) 파일만 올릴 수 있습니다.'); return }
    if (file.size > MAX_IMAGE_FILE_SIZE) { onError('원본 사진은 5MB 이하로 올려 주세요.'); return }
    try { onChange(await optimizeImage(file)); onError('') } catch (error) { onError(error.message) }
  }
  return <fieldset className="admin-wide admin-photo"><legend>강사 사진</legend><div className="admin-photo-grid"><div className="admin-photo-preview">{photo ? <img src={photo} alt="현재 강사 사진 미리보기" /> : <ImagePlus size={30} />}</div><div><label className="button outline admin-upload-button"><Upload size={17} /> PNG/JPG 사진 올리기<input type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" onChange={select} /></label><p className="admin-photo-help">PNG, JPG(JPEG) 가능 · 원본 5MB 이하 · 가로·세로 각각 600px 이상<br />업로드한 사진은 사이트에 맞게 최대 1200px JPEG로 자동 최적화됩니다.</p></div></div></fieldset>
}

export default function Admin() {
  const [logged, setLogged] = useState(false), [id, setId] = useState(''), [password, setPassword] = useState(''), [list, setList] = useState([]), [selected, setSelected] = useState(null), [message, setMessage] = useState(''), [photoError, setPhotoError] = useState(''), [view, setView] = useState('instructors'), [settings, setSettings] = useState({ matchingEmail: '', memberEmail: '' })
  const load = () => Promise.all([fetch('/api/admin/instructors'), fetch('/api/admin/settings')]).then(async ([people, mail]) => { if (!people.ok || !mail.ok) throw Error(); const profiles = await people.json(); setList(profiles); setSettings(await mail.json()); setSelected(profiles[0]?.id || null); setLogged(true) }).catch(() => setMessage('관리자 데이터를 불러오지 못했습니다.'))
  const login = async e => { e.preventDefault(); const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, password }) }); if (response.ok) { setPassword(''); load() } else setMessage('관리자 ID 또는 비밀번호가 올바르지 않습니다.') }
  const current = list.find(p => p.id === selected)
  const currentCategories = current?.categories?.length ? current.categories : current?.category ? [current.category] : []
  const availableCategories = useMemo(() => [...new Set([...fields.map(field => field.name), ...list.flatMap(p => p.categories?.length ? p.categories : p.category ? [p.category] : [])])], [list])
  const availableAudiences = useMemo(() => [...new Set([...audiences, ...list.flatMap(p => p.audience || [])])], [list])
  const availablePrograms = useMemo(() => [...new Set([...fields.flatMap(field => field.programs), ...list.flatMap(p => p.programs || [])])], [list])
  const update = (key, value) => setList(items => items.map(p => p.id === selected ? { ...p, [key]: value } : p))
  const save = async () => { const response = await fetch('/api/admin/instructors', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instructors: list }) }); setMessage(response.ok ? '저장했습니다. 공개 강사 목록에도 반영됩니다.' : '저장에 실패했습니다. 운영 저장소 설정을 확인해 주세요.') }
  const saveSettings = async () => { const response = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) }); setMessage(response.ok ? '대표 메일 설정을 저장했습니다.' : '메일 주소를 확인하거나 저장소 설정을 확인해 주세요.') }
  const add = () => { const item = blank(); setList(items => [...items, item]); setSelected(item.id); setView('instructors') }
  const remove = () => { if (!current || !confirm(`${current.name || '이 강사'}를 삭제할까요?`)) return; const next = list.filter(p => p.id !== selected); setList(next); setSelected(next[0]?.id || null) }
  if (!logged) return <main className="admin-page"><a className="text-link" href="/"><ArrowLeft size={18} /> 사이트로 돌아가기</a><form className="admin-login" onSubmit={login}><h1>관리자</h1><p>강사 정보를 관리하려면 관리자 계정으로 로그인하세요.</p><label><span>관리자 ID</span><input autoComplete="username" value={id} onChange={e => setId(e.target.value)} required /></label><label><span>비밀번호</span><input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required /></label><button className="button dark" type="submit">로그인</button>{message && <p className="admin-message">{message}</p>}</form></main>
  return <main className="admin-page"><header className="admin-head"><div><a className="text-link" href="/"><ArrowLeft size={18} /> 사이트로 돌아가기</a><h1>강사 관리</h1></div><div className="admin-head-actions"><button className={`button ${view === 'settings' ? 'dark' : 'outline'} small`} onClick={() => setView('settings')}><Mail size={17} /> 문의 메일 설정</button><button className="button outline small" onClick={() => { fetch('/api/admin/logout', { method: 'POST' }); setLogged(false) }}><LogOut size={17} /> 로그아웃</button></div></header>{view === 'settings' ? <div className="admin-layout"><aside><button className="button outline small" onClick={() => setView('instructors')}>강사 목록으로</button></aside><Settings settings={settings} setSettings={setSettings} onSave={saveSettings} message={message} /></div> : <div className="admin-layout"><aside><button className="button dark small" onClick={add}><Plus size={17} /> 강사 추가</button><ul>{list.map(p => <li key={p.id}><button className={p.id === selected ? 'selected' : ''} onClick={() => setSelected(p.id)}>{p.name || '새 강사'}<small>{(p.categories?.length ? p.categories : [p.category]).join(' · ')}</small></button></li>)}</ul></aside>{current ? <section className="admin-editor"><div className="admin-editor-head"><div><span className="field">ID {current.id}</span><h2>{current.name || '새 강사'}</h2></div><button className="icon-button" title="강사 삭제" onClick={remove}><Trash2 size={19} /></button></div><div className="admin-form"><Field label="이름" value={current.name} onChange={v => update('name', v)} /><Field label="강사 메일 주소" type="email" value={current.email || ''} onChange={v => update('email', v)} /><PhotoUpload photo={current.photo} onChange={photo => update('photo', photo)} onError={setPhotoError} />{photoError && <p className="admin-photo-error admin-wide" role="alert">{photoError}</p>}<p className="admin-photo-path admin-wide">현재 사진: {current.photo.startsWith('data:image/') ? '업로드한 사진' : current.photo}</p><fieldset className="admin-wide admin-categories"><legend>분야 <small>여러 분야를 선택할 수 있습니다</small></legend><div>{availableCategories.map(category => <label key={category}><input type="checkbox" checked={currentCategories.includes(category)} onChange={e => { const next = e.target.checked ? [...currentCategories, category] : currentCategories.filter(item => item !== category); update('categories', next); update('category', next[0] || '') }} /><span><Check size={15} />{category}</span></label>)}</div><CustomOptionAdder label="새 분야" placeholder="새 분야 입력" onAdd={category => { const next = currentCategories.includes(category) ? currentCategories : [...currentCategories, category]; update('categories', next); update('category', next[0] || '') }} /><RemoveSelected label="분야" values={currentCategories} onChange={next => { update('categories', next); update('category', next[0] || '') }} /></fieldset><Field label="프로필 제목" value={current.title} onChange={v => update('title', v)} /><Field wide label="소개" value={current.description} onChange={v => update('description', v)} /><fieldset className="admin-wide admin-audience"><legend>참여 대상</legend><div>{availableAudiences.map(audience => <label key={audience}><input type="checkbox" checked={current.audience.includes(audience)} onChange={e => update('audience', e.target.checked ? [...current.audience, audience] : current.audience.filter(item => item !== audience))} /><span><Check size={15} />{audience}</span></label>)}</div><CustomOptionAdder label="새 참여 대상" placeholder="새 참여 대상 입력" onAdd={audience => update('audience', current.audience.includes(audience) ? current.audience : [...current.audience, audience])} /><RemoveSelected label="참여 대상" values={current.audience} onChange={value => update('audience', value)} /></fieldset><ProgramPicker value={current.programs} extraOptions={availablePrograms} onChange={v => update('programs', v)} /><FiveFields label="자격증" value={current.certifications} onChange={v => update('certifications', v)} /><FiveFields label="학력·경력" value={current.educationCareer} onChange={v => update('educationCareer', v)} /></div><div className="admin-actions"><button className="button dark" onClick={save}><Save size={18} /> 전체 저장</button>{message && <p className="admin-message">{message}</p>}</div></section> : <p>강사를 추가해 주세요.</p>}</div>}</main>
}
