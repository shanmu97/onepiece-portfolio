import { useEffect, useRef, useState } from 'react'

const FORMSPREE_ID = 'mqejryrz'
const FORMSPREE_ENDPOINT = `https://formspree.io/f/${FORMSPREE_ID}`

export default function Contact({ onViewResume }) {
  const scrollRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('')
  const formRef = useRef(null)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('opened')
            obs.disconnect()
            break
          }
        }
      },
      { threshold: 0.3 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = formRef.current
    if (!form) return
    setStatus('sending')
    setErrorMsg('')
    try {
      const data = new FormData(form)
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      })
      if (res.ok) {
        setStatus('sent')
        window.dispatchEvent(new CustomEvent('trigger-bellies'))
        form.reset()
        setTimeout(() => setStatus('idle'), 6000)
      } else {
        const body = await res.json().catch(() => null)
        setStatus('error')
        setErrorMsg(body?.errors?.[0]?.message || 'The Den Den Mushi went silent. Try again?')
      }
    } catch {
      setStatus('error')
      setErrorMsg('A storm intercepted the message. Check your connection.')
    }
  }

  return (
    <section className="section section--sea contact" id="contact">
      <div className="wrap">
        <div className="sect-head reveal" style={{ textAlign: 'center' }}>
          <div className="eyebrow" style={{ justifyContent: 'center' }}>Send a Den Den Mushi</div>
          <h2 className="sect-title">Join My Crew</h2>
        </div>
        <div className="scroll" ref={scrollRef}>
          <div className="scroll-container">
            <div className="roller" aria-hidden="true">
              <div className="handle-tip"></div>
              <div className="knob top"></div>
              <div className="wood-axis"></div>
              <div className="spool-cylinder"></div>
              <div className="knob bottom"></div>
            </div>
            <div className="paper-body">
              <div className="torn-edge top" aria-hidden="true"></div>
              <div className="torn-edge bottom" aria-hidden="true"></div>
              <div className="scroll-content">
                <p className="contact__lead">
                  Got a quest worth chasing or a crew that needs a builder? Drop a transponder snail — I
                  answer every call.
                </p>

                <div className="contact__grid">
                  <a className="cc" href="mailto:shanmukhareddyvasa@gmail.com">
                    <span className="cc__icon"><i data-lucide="mail"></i></span>
                    <span>
                      <span className="cc__lab">Email</span>
                      <br />
                      <span className="cc__val">shanmukhareddyvasa@gmail.com</span>
                    </span>
                  </a>
                  <a className="cc" href="tel:+919390122293">
                    <span className="cc__icon"><i data-lucide="phone"></i></span>
                    <span>
                      <span className="cc__lab">Den Den Mushi</span>
                      <br />
                      <span className="cc__val">+91 93901 22293</span>
                    </span>
                  </a>
                  <a
                    className="cc"
                    href="https://www.linkedin.com/in/vsr07/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="cc__icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zM8.34 18.34V9.99H5.67v8.35h2.67zM7 8.8a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1zm11.34 9.54v-4.58c0-2.45-1.31-3.59-3.05-3.59-1.41 0-2.04.78-2.39 1.32v-1.13h-2.67c.04.75 0 8.35 0 8.35h2.67v-4.66c0-.24.02-.48.09-.65.19-.48.63-.97 1.37-.97.97 0 1.36.74 1.36 1.82v4.46h2.62z" />
                      </svg>
                    </span>
                    <span>
                      <span className="cc__lab">LinkedIn</span>
                      <br />
                      <span className="cc__val">in/vsr07</span>
                    </span>
                  </a>
                  <a
                    className="cc"
                    href="https://github.com/shanmu97"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="cc__icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48l-.01-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85l-.01 2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
                      </svg>
                    </span>
                    <span>
                      <span className="cc__lab">GitHub</span>
                      <br />
                      <span className="cc__val">github.com/shanmu97</span>
                    </span>
                  </a>
                </div>

                <form
                  ref={formRef}
                  className={`cform cform--${status}`}
                  onSubmit={onSubmit}
                  noValidate
                >
                  <div className="cform__row">
                    <label className="cform__field">
                      <span className="cform__label">Your Name</span>
                      <input
                        type="text"
                        name="name"
                        required
                        autoComplete="name"
                        placeholder="Monkey D. Luffy"
                      />
                    </label>
                    <label className="cform__field">
                      <span className="cform__label">Reply Address</span>
                      <input
                        type="email"
                        name="email"
                        required
                        autoComplete="email"
                        placeholder="captain@grandline.sea"
                      />
                    </label>
                  </div>
                  <label className="cform__field">
                    <span className="cform__label">Message</span>
                    <textarea
                      name="message"
                      required
                      rows={4}
                      placeholder="Tell me about the quest, the crew, or just say ahoy."
                    />
                  </label>
                  {/* Honeypot — bots fill hidden fields; humans don't see this */}
                  <input
                    type="text"
                    name="_gotcha"
                    tabIndex={-1}
                    autoComplete="off"
                    className="cform__honey"
                    aria-hidden="true"
                  />

                  <div className="cform__actions">
                    <button
                      type="submit"
                      className="btn btn--primary cform__send"
                      disabled={status === 'sending' || status === 'sent'}
                    >
                      <span className="cform__btn-label">
                        {status === 'sending' ? 'Sending…' :
                          status === 'sent' ? 'Message Sent' : 'Set Sail'}
                      </span>
                      <span className="cform__plane" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 2 11 13" />
                          <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                        </svg>
                      </span>
                    </button>
                    {status === 'error' && (
                      <p className="cform__msg cform__msg--err" role="alert">{errorMsg}</p>
                    )}
                    {status === 'sent' && (
                      <p className="cform__msg cform__msg--ok" role="status">
                        Your Den Den Mushi reached me. I&apos;ll reply soon.
                      </p>
                    )}
                  </div>
                </form>

                <div className="contact__scroll-cta">
                  <button type="button" onClick={onViewResume} className="btn btn--ghost">
                    <i data-lucide="scroll-text"></i> View Bounty Scroll
                  </button>
                </div>
              </div>
            </div>
            <div className="roller right-roller" aria-hidden="true">
              <div className="handle-tip"></div>
              <div className="knob top"></div>
              <div className="wood-axis"></div>
              <div className="spool-cylinder"></div>
              <div className="knob bottom"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
