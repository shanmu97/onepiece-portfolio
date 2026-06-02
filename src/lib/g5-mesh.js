// Shared Gear-5 mesh singleton.
//
// Owns the single mass-spring-damper simulation, pointer handling, and rAF loop
// used by <Gear5Warp /> (per-section CSS-var writer) and <Gear5Sheet /> (canvas
// renderer). Both consumers subscribe to per-frame node snapshots so there is
// exactly one physics tick driving both visuals.
//
// Coordinate system: physics runs in **wrapper-local** coordinates anchored to
// the `.g5-pullable` bounding box, so scrolling mid-oscillation doesn't shift
// rest positions. Consumers translate to whatever space they need (Gear5Sheet
// adds wrapper-rect.left/top to project nodes into viewport space).
//
// Lifecycle: mesh activates only while `html.gear5` is set AND a `.g5-pullable`
// element exists. It tears down listeners + cancels rAF cleanly when either
// condition flips.

// ---- Tunables (kept in lock-step with the prior Gear5Warp values) ----
export const COLS = 12
export const ROWS = 16

const SPRING_K = 0.15
const DAMPING_C = 0.05
const MASS = 1

const PULL_RADIUS = 600
const PULL_FORCE = 0.85

const DRAG_THRESHOLD = 10

const SETTLE_EPSILON = 0.002
const SETTLE_FRAMES = 10

const MAX_DT = 1 / 30

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [contenteditable="true"], [role="button"]'

// ---- Module-level singleton state ----
let mounted = false
let wrap = null
let nodes = []
let bboxW = 0
let bboxH = 0
let cellW = 0
let cellH = 0

let activePointerId = null
let dragging = false
let crossed = false
let startX = 0
let startY = 0
let cursorX = 0
let cursorY = 0
let cursorLocalX = 0
let cursorLocalY = 0
let dragOriginX = 0
let dragOriginY = 0

let rafId = 0
let lastTs = 0
let calmFrames = 0
let resizePending = false
let atRest = true

const subscribers = new Set()

let rootObserver = null
let domObserver = null
let resizeObs = null

// ---- Public API ----

/**
 * Subscribe to per-frame node snapshots. Returns an unsubscribe fn.
 * Callback signature: (snapshot) => void where snapshot exposes:
 *   - nodes:   the live nodes array (do NOT mutate)
 *   - cols, rows
 *   - bboxW, bboxH    (wrapper-local mesh size in px)
 *   - wrap:    the `.g5-pullable` element (for getBoundingClientRect)
 *   - atRest:  boolean — true when the mesh has settled
 *
 * If the mesh is already running, the callback fires once immediately so
 * late subscribers (e.g. canvas mounted after first drag) can paint the
 * current state without waiting for the next tick.
 */
export function subscribe(cb) {
  subscribers.add(cb)
  if (mounted && nodes.length) {
    try {
      cb(snapshot())
    } catch (err) {
      // Subscriber errors must not break the loop or other subscribers.
      console.error('[g5-mesh] subscriber error', err)
    }
  }
  return () => {
    subscribers.delete(cb)
  }
}

/** Current snapshot — useful for one-shot reads outside the loop. */
export function getSnapshot() {
  return snapshot()
}

/**
 * Boot the mesh manager. Idempotent — safe to call multiple times.
 * Should be invoked once on app start (or first subscriber). Internally
 * watches `html.gear5` and the existence of `.g5-pullable`.
 */
export function ensureMounted() {
  if (mounted) return
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  mounted = true

  const root = document.documentElement

  rootObserver = new MutationObserver(() => sync())
  rootObserver.observe(root, { attributes: true, attributeFilter: ['class'] })

  domObserver = new MutationObserver(() => {
    if (!root.classList.contains('gear5')) return
    const next = document.querySelector('.g5-pullable')
    if (next && next !== wrap) {
      teardownEngagement()
      engage(next)
    } else if (!next && wrap) {
      teardownEngagement()
    }
  })
  domObserver.observe(document.body, { childList: true, subtree: true })

  sync()
}

/** Tear down everything (for HMR / test cleanup). Rarely needed in prod. */
export function destroy() {
  if (!mounted) return
  if (rootObserver) rootObserver.disconnect()
  if (domObserver) domObserver.disconnect()
  rootObserver = null
  domObserver = null
  teardownEngagement()
  mounted = false
}

// ---- Internal ----

function snapshot() {
  return {
    nodes,
    cols: COLS,
    rows: ROWS,
    bboxW,
    bboxH,
    wrap,
    atRest,
  }
}

function sync() {
  const root = document.documentElement
  const on = root.classList.contains('gear5')
  const target = on ? document.querySelector('.g5-pullable') : null
  if (target && target !== wrap) {
    teardownEngagement()
    engage(target)
  } else if (!target && wrap) {
    teardownEngagement()
  }
}

function engage(target) {
  wrap = target
  rebuildGrid()
  atRest = true

  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerup', onPointerUp, { passive: true })
  document.addEventListener('pointercancel', onPointerUp, { passive: true })
  window.addEventListener('resize', onWindowResize)

  if (typeof ResizeObserver !== 'undefined') {
    resizeObs = new ResizeObserver(() => {
      resizePending = true
    })
    resizeObs.observe(wrap)
  }

  // Fire one snapshot so subscribers can paint the rest pose immediately.
  notify()
}

function teardownEngagement() {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = 0
  lastTs = 0
  calmFrames = 0
  resizePending = false

  if (resizeObs) {
    resizeObs.disconnect()
    resizeObs = null
  }

  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerup', onPointerUp)
  document.removeEventListener('pointercancel', onPointerUp)
  window.removeEventListener('resize', onWindowResize)

  document.body.style.removeProperty('user-select')
  if (wrap) wrap.style.removeProperty('cursor')

  activePointerId = null
  dragging = false
  crossed = false
  atRest = true

  // Snap nodes back to rest so any final paint shows a clean grid.
  for (let n = 0; n < nodes.length; n++) {
    const node = nodes[n]
    node.x = node.rx
    node.y = node.ry
    node.vx = 0
    node.vy = 0
  }
  notify()

  wrap = null
}

function rebuildGrid() {
  if (!wrap) return
  const rect = wrap.getBoundingClientRect()
  bboxW = rect.width
  bboxH = rect.height
  cellW = bboxW / (COLS - 1)
  cellH = bboxH / (ROWS - 1)

  const next = new Array(COLS * ROWS)
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const rx = i * cellW
      const ry = j * cellH
      // Preserve in-flight displacement & velocity across resizes when the grid
      // dimensions match — otherwise reset (count mismatch implies first build).
      const prev = nodes[j * COLS + i]
      if (prev && nodes.length === COLS * ROWS) {
        // Re-anchor to new rest position but keep delta + velocity.
        const dx = prev.x - prev.rx
        const dy = prev.y - prev.ry
        next[j * COLS + i] = { rx, ry, x: rx + dx, y: ry + dy, vx: prev.vx, vy: prev.vy }
      } else {
        next[j * COLS + i] = { rx, ry, x: rx, y: ry, vx: 0, vy: 0 }
      }
    }
  }
  nodes = next
}

function notify() {
  if (subscribers.size === 0) return
  const snap = snapshot()
  for (const cb of subscribers) {
    try {
      cb(snap)
    } catch (err) {
      console.error('[g5-mesh] subscriber error', err)
    }
  }
}

function applyPull() {
  const deltaX = cursorX - dragOriginX
  const deltaY = cursorY - dragOriginY
  const reach = Math.hypot(deltaX, deltaY)
  const force = PULL_FORCE * Math.min(reach, 600)
  const twoRSq = 2 * PULL_RADIUS * PULL_RADIUS
  const dirX = reach > 0.0001 ? deltaX / reach : 0
  const dirY = reach > 0.0001 ? deltaY / reach : 0
  for (let n = 0; n < nodes.length; n++) {
    const node = nodes[n]
    const ex = cursorLocalX - node.rx
    const ey = cursorLocalY - node.ry
    const distSq = ex * ex + ey * ey
    const amp = force * Math.exp(-distSq / twoRSq)
    node.x = node.rx + dirX * amp
    node.y = node.ry + dirY * amp
    node.vx = 0
    node.vy = 0
  }
}

function integrate(dt) {
  let energy = 0
  const step = dt * 60
  for (let n = 0; n < nodes.length; n++) {
    const node = nodes[n]
    const ex = node.x - node.rx
    const ey = node.y - node.ry
    const ax = (-SPRING_K * ex - DAMPING_C * node.vx) / MASS
    const ay = (-SPRING_K * ey - DAMPING_C * node.vy) / MASS
    node.vx += ax * step
    node.vy += ay * step
    node.x += node.vx * step
    node.y += node.vy * step
    energy += node.vx * node.vx + node.vy * node.vy + ex * ex + ey * ey
  }
  return energy / nodes.length
}

function tick(ts) {
  if (!lastTs) lastTs = ts
  let dt = (ts - lastTs) / 1000
  lastTs = ts
  if (dt > MAX_DT) dt = MAX_DT

  if (resizePending) {
    resizePending = false
    rebuildGrid()
  }

  if (dragging && crossed) {
    applyPull()
    calmFrames = 0
    atRest = false
    notify()
    rafId = requestAnimationFrame(tick)
    return
  }

  const energy = integrate(dt)
  atRest = false
  notify()

  if (energy < SETTLE_EPSILON) calmFrames++
  else calmFrames = 0

  if (calmFrames >= SETTLE_FRAMES) {
    for (let n = 0; n < nodes.length; n++) {
      const node = nodes[n]
      node.x = node.rx
      node.y = node.ry
      node.vx = 0
      node.vy = 0
    }
    atRest = true
    notify()
    rafId = 0
    return
  }

  rafId = requestAnimationFrame(tick)
}

function ensureLoop() {
  if (rafId) return
  lastTs = 0
  calmFrames = 0
  rafId = requestAnimationFrame(tick)
}

function toLocal(clientX, clientY) {
  const rect = wrap.getBoundingClientRect()
  return { lx: clientX - rect.left, ly: clientY - rect.top }
}

function onPointerDown(e) {
  if (!wrap) return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  const target = e.target
  if (target && target.closest && target.closest(INTERACTIVE_SELECTOR)) return
  if (!wrap.contains(target)) return
  activePointerId = e.pointerId
  dragging = true
  crossed = false
  startX = e.clientX
  startY = e.clientY
  cursorX = e.clientX
  cursorY = e.clientY
  const { lx, ly } = toLocal(e.clientX, e.clientY)
  cursorLocalX = lx
  cursorLocalY = ly
}

function onPointerMove(e) {
  if (!wrap) return
  if (!dragging || e.pointerId !== activePointerId) return
  cursorX = e.clientX
  cursorY = e.clientY
  const { lx, ly } = toLocal(e.clientX, e.clientY)
  cursorLocalX = lx
  cursorLocalY = ly
  if (!crossed) {
    if (Math.hypot(cursorX - startX, cursorY - startY) < DRAG_THRESHOLD) return
    crossed = true
    dragOriginX = startX
    dragOriginY = startY
    document.body.style.userSelect = 'none'
    wrap.style.cursor = 'grabbing'
    ensureLoop()
  }
}

function onPointerUp(e) {
  if (!wrap) return
  if (e.pointerId !== activePointerId && activePointerId !== null) return
  if (!dragging) return
  const wasCrossed = crossed
  dragging = false
  crossed = false
  activePointerId = null
  document.body.style.removeProperty('user-select')
  wrap.style.removeProperty('cursor')
  if (wasCrossed) ensureLoop()
}

function onWindowResize() {
  resizePending = true
}
