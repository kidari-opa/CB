import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ChevronDown, LockKeyhole, ArrowRight, LoaderCircle } from 'lucide-react'
import { instructors, sampleProfiles } from './catalog'
import Dialog from './Dialog'

export function Privacy({ onDismiss }) {
  return <Dialog label="개인정보처리방침" kind="privacy" onDismiss={onDismiss}>
    <h2>개인정보처리방침</h2>
    <p>충북여가문화협회(이하 ‘협회’)는 강사 매칭 상담을 위해 필요한 정보만 처리합니다.</p>
    <h3>1. 수집 항목과 이용 목적</h3>
    <p>문의하기에서 기관명, 담당자명, 연락처, 문의 내용을 필수로 받으며 선택 시 희망 강사 정보를 함께 받습니다. 문의 확인과 회신, 프로그램 추천, 일정 조율 및 개인정보 관련 요청 처리에만 사용합니다. 홍보에는 사용하지 않습니다.</p>
    <h3>2. 보유 기간과 파기</h3>
    <p>문의는 접수일로부터 최대 90일간 보관하며, 목적을 달성하거나 동의를 철회하면 지체 없이 파기합니다. 전자우편과 첨부 자료는 휴지통을 포함해 복구할 수 없도록 삭제합니다. 법령상 보존 의무가 있는 경우에는 해당 기간 동안 별도 보관합니다.</p>
    <h3>3. 처리 위탁과 제3자 제공</h3>
    <p>협회는 Cloudflare, Inc.에 웹사이트 호스팅과 문의 전송 처리를 맡깁니다. 문의는 협회 담당자의 다음메일과 Gmail로 전달되며 별도 문의 데이터베이스에 저장하지 않습니다. 협회가 직접 연락하며, 법령상 근거가 있거나 별도의 동의를 받은 경우에만 강사 등 제3자에게 개인정보를 제공합니다.</p>
    <h3>4. 안전 조치와 자동 수집</h3>
    <p>담당자에게만 문의 열람 권한을 부여하고 전송 구간을 암호화합니다. 반복 전송을 제한하기 위해 접속 주소와 요청 횟수를 일시적으로 처리합니다. 사이트 자체에서는 광고나 분석용 쿠키를 사용하지 않습니다. 검색과 관심 강사 목록은 화면을 새로 열면 초기화됩니다.</p>
    <h3>5. 이용자의 권리와 문의처</h3>
    <p>본인 또는 적법한 대리인은 열람, 정정, 삭제, 처리 정지 및 동의 철회를 요청할 수 있습니다. 사이트 하단 문의하기에 ‘개인정보 요청’과 요청 사항을 남기면 협회 개인정보 보호 담당자가 본인 확인 후 처리합니다. 동의를 거부할 수 있으나 온라인 상담 접수는 제한됩니다.</p>
    <p>피해 상담은 개인정보침해신고센터(국번 없이 118), 분쟁 조정은 개인정보분쟁조정위원회(1833-6972)를 통해 신청할 수 있습니다.</p>
    <h3>6. 시행 및 변경</h3>
    <p>이 방침은 2026년 12월 21일부터 시행하며 변경 사항은 이 페이지에 공지합니다.</p>
    <button className="pill full" onClick={onDismiss}>확인</button>
  </Dialog>
}

const errors = {
  400: '기관명, 담당자명, 연락처와 문의 내용을 확인해 주세요.',
  429: '짧은 시간에 여러 번 요청했습니다. 잠시 후 다시 시도해 주세요.',
  503: '현재 메일 발송 설정이 완료되지 않아 접수되지 않았습니다.',
}

export default function Contact({ person, setPerson, revision, openPrivacy }) {
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [available, setAvailable] = useState(null)
  const confirmation = useRef(null)

  useEffect(() => {
    fetch('/api/inquiry').then(response => response.json())
      .then(({ ready }) => setAvailable(ready)).catch(() => setAvailable(false))
  }, [])

  useEffect(() => {
    if (status === 'done') confirmation.current?.focus({ preventScroll: true })
  }, [status])
  useEffect(() => {
    setStatus(s => s === 'done' ? '' : s)
    setError('')
  }, [revision])

  async function submit(event) {
    event.preventDefault()
    if (status === 'sending' || available !== true) return
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setStatus('sending')
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data), signal: AbortSignal.timeout(28000),
      })
      if (!response.ok) {
        setError(errors[response.status] || '메일 발송에 실패했습니다. 잠시 후 다시 시도해 주세요.')
        setStatus('')
        return
      }
      if (!(await response.json()).ok) throw new Error()
      setStatus('done')
      setPerson('')
    } catch {
      setError('접수 여부를 확인하지 못했습니다. 네트워크 연결을 확인해 주세요.')
      setStatus('')
    }
  }

  return <section id="contact">
    <div className="wrap split">
      <div>
        <h2>문의하기</h2>
        <p>원하는 수업을 알려주세요.<br /> 협회 담당자가 확인 후 연락드립니다.</p>
        <span className="secure"><LockKeyhole size={16}/>문의 내용은 공개되지 않습니다.</span>
      </div>
      {status === 'done' ?
        <div ref={confirmation} tabIndex={-1} role="status" className="confirmation">
          <CheckCircle2 size={48} />
          <h3>문의가 접수되었습니다.</h3>
          <p>남겨주신 연락처로 상담을 안내해 드리겠습니다.</p>
          <button className="pill" onClick={() => setStatus('')}>새 문의 작성하기</button>
        </div> :
        <form onSubmit={submit}>
          <fieldset disabled={status === 'sending'}>
            <legend className="sr-only">강사 매칭 문의 양식</legend>
            <label>기관명 <em>*</em>
              <input required name="organization" autoComplete="organization" maxLength={80} placeholder="기관 또는 사업자명" pattern=".*\S.*" />
            </label>
            <label>담당자명 <em>*</em>
              <input required name="manager" autoComplete="name" maxLength={40} placeholder="성함" pattern=".*\S.*" />
            </label>
            <label>연락처 <em>*</em>
              <input type="tel" required name="phone" autoComplete="tel" maxLength={16} placeholder="연락받을 전화번호"
                pattern="0[0-9]{1,2}[\- ]?[0-9]{3,4}[\- ]?[0-9]{4}" title="지역번호를 포함한 전화번호를 입력해 주세요" />
            </label>
            <label>희망 강사
              <span className="person">
                <select name="instructor" value={person} onChange={e => setPerson(e.target.value)}>
                  <option value="">협회 추천</option>
                  {instructors.map(p => <option key={p.id} value={p.id}>{p.name} · {p.category}{sampleProfiles ? ' (예시)' : ''}</option>)}
                </select>
                <ChevronDown size={17} />
              </span>
            </label>
            <label className="wide">문의 내용 <em>*</em>
              <textarea required name="message" rows={5} placeholder="참여 대상과 인원, 지역, 희망 일정이나 프로그램을 알려주세요." maxLength={1500} />
              <span className="hint">참여자의 실명이나 건강정보 등 민감한 내용은 적지 마세요.</span>
            </label>
            <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="consent wide">
              <label><input type="checkbox" required name="consent" value="yes"/>[필수] 개인정보 수집·이용에 동의합니다.</label>
              <button type="button" onClick={openPrivacy}>방침 보기</button>
            </div>
            <p className="hint wide">기관명, 담당자명, 연락처, 문의 내용 및 선택한 강사를 상담과 회신에 사용하고 접수 후 최대 90일 이내에 파기합니다. 동의를 거부하시면 온라인 문의가 어렵습니다.</p>
            {available === false && <p className="notice wide" role="status">온라인 문의 접수를 준비하고 있습니다. 지금은 전송할 수 없습니다.</p>}
            {error && <p className="error wide" role="alert">{error}</p>}
            <button className="pill send wide" disabled={available !== true} type="submit">
              {status === 'sending' ? <>보내는 중 <LoaderCircle className="spin" size={20}/></> : <>문의 보내기 <ArrowRight size={20} /></>}
            </button>
          </fieldset>
        </form>}
    </div>
  </section>
}
