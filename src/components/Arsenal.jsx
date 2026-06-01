export default function Arsenal() {
  return (
    <section className="section section--sea" id="arsenal">
      <div className="wrap">
        <div className="sect-head reveal">
          <div className="eyebrow">Devil Fruit Arsenal</div>
          <h2 className="sect-title">Powers &amp; Weapons</h2>
          <p className="sect-sub">The abilities I bring aboard — sharpened across every layer of the stack.</p>
        </div>
        <div className="arsenal">
          <div className="gear reveal">
            <div className="gear__icon"><i data-lucide="code-2"></i></div>
            <h3>Languages</h3>
            <div className="gear__tags">
              <span className="chip">Java</span>
              <span className="chip">JavaScript</span>
              <span className="chip">Python</span>
            </div>
          </div>
          <div className="gear reveal">
            <div className="gear__icon"><i data-lucide="layout-dashboard"></i></div>
            <h3>Frontend</h3>
            <div className="gear__tags">
              <span className="chip">React.js</span>
              <span className="chip">Redux</span>
              <span className="chip">TailwindCSS</span>
              <span className="chip">HTML</span>
              <span className="chip">CSS</span>
            </div>
          </div>
          <div className="gear reveal">
            <div className="gear__icon"><i data-lucide="server"></i></div>
            <h3>Backend</h3>
            <div className="gear__tags">
              <span className="chip">Spring Boot</span>
              <span className="chip">Node.js</span>
              <span className="chip">Express.js</span>
              <span className="chip">MongoDB</span>
              <span className="chip">MySQL</span>
            </div>
          </div>
          <div className="gear reveal">
            <div className="gear__icon"><i data-lucide="wrench"></i></div>
            <h3>Tools</h3>
            <div className="gear__tags">
              <span className="chip">Git</span>
              <span className="chip">GitHub</span>
              <span className="chip">Docker</span>
              <span className="chip">Postman</span>
              <span className="chip">VS Code</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
