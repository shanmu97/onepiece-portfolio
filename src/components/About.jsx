export default function About() {
  return (
    <section className="section" id="about">
      <div className="wrap">
        <div className="about__grid">
          <div className="about__body reveal">
            <div className="eyebrow">Pirate Profile</div>
            <h2 className="sect-title">Who Sails<br />This Ship</h2>
            <p className="lead">Every great crew needs a builder who can turn ideas into something that actually floats.</p>
            <p>
              I&apos;m <b>Shanmukha Reddy Vasa</b>, a Computer Science engineer from VIT-AP University,
              currently a <b>Software Engineer at Joveo</b> building backend services with{' '}
              <b>Java &amp; Spring Boot</b>. I&apos;m equally at home across the full stack —{' '}
              <b>React.js, Redux</b> on the bow and{' '}
              <b>Node.js, Express.js, MongoDB, SQL &amp; Docker</b> below deck.
            </p>
            <p>
              I love wrestling with data structures, solving problems, and building responsive web
              applications that hold their course in any storm. From LLM-powered chatbots to
              role-based management systems — if there&apos;s treasure to be coded, I&apos;m setting sail.
            </p>
          </div>
          <aside className="about__card reveal">
            <h3>Ship&apos;s Manifest</h3>
            <ul className="facts">
              <li><i data-lucide="compass"></i><span><b>Role</b> — Software Engineer @ Joveo</span></li>
              <li><i data-lucide="graduation-cap"></i><span><b>Education</b> — B.Tech CSE, VIT-AP</span></li>
              <li><i data-lucide="map-pin"></i><span><b>Port</b> — Bengaluru, India</span></li>
              <li><i data-lucide="anchor"></i><span><b>Specialty</b> — Java &amp; Spring Boot, MERN stack</span></li>
              <li><i data-lucide="ship"></i><span><b>Status</b> — Currently sailing with Joveo</span></li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}
