import { useEffect, useRef, useState } from 'react'

// Voyage Log as a vertical ocean panel ("sea-scene") with 6 isometric islands
// connected by a dashed gold route. Click an island → the matching log-entry
// card pops in, positioned next to that island.
//
// Coordinate system: SVG viewBox 1000×1200 (portrait). Top half (y < 600) is
// the "HOME WATERS · EDUCATION" zone; bottom half is "THE GRAND LINE · CAREER".
// Positions are pulled verbatim from the offline portfolio reference.

const CHECKPOINTS = [
  {
    id: 'montessori',
    type: 'edu',
    label: 'Montessori',
    no: '1',
    mapX: 560, mapY: 150,
    cardLeft: '62%', cardTop: '4%', cardWidth: '34%',
    role: 'Schooling — Foundations',
    date: 'Home Port · Origins',
    org: 'Montessori Public School',
    logo: '/assets/montessori-logo.jpg',
    bullets: [
      'Where the voyage began — first letters, first numbers, first stories of pirates and adventure.',
      'Built the curiosity and discipline that would carry me through every island ahead.',
    ],
    chips: [],
  },
  {
    id: 'narayana',
    type: 'edu',
    label: 'Narayana',
    no: '2',
    mapX: 660, mapY: 300,
    cardLeft: '3%', cardTop: '18%', cardWidth: '34%',
    role: 'Intermediate (MPC) — Higher Secondary',
    date: 'Pre-University · 97.1%',
    org: 'Narayana Junior College',
    logo: '/assets/narayana-logo.jpg',
    bullets: [
      'Charted the science seas — Mathematics, Physics, Chemistry.',
      'Trained for the entrance exams that would set the course toward VIT-AP.',
    ],
    chips: ['Mathematics', 'Physics', 'Chemistry'],
  },
  {
    id: 'vitap',
    type: 'edu',
    label: 'VIT-AP',
    no: '3',
    mapX: 300, mapY: 520,
    cardLeft: '62%', cardTop: '36%', cardWidth: '34%',
    role: 'B.Tech — Computer Science & Engineering',
    date: '2021 — 2025 · 8.9 / 10',
    org: 'VIT-AP University · Vijayawada',
    logo: '/assets/vit-logo.jpg',
    bullets: [
      'Mastered the engineering archipelago — DSA, Operating Systems, Networks, DBMS, Web Dev.',
      'Built full-stack projects, hackathon entries, and the foundation of my professional kit.',
    ],
    chips: ['DSA', 'C++', 'Java', 'Python', 'DBMS', 'Web Dev'],
  },
  {
    id: 'lumiq',
    type: 'job',
    label: 'Lumiq.ai',
    no: '4',
    mapX: 710, mapY: 700,
    cardLeft: '3%', cardTop: '52%', cardWidth: '34%',
    role: 'Software Developer Intern',
    date: 'Jan 2025 — Jun 2025',
    org: 'Lumiq.ai · Noida, Uttar Pradesh',
    logo: '/assets/lumiq.png',
    bullets: [
      'Collaborated with a crew of four to design and build a chatbot that links a large language model with a database, letting users retrieve data through natural-language queries.',
      'Extracted schemas, trained the model, fetched database responses, and handled user interaction through the frontend.',
      'Used an LLM to convert natural language into executable SQL queries for live data retrieval.',
    ],
    chips: ['React', 'Node.js', 'PostgreSQL', 'LLM', 'Docker', 'GitHub', 'Postman'],
  },
  {
    id: 'tcs',
    type: 'job',
    label: 'TCS',
    no: '5',
    mapX: 360, mapY: 880,
    cardLeft: '62%', cardTop: '68%', cardWidth: '34%',
    role: 'Systems Engineer',
    date: 'Nov 2024 — Feb 2026',
    org: 'Tata Consultancy Services · Bengaluru, Karnataka',
    logo: '/assets/tcslogo.jpg',
    bullets: [
      'Built and maintained enterprise applications with React on the frontend and Spring Boot on the backend.',
      'Designed and consumed RESTful APIs to power business-critical modules, working closely with QA and downstream teams to ship reliable releases.',
      'Collaborated on code reviews, debugging, and continuous delivery across a multi-team engagement.',
    ],
    chips: ['React', 'Spring Boot', 'Java', 'REST APIs', 'SQL', 'Git'],
  },
  {
    id: 'joveo',
    type: 'job',
    label: 'Joveo',
    no: '6',
    mapX: 680, mapY: 1050,
    cardLeft: '3%', cardTop: '83%', cardWidth: '34%',
    role: 'Software Engineer',
    date: 'Feb 2026 — Present',
    org: 'Joveo · Work From Home',
    logo: '/assets/joveo.jpeg',
    bullets: [
      'Building and maintaining backend services with Java & Spring Boot — designing RESTful APIs and powering core product features.',
      'Working across the stack to ship reliable, scalable systems that hold their course under production load.',
      'Collaborating with the crew on code reviews, debugging and continuous delivery.',
    ],
    chips: ['Java', 'Spring Boot', 'REST APIs', 'SQL', 'Git'],
    isCurrent: true,
  },
]

// Hand-tuned cubic Bezier weaving through every checkpoint in order. First leg
// re-curved for Montessori's shifted x=560 anchor; rest copied verbatim from
// the offline portfolio reference.
const ROUTE_D =
  'M560 150 C 600 180, 635 260, 660 300 ' +
  'C 672.1 330.2 597.4 467.2 537.4 503.9 ' +
  'C 477.4 540.5 312.8 485.5 300 520 ' +
  'C 287.2 554.5 392.4 680.7 460.8 710.7 ' +
  'C 529.1 740.7 689.2 670.5 710 700 ' +
  'C 730.8 729.5 643.6 857.8 585.3 887.8 ' +
  'C 527 917.8 379.5 850.9 360 880 ' +
  'C 340.5 909.1 415.1 1033.8 468.4 1062.1 ' +
  'C 521.7 1090.5 644.7 1052 680 1050'

// Render one isometric island at the origin (use a wrapping transform to place).
// Kind="edu" gives a tropical green/yellow look; "job" inverts the badge color.
function IslandArt({ no, kind }) {
  return (
    <g>
      {/* Ocean halos around the island */}
      <ellipse cx="0" cy="-12" rx="64" ry="30" fill="rgba(150,218,216,0.10)" />
      <ellipse cx="0" cy="-12" rx="53" ry="25" fill="rgba(170,228,226,0.14)" />
      {/* Sand layer */}
      <ellipse cx="0" cy="-11" rx="48" ry="23" fill="#caa257" />
      <ellipse cx="0" cy="-16" rx="48" ry="23" fill="#e7c87f" />
      {/* Grass on top */}
      <ellipse cx="0" cy="-24" rx="38" ry="17" fill="#4a9a55" />
      <ellipse cx="0" cy="-27" rx="27" ry="12" fill="#56a861" />
      {/* Big pine */}
      <path d="M-20 -32 L4 -74 L22 -32 Z" fill="#3c6b46" />
      <path d="M4 -74 L22 -32 L4 -32 Z" fill="#5fa15c" />
      <path d="M4 -74 L-3 -62 L2 -67 L4 -63 L7 -68 L11 -62 Z" fill="#cfe0dc" />
      {/* Small pine */}
      <g transform="translate(24 7) scale(0.74)">
        <path d="M-18 -30 L2 -64 L18 -30 Z" fill="#34603e" />
        <path d="M2 -64 L18 -30 L2 -30 Z" fill="#538f51" />
        <path d="M2 -64 L-4 -54 L0 -58 L2 -55 L5 -59 L8 -54 Z" fill="#d6e6e2" />
      </g>
      {/* Number badge */}
      <g>
        <circle
          cx="-38" cy="-40" r="12"
          fill={kind === 'edu' ? '#0f3a52' : 'var(--red)'}
          stroke={kind === 'edu' ? '#e7c87f' : 'var(--gold-pale)'}
          strokeWidth="2"
        />
        <text
          x="-38" y="-36"
          textAnchor="middle"
          className="isle-num"
          style={{ fill: kind === 'edu' ? '#e7c87f' : '#f3e7c5' }}
        >
          {no}
        </text>
      </g>
      {/* Center anchor dot */}
      <circle cx="0" cy="0" r="4.5" fill="#e7b84e" stroke="#0f3a52" strokeWidth="1.5" />
    </g>
  )
}

export default function Voyage() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [chevrons, setChevrons] = useState([])
  // Ship position + heading (in viewBox units / degrees). Defaults to the
  // first island so the ship is parked at Montessori before any scroll.
  const [shipPos, setShipPos] = useState({
    x: CHECKPOINTS[0].mapX,
    y: CHECKPOINTS[0].mapY,
    angle: 0,
  })
  const pathRef = useRef(null)
  const sectionRef = useRef(null)
  // path-length fraction (0..1) of each checkpoint; computed once on mount
  const fractionsRef = useRef([])

  // Sample the route at four fractions to place directional chevrons.
  useEffect(() => {
    const p = pathRef.current
    if (!p) return
    const len = p.getTotalLength()
    const fractions = [0.16, 0.38, 0.6, 0.82]
    const next = fractions.map((f) => {
      const pt = p.getPointAtLength(len * f)
      const ahead = p.getPointAtLength(Math.min(len, len * f + 2))
      const angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI
      return { x: pt.x, y: pt.y, angle }
    })
    setChevrons(next)
  }, [])

  // Scroll-driven ship + auto-active card.
  //   1. On mount, find the path-length fraction nearest each island's center.
  //   2. On scroll, compute section progress (0 when entering viewport, 1 when
  //      fully scrolled past), translate to a point on the route, and update
  //      ship pose + the active checkpoint (closest fraction below progress).
  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const path = pathRef.current
    const section = sectionRef.current
    if (!path || !section) return

    const totalLen = path.getTotalLength()

    // Precompute checkpoint fractions by sampling the path densely and
    // picking the nearest sample to each island's center.
    const samples = 320
    const fractions = CHECKPOINTS.map((cp) => {
      let bestF = 0
      let bestDist = Infinity
      for (let i = 0; i <= samples; i++) {
        const f = i / samples
        const pt = path.getPointAtLength(totalLen * f)
        const d = Math.hypot(pt.x - cp.mapX, pt.y - cp.mapY)
        if (d < bestDist) {
          bestDist = d
          bestF = f
        }
      }
      return bestF
    })
    fractionsRef.current = fractions

    if (reduceMotion) return // no scroll-driven motion for reduced-motion users

    let raf = 0
    const update = () => {
      raf = 0
      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight
      const total = vh + rect.height
      const traveled = vh - rect.top
      const progress = Math.max(0, Math.min(1, traveled / total))

      const dist = totalLen * progress
      const pt = path.getPointAtLength(dist)
      const ahead = path.getPointAtLength(Math.min(totalLen, dist + 4))
      const angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI
      setShipPos({ x: pt.x, y: pt.y, angle })

      // Active card = checkpoint whose fraction range contains progress.
      // Boundaries are midpoints between consecutive fractions so each
      // island "owns" the segment closest to it.
      let active = fractions.length - 1
      for (let i = 0; i < fractions.length - 1; i++) {
        const mid = (fractions[i] + fractions[i + 1]) / 2
        if (progress < mid) {
          active = i
          break
        }
      }
      setActiveIdx(active)
    }

    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(update)
    }

    update() // seed initial position based on current scroll
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  // Click on an island: smooth-scroll the page so the ship lands on it.
  // Falls back to a direct state update if fractions haven't computed yet.
  const onIslandActivate = (i) => {
    const fractions = fractionsRef.current
    const section = sectionRef.current
    if (!fractions.length || !section) {
      setActiveIdx(i)
      return
    }
    const vh = window.innerHeight
    const total = vh + section.offsetHeight
    const absoluteTop = section.getBoundingClientRect().top + window.scrollY
    const targetScrollY = absoluteTop - vh + fractions[i] * total
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' })
  }

  const onIslandKey = (e, i) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onIslandActivate(i)
    }
  }

  return (
    <section className="section voyage-section" id="voyage" ref={sectionRef}>
      {/* Full-bleed scenery layers — sit behind the centered .wrap so the
          ocean / sky span the entire component, not just a panel. */}
      <div className="voyage-section__sky" aria-hidden="true"></div>
      <div className="voyage-section__vignette" aria-hidden="true"></div>

      <div className="wrap">
        <div className="sea-scene reveal">
          <div className="sea-scene__head">
            <div className="eyebrow">The Grand Voyage</div>
            <h2 className="sect-title">One Line,<br />Many Seas</h2>
            <p className="sect-sub">
              Schooling to ship-dates — the whole journey charted as a single
              course, from home waters to the Grand Line.
            </p>
          </div>

          <svg
            className="sea-map"
            viewBox="0 0 1000 1200"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Horizon dividing the two zones */}
            <line
              x1="40" y1="600" x2="960" y2="600"
              stroke="rgba(231,200,140,0.20)" strokeWidth="2" strokeDasharray="2 12"
            />
            <text className="zone-label" x="952" y="56" textAnchor="end">
              HOME WATERS · EDUCATION ⚓
            </text>
            <text className="zone-label" x="952" y="652" textAnchor="end">
              THE GRAND LINE · CAREER ⚓
            </text>

            {/* Sea ripples */}
            <g className="sea-ripples">
              <path className="sea-ripple" style={{ animationDelay: '0s' }} d="M620 130 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-0.7s' }} d="M260 360 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-1.4s' }} d="M700 520 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-2.1s' }} d="M300 720 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-2.8s' }} d="M700 900 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-1s' }} d="M300 1080 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* The voyage route */}
            <path
              ref={pathRef}
              d={ROUTE_D}
              fill="none"
              stroke="#e7b84e"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeDasharray="3 12"
              opacity="0.92"
              className="sea-route"
            />

            {/* Directional chevrons computed from the route */}
            {chevrons.map((c, i) => (
              <path
                key={i}
                className="route-chevron"
                d="M-8 -9 L8 0 L-8 9 L-3 0 Z"
                transform={`translate(${c.x} ${c.y}) rotate(${c.angle})`}
                style={{ animationDelay: `${(i % 2) * -1.2}s` }}
              />
            ))}

            {/* Islands — each is a clickable group */}
            {CHECKPOINTS.map((cp, i) => (
              <g
                key={cp.id}
                className={`island${i === activeIdx ? ' active' : ''}`}
                tabIndex={0}
                role="button"
                aria-label={`${cp.org} — ${cp.role}`}
                aria-pressed={i === activeIdx}
                onClick={() => onIslandActivate(i)}
                onKeyDown={(e) => onIslandKey(e, i)}
              >
                {/* Native size (scale 1) — matches the offline reference. */}
                <g transform={`translate(${cp.mapX} ${cp.mapY})`}>
                  <circle
                    className="isle-ring"
                    cx="0" cy="0" r="17"
                    fill="none" stroke="#e7b84e" strokeWidth="2.5"
                  />
                  <IslandArt no={cp.no} kind={cp.type} />
                  <ellipse
                    className="isle-hit"
                    cx="0" cy="-12" rx="64" ry="58"
                    fill="transparent"
                  />
                </g>
              </g>
            ))}

            {/* Top-down ship — sails along the route as the user scrolls */}
            <g
              className="ship"
              transform={`translate(${shipPos.x} ${shipPos.y}) rotate(${shipPos.angle})`}
              aria-hidden="true"
            >
              {/* Hull (stern → bow) */}
              <path
                d="M -24 -7 L -18 -9 L 16 -8 L 26 0 L 16 8 L -18 9 L -24 7 Z"
                fill="#5a3e1c"
                stroke="#2a1808"
                strokeWidth="1"
              />
              {/* Deck inset */}
              <path
                d="M -16 -5 L 14 -4 L 22 0 L 14 4 L -16 5 Z"
                fill="#a47038"
              />
              {/* Sails seen from above */}
              <ellipse
                cx="-2" cy="0" rx="13" ry="5"
                fill="#fbf4de"
                stroke="#c8a76b"
                strokeWidth="0.6"
                opacity="0.92"
              />
              {/* Mast dot */}
              <circle cx="-2" cy="0" r="1.6" fill="#3a2710" />
              {/* Pennant on the bow */}
              <path d="M 16 -8 L 22 -14 L 18 -8 Z" fill="var(--red-bright)" />
            </g>
          </svg>

          {/* Floating log-entry cards — one per island, only the active one shows */}
          <div className="log-deck">
            {CHECKPOINTS.map((cp, i) => (
              <article
                key={cp.id}
                id={`log-${cp.id}`}
                className={
                  'log-entry' +
                  ' log-entry--' + (cp.type === 'edu' ? 'edu' : 'job') +
                  (cp.isCurrent ? ' log-entry--current' : '') +
                  (i === activeIdx ? ' active' : '')
                }
                style={{ left: cp.cardLeft, top: cp.cardTop, width: cp.cardWidth }}
              >
                <span className="log-entry__no">{cp.no}</span>
                <div className="log-entry__role">{cp.role}</div>
                <div className="log-entry__meta">
                  {cp.isCurrent && (
                    <span className="log-entry__now">Current Voyage</span>
                  )}
                  <span className="log-entry__date">{cp.date}</span>
                </div>
                <div className="log-entry__org">
                  <img src={cp.logo} alt={cp.org} />
                  <span>{cp.org}</span>
                </div>
                <ul className="log-entry__bullets">
                  {cp.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
                {cp.chips.length > 0 && (
                  <div className="log-entry__stack">
                    {cp.chips.map((c) => (
                      <span key={c} className="chip">{c}</span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>

          <div className="sea-scene__hint" aria-hidden="true">
            <span>⚓</span>
            <span>Click an island to read its log</span>
          </div>
        </div>
      </div>
    </section>
  )
}
