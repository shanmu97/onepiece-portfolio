import { useEffect } from 'react'

/**
 * Wires up the original portfolio.js behaviors:
 *  - re-creates lucide icons for any `data-lucide` markup React renders
 *  - toggles `.scrolled` on .nav based on scroll position
 *  - sets `.active` on the matching nav link as you scroll
 *  - reveals `.reveal` elements when they enter the viewport (rAF check)
 *  - animates `[data-count]` numbers when they first enter the viewport
 *
 * All listeners use passive scroll/resize and clean up on unmount.
 */
export function usePortfolioInteractions(deps = []) {
  useEffect(() => {
    // ---- Lucide icons (CDN-loaded global) ----
    if (typeof window !== 'undefined' && window.lucide) {
      window.lucide.createIcons()
    }

    // ---- Nav scroll state + voyage progress (--scroll-p, 0..1) ----
    const nav = document.querySelector('.nav')
    const docEl = document.documentElement
    const onScroll = () => {
      const total = docEl.scrollHeight - window.innerHeight
      const p = total > 0 ? Math.min(1, window.scrollY / total) : 0
      docEl.style.setProperty('--scroll-p', p.toFixed(4))
      if (!nav) return
      if (window.scrollY > 40) nav.classList.add('scrolled')
      else nav.classList.remove('scrolled')
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    // ---- Active link on scroll ----
    const sections = Array.from(document.querySelectorAll('section[id], header[id]'))
    const navAnchors = Array.from(document.querySelectorAll('.nav__links a'))
    const setActive = () => {
      const pos = window.scrollY + 140
      let current = sections[0] ? sections[0].id : ''
      sections.forEach((s) => {
        if (s.offsetTop <= pos) current = s.id
      })
      navAnchors.forEach((a) => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + current)
      })
    }
    window.addEventListener('scroll', setActive, { passive: true })
    setActive()

    // ---- Reveal on scroll (rAF viewport check) ----
    let revealEls = Array.from(document.querySelectorAll('.reveal'))
    const checkReveal = () => {
      const h = window.innerHeight || document.documentElement.clientHeight
      for (let i = revealEls.length - 1; i >= 0; i--) {
        const el = revealEls[i]
        const r = el.getBoundingClientRect()
        if (r.top < h * 0.92 && r.bottom > 0) {
          el.classList.add('in')
          revealEls.splice(i, 1)
        }
      }
    }
    let ticking = false
    const onReveal = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        checkReveal()
        ticking = false
      })
    }
    window.addEventListener('scroll', onReveal, { passive: true })
    window.addEventListener('resize', onReveal, { passive: true })
    window.addEventListener('load', checkReveal)
    checkReveal()
    const revealTimer1 = setTimeout(checkReveal, 200)
    // Safety: never leave content hidden
    const revealTimer2 = setTimeout(() => {
      document.querySelectorAll('.reveal:not(.in)').forEach((el) => el.classList.add('in'))
    }, 2500)

    // ---- Bounty count-up ----
    const countUp = (el) => {
      const target = parseInt(el.getAttribute('data-count'), 10)
      const prefix = el.getAttribute('data-prefix') || ''
      const suffix = el.getAttribute('data-suffix') || ''
      const dur = 1600
      let start = null
      const step = (ts) => {
        if (!start) start = ts
        const p = Math.min((ts - start) / dur, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        const val = Math.floor(eased * target)
        el.textContent = prefix + val.toLocaleString('en-US') + suffix
        if (p < 1) requestAnimationFrame(step)
        else el.textContent = prefix + target.toLocaleString('en-US') + suffix
      }
      requestAnimationFrame(step)
    }
    let counters = Array.from(document.querySelectorAll('[data-count]'))
    const checkCounters = () => {
      const h = window.innerHeight || document.documentElement.clientHeight
      for (let i = counters.length - 1; i >= 0; i--) {
        const el = counters[i]
        const r = el.getBoundingClientRect()
        if (r.top < h * 0.9 && r.bottom > 0) {
          countUp(el)
          counters.splice(i, 1)
        }
      }
    }
    window.addEventListener('scroll', checkCounters, { passive: true })
    window.addEventListener('load', checkCounters)
    checkCounters()
    const countersTimer = setTimeout(checkCounters, 250)

    // ---- Poster cursor-tilt ----
    const posterWrap = document.querySelector('.poster-wrap')
    const onPosterMove = (e) => {
      if (!posterWrap) return
      const rect = posterWrap.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width
      const ny = (e.clientY - rect.top) / rect.height
      const tiltY = (nx - 0.5) * 18
      const tiltX = (0.5 - ny) * 14
      posterWrap.style.setProperty('--tilt-x', `${tiltX}deg`)
      posterWrap.style.setProperty('--tilt-y', `${tiltY}deg`)
    }
    const onPosterLeave = () => {
      if (!posterWrap) return
      posterWrap.style.setProperty('--tilt-x', '0deg')
      posterWrap.style.setProperty('--tilt-y', '0deg')
    }
    if (posterWrap) {
      posterWrap.addEventListener('mousemove', onPosterMove)
      posterWrap.addEventListener('mouseleave', onPosterLeave)
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scroll', setActive)
      window.removeEventListener('scroll', onReveal)
      window.removeEventListener('resize', onReveal)
      window.removeEventListener('load', checkReveal)
      window.removeEventListener('scroll', checkCounters)
      window.removeEventListener('load', checkCounters)
      clearTimeout(revealTimer1)
      clearTimeout(revealTimer2)
      clearTimeout(countersTimer)
      if (posterWrap) {
        posterWrap.removeEventListener('mousemove', onPosterMove)
        posterWrap.removeEventListener('mouseleave', onPosterLeave)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
