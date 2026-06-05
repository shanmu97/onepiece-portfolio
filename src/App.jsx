import { useEffect, useState } from 'react'
import { usePortfolioInteractions } from './hooks/usePortfolioInteractions'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Voyage from './components/Voyage'
import Arsenal from './components/Arsenal'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Compass from './components/Compass'
import EasterEggs from './components/EasterEggs'
import Gear5Warp from './components/Gear5Warp'
import Gear5Sheet from './components/Gear5Sheet'
import Gear5Storm from './components/Gear5Storm'
import ResumeModal from './components/ResumeModal'
import Loader from './components/Loader'
import './App.css'

// Hard ceiling so a stuck font request can never trap the user on the loader.
const LOAD_GATE_TIMEOUT_MS = 4500
// Cross-fade window — the portfolio is mounted while the loader fades out.
const LOADER_FADE_MS = 400

// Extracted so `usePortfolioInteractions` (which queries the rendered DOM on
// mount) only runs once the portfolio tree is actually in the document.
function Portfolio() {
  const [resumeOpen, setResumeOpen] = useState(false)
  usePortfolioInteractions([resumeOpen])

  const openResume = () => setResumeOpen(true)
  const closeResume = () => setResumeOpen(false)

  return (
    <>
      <div className="g5-pullable">
        <Nav />
        <Hero onViewResume={openResume} />
        <About />
        <Voyage />
        <Arsenal />
        <Contact onViewResume={openResume} />
        <Footer />
      </div>
      <Compass />
      <EasterEggs />
      <Gear5Warp />
      <Gear5Sheet />
      <Gear5Storm />
      <ResumeModal open={resumeOpen} onClose={closeResume} />
    </>
  )
}

function App() {
  // `ready` flips true once fonts + window load + a paint cycle have settled
  // (or the timeout fires). Once true the portfolio mounts once and stays.
  const [ready, setReady] = useState(false)
  // `loaderVisible` keeps the splash in the tree during its fade-out so the
  // portfolio can paint underneath without a FOUC flash.
  const [loaderVisible, setLoaderVisible] = useState(true)
  // `leaving` triggers the loader's opacity transition.
  const [leaving, setLeaving] = useState(false)

  // Gate: wait for fonts, window 'load', then one rAF for the next paint.
  // StrictMode-safe: settled is a local flag, listeners/timers are cleaned up
  // on unmount, and setReady(true) is idempotent if called twice.
  useEffect(() => {
    let settled = false
    let timeoutId = 0
    let rafId = 0

    const finish = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timeoutId)
      window.removeEventListener('load', onLoad)
      rafId = window.requestAnimationFrame(() => {
        setReady(true)
      })
    }

    const onLoad = () => {
      // Once `load` fires, await fonts (returns immediately if already ready).
      const fontsPromise =
        document.fonts && document.fonts.ready
          ? document.fonts.ready
          : Promise.resolve()
      fontsPromise.then(finish).catch(finish)
    }

    if (document.readyState === 'complete') {
      onLoad()
    } else {
      window.addEventListener('load', onLoad, { once: true })
    }

    timeoutId = window.setTimeout(finish, LOAD_GATE_TIMEOUT_MS)

    return () => {
      window.clearTimeout(timeoutId)
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('load', onLoad)
    }
  }, [])

  // Once ready, paint the portfolio for one frame, then start the loader
  // fade-out. After the fade window elapses, drop the loader from the tree.
  useEffect(() => {
    if (!ready) return undefined
    const rafId = window.requestAnimationFrame(() => setLeaving(true))
    const unmountId = window.setTimeout(
      () => setLoaderVisible(false),
      LOADER_FADE_MS + 60,
    )
    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(unmountId)
    }
  }, [ready])

  return (
    <>
      {ready && <Portfolio />}
      {loaderVisible && <Loader leaving={leaving} />}
    </>
  )
}

export default App
