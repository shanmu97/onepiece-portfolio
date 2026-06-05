import { useEffect, useState } from 'react'

/**
 * Themed full-screen loader. Stays mounted by the parent until `ready` is
 * true, then a brief fade-out plays before the parent unmounts it. The
 * overlap (loader fading while the portfolio is already mounted) prevents a
 * flash of unstyled content as fonts/images settle in.
 *
 * Visual: parchment backdrop, a slowly spinning gold compass rose, with the
 * red Jolly-Roger-esque "Setting sail..." caption underneath.
 */
function Loader({ leaving = false }) {
  // Cycle the caption every ~1.4s so the loader doesn't feel frozen on slow
  // connections.
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (leaving) return undefined
    const id = window.setInterval(() => setTick((n) => (n + 1) % 3), 1400)
    return () => window.clearInterval(id)
  }, [leaving])

  const dots = '.'.repeat(tick + 1)

  return (
    <div
      className={'pf-loader' + (leaving ? ' pf-loader--leaving' : '')}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      <div className="pf-loader__paper" aria-hidden="true" />
      <div className="pf-loader__stage">
        <div className="pf-loader__compass" aria-hidden="true">
          <svg viewBox="0 0 120 120" width="120" height="120">
            <defs>
              <radialGradient id="pf-loader-face" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f2dca0" />
                <stop offset="100%" stopColor="#c8902a" />
              </radialGradient>
            </defs>
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="url(#pf-loader-face)"
              stroke="#5d4424"
              strokeWidth="2"
            />
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="#5d4424"
              strokeWidth="1"
              strokeDasharray="2 4"
              opacity="0.7"
            />
            {/* Compass rose — 4 long points + 4 short points */}
            <g className="pf-loader__rose">
              <polygon
                points="60,12 64,60 60,64 56,60"
                fill="#b5271a"
                stroke="#5d4424"
                strokeWidth="1"
              />
              <polygon
                points="60,108 64,60 60,56 56,60"
                fill="#2b1c0d"
                stroke="#5d4424"
                strokeWidth="1"
              />
              <polygon
                points="12,60 60,56 64,60 60,64"
                fill="#2b1c0d"
                stroke="#5d4424"
                strokeWidth="1"
              />
              <polygon
                points="108,60 60,64 56,60 60,56"
                fill="#2b1c0d"
                stroke="#5d4424"
                strokeWidth="1"
              />
              <polygon
                points="94,26 62,58 60,60 58,62"
                fill="#856335"
                opacity="0.85"
              />
              <polygon
                points="26,26 58,58 60,60 62,58"
                fill="#856335"
                opacity="0.85"
              />
              <polygon
                points="26,94 58,62 60,60 62,58"
                fill="#856335"
                opacity="0.85"
              />
              <polygon
                points="94,94 62,62 60,60 58,58"
                fill="#856335"
                opacity="0.85"
              />
              <circle cx="60" cy="60" r="4" fill="#5d4424" />
            </g>
            {/* Static N marker so users can perceive the rotation */}
            <text
              x="60"
              y="10"
              textAnchor="middle"
              fontFamily="'Cinzel', serif"
              fontSize="9"
              fontWeight="700"
              fill="#5d4424"
            >
              N
            </text>
          </svg>
        </div>
        <p className="pf-loader__caption">
          Setting sail<span className="pf-loader__dots">{dots}</span>
        </p>
        <p className="pf-loader__sub">Hoisting the colors</p>
      </div>
    </div>
  )
}

export default Loader
