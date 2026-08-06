import { useEffect, useState, useMemo } from 'react'

export default function LogPose() {
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const [nextAngle, setNextAngle] = useState(0)

  // Only sections actually rendered on the page — a stale id here makes the
  // "next island" needle point at open water.
  const sectionIds = useMemo(() => ['home', 'about', 'voyage', 'arsenal', 'contact'], [])

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY
      setVisible(scrollY > 320)

      // Calculate overall progress
      const winHeight = window.innerHeight
      const docHeight = document.documentElement.scrollHeight
      const totalScroll = docHeight - winHeight
      const p = totalScroll > 0 ? scrollY / totalScroll : 0
      setProgress(p)

      // Find next section angle
      let nextIdx = 0
      for (let i = 0; i < sectionIds.length; i++) {
        const el = document.getElementById(sectionIds[i])
        if (el && el.offsetTop > scrollY + winHeight / 3) {
          nextIdx = i
          break
        }
      }
      // Simple mapping: divide 360 degrees by number of sections
      const angle = (nextIdx / (sectionIds.length - 1)) * 180 - 90
      setNextAngle(angle)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [sectionIds])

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
      className={`log-pose${visible ? ' log-pose--on' : ''}`}
      onClick={goTop}
      onDoubleClick={onDoubleClick}
      aria-label="Set course back to the top"
      title="Log Pose — Top (Home), Middle (Progress), Bottom (Next Island)"
    >
      <div className="log-pose__glass"></div>
      <svg viewBox="0 0 64 64" width="38" height="38" aria-hidden="true">
        <circle cx="32" cy="32" r="28" className="log-pose__ring" />

        {/* Needle 1: Home Port (Always North/Up) */}
        <g className="needle needle--home">
          <path d="M32 10 L35 32 L32 30 L29 32 Z" className="needle__north" />
          <path d="M32 54 L35 32 L32 34 L29 32 Z" className="needle__south" />
        </g>

        {/* Needle 2: Journey Progress (Rotates based on scroll) */}
        <g 
          className="needle needle--progress" 
          style={{ transform: `rotate(${progress * 360}deg)`, transformOrigin: '32px 32px' }}
        >
          <path d="M32 14 L34 32 L32 31 L30 32 Z" className="needle__north" />
          <path d="M32 50 L34 32 L32 33 L30 32 Z" className="needle__south" />
        </g>

        {/* Needle 3: Next Island (Points toward next section) */}
        <g 
          className="needle needle--next" 
          style={{ transform: `rotate(${nextAngle}deg)`, transformOrigin: '32px 32px' }}
        >
          <path d="M32 18 L33 32 L32 31.5 L31 32 Z" className="needle__north" />
          <path d="M32 46 L33 32 L32 32.5 L31 32 Z" className="needle__south" />
        </g>

        <circle cx="32" cy="32" r="2" className="log-pose__pin" />
      </svg>
    </button>
  )
}

