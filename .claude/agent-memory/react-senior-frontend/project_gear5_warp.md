---
name: project-gear5-warp
description: Gear 5 mesh physics is a singleton in src/lib/g5-mesh.js, consumed by Gear5Warp (CSS vars) and Gear5Sheet (canvas).
metadata:
  type: project
---

The Gear 5 mass-spring-damper mesh now lives in `src/lib/g5-mesh.js` as a module-level singleton. It owns the only rAF loop, pointer listeners, and node array. Two React components subscribe to it:

1. `src/components/Gear5Warp.jsx` — writes `--g5-wx` / `--g5-wy` CSS variables on each direct child of `.g5-pullable` (`.hero`, `.section`, `.footer`). The rule in `portfolio.css` composes those vars into the existing scale-stretch transform via `translate3d(var(--g5-wx,0px), var(--g5-wy,0px), 0) scaleY(...) scaleX(...)`.
2. `src/components/Gear5Sheet.jsx` — full-viewport `<canvas>` (z:0, pointer-events: none, opacity 0.55) that paints filled quads + lattice wire from the same node data. Sea palette on the left, paper/gold on the right, with a 2-column blended seam. Body bg goes transparent and section bgs gain a translucent `::before` overlay under `html.gear5` so the canvas shows through.

**Why singleton:** the canvas and DOM-var writer must read the SAME physics state every frame; two independent simulations would desync. The shared module guarantees one tick → both subscribers paint.

**How to apply:**
- New consumers should `import { ensureMounted, subscribe }` from `src/lib/g5-mesh.js` and read `snapshot.nodes` per tick.
- `ensureMounted()` is idempotent; call it once per component.
- New top-level sections inside `.g5-pullable` must be `.hero`, `.section`, or `.footer` for the warp's CSS transform rule to drive them. The canvas Sheet auto-fits any layout because it samples nodes directly, not section anchors.
- Wrapping the entire `.g5-pullable` in a transform fights inner `g5-jelly` keyframe animations on `.gear`, `.tl-card`, etc. — keep per-child vars, don't switch to a wrapping transform.

Physics is in wrapper-local coordinates (not viewport) so scrolling mid-oscillation doesn't shift rest positions. Gear5Sheet projects to viewport space at draw time using `wrap.getBoundingClientRect()`. ResizeObserver on the wrap handles layout shifts; the module preserves displacement + velocity across rebuilds when the node count is unchanged.

Loop self-terminates when kinetic+potential energy stays below epsilon for 10 frames. Sheet stops re-drawing once `snapshot.atRest === true` (last frame stays painted). Both consumers bypass entirely under `prefers-reduced-motion: reduce`.
