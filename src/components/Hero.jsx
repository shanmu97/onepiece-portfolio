export default function Hero({ onViewResume }) {
  return (
    <header className="hero" id="home">
      <img className="hero__luffy" src="/assets/luffy.png" alt="" />
      <div className="wrap hero__grid">
        <div className="hero__intro reveal">
          <div className="hero__kicker"><span></span> The Grand Line of Code</div>
          <h1 className="hero__name">Shanmukha Reddy</h1>
          <p className="hero__role">Software Engineer <b>&middot;</b> Java &amp; Spring Boot</p>
          <p className="hero__desc">
            A B.Tech CSE navigator from <b>VIT-AP</b>, now sailing with <b>Joveo</b> &mdash;
            building backend services in <b>Java &amp; Spring Boot</b> and full-stack apps
            across <b>React &amp; Node.js</b>. I hunt down hard problems, ship reliable
            systems, and never abandon a quest until the treasure is claimed.
          </p>
          <div className="hero__cta">
            <a href="#voyage" className="btn btn--primary"><i data-lucide="map"></i> View Voyage</a>
            <button type="button" onClick={onViewResume} className="btn btn--ghost"><i data-lucide="scroll-text"></i> Bounty Scroll</button>
          </div>
          <div className="hero__stats">
            <div>
              <div className="hstat__num" data-count="890" data-prefix="" data-suffix="">0</div>
              <div className="hstat__lab">CGPA &times;100</div>
            </div>
            <div>
              <div className="hstat__num" data-count="3" data-suffix="">0</div>
              <div className="hstat__lab">Crew Voyages</div>
            </div>
            <div>
              <div className="hstat__num" data-count="1" data-suffix="+">0</div>
              <div className="hstat__lab">Years at Sea</div>
            </div>
          </div>
        </div>

        {/* WANTED POSTER */}
        <div className="poster-wrap reveal">
          <div className="poster">
            {/* reusable S-scroll flourish */}
            <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
              <symbol id="vine" viewBox="0 0 90 300">
                <path
                  d="M46 80 C46 56 66 52 59 37 C53 24 34 26 34 40 C34 51 48 52 49 41"
                  stroke="currentColor"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M46 80 C72 114 72 150 44 168 C16 186 16 220 40 252"
                  stroke="currentColor"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M40 252 C40 276 18 282 27 298 C36 312 58 307 52 288 C47 274 32 277 37 292"
                  stroke="currentColor"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="46" cy="42" r="3.6" fill="currentColor" />
                <circle cx="38" cy="291" r="4.4" fill="currentColor" />
              </symbol>
            </svg>

            <div className="poster-wanted">WANTED</div>

            <div className="poster-photo">
              <img src="/assets/shanmu.jpeg" alt="Shanmukha Reddy" />
            </div>

            <div className="poster-doa-row">
              <div className="poster-doa">
                <span>D</span><span>E</span><span>A</span><span>D</span>
                <span className="gap"></span>
                <span>O</span><span>R</span>
                <span className="gap"></span>
                <span>A</span><span>L</span><span>I</span><span>V</span><span>E</span>
              </div>
            </div>

            <div className="poster-name-row">
              <svg className="poster-vine tall left" viewBox="0 0 90 300"><use href="#vine" /></svg>
              <div
                className="poster-name"
                onClick={(e) => {
                  if (e.detail === 3) window.dispatchEvent(new CustomEvent('trigger-bellies'))
                }}
              >
                <span>S</span><span>H</span><span>A</span><span>N</span><span>M</span><span>U</span><span>K</span><span>H</span><span>A</span>
                <span className="gap"></span>
                <span>R</span><span>E</span><span>D</span><span>D</span><span>Y</span>
              </div>
              <svg className="poster-vine tall right" viewBox="0 0 90 300"><use href="#vine" /></svg>
            </div>

            <div
              className="poster-bounty"
              onClick={() => window.dispatchEvent(new CustomEvent('trigger-bellies'))}
              style={{ cursor: 'pointer' }}
              title="Click for a surprise!"
            >
              <span className="poster-berry" aria-hidden="true">&#8377;</span>
              <span>888,200,000-</span>
            </div>

            <div className="poster-footer">
              <div className="poster-fineprint">
                Kono sakuhin ha fiction dethunode jitsuzaisuru jinbutsu dantai
                sonota no soshiki to doitsu no meishou ga gekichu ni toujyou
                shitatoshitemo jitsuzai na monotoha issai mukankeideth
              </div>
              <div className="poster-marine">MARINE</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
