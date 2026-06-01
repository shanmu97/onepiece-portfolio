export default function Origins() {
  return (
    <section className="section" id="origins">
      <div className="wrap">
        <div className="sect-head reveal">
          <div className="eyebrow">Origins</div>
          <h2 className="sect-title" style={{ color: 'var(--ink)' }}>
            Where The<br />Journey Began
          </h2>
          <p className="sect-sub">Every legend starts at a home port. Here&apos;s where mine set sail.</p>
        </div>
        <div className="origins">
          <div
            className="edu reveal"
            style={{ background: 'var(--sea)', borderColor: 'var(--gold)' }}
          >
            <div className="edu__logo"><img src="/assets/vit-logo.jpg" alt="VIT-AP" /></div>
            <div className="edu__info">
              <div className="edu__school">VIT-AP University</div>
              <div className="edu__deg">B.Tech — Computer Science &amp; Engineering &middot; Vijayawada</div>
            </div>
            <div className="edu__meta">
              <div className="edu__years">2021 — 2025</div>
              <div className="edu__score">8.9 / 10</div>
            </div>
          </div>

          <div
            className="edu reveal"
            style={{ background: 'var(--sea)', borderColor: 'rgba(231,184,78,0.28)' }}
          >
            <div className="edu__logo"><img src="/assets/narayana-logo.jpg" alt="Narayana" /></div>
            <div className="edu__info">
              <div className="edu__school">Narayana Junior College</div>
              <div className="edu__deg">Intermediate (MPC) — Higher Secondary</div>
            </div>
            <div className="edu__meta">
              <div className="edu__years">Pre-University</div>
              <div className="edu__score">97.1 %</div>
            </div>
          </div>

          <div
            className="edu reveal"
            style={{ background: 'var(--sea)', borderColor: 'rgba(231,184,78,0.28)' }}
          >
            <div className="edu__logo"><img src="/assets/montessori-logo.jpg" alt="Montessori" /></div>
            <div className="edu__info">
              <div className="edu__school">Montessori Public School</div>
              <div className="edu__deg">Schooling — Foundations of the voyage</div>
            </div>
            <div className="edu__meta">
              <div className="edu__years">Origins</div>
              <div className="edu__score">10 / 10</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
