import { useEffect, useRef } from 'react'

// Procedural canvas lightning storm — full-viewport overlay above the page.
//
// Lifecycle (event contract shared with Nav.jsx + EasterEggs.jsx):
//   trigger-gear5-thunders   → start spawning bolts (intensity 1.0)
//   trigger-gear5            → intensify (intensity 2.4) for 2s, then stop
//                              spawning; existing bolts finish their decay
//   cancel-gear5-thunders    → stop spawning immediately; bolts fade out
//
// Visual recipe per bolt:
//   - Recursive midpoint-displacement path → jagged primary stroke
//   - 2–4 secondary branches forked at random midpoints, shorter + thinner
//   - 3-pass glow render: wide outer bloom → mid-color body → white core
//   - Screen-wide colored flash on the spawn frame (single-frame backdrop tint)
//   - Decay via per-frame `destination-out` fade so trails linger 4–6 frames
//
// All math + render inside one rAF loop. activeBolts is culled in-place
// when a bolt's life ≤ 0. Loop auto-suspends when there's nothing to draw.

// Conqueror's Haki — deep crimson (toned down ~30%)
const RED_PALETTE = {
  core: '#ffe3e3',
  inner: '#ff3434',
  outer: '#8b0000',
  flash: 'rgba(139, 0, 0, 0.10)',
}
// Sun God Nika — molten gold (toned down ~30%)
const GOLD_PALETTE = {
  core: '#ffffe0',
  inner: '#ffff00',
  outer: '#ffd700',
  flash: 'rgba(255, 215, 0, 0.09)',
}

const SUBDIV_PRIMARY = 6   // 2^6 = 64 segments per primary bolt
const SUBDIV_BRANCH = 4    // 16 segments per branch
const DECAY_BASE = 0.075   // ≈ 13 frames lifespan
const TRAIL_FADE_ALPHA = 0.22

// One pass of midpoint-displacement on an existing polyline.
function subdivide(points, displacement) {
  const out = [points[0]]
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    const mx = (a[0] + b[0]) * 0.5
    const my = (a[1] + b[1]) * 0.5
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    // Perpendicular unit vector
    const nx = -dy / len
    const ny = dx / len
    const off = (Math.random() - 0.5) * displacement
    out.push([mx + nx * off, my + ny * off])
    out.push(b)
  }
  return out
}

function buildJaggedPath(x1, y1, x2, y2, initialDisp, iterations) {
  let pts = [[x1, y1], [x2, y2]]
  let disp = initialDisp
  for (let i = 0; i < iterations; i++) {
    pts = subdivide(pts, disp)
    disp *= 0.55 // each generation halves displacement → fractal roughness
  }
  return pts
}

// Spawn point: always above the viewport (slight overshoot) at a random
// horizontal position. Target a point in the lower-middle of the screen so
// bolts visibly travel downward like sky-to-ground lightning.
function randomEdgeAnchor(viewW, viewH) {
  const sx = Math.random() * viewW
  const sy = -40
  // Target lands somewhere in the middle/lower 70% of the viewport, with a
  // slight horizontal drift from the source so bolts feel diagonal not vertical.
  const tx = sx + (Math.random() - 0.5) * viewW * 0.5
  const ty = viewH * 0.3 + Math.random() * viewH * 0.6
  return { sx, sy, tx, ty }
}

function buildBranches(parentPath, parentLength, isRed) {
  // Branches fork off random interior vertices, fly off at a random angle
  // up to ~80°, and are ~25–60% the parent length. They subdivide less
  // aggressively (cheaper) and decay faster than their parent.
  const branches = []
  const count = 2 + Math.floor(Math.random() * 3) // 2–4
  for (let b = 0; b < count; b++) {
    const idx = 2 + Math.floor(Math.random() * (parentPath.length - 4))
    const [px, py] = parentPath[idx]
    // Direction approximated from the parent edge through this vertex
    const prev = parentPath[Math.max(0, idx - 2)]
    const next = parentPath[Math.min(parentPath.length - 1, idx + 2)]
    const baseAngle = Math.atan2(next[1] - prev[1], next[0] - prev[0])
    const angle = baseAngle + (Math.random() - 0.5) * 1.6
    const length = parentLength * (0.25 + Math.random() * 0.35)
    const ex = px + Math.cos(angle) * length
    const ey = py + Math.sin(angle) * length
    const segments = buildJaggedPath(px, py, ex, ey, length * 0.14, SUBDIV_BRANCH)
    branches.push({
      segments,
      thickness: 0.9 + Math.random() * 0.4,
      decayBoost: 1.6, // branches die faster than the trunk
    })
  }
  return branches
}

function spawnBolt(viewW, viewH) {
  const isRed = Math.random() < 0.5
  const palette = isRed ? RED_PALETTE : GOLD_PALETTE
  const { sx, sy, tx, ty } = randomEdgeAnchor(viewW, viewH)
  const length = Math.hypot(tx - sx, ty - sy)
  const path = buildJaggedPath(sx, sy, tx, ty, length * 0.18, SUBDIV_PRIMARY)
  const branches = buildBranches(path, length, isRed)
  return {
    palette,
    path,
    branches,
    thickness: 1.8 + Math.random() * 1.2,
    life: 1,
    decay: DECAY_BASE + Math.random() * 0.035,
    flashed: false,
  }
}

function strokePolyline(ctx, points) {
  if (points.length < 2) return
  ctx.beginPath()
  ctx.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1])
  }
  ctx.stroke()
}

export default function Gear5Storm() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let viewW = window.innerWidth
    let viewH = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2) // cap DPR for perf

    const resize = () => {
      viewW = window.innerWidth
      viewH = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(viewW * dpr)
      canvas.height = Math.round(viewH * dpr)
      canvas.style.width = viewW + 'px'
      canvas.style.height = viewH + 'px'
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const activeBolts = []
    let spawning = false
    let intensity = 1
    let stopSpawnTimer = null
    let rafId = 0
    let frame = 0
    let lastSpawnFrame = -999

    const drawBolt = (bolt) => {
      const { palette, path, branches, life, thickness } = bolt
      const alpha = Math.max(0, Math.min(1, life))

      // Screen-wide tint on the very first frame the bolt is alive.
      if (!bolt.flashed) {
        ctx.save()
        ctx.globalCompositeOperation = 'source-over'
        ctx.fillStyle = palette.flash
        ctx.fillRect(0, 0, viewW, viewH)
        ctx.restore()
        bolt.flashed = true
      }

      ctx.save()
      ctx.globalCompositeOperation = 'lighter' // additive — bloom + overlap
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      // PASS 1 — wide outer bloom (deep color, softened shadowBlur)
      ctx.shadowColor = palette.outer
      ctx.shadowBlur = 22 * alpha
      ctx.strokeStyle = palette.outer
      ctx.globalAlpha = alpha * 0.26
      ctx.lineWidth = thickness + 6
      strokePolyline(ctx, path)
      for (const br of branches) {
        ctx.lineWidth = br.thickness + 3.5
        strokePolyline(ctx, br.segments)
      }

      // PASS 2 — saturated mid body
      ctx.shadowColor = palette.inner
      ctx.shadowBlur = 12 * alpha
      ctx.strokeStyle = palette.inner
      ctx.globalAlpha = alpha * 0.55
      ctx.lineWidth = thickness + 1.8
      strokePolyline(ctx, path)
      for (const br of branches) {
        ctx.lineWidth = br.thickness + 1.2
        strokePolyline(ctx, br.segments)
      }

      // PASS 3 — pure white core (low blur, ~80% alpha)
      ctx.shadowColor = palette.core
      ctx.shadowBlur = 4 * alpha
      ctx.strokeStyle = palette.core
      ctx.globalAlpha = alpha * 0.8
      ctx.lineWidth = Math.max(0.6, thickness * 0.5)
      strokePolyline(ctx, path)
      for (const br of branches) {
        ctx.lineWidth = Math.max(0.4, br.thickness * 0.45)
        strokePolyline(ctx, br.segments)
      }

      ctx.restore()
    }

    const loop = () => {
      rafId = 0
      frame++

      // Trail fade — erases a constant fraction of alpha from every pixel
      // each frame so previous bolts gracefully dissolve.
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0,0,0,${TRAIL_FADE_ALPHA})`
      ctx.fillRect(0, 0, viewW, viewH)
      ctx.restore()

      // Spawn at a rate determined by intensity (higher = faster).
      if (spawning) {
        const spawnEvery = Math.max(4, Math.round(12 / intensity))
        if (frame - lastSpawnFrame >= spawnEvery) {
          activeBolts.push(spawnBolt(viewW, viewH))
          // During the awakening burst, occasionally double-strike with the
          // opposite color so red + gold cross the sky together.
          if (intensity > 1.5 && Math.random() < 0.35) {
            activeBolts.push(spawnBolt(viewW, viewH))
          }
          lastSpawnFrame = frame
        }
      }

      // Render + decay (iterate backward so splice is safe)
      for (let i = activeBolts.length - 1; i >= 0; i--) {
        const b = activeBolts[i]
        drawBolt(b)
        const branchPenalty = b.branches.length ? 1 : 1
        b.life -= b.decay * branchPenalty
        if (b.life <= 0) activeBolts.splice(i, 1)
      }

      if (spawning || activeBolts.length > 0) {
        rafId = requestAnimationFrame(loop)
      } else {
        // Clean the canvas so nothing ghosts when idle.
        ctx.clearRect(0, 0, viewW, viewH)
      }
    }

    const ensureLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(loop)
    }

    const onStart = () => {
      if (reduceMotion) return
      spawning = true
      intensity = 1
      if (stopSpawnTimer) {
        clearTimeout(stopSpawnTimer)
        stopSpawnTimer = null
      }
      ensureLoop()
    }

    const onIntensify = () => {
      if (reduceMotion) return
      // Bolt density cranks up; spawning auto-stops after 1.5s, then bolts
      // already on screen finish decaying naturally.
      spawning = true
      intensity = 2.4
      if (stopSpawnTimer) clearTimeout(stopSpawnTimer)
      stopSpawnTimer = setTimeout(() => {
        spawning = false
        intensity = 1
        stopSpawnTimer = null
      }, 1500)
      ensureLoop()
    }

    const onCancel = () => {
      spawning = false
      intensity = 1
      if (stopSpawnTimer) {
        clearTimeout(stopSpawnTimer)
        stopSpawnTimer = null
      }
      // Leave existing bolts to decay — feels more organic than a hard cut.
    }

    window.addEventListener('trigger-gear5-thunders', onStart)
    window.addEventListener('trigger-gear5', onIntensify)
    window.addEventListener('cancel-gear5-thunders', onCancel)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('trigger-gear5-thunders', onStart)
      window.removeEventListener('trigger-gear5', onIntensify)
      window.removeEventListener('cancel-gear5-thunders', onCancel)
      if (rafId) cancelAnimationFrame(rafId)
      if (stopSpawnTimer) clearTimeout(stopSpawnTimer)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  )
}
