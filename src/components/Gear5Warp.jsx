import { useEffect } from 'react'
import { COLS, ROWS, ensureMounted, subscribe } from '../lib/g5-mesh'

// <Gear5Warp /> subscribes to the shared mesh and writes per-section
// `--g5-wx` / `--g5-wy` CSS variables so each direct child of `.g5-pullable`
// translates with the local mesh displacement. Physics, pointer handling,
// and the rAF loop all live in `src/lib/g5-mesh.js` — this component is
// purely a DOM-write subscriber. <Gear5Sheet /> shares the same source.

export default function Gear5Warp() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    ensureMounted()

    // Per-wrap anchor cache — keyed by the wrap element so we rebuild only
    // when the .g5-pullable instance changes (HMR, route swap) or when the
    // mesh tells us the bbox resized.
    let cachedWrap = null
    let anchors = []
    let cachedBboxW = 0
    let cachedBboxH = 0

    const buildAnchors = (wrap, bboxW, bboxH) => {
      const targets = Array.from(wrap.children).filter((el) => el instanceof HTMLElement)
      const cellW = bboxW / (COLS - 1)
      const cellH = bboxH / (ROWS - 1)
      const rect = wrap.getBoundingClientRect()
      const wrapTop = rect.top
      const wrapLeft = rect.left
      anchors = targets.map((el) => {
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width / 2 - wrapLeft
        const cy = r.top + r.height / 2 - wrapTop
        const fx = cellW > 0 ? cx / cellW : 0
        const fy = cellH > 0 ? cy / cellH : 0
        const i0 = clamp(Math.floor(fx), 0, COLS - 2)
        const j0 = clamp(Math.floor(fy), 0, ROWS - 2)
        const tx = clamp(fx - i0, 0, 1)
        const ty = clamp(fy - j0, 0, 1)
        return { el, i0, j0, tx, ty }
      })
      cachedWrap = wrap
      cachedBboxW = bboxW
      cachedBboxH = bboxH
    }

    const clearVars = () => {
      for (const a of anchors) {
        a.el.style.removeProperty('--g5-wx')
        a.el.style.removeProperty('--g5-wy')
        a.el.style.removeProperty('--g5-m-a')
        a.el.style.removeProperty('--g5-m-b')
        a.el.style.removeProperty('--g5-m-c')
        a.el.style.removeProperty('--g5-m-d')
      }
    }

    const unsubscribe = subscribe(({ nodes, wrap, bboxW, bboxH, atRest }) => {
      if (!wrap) {
        if (anchors.length) clearVars()
        anchors = []
        cachedWrap = null
        return
      }
      // Rebuild anchors on wrap swap or bbox change (resize / fonts loading).
      if (
        wrap !== cachedWrap ||
        Math.abs(bboxW - cachedBboxW) > 0.5 ||
        Math.abs(bboxH - cachedBboxH) > 0.5
      ) {
        buildAnchors(wrap, bboxW, bboxH)
      }
      if (!anchors.length) return

      // Separate read/write phases — but here we only read from JS-owned node
      // data (no layout reads) and write CSS-var strings, so a single pass is
      // fine and we skip the Float32Array buffer for less per-frame allocation.
      for (let a = 0; a < anchors.length; a++) {
        const t = anchors[a]
        const i0 = t.i0
        const j0 = t.j0
        const n00 = nodes[j0 * COLS + i0]
        const n10 = nodes[j0 * COLS + i0 + 1]
        const n01 = nodes[(j0 + 1) * COLS + i0]
        const n11 = nodes[(j0 + 1) * COLS + i0 + 1]
        const u = t.tx
        const v = t.ty
        const w00 = (1 - u) * (1 - v)
        const w10 = u * (1 - v)
        const w01 = (1 - u) * v
        const w11 = u * v
        const ddx =
          w00 * (n00.x - n00.rx) +
          w10 * (n10.x - n10.rx) +
          w01 * (n01.x - n01.rx) +
          w11 * (n11.x - n11.rx)
        const ddy =
          w00 * (n00.y - n00.ry) +
          w10 * (n10.y - n10.ry) +
          w01 * (n01.y - n01.ry) +
          w11 * (n11.y - n11.ry)
          
        // Calculate the Jacobian (local stretch/skew) for the "organic rubber" tilt
        const cellW = bboxW / (COLS - 1)
        const cellH = bboxH / (ROWS - 1)
        
        const ddx_du = (1 - v) * ((n10.x - n10.rx) - (n00.x - n00.rx)) + v * ((n11.x - n11.rx) - (n01.x - n01.rx))
        const ddx_dv = (1 - u) * ((n01.x - n01.rx) - (n00.x - n00.rx)) + u * ((n11.x - n11.rx) - (n10.x - n10.rx))
        const ddy_du = (1 - v) * ((n10.y - n10.ry) - (n00.y - n00.ry)) + v * ((n11.y - n11.ry) - (n01.y - n01.ry))
        const ddy_dv = (1 - u) * ((n01.y - n01.ry) - (n00.y - n00.ry)) + u * ((n11.y - n11.ry) - (n10.y - n10.ry))
        
        const j_xx = 1 + (cellW > 0 ? ddx_du / cellW : 0)
        const j_xy = cellH > 0 ? ddx_dv / cellH : 0
        const j_yx = cellW > 0 ? ddy_du / cellW : 0
        const j_yy = 1 + (cellH > 0 ? ddy_dv / cellH : 0)

        // Once settled, strip the vars entirely so the CSS rule falls back to 0
        // (avoids leaving stale 0.00px declarations on every section).
        if (atRest && Math.abs(ddx) < 0.05 && Math.abs(ddy) < 0.05) {
          t.el.style.removeProperty('--g5-wx')
          t.el.style.removeProperty('--g5-wy')
          t.el.style.removeProperty('--g5-m-a')
          t.el.style.removeProperty('--g5-m-b')
          t.el.style.removeProperty('--g5-m-c')
          t.el.style.removeProperty('--g5-m-d')
        } else {
          t.el.style.setProperty('--g5-wx', `${ddx.toFixed(2)}px`)
          t.el.style.setProperty('--g5-wy', `${ddy.toFixed(2)}px`)
          t.el.style.setProperty('--g5-m-a', j_xx.toFixed(4))
          t.el.style.setProperty('--g5-m-b', j_yx.toFixed(4))
          t.el.style.setProperty('--g5-m-c', j_xy.toFixed(4))
          t.el.style.setProperty('--g5-m-d', j_yy.toFixed(4))
        }
      }
    })

    return () => {
      unsubscribe()
      clearVars()
    }
  }, [])

  return null
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v
}
