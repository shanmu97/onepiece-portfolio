import { useEffect } from 'react'

const RESUME_URL = '/assets/Shanmukha_Reddy_Resume.pdf'

export default function ResumeModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="rmodal"
      role="dialog"
      aria-modal="true"
      aria-label="Bounty Scroll — Resume"
      onClick={onClose}
    >
      <div className="rmodal__panel" onClick={(e) => e.stopPropagation()}>
        <div className="rmodal__bar">
          <div className="rmodal__title">
            <span className="rmodal__skull"><i data-lucide="scroll-text"></i></span>
            Bounty Scroll
          </div>
          <div className="rmodal__actions">
            <a href={RESUME_URL} download className="btn btn--ink btn--sm">
              <i data-lucide="download"></i> Download
            </a>
            <button
              type="button"
              className="rmodal__close"
              onClick={onClose}
              aria-label="Close"
            >
              <i data-lucide="x"></i>
            </button>
          </div>
        </div>
        <div className="rmodal__viewer">
          <object data={RESUME_URL} type="application/pdf" width="100%" height="100%">
            <div className="rmodal__fallback">
              <p>Your browser can&apos;t preview the bounty scroll inline.</p>
              <a href={RESUME_URL} download className="btn btn--primary">
                <i data-lucide="download"></i> Download Resume
              </a>
            </div>
          </object>
        </div>
      </div>
    </div>
  )
}
