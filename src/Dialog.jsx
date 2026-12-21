import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ label, kind, onDismiss, children }) {
  const dialog = useRef(null)
  useLayoutEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} aria-label={label} className={kind}
      onCancel={onDismiss}
      onClick={event => { if (event.target === dialog.current) onDismiss() }}>
      <div className="dialog-inner">
        <button className="close" aria-label="닫기" onClick={onDismiss}><X /></button>
        {children}
      </div>
    </dialog>
  )
}
