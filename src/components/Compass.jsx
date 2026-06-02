import { useEffect, useState } from 'react'

export default function Compass() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const goTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  const onDoubleClick = () => {
    window.dispatchEvent(new CustomEvent('trigger-bellies'))
  }

  return (
    <button
      type="button"
      className={`compass${visible ? ' compass--on' : ''}`}
      onClick={goTop}
      onDoubleClick={onDoubleClick}
      aria-label="Set course back to the top"
      title="Set course — top of the page"
    >
      <svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
        <circle cx="32" cy="32" r="29" className="compass__ring" />
        <circle cx="32" cy="32" r="24" className="compass__face" />
        <g className="compass__ticks">
          <line x1="32" y1="9"  x2="32" y2="14" />
          <line x1="32" y1="50" x2="32" y2="55" />
          <line x1="9"  y1="32" x2="14" y2="32" />
          <line x1="50" y1="32" x2="55" y2="32" />
        </g>
        <text x="32" y="17" className="compass__n" textAnchor="middle">N</text>
        <g className="compass__needle">
          <polygon points="32,14 36,32 32,30 28,32" className="compass__needle--n" />
          <polygon points="32,50 36,32 32,34 28,32" className="compass__needle--s" />
        </g>
        <circle cx="32" cy="32" r="2.4" className="compass__pin" />
      </svg>
    </button>
  )
}
