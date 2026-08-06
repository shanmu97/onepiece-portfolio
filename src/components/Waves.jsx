// Reusable animated ocean-wave divider. Supports up to 5 layered SVG wave sheets
// drifting horizontally at different speeds.
//
// Usage:
//   <WaveDivider fill="#e6d2a2" />                      — bottom of a section
//   <WaveDivider position="top" fill="#e6d2a2" />      — top (flipped)
//   <WaveDivider fills={['#2c6577','#215669','#174450','#123b46','#0e313c']} className="hero__ocean" />

const WAVE_PATHS = [
  'M0 45 C240 20 480 20 720 45 C960 70 1200 70 1440 45 C1680 20 1920 20 2160 45 C2400 70 2640 70 2880 45 L2880 140 L0 140 Z',
  'M0 60 C240 38 480 38 720 60 C960 82 1200 82 1440 60 C1680 38 1920 38 2160 60 C2400 82 2640 82 2880 60 L2880 140 L0 140 Z',
  'M0 78 C240 48 480 48 720 78 C960 108 1200 108 1440 78 C1680 48 1920 48 2160 78 C2400 108 2640 108 2880 78 L2880 140 L0 140 Z',
  'M0 96 C240 70 480 70 720 96 C960 122 1200 122 1440 96 C1680 70 1920 70 2160 96 C2400 122 2640 122 2880 96 L2880 140 L0 140 Z',
  'M0 114 C240 90 480 90 720 114 C960 138 1200 138 1440 114 C1680 90 1920 90 2160 114 C2400 138 2640 138 2880 114 L2880 140 L0 140 Z',
]

export default function WaveDivider({
  position = 'bottom',
  fill = '#e6d2a2',
  fills = null,
  className = '',
}) {
  const layers = fills || [fill, fill, fill]
  // Map index to descriptive class names for the first 3 (backward compatibility)
  const getClass = (i) => {
    if (i === 0) return 'back'
    if (i === 1) return layers.length > 3 ? 'extra-1' : 'mid'
    if (i === 2) return layers.length > 3 ? 'mid' : 'front'
    if (i === 3) return 'extra-2'
    return 'front'
  }

  return (
    <div
      className={`wave-divider wave-divider--${position}${className ? ' ' + className : ''}`}
      aria-hidden="true"
    >
      {layers.map((f, i) => {
        const pathIdx = layers.length === 3 ? i + 1 : i // Use 1,2,3 for 3 layers; 0,1,2,3,4 for 5
        return (
          <svg
            key={i}
            className={`wave-divider__svg wave-divider__svg--${getClass(i)}`}
            viewBox="0 0 2880 140"
            preserveAspectRatio="none"
          >
            <path d={WAVE_PATHS[pathIdx % 5]} fill={f} />
          </svg>
        )
      })}
    </div>
  )
}
