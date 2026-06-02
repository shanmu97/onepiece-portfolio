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
  const pressTimerRef = useRef(null)

  const startPress = (e) => {
    // Prevent accidental drags or scrolls from starting the timer
    if (e.pointerType === 'touch' && Math.abs(e.movementX) > 5) return
    setIsPressing(true)
    pressTimerRef.current = setTimeout(() => {
      window.dispatchEvent(new CustomEvent('trigger-gear5'))
      setIsPressing(false)
    }, 2000) // 2 seconds is better for mobile
  }

  const endPress = () => {
    setIsPressing(false)
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current)
      pressTimerRef.current = null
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
          <a href="#origins">Origins</a>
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
    </nav>
  )
}
