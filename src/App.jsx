import { usePortfolioInteractions } from './hooks/usePortfolioInteractions'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Voyage from './components/Voyage'
import Arsenal from './components/Arsenal'
import Origins from './components/Origins'
import Contact from './components/Contact'
import Footer from './components/Footer'
import './App.css'

function App() {
  usePortfolioInteractions()

  return (
    <>
      <Nav />
      <Hero />
      <About />
      <Voyage />
      <Arsenal />
      <Origins />
      <Contact />
      <Footer />
    </>
  )
}

export default App
