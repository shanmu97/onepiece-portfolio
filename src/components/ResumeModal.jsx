import { useEffect } from 'react'

const RESUME_URL = '/assets/Shanmukha_Reddy_Resume.pdf'
const RESUME_DRIVE_URL = 'https://drive.google.com/file/d/1PNaRwydtZLo8Y0_G52voG_js6W78zlnF/view?usp=drive_link'
const RESUME_PREVIEW_URL = 'https://drive.google.com/file/d/1PNaRwydtZLo8Y0_G52voG_js6W78zlnF/preview'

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
            <a
              href={RESUME_DRIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ink btn--sm"
            >
              <i data-lucide="external-link"></i> Google Drive
            </a>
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
          <iframe
            src={RESUME_PREVIEW_URL}
            title="Resume Preview"
            width="100%"
            height="100%"
            style={{ border: 'none' }}
          />
        </div>
      </div>
    </div>
  )
}

