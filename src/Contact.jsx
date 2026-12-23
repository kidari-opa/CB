import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, ChevronDown, LoaderCircle, LockKeyhole, X } from 'lucide-react'
import { audiences, fields, instructors, sampleProfiles } from './catalog'
import { Portrait } from './art'

const errors = {
  400: '입력한 내용을 다시 확인해 주세요. 연락처는 지역번호를 포함한 숫자로 적어 주세요.',
  413: '문의 내용이 너무 깁니다. 조금 줄여서 다시 보내 주세요.',
  429: '짧은 시간에 여러 번 요청했습니다. 1분 뒤에 다시 시도해 주세요.',
  503: '지금은 온라인 접수를 준비하고 있어 문의가 전송되지 않았습니다.',
}

const Select = ({ children, ...props }) => <span className="select"><select {...props}>{children}</select><ChevronDown size={18} aria-hidden="true" /></span>

export default function Contact({ person, setPerson, request }) {
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [ready, setReady] = useState(null)
  const done = useRef(null)
  const chosen = instructors.find(p => p.id === person)

  useEffect(() => {
    fetch('/api/inquiry').then(r => r.json()).then(r => setReady(r.ready === true)).catch(() => setReady(false))
  }, [])
  useEffect(() => { if (status === 'done') done.current?.focus({ preventScroll: true }) }, [status])
  // 프로필에서 다시 문의를 시작하면 완료 화면 대신 양식을 보여줍니다.
  useEffect(() => { setStatus(s => s === 'done' ? '' : s); setError('') }, [request])

  async function submit(event) {
    event.preventDefault()
    if (status === 'sending' || !ready) return
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))
    setError('')
    setStatus('sending')
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(28000),
      })
      if (!response.ok) {
        setError(errors[response.status] || '메일을 보내지 못했습니다. 작성한 내용은 그대로 있으니 잠시 후 다시 보내 주세요.')
        return setStatus('')
      }
      setStatus('done')
      setPerson('')
    } catch {
      setError('접수 여부를 확인하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 보내 주세요.')
      setStatus('')
    }
  }

  return <section id="contact" className="contact">
    <div className="wrap contact-grid">
      <div className="contact-intro">
        <h2>문의하기</h2>
        <p>원하는 수업을 알려주세요. 협회 담당자 또는 해당 강사가 확인 후 직접 연락드립니다.</p>
        <p className="secure"><LockKeyhole size={18} aria-hidden="true" />문의 내용은 사이트에 공개되지 않으며, 강사에게는 동의하신 경우에만 전달합니다.</p>
        {chosen && <div className="chosen">
          <span><Portrait id={chosen.id} name={chosen.name} /></span>
          <div><small>선택한 강사</small><strong>{chosen.name} 강사</strong>{chosen.category}</div>
          <button type="button" className="icon-button" aria-label="강사 선택 취소" onClick={() => setPerson('')}><X size={20} /></button>
        </div>}
      </div>
      {status === 'done'
        ? <div className="form done" ref={done} tabIndex={-1} role="status">
          <CheckCircle2 size={56} strokeWidth={1.6} />
          <h3>문의가 접수되었습니다</h3>
          <p>남겨주신 연락처로 직접 연락드리겠습니다.</p>
          <button type="button" className="button outline" onClick={() => setStatus('')}>새 문의 작성하기</button>
        </div>
        : <form className="form" onSubmit={submit}>
          <fieldset disabled={status === 'sending'}>
            <legend className="sr-only">강사 매칭 문의 양식</legend>
            <label>기관명 <em>필수</em>
              <input id="inquiry-organization" name="organization" required maxLength={80} autoComplete="organization" placeholder="기관 또는 사업자명" pattern=".*\S.*" /></label>
            <label>담당자명 <em>필수</em>
              <input id="inquiry-manager" name="manager" required maxLength={40} autoComplete="name" placeholder="성함" pattern=".*\S.*" /></label>
            <label>연락처 <em>필수</em>
              <input id="inquiry-phone" name="phone" type="tel" required maxLength={16} autoComplete="tel" placeholder="연락받을 전화번호"
                pattern="0[0-9]{1,2}[\- ]?[0-9]{3,4}[\- ]?[0-9]{4}" title="지역번호를 포함한 전화번호를 입력해 주세요" /></label>
            <label>희망 강사
              <Select id="inquiry-instructor" name="instructor" value={person} onChange={e => setPerson(e.target.value)}>
                <option value="">협회 추천</option>
                {instructors.map(p => <option key={p.id} value={p.id}>{p.name} · {p.category}{sampleProfiles ? ' (예시)' : ''}</option>)}
              </Select></label>
            <label>희망 분야
              <Select id="inquiry-topic" name="topic" key={'topic' + person} defaultValue={chosen?.category || ''}><option value="">아직 정하지 않음</option>{fields.map(f => <option key={f.name}>{f.name}</option>)}</Select></label>
            <label>참여 대상
              <Select id="inquiry-audience" name="audience" defaultValue=""><option value="">선택</option>{audiences.map(a => <option key={a}>{a}</option>)}</Select></label>
            <label className="wide">문의 내용 <em>필수</em>
              <textarea id="inquiry-message" name="message" required rows={5} maxLength={1500} placeholder="참여 인원, 지역, 희망 일정과 원하는 수업을 적어 주세요." />
              <span className="hint">참여자의 실명이나 건강정보 같은 민감한 내용은 적지 마세요.</span></label>
            <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="consents wide">
              <label className="check"><input id="inquiry-consent" type="checkbox" name="consent" value="yes" required /><span><b>[필수]</b> 개인정보 수집·이용에 동의합니다.</span></label>
              <details><summary>수집·이용 내용 보기</summary>
                <p>수집 항목은 기관명, 담당자명, 연락처, 문의 내용, 선택한 희망 강사·분야·대상입니다. 상담과 회신, 강사 매칭에만 쓰고 접수일부터 최대 90일 이내에 파기합니다. 동의하지 않을 수 있으나 온라인 문의는 어렵습니다. 자세한 내용은 <a href="/privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>에서 확인하세요.</p></details>
              {chosen && <label className="check"><input id="inquiry-share" type="checkbox" name="share" value="yes" /><span><b>[선택]</b> {chosen.name} 강사가 직접 연락할 수 있도록 기관명, 담당자명, 연락처, 문의 내용을 강사에게 전달하는 데 동의합니다. 강사는 상담이 끝나면 정보를 파기하며, 동의하지 않으면 협회 담당자가 연락드립니다.</span></label>}
            </div>
            {ready === false && <p className="alert wide" role="status">지금은 온라인 접수를 준비하고 있어 문의를 보낼 수 없습니다.</p>}
            {error && <p className="alert wide" role="alert">{error}</p>}
            <button className="button dark wide" type="submit" disabled={!ready || status === 'sending'}>
              {status === 'sending' ? <>보내는 중 <LoaderCircle className="spin" size={20} /></> : <>문의 보내기 <ArrowRight size={20} /></>}
            </button>
          </fieldset>
        </form>}
    </div>
  </section>
}
