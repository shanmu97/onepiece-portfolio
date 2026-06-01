export default function Voyage() {
  return (
    <section className="section section--sea" id="voyage">
      <div className="wrap">
        <div className="sect-head reveal">
          <div className="eyebrow">Voyage Log</div>
          <h2 className="sect-title">Seas I&apos;ve Sailed</h2>
          <p className="sect-sub">The crews I&apos;ve served and the battles fought in production waters.</p>
        </div>
        <div className="timeline">
          <div className="tl-item tl-item--current reveal">
            <div className="tl-card">
              <div className="tl-top">
                <span className="tl-role">
                  Software Engineer <span className="tl-now">Current Voyage</span>
                </span>
                <span className="tl-date">Feb 2026 — Present</span>
              </div>
              <div className="tl-org">
                <img src="/assets/joveo.jpeg" alt="Joveo" />
                <span>Joveo &middot; Work From Home</span>
              </div>
              <ul>
                <li>
                  Building and maintaining backend services with{' '}
                  <b style={{ color: 'var(--gold-pale)' }}>Java &amp; Spring Boot</b> — designing
                  RESTful APIs and powering core product features.
                </li>
                <li>Working across the stack to ship reliable, scalable systems that hold their course under production load.</li>
                <li>Collaborating with the crew on code reviews, debugging and continuous delivery.</li>
              </ul>
              <div className="tl-stack">
                <span className="chip">Java</span>
                <span className="chip">Spring Boot</span>
                <span className="chip">REST APIs</span>
                <span className="chip">SQL</span>
                <span className="chip">Git</span>
              </div>
            </div>
          </div>

          <div className="tl-item reveal">
            <div className="tl-card">
              <div className="tl-top">
                <span className="tl-role">Systems Engineer</span>
                <span className="tl-date">Nov 2024 — Feb 2026</span>
              </div>
              <div className="tl-org">
                <img src="/assets/tcslogo.jpg" alt="Tata Consultancy Services" />
                <span>Tata Consultancy Services &middot; Bengaluru, Karnataka</span>
              </div>
              <ul>
                <li>
                  Built and maintained enterprise applications with{' '}
                  <b style={{ color: 'var(--gold-pale)' }}>React</b> on the frontend and{' '}
                  <b style={{ color: 'var(--gold-pale)' }}>Spring Boot</b> on the backend.
                </li>
                <li>Designed and consumed RESTful APIs to power business-critical modules, working closely with QA and downstream teams to ship reliable releases.</li>
                <li>Collaborated on code reviews, debugging, and continuous delivery across a multi-team engagement.</li>
              </ul>
              <div className="tl-stack">
                <span className="chip">React</span>
                <span className="chip">Spring Boot</span>
                <span className="chip">Java</span>
                <span className="chip">REST APIs</span>
                <span className="chip">SQL</span>
                <span className="chip">Git</span>
              </div>
            </div>
          </div>

          <div className="tl-item reveal">
            <div className="tl-card">
              <div className="tl-top">
                <span className="tl-role">Software Developer Intern</span>
                <span className="tl-date">Jan 2025 — Jun 2025</span>
              </div>
              <div className="tl-org">
                <img src="/assets/lumiq.png" alt="Lumiq.ai" />
                <span>Lumiq.ai &middot; Noida, Uttar Pradesh</span>
              </div>
              <ul>
                <li>Collaborated with a crew of four to design and build a chatbot that links a large language model with a database, letting users retrieve data through natural-language queries.</li>
                <li>Extracted schemas, trained the model, fetched database responses, and handled user interaction through the frontend.</li>
                <li>Used an LLM to convert natural language into executable SQL queries for live data retrieval.</li>
              </ul>
              <div className="tl-stack">
                <span className="chip">React</span>
                <span className="chip">Node.js</span>
                <span className="chip">PostgreSQL</span>
                <span className="chip">LLM</span>
                <span className="chip">Docker</span>
                <span className="chip">GitHub</span>
                <span className="chip">Postman</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
