import { useEffect, useRef, useState } from 'react'
import WaveDivider from './Waves'
import PirateShip from './PirateShip'

// Voyage Log as an ocean chart ("sea-scene") with 6 isometric islands
// connected by a dashed gold route, plus a captain's log book docked beside
// the chart. Click an island → the ship sails there and the book page-turns
// to the matching entry.
//
// Coordinate system: SVG viewBox 1000×900. Above y=600 is the "HOME WATERS ·
// EDUCATION" zone; below is "THE GRAND LINE · CAREER".

const CHECKPOINTS = [
  {
    id: 'montessori',
    type: 'edu',
    label: 'Montessori',
    no: '1',
    mapX: 180, mapY: 130,
    parkX: 255, parkY: 130,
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
    mapX: 800, mapY: 160,
    parkX: 725, parkY: 160,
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
    mapX: 480, mapY: 390,
    parkX: 555, parkY: 390,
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
    mapX: 170, mapY: 570,
    parkX: 245, parkY: 570,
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
    mapX: 800, mapY: 730,
    parkX: 725, parkY: 730,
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
    mapX: 270, mapY: 870,
    parkX: 345, parkY: 870,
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

// One cubic Bezier per leg, connecting offshore parking spots in the water
// beside each island (right of 1, left of 2, right of 3, right of 4, left of 5, right of 6).
const ROUTE_D =
  'M 255 130 ' +
  'C 410 90, 570 90, 725 160 ' +
  'C 880 230, 695 350, 555 390 ' +
  'C 415 430, 365 520, 245 570 ' +
  'C 125 620, 585 670, 725 730 ' +
  'C 865 790, 585 890, 345 870'

// Slightly enlarged, balanced scale factor for clean island presentation.
const ISLAND_SCALE = 1.42

// Render one isometric island at the origin (use a wrapping transform to place).
// Kind="edu" gives a tropical green/yellow look; "job" inverts the badge color.
function IslandArt({ no, kind }) {
  return (
    <g>
      {/* Ocean halos around the island — slightly increased radius */}
      <ellipse cx="0" cy="-12" rx="72" ry="33" fill="rgba(150,218,216,0.12)" />
      <ellipse cx="0" cy="-12" rx="58" ry="27" fill="rgba(170,228,226,0.16)" />
      {/* Sand layer */}
      <ellipse cx="0" cy="-11" rx="53" ry="25" fill="#caa257" />
      <ellipse cx="0" cy="-16" rx="53" ry="25" fill="#e7c87f" />
      {/* Grass on top */}
      <ellipse cx="0" cy="-24" rx="42" ry="19" fill="#4a9a55" />
      <ellipse cx="0" cy="-27" rx="30" ry="13" fill="#56a861" />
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
    </g>
  )
}


// Per-segment sail time. The boat moves continuously along the route; each
// island-to-island leg takes SAIL_MS, then the active log card swaps the
// instant the ship arrives at the next island. INITIAL_DELAY_MS gives the
// first card a brief beat before the ship pushes off.
const SAIL_MS = 2800
const INITIAL_DELAY_MS = 500

// Page-turn duration must match the CSS keyframe (--log-book-flip-duration).
const PAGE_TURN_MS = 800

// Book-open duration: 0.32s wax-seal crack + strap release, then the 1.2s
// CSS `bookCoverOpen` rotation (which is delayed by the same 0.32s in CSS).
// Keep in sync with the cover/strap/seal animation timings in portfolio.css.
// At the end of this, the spread is fully visible and the rapid-flip
// sequence begins.
const BOOK_OPEN_MS = 1550

// After the cover opens, a stack of blank pages flips quickly in succession —
// the user sees the book being riffled through to land on the first entry.
const RAPID_FLIP_COUNT = 10
const RAPID_FLIP_DURATION_MS = 180   // each individual page flip
const RAPID_FLIP_STAGGER_MS = 75     // delay between successive flips
const RAPID_FLIPS_TOTAL_MS =
  RAPID_FLIP_DURATION_MS + (RAPID_FLIP_COUNT - 1) * RAPID_FLIP_STAGGER_MS

// One half-page of the log book. `side` is 'left' or 'right'. Pulling this
// out as a presentational component lets us render both the static spread
// underneath the flip AND the previous-page content on the flipping overlay
// from one source of truth.
function LogBookHalf({ entry, side }) {
  if (!entry) return null
  if (side === 'left') {
    const [orgName, ...locParts] = entry.org.split('·').map((s) => s.trim())
    const location = locParts.join(' · ')
    return (
      <>
        <header className="log-book__head">
          <span className="log-book__no">№ {entry.no}</span>
          <span className="log-book__date">{entry.date}</span>
        </header>
        <h3 className="log-book__role">{entry.role}</h3>
        <div className="log-book__org">
          <img src={entry.logo} alt={orgName} />
          <div className="log-book__orginfo">
            <span className="log-book__orgname">{orgName}</span>
            {location && <span className="log-book__orgloc">{location}</span>}
          </div>
          {entry.isCurrent && <span className="log-book__now">Current</span>}
        </div>
        {entry.chips.length > 0 && (
          <div className="log-book__stack">
            {entry.chips.map((c) => (
              <span key={c} className="chip">{c}</span>
            ))}
          </div>
        )}
      </>
    )
  }
  return (
    <ul className="log-book__bullets">
      {entry.bullets.map((b, j) => (
        <li key={j}>{b}</li>
      ))}
    </ul>
  )
}

// The open book. Maintains its own page-turn state machine: the underlying
// static spread always shows `activeIdx` immediately, while a transient
// overlay element holds the *previous* half-page content and rotates around
// the spine, revealing the new content underneath as it passes 90°.
function LogBook({ activeIdx, pageDir, entries, bookState }) {
  const current = entries[activeIdx]
  // `previous` is the entry that should appear on the flipping page's front
  // face (the page we're turning away from). It's non-null only while a
  // turn is in flight.
  const [flip, setFlip] = useState({
    previousIdx: null,
    dir: 'forward',
    // Bumps each time a new turn starts, even mid-animation. Used as the
    // overlay element's React `key` so the CSS animation restarts cleanly
    // when rapid clicks queue up.
    nonce: 0,
  })
  // Track the last activeIdx we reacted to. Avoids re-triggering the flip on
  // unrelated re-renders.
  const lastActiveRef = useRef(activeIdx)
  // Hold the timer id so a follow-up turn can cancel the cleanup of an
  // in-flight one before it stomps fresh state.
  const cleanupTimerRef = useRef(0)

  useEffect(() => {
    if (lastActiveRef.current === activeIdx) return
    const previousIdx = lastActiveRef.current
    lastActiveRef.current = activeIdx

    if (typeof window !== 'undefined') {
      const reduce = window
        .matchMedia('(prefers-reduced-motion: reduce)')
        .matches
      if (reduce) {
        // Reduced motion: hard swap, no overlay. The static spread under
        // the (never-rendered) overlay already shows the latest entry, so
        // there's nothing to set — just bail before the flip kicks off.
        return undefined
      }
    }

    if (cleanupTimerRef.current) {
      clearTimeout(cleanupTimerRef.current)
      cleanupTimerRef.current = 0
    }

    setFlip((prev) => ({
      previousIdx,
      dir: pageDir,
      nonce: prev.nonce + 1,
    }))

    const t = window.setTimeout(() => {
      setFlip((prev) => ({ ...prev, previousIdx: null }))
      cleanupTimerRef.current = 0
    }, PAGE_TURN_MS)
    cleanupTimerRef.current = t

    return () => {
      // Only this effect run's timer needs clearing; a later run will have
      // overwritten cleanupTimerRef.current already.
      clearTimeout(t)
    }
  }, [activeIdx, pageDir])

  useEffect(
    () => () => {
      if (cleanupTimerRef.current) clearTimeout(cleanupTimerRef.current)
    },
    [],
  )

  if (!current) return null

  const isTurning = flip.previousIdx != null
  const previous = isTurning ? entries[flip.previousIdx] : null
  // Forward: right page lifts and folds onto the left. The flipping overlay
  // sits on the right half, hinged at the spine (left edge).
  // Back: left page lifts and folds onto the right. Overlay on the left half,
  // hinged at the spine (right edge).
  const flipSide = flip.dir === 'back' ? 'left' : 'right'

  // While a turn is in flight, the *non-flipping* static half must keep
  // showing the previous entry until the overlay lands — otherwise the new
  // content leaks through on the side not covered by the flip. The flipping
  // side stays as `current` (it's hidden behind the overlay's front face and
  // we want a seamless reveal once the overlay unmounts).
  const staticLeftEntry =
    isTurning && previous && flipSide === 'right' ? previous : current
  const staticRightEntry =
    isTurning && previous && flipSide === 'left' ? previous : current

  return (
    <aside
      className={
        'log-book' +
        ' log-book--' + (current.type === 'edu' ? 'edu' : 'job') +
        (current.isCurrent ? ' log-book--current' : '') +
        (isTurning ? ' log-book--turning log-book--turning-' + flip.dir : '') +
        ' log-book--' + bookState
      }
      aria-live="polite"
    >
      {/* Static spread — always reflects the current (latest) entry once
          the book is fully open. During 'opening' / 'flipping' both pages
          render as blank parchment (no content) so the riffle effect lands
          *into* the first entry rather than past it. */}
      <div className="log-book__page log-book__page--left">
        {bookState === 'open' && (
          <LogBookHalf entry={staticLeftEntry} side="left" />
        )}
      </div>
      <div className="log-book__page log-book__page--right">
        {bookState === 'open' && (
          <LogBookHalf entry={staticRightEntry} side="right" />
        )}
      </div>

      {/* Flipping overlay — sits on top of one half, rotates around the spine.
          Front face = previous entry's matching half (the page peeling away).
          Back face = current entry's OPPOSITE half (the verso revealed
          mid-flip — what you'd see on the underside of a real page as it
          settles). */}
      {isTurning && previous && (
        <div
          key={flip.nonce}
          className={
            'log-book__flip log-book__flip--' + flipSide
          }
          aria-hidden="true"
        >
          <div className="log-book__flip-shadow" />
          <div className="log-book__flip-inner">
            <div className="log-book__flip-face log-book__flip-face--front">
              <div
                className={
                  'log-book__page log-book__page--' + flipSide
                }
              >
                <LogBookHalf entry={previous} side={flipSide} />
              </div>
              <div className="log-book__flip-sheen" />
            </div>
            <div className="log-book__flip-face log-book__flip-face--back">
              <div
                className={
                  'log-book__page log-book__page--' +
                  (flipSide === 'right' ? 'left' : 'right')
                }
              >
                <LogBookHalf
                  entry={current}
                  side={flipSide === 'right' ? 'left' : 'right'}
                />
              </div>
              <div className="log-book__flip-sheen log-book__flip-sheen--back" />
            </div>
          </div>
        </div>
      )}

      {/* Spine sits above the flipping page so the hinge is always visible. */}
      <div className="log-book__spine" aria-hidden="true"></div>

      {/* Rapid-flip pages — only rendered during the 'flipping' phase. Each
          one starts stacked on the right half (rotateY 0) and flips leftward
          around the spine with a staggered delay. The user sees the book
          being riffled through. The first to flip is on top of the stack
          (highest z-index); when it rotates past 90° it's gone (backface
          hidden), revealing the next page beneath, and so on. */}
      {bookState === 'flipping' &&
        Array.from({ length: RAPID_FLIP_COUNT }, (_, i) => (
          <div
            key={`rapid-${i}`}
            className="log-book__rapid"
            style={{
              animationDelay: `${i * RAPID_FLIP_STAGGER_MS}ms`,
              animationDuration: `${RAPID_FLIP_DURATION_MS}ms`,
              zIndex: 100 - i,   // earlier-flipping pages sit on top
            }}
            aria-hidden="true"
          />
        ))}

      {/* Leather cover — shown when the book is closed or opening. The cover
          has TWO 3D faces (preserve-3d): a leather front and a parchment
          back. As it rotates 0 → -180° around the spine, the front shows
          0 → 90°, then the back takes over 90° → 180°, ending up lying flat
          on the LEFT page area with the parchment back facing the viewer.
          Since the left page beneath is also parchment, the eventual
          unmount (at bookState='flipping') is visually seamless. */}
      {bookState !== 'open' && bookState !== 'flipping' && (
        <div
          className={
            'log-book__cover' +
            (bookState === 'opening' ? ' log-book__cover--opening' : '')
          }
          aria-hidden="true"
        >
          <div className="log-book__cover-face log-book__cover-face--front">
            {/* Leather skin overlay — sits on top of the parchment-coloured
                front face. Fades out during the first half of the rotation
                so that by the time the cover crosses 90°, both faces are
                the same parchment colour and there's no visible jump. */}
            <div className="log-book__cover-leather" />
            <div className="log-book__cover-inner">
              <div className="log-book__cover-emblem">⚓</div>
              <div className="log-book__cover-title">Captain&apos;s Log</div>
              <div className="log-book__cover-sub">The Grand Voyage</div>
            </div>
            {/* Leather strap + wax seal keeping the log shut. When the book
                begins opening, the seal cracks (scale + fade) and the strap
                slips off toward the free edge, then the cover swings. */}
            <div className="log-book__cover-strap">
              <div className="log-book__cover-seal">☠</div>
            </div>
          </div>
          <div className="log-book__cover-face log-book__cover-face--back" />
        </div>
      )}
    </aside>
  )
}

export default function Voyage() {
  // Bundle the active index with the last page-turn direction so both update
  // atomically in a single state transition — that way the mounted log-book
  // gets the correct directional animation class on its very first render.
  const [{ idx: activeIdx, dir: pageDir }, setActiveState] = useState({
    idx: 0,
    dir: 'forward',
  })
  const setActiveIdx = (next) =>
    setActiveState((prev) => ({
      idx: next,
      dir: next < prev.idx ? 'back' : 'forward',
    }))
  // Book opening state machine — drives the leather-cover animation on first
  // viewport entry. 'closed' → 'opening' (cover rotates) → 'open' (cover gone).
  const [bookState, setBookState] = useState('closed')
  const [chevrons, setChevrons] = useState([])
  // Ship position + heading (in viewBox units / degrees). Defaults to the
  // first island so the ship is parked at Montessori before the voyage starts.
  const [shipPos, setShipPos] = useState({
    x: CHECKPOINTS[0].parkX ?? CHECKPOINTS[0].mapX,
    y: CHECKPOINTS[0].parkY ?? CHECKPOINTS[0].mapY,
    angle: 0,
  })
  const [isSailing, setIsSailing] = useState(false)
  const pathRef = useRef(null)
  const sectionRef = useRef(null)
  // path-length fraction (0..1) of each checkpoint; computed once on mount
  const fractionsRef = useRef([])
  // Guard so the auto-voyage runs exactly once per page load.
  const hasSailedRef = useRef(false)
  const rafRef = useRef(0)
  // Current fraction (0..1) the ship occupies on the route. Used by the
  // click-to-sail handler to animate from the ship's actual position.
  const currentFractionRef = useRef(0)
  // Exposed by the effect so click handlers can sail the ship.
  const sailToIslandRef = useRef(null)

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

  // Auto-voyage: when the section first enters the viewport, animate the ship
  // along the full route once, updating the active card as it passes each
  // island's path-fraction. Runs exactly once per mount.
  useEffect(() => {
    if (typeof window === 'undefined') return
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
        const targetX = cp.parkX ?? cp.mapX
        const targetY = cp.parkY ?? cp.mapY
        const d = Math.hypot(pt.x - targetX, pt.y - targetY)
        if (d < bestDist) {
          bestDist = d
          bestF = f
        }
      }
      return bestF
    })
    fractionsRef.current = fractions

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // direction: +1 = sailing forward along the path (fraction increasing),
    // -1 = sailing backward. We sample the tangent in the direction of motion
    // so the bow always points where the ship is heading.
    const setShipToFraction = (f, direction = 1) => {
      currentFractionRef.current = f
      const dist = totalLen * f
      const pt = path.getPointAtLength(dist)
      const lookDist =
        direction >= 0
          ? Math.min(totalLen, dist + 4)
          : Math.max(0, dist - 4)
      const ahead = path.getPointAtLength(lookDist)
      const dx = (ahead.x - pt.x) * (direction >= 0 ? 1 : -1)
      const dy = (ahead.y - pt.y) * (direction >= 0 ? 1 : -1)
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI
      setShipPos({ x: pt.x, y: pt.y, angle })
    }

    // easeInOutSine — soft accelerate / decelerate so the ship pulls smoothly
    // out of the start point and glides into the target.
    const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2

    // Animate the ship from its current fraction to `targetFraction` over
    // `durationMs`. Cancels any in-progress sail (so a click during the
    // auto-voyage redirects the ship instead of fighting it). When the sail
    // completes, sets activeIdx to `targetIdx` and calls `onDone`.
    const sailTo = (targetFraction, targetIdx, durationMs, onDone) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      setIsSailing(true)
      const from = currentFractionRef.current
      const to = targetFraction
      const direction = to >= from ? 1 : -1
      const start = performance.now()

      const tick = (now) => {
        const t = Math.min(1, (now - start) / durationMs)
        setShipToFraction(from + (to - from) * ease(t), direction)
        if (t >= 1) {
          if (targetIdx != null) setActiveIdx(targetIdx)
          rafRef.current = 0
          setIsSailing(false) // This triggers the straight-out transition
          onDone?.()
          return
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    // Expose click-to-sail. Duration scales with distance so adjacent-island
    // clicks feel snappy and far jumps don't whip across the screen.
    sailToIslandRef.current = (idx) => {
      const target = fractions[idx]
      const from = currentFractionRef.current
      const segCount = fractions.length - 1
      const segmentsTraversed = Math.abs(target - from) * segCount
      const duration = Math.max(
        700,
        Math.min(SAIL_MS * 2.2, SAIL_MS * segmentsTraversed),
      )
      sailTo(target, idx, duration)
    }

    const startVoyage = () => {
      if (hasSailedRef.current) return
      hasSailedRef.current = true

      // Park the ship at island 0 and show its card.
      setIsSailing(false)
      setShipToFraction(fractions[0])
      setActiveIdx(0)

      if (reduceMotion) {
        // Snap straight to open + last island for reduced-motion users.
        setBookState('open')
        setShipToFraction(fractions[fractions.length - 1])
        setActiveIdx(CHECKPOINTS.length - 1)
        return
      }

      // Three-phase entrance:
      //   1. 'opening' — leather cover rotates leftward (BOOK_OPEN_MS)
      //   2. 'flipping' — stack of blank pages riffles through (RAPID_FLIPS_TOTAL_MS)
      //   3. 'open' — settles on Montessori; ship can push off
      setBookState('opening')
      setTimeout(() => setBookState('flipping'), BOOK_OPEN_MS)
      setTimeout(
        () => setBookState('open'),
        BOOK_OPEN_MS + RAPID_FLIPS_TOTAL_MS,
      )

      // Chain legs: sail to island 1, on arrival sail to 2, etc.
      // We add a brief delay between legs so the ship has time to 
      // settle into its "straight" parked state at each island.
      const sailLeg = (targetIdx) => {
        if (targetIdx >= fractions.length) return
        sailTo(fractions[targetIdx], targetIdx, SAIL_MS, () => {
          setTimeout(() => sailLeg(targetIdx + 1), 1600) // Pause to stay straight
        })
      }

      // Wait for the full opening sequence (cover + rapid flips) before the
      // ship pushes off, so the user sees Montessori land cleanly first.
      setTimeout(
        () => sailLeg(1),
        BOOK_OPEN_MS + RAPID_FLIPS_TOTAL_MS + INITIAL_DELAY_MS,
      )
    }

    // threshold: 0 (any pixel visible) — the voyage section is taller than the
    // viewport, so a non-zero threshold may never trigger. rootMargin nudges
    // the trigger a bit earlier so the ship is already moving by the time the
    // map is fully on-screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            startVoyage()
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(section)

    return () => {
      observer.disconnect()
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  // Click on an island: animate the ship from its current position along the
  // route to that island. Active card swaps on arrival. If the sail function
  // hasn't been wired up yet (effect hasn't run), fall back to highlight-only.
  const onIslandActivate = (i) => {
    if (sailToIslandRef.current) {
      sailToIslandRef.current(i)
    } else {
      setActiveIdx(i)
    }
  }

  const onIslandKey = (e, i) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onIslandActivate(i)
    }
  }

  // The ship is a SIDE-PROFILE caravel (old-chart convention: a little
  // galleon icon riding the route). A profile can't simply rotate to the raw
  // heading — sailing left would render it upside down — so instead:
  //   - mirror horizontally when the heading points left, and
  //   - lean into the course with a clamped tilt (±26°) derived from how far
  //     the heading deviates from straight left/right.
  // angle convention: SVG y-down, atan2 degrees, 0 = due east.
  const normAngle = ((shipPos.angle % 360) + 540) % 360 - 180
  const facingLeft = Math.abs(normAngle) > 90
  const shipFlip = facingLeft ? 1 : -1
  const rawTilt = facingLeft
    ? (normAngle > 0 ? normAngle - 180 : normAngle + 180)
    : normAngle
  const shipTilt = isSailing ? Math.max(-26, Math.min(26, rawTilt)) : 0

  return (
    <section className="section voyage-section" id="voyage" ref={sectionRef}>
      {/* Parchment shoreline carried over from the About section above. */}
      <WaveDivider position="top" fill="#e6d2a2" />
      {/* Full-bleed scenery layers — sit behind the centered .wrap so the
          ocean / sky span the entire component, not just a panel. */}
      <div className="voyage-section__sky" aria-hidden="true"></div>
      <div className="voyage-section__vignette" aria-hidden="true"></div>

      <div className="wrap">
        {/* Two-zone composition (desktop): a left rail holding the section
            header and the captain's log book, and the chart filling the
            right column. Each element owns its zone — the route never runs
            under the copy and the book never covers the islands. Below
            1200px everything stacks: head → chart → book. */}
        <div className="sea-scene reveal">
          <div className="sea-scene__head">
            <div className="eyebrow">The Grand Voyage</div>
            <h2 className="sect-title">One Line,<br />Many Seas</h2>
            <p className="sect-sub">
              Schooling to ship-dates — the whole journey charted as a single
              course, from home waters to the Grand Line.
            </p>
          </div>

          <div className="sea-scene__chart">
          <svg
            className="sea-map"
            viewBox="0 0 1000 900"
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

            {/* Drifting clouds — outer g positions, inner g animates so the
                CSS transform doesn't stomp the placement attribute. */}
            <g className="sea-clouds" aria-hidden="true" opacity="0.85">
              <g transform="translate(700 78)">
                <g className="sea-cloud sea-cloud--a">
                  <ellipse cx="0" cy="0" rx="30" ry="11" fill="rgba(222,240,244,0.12)" />
                  <ellipse cx="22" cy="-7" rx="19" ry="9" fill="rgba(222,240,244,0.12)" />
                  <ellipse cx="-20" cy="-5" rx="15" ry="8" fill="rgba(222,240,244,0.12)" />
                </g>
              </g>
              <g transform="translate(470 140) scale(0.7)">
                <g className="sea-cloud sea-cloud--b">
                  <ellipse cx="0" cy="0" rx="30" ry="11" fill="rgba(222,240,244,0.10)" />
                  <ellipse cx="22" cy="-7" rx="19" ry="9" fill="rgba(222,240,244,0.10)" />
                  <ellipse cx="-20" cy="-5" rx="15" ry="8" fill="rgba(222,240,244,0.10)" />
                </g>
              </g>
              <g transform="translate(180 540) scale(0.85)">
                <g className="sea-cloud sea-cloud--c">
                  <ellipse cx="0" cy="0" rx="30" ry="11" fill="rgba(222,240,244,0.09)" />
                  <ellipse cx="22" cy="-7" rx="19" ry="9" fill="rgba(222,240,244,0.09)" />
                  <ellipse cx="-20" cy="-5" rx="15" ry="8" fill="rgba(222,240,244,0.09)" />
                </g>
              </g>
            </g>

            {/* Seagulls */}
            <g className="sea-gulls" aria-hidden="true">
              <g transform="translate(640 190)">
                <path className="sea-gull sea-gull--a" d="M0 0 q6 -7 12 0 q6 -7 12 0" fill="none" stroke="rgba(238,248,250,0.55)" strokeWidth="2.4" strokeLinecap="round" />
              </g>
              <g transform="translate(800 130) scale(0.7)">
                <path className="sea-gull sea-gull--b" d="M0 0 q6 -7 12 0 q6 -7 12 0" fill="none" stroke="rgba(238,248,250,0.45)" strokeWidth="2.4" strokeLinecap="round" />
              </g>
              <g transform="translate(420 480) scale(0.8)">
                <path className="sea-gull sea-gull--c" d="M0 0 q6 -7 12 0 q6 -7 12 0" fill="none" stroke="rgba(238,248,250,0.35)" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            </g>

            {/* Sea King — humped silhouette patrolling the Grand Line deeps.
                Positioned in open water bottom-left, clear of the islands
                and the route. */}
            <g transform="translate(540 760)" aria-hidden="true">
              <g className="sea-king">
                <path
                  d="M-86 0 Q-66 -32 -46 0 Z"
                  fill="rgba(6,22,32,0.38)"
                />
                <path
                  d="M-34 0 Q-8 -48 18 0 Z"
                  fill="rgba(6,22,32,0.42)"
                />
                <path
                  d="M30 0 Q48 -28 66 0 Z"
                  fill="rgba(6,22,32,0.38)"
                />
                {/* neck + head */}
                <path
                  d="M66 0 Q74 -36 90 -38 Q104 -39 104 -28 Q104 -18 92 -19 Q98 -10 96 0 Z"
                  fill="rgba(6,22,32,0.42)"
                />
                <circle cx="97" cy="-30" r="1.8" fill="rgba(231,184,78,0.55)" />
                {/* waterline ripples */}
                <path d="M-96 4 H110" stroke="rgba(180,225,228,0.12)" strokeWidth="2" strokeLinecap="round" strokeDasharray="10 14" />
              </g>
            </g>

            {/* Compass rose — bottom-left corner of the chart */}
            <g className="map-rose" transform="translate(85 825)" aria-hidden="true" opacity="0.55">
              <circle r="30" fill="none" stroke="rgba(231,184,78,0.5)" strokeWidth="1.4" />
              <circle r="23" fill="none" stroke="rgba(231,184,78,0.3)" strokeWidth="1" strokeDasharray="2 5" />
              <g className="map-rose__needle">
                <path d="M0 -27 L4 0 L0 -4 L-4 0 Z" fill="var(--red-bright)" />
                <path d="M0 27 L4 0 L0 4 L-4 0 Z" fill="rgba(243,231,197,0.85)" />
                <path d="M-27 0 L0 -4 L4 0 L0 4 Z" fill="rgba(231,184,78,0.55)" transform="rotate(0)" />
                <path d="M27 0 L0 4 L-4 0 L0 -4 Z" fill="rgba(231,184,78,0.55)" />
              </g>
              <circle r="2.6" fill="#e7b84e" stroke="#0f3a52" strokeWidth="1" />
              <text y="-36" textAnchor="middle" fill="rgba(231,184,78,0.75)" fontSize="11" fontFamily="var(--font-poster)" fontWeight="700">N</text>
            </g>

            {/* Sea ripples */}
            <g className="sea-ripples">
              <path className="sea-ripple" style={{ animationDelay: '0s' }} d="M620 130 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-0.7s' }} d="M260 360 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-1.4s' }} d="M700 520 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-2.1s' }} d="M300 720 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-2.8s' }} d="M780 740 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
              <path className="sea-ripple" style={{ animationDelay: '-1s' }} d="M560 830 q 9 -6 18 0 q 9 6 18 0" fill="none" stroke="rgba(180,225,228,0.14)" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* The voyage route — three layered strokes on one path:
                  1. wide static gold glow (the "ink bleed" under the line)
                  2. crisp hand-drawn dashes flowing in the travel direction
                  3. fine pearl dots drifting slower, like a surface current
                The ref lives on the dashed stroke; it's the path the ship
                measurement code samples. */}
            <path
              d={ROUTE_D}
              fill="none"
              stroke="rgba(231, 184, 78, 0.25)"
              strokeWidth="14"
              strokeLinecap="round"
              className="sea-route-glow"
            />
            <path
              ref={pathRef}
              d={ROUTE_D}
              fill="none"
              stroke="#ffd866"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="14 10"
              opacity="0.98"
              className="sea-route"
            />
            <path
              d={ROUTE_D}
              fill="none"
              stroke="#fff4d4"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="0.1 23.9"
              opacity="0.85"
              className="sea-route sea-route--pearls"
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
                {/* Scaled uniformly so the whole island cluster (halos,
                    badge, X, focus ring, hit area) grows around its route
                    anchor point. */}
                <g
                  transform={`translate(${cp.mapX} ${cp.mapY}) scale(${ISLAND_SCALE})`}
                >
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

            {/* Chart ship — a side-profile caravel (Going-Merry-ish: round
                hull, ram figurehead, billowed square sail, jib, pennant).
                JS drives translate; flip + clamped tilt keep the profile
                upright whichever way the course bends. */}
            <g
              className={`ship ${!isSailing ? 'ship--parked' : ''}`}
              transform={`translate(${shipPos.x} ${shipPos.y}) rotate(${shipTilt}) scale(${shipFlip} 1)`}
              aria-hidden="true"
            >
              <foreignObject x="-65" y="-74" width="130" height="93">
                <div style={{ transform: 'scale(0.28)', transformOrigin: 'top left', position: 'relative', width: '460px', height: '330px' }}>
                  <PirateShip />
                </div>
              </foreignObject>
            </g>
          </svg>

          <div className="sea-scene__hint" aria-hidden="true">
            <span>⚓</span>
            <span>Click an island to read its log</span>
          </div>
          </div>

          {/* Captain's log book — docked in the rail beside the chart (its
              own zone; it never overlaps the map). Renders a real-feel
              page-turn: the static spread underneath always shows the
              latest active checkpoint; a transient "flipping page" overlay
              holds the previous half-page content and rotates around the
              spine to reveal what's underneath. */}
          <LogBook
            activeIdx={activeIdx}
            pageDir={pageDir}
            entries={CHECKPOINTS}
            bookState={bookState}
          />
        </div>
      </div>
    </section>
  )
}
