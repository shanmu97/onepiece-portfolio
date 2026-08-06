import { useEffect, useRef, useState } from 'react'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const linksRef = useRef(null)

  // Close the mobile menu when any link is clicked.
  useEffect(() => {
    const node = linksRef.current
    if (!node) return
    const handler = () => setOpen(false)
    const anchors = node.querySelectorAll('a')
    anchors.forEach((a) => a.addEventListener('click', handler))
    return () => anchors.forEach((a) => a.removeEventListener('click', handler))
  }, [])

  const [isPressing, setIsPressing] = useState(false)
  // Two timers run during the hold:
  //   t=1.5s → thunders crack on (500ms of pre-awakening build-up)
  //   t=2s   → Gear 5 awakens; Gear5Storm intensifies the storm for 1.5s
  //            after this, then in-flight bolts decay naturally.
  // Releasing before t=2s cancels both via `cancel-gear5-thunders`.
  const thunderTimerRef = useRef(null)
  const pressTimerRef = useRef(null)

  const startPress = (e) => {
    // Prevent accidental drags or scrolls from starting the timer
    if (e.pointerType === 'touch' && Math.abs(e.movementX) > 5) return
    setIsPressing(true)
    thunderTimerRef.current = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('trigger-gear5-thunders'))
      thunderTimerRef.current = null
    }, 1500)
    pressTimerRef.current = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('trigger-gear5'))
      setIsPressing(false)
      pressTimerRef.current = null
    }, 2000)
  }

  const endPress = () => {
    setIsPressing(false)
    const stillCharging = pressTimerRef.current !== null
    if (thunderTimerRef.current) {
      clearTimeout(thunderTimerRef.current)
      thunderTimerRef.current = null
    }
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current)
      pressTimerRef.current = null
    }
    if (stillCharging) {
      window.dispatchEvent(new CustomEvent('cancel-gear5-thunders'))
    }
  }

  return (
    <nav className="nav">
      <div className="wrap nav__inner">
        <a
          href="#home"
          className={`brand ${isPressing ? 'brand--pressing' : ''}`}
          onPointerDown={startPress}
          onPointerUp={endPress}
          onPointerLeave={endPress}
          onPointerCancel={endPress}
          onContextMenu={(e) => isPressing && e.preventDefault()}
        >
          <span className="jolly"><i data-lucide="skull"></i></span>
          SHANMUKHA
        </a>
        <div ref={linksRef} className={`nav__links${open ? ' open' : ''}`}>
          <a href="#about">Profile</a>
          <a href="#voyage">Voyage Log</a>
          <a href="#arsenal">Arsenal</a>
          <a href="#contact">Contact</a>
        </div>
        <a href="#contact" className="nav__cta">Recruit Me</a>
        <button
          type="button"
          className="nav__burger"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <i data-lucide="menu"></i>
        </button>
      </div>
      {/* Voyage progress — thin gold course line driven by --scroll-p
          (written in usePortfolioInteractions on scroll). */}
      <div className="nav__progress" aria-hidden="true">
        <span></span>
      </div>
    </nav>
  )
}
