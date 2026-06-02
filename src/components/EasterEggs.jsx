import { useEffect, useState } from 'react'

const WORD = 'ONEPIECE'
const GEAR_WORD = 'GEAR5'
const GEAR_DURATION_MS = 30000

export default function EasterEggs() {
  const [bellies, setBellies] = useState(null)
  const [gear5, setGear5] = useState(false)

  // ---- ONEPIECE: belly rain & GEAR5: rubber-mesh easter eggs ----
  useEffect(() => {
    let wordBuf = ''
    let gearBuf = ''
    let bellyTimer = null
    let gearTimer = null

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const triggerBellies = () => {
      const count = reduceMotion ? 14 : 42
      const drops = Array.from({ length: count }, (_, i) => ({
        id: `${Date.now()}-${i}`,
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        duration: 2.2 + Math.random() * 1.6,
        size: 22 + Math.random() * 22,
        rotate: Math.random() * 360,
        drift: (Math.random() - 0.5) * 80,
      }))
      setBellies(drops)
      clearTimeout(bellyTimer)
      bellyTimer = setTimeout(() => setBellies(null), 4200)
    }

    const triggerGear5 = () => {
      document.documentElement.classList.add('gear5')
      setGear5(true)
      clearTimeout(gearTimer)
      gearTimer = setTimeout(() => {
        document.documentElement.classList.remove('gear5')
        setGear5(false)
      }, GEAR_DURATION_MS)
    }

    const cancelAll = () => {
      clearTimeout(bellyTimer)
      clearTimeout(gearTimer)
      setBellies(null)
      document.documentElement.classList.remove('gear5')
      setGear5(false)
    }

    const onKey = (e) => {
      const target = e.target
      const tag = target && target.tagName
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        (target && target.isContentEditable)
      if (isTyping) return

      if (e.key === 'Escape') {
        cancelAll()
        return
      }

      if (e.key.length === 1 && /[a-zA-Z0-9]/.test(e.key)) {
        const ch = e.key.toUpperCase()
        wordBuf = (wordBuf + ch).slice(-WORD.length)
        gearBuf = (gearBuf + ch).slice(-GEAR_WORD.length)
        if (wordBuf === WORD) {
          triggerBellies()
          wordBuf = ''
        }
        if (gearBuf === GEAR_WORD) {
          triggerGear5()
          gearBuf = ''
        }
      }
    }

    const onTriggerG5 = () => triggerGear5()
    const onTriggerBellies = () => triggerBellies()
    window.addEventListener('trigger-gear5', onTriggerG5)
    window.addEventListener('trigger-bellies', onTriggerBellies)

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('trigger-gear5', onTriggerG5)
      window.removeEventListener('trigger-bellies', onTriggerBellies)
      clearTimeout(bellyTimer)
      clearTimeout(gearTimer)
      document.documentElement.classList.remove('gear5')
    }
  }, [])

  // ---- While Gear 5 is active: track scroll velocity → CSS var ----
  useEffect(() => {
    if (!gear5) return
    let raf = 0
    let lastY = window.scrollY
    let velocity = 0
    let smoothed = 0

    const tick = () => {
      const y = window.scrollY
      const dy = y - lastY
      lastY = y
      velocity = velocity * 0.55 + dy * 0.45
      velocity *= 0.88 // decay
      smoothed += (velocity - smoothed) * 0.22
      const clamped = Math.max(-32, Math.min(32, smoothed))
      document.documentElement.style.setProperty('--g5-stretch', clamped.toFixed(2))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.style.removeProperty('--g5-stretch')
    }
  }, [gear5])

  return (
    <>
      {gear5 && (
        <div className="gear5-toast" role="status" aria-live="polite">
          <span className="gear5-toast__bolt">⚡</span>
          <span>Gear 5 — Liberated</span>
        </div>
      )}
      {bellies && (
        <div className="belly-rain" aria-hidden="true">
          {bellies.map((b) => (
            <span
              key={b.id}
              className="belly"
              style={{
                left: `${b.left}vw`,
                fontSize: `${b.size}px`,
                animationDelay: `${b.delay}s`,
                animationDuration: `${b.duration}s`,
                '--drift': `${b.drift}px`,
                '--spin': `${b.rotate}deg`,
              }}
            >
              ฿
            </span>
          ))}
        </div>
      )}
    </>
  )
}
