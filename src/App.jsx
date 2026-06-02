import { useState } from 'react'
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
import './App.css'

function App() {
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

export default App
