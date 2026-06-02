import { useEffect, useRef } from 'react'
import { COLS, ROWS, ensureMounted, subscribe } from '../lib/g5-mesh'

// <Gear5Sheet /> draws the shared mass-spring mesh as a full-viewport canvas
// behind the portfolio so the user can SEE the rubber sheet stretching — not
// just infer it from per-section translates.
//
// Mesh source of truth is `src/lib/g5-mesh.js`. This component owns rendering
// only: it subscribes to per-frame snapshots, maps wrapper-local node positions
// into viewport coordinates, and paints filled quads (sea on the left, paper/
// gold on the right) plus a subtle gold lattice wire.
//
// Visibility: gated on `html.gear5` via MutationObserver (mirrors Gear5Warp).
// Skipped entirely under `prefers-reduced-motion: reduce`.
// Performance: only redraws when the mesh actually ticked OR when the viewport
// resized; otherwise the last frame stays on screen (battery-friendly).

const CANVAS_ALPHA = 0.55
const WIRE_BASE_ALPHA = 0.18
const WIRE_PULSE_AMPLITUDE = 0.06 // gentle alive-look on the lattice
const WIRE_PULSE_HZ = 0.6
const ZONE_BLEND_COLS = 2 // soft 2-column gradient at the vertical seam

export default function Gear5Sheet() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const root = document.documentElement

    let active = false
    let snapshot = null
    let needsDraw = false
    let viewportW = window.innerWidth
    let viewportH = window.innerHeight
    let dpr = window.devicePixelRatio || 1
    let palette = readPalette()

    let drawRaf = 0
    let pulseStart = 0

    const sizeCanvas = () => {
      viewportW = window.innerWidth
      viewportH = window.innerHeight
      dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(viewportW * dpr)
      canvas.height = Math.round(viewportH * dpr)
      canvas.style.width = `${viewportW}px`
      canvas.style.height = `${viewportH}px`
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)
      needsDraw = true
    }

    const requestDraw = () => {
      if (drawRaf) return
      drawRaf = requestAnimationFrame(drawFrame)
    }

    const drawFrame = (ts) => {
      drawRaf = 0
      if (!active || !snapshot || !snapshot.wrap) {
        ctx.clearRect(0, 0, viewportW, viewportH)
        return
      }
      paintMesh(ctx, snapshot, palette, viewportW, viewportH)
      needsDraw = false
    }

    const onSnapshot = (snap) => {
      snapshot = snap
      // The mesh ticked — paint. Even at rest we get one notify on settle so
      // the final frame is clean. Once at rest, we stop requesting draws until
      // physics resumes.
      if (!snap.atRest || needsDraw) {
        requestDraw()
        if (snap.atRest) needsDraw = false
      }
    }

    let unsubscribe = null

    const activate = () => {
      if (active) return
      active = true
      canvas.style.display = 'block'
      sizeCanvas()
      palette = readPalette()
      pulseStart = 0
      unsubscribe = subscribe(onSnapshot)
      requestDraw()
    }

    const deactivate = () => {
      if (!active) return
      active = false
      if (unsubscribe) {
        unsubscribe()
        unsubscribe = null
      }
      if (drawRaf) {
        cancelAnimationFrame(drawRaf)
        drawRaf = 0
      }
      ctx.clearRect(0, 0, viewportW, viewportH)
      canvas.style.display = 'none'
      snapshot = null
    }

    ensureMounted()

    if (root.classList.contains('gear5')) activate()
    else canvas.style.display = 'none'

    const classObserver = new MutationObserver(() => {
      if (root.classList.contains('gear5')) activate()
      else deactivate()
    })
    classObserver.observe(root, { attributes: true, attributeFilter: ['class'] })

    const onResize = () => {
      if (!active) return
      sizeCanvas()
      requestDraw()
    }
    window.addEventListener('resize', onResize)

    // Scrolling shifts the wrapper rect, which moves the canvas-space anchors
    // even when the mesh itself hasn't ticked. Re-draw on scroll while active.
    const onScroll = () => {
      if (!active) return
      needsDraw = true
      requestDraw()
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      classObserver.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      deactivate()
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
        // Above page background, below all content (Nav uses z-index >= 100,
        // sections sit in normal flow which paints over a z:0 element).
        zIndex: 0,
        display: 'none',
        // Soft global alpha so the colored zones complement the page rather
        // than dominate it.
        opacity: CANVAS_ALPHA,
        // Hint compositor — canvas is repainted ~60fps during drag.
        willChange: 'contents',
      }}
    />
  )
}

// ---- Palette ----

function readPalette() {
  if (typeof window === 'undefined') {
    return {
      seaA: '#0c1b22',
      seaB: '#112a31',
      paperA: '#e0c993',
      goldA: '#c8902a',
      goldLight: '#e7b84e',
    }
  }
  const cs = getComputedStyle(document.documentElement)
  const get = (name, fallback) => {
    const v = cs.getPropertyValue(name).trim()
    return v || fallback
  }
  return {
    seaA: get('--sea', '#0c1b22'),
    seaB: get('--sea-2', '#112a31'),
    paperA: get('--paper-2', '#e0c993'),
    goldA: get('--gold', '#c8902a'),
    goldLight: get('--gold-light', '#e7b84e'),
  }
}

// ---- Painter ----
//
// Draws two solid polygons: left (Blue) and right (Yellow), joined by a
// smooth bezier curve down the center mesh column (seam). No wires or grid lines.

function paintMesh(ctx, snap, palette, vpW, vpH) {
  ctx.clearRect(0, 0, vpW, vpH)
  // Polygons removed as requested.
}
