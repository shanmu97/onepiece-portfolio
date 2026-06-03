---
name: project-voyage-logbook-flip
description: Voyage log-book uses an overlay flipping-page state machine (not key-based remount) for the spine-hinged page turn.
metadata:
  type: project
---

The log-book page-turn in `src/components/Voyage.jsx` is implemented as a transient overlay on top of a static spread — NOT a `key={active.id}` remount. The previous approach using `key` was rejected because it precluded showing both old and new content simultaneously during the flip.

**Why:** The user wants a real book page-turn — the page lifts off one half, rotates around the central spine (Y-axis), and lands on the opposite half, revealing fresh content underneath as it passes 90°. That requires both old and new content rendered at once, layered.

**How to apply:**
- The static `.log-book__page--left` / `--right` elements always show the LATEST `activeIdx`. Don't reintroduce a key on `.log-book`.
- The transient `.log-book__flip` overlay (sibling, `position: absolute`, sits between static spread and spine in z-order) holds the previous half's content on its front face and the current opposite-half on its back face, mirrored via `rotateY(180deg)` + `backface-visibility: hidden`.
- Spine z-index is 5; flip z-index is 4; static pages are below — keep this order so the hinge stays visible above the rotating page.
- Direction-of-turn is driven by the existing `pageDir` prop from Voyage (`'forward'` lifts the right page leftward; `'back'` lifts the left page rightward). Don't rename `setActiveIdx` — its `dir` derivation is the source of truth for the flip side.
- The state machine in `LogBook` is `{ previousIdx, dir, nonce }`. `nonce` is bumped on every turn and used as the overlay's React `key` so rapid successive turns reset the CSS animation cleanly. The static spread reflecting the latest idx means no flash of stale content when animations are interrupted.
- Duration is centralized: CSS var `--log-book-flip-duration` on `.log-book` and JS const `PAGE_TURN_MS` in Voyage.jsx — keep them in sync.
- Tunable knobs on `.log-book`: `--log-book-flip-duration`, `--log-book-flip-easing`, `--log-book-shadow-strength`, `--log-book-back-tint`, `--log-book-back-tint-dark`.
- `prefers-reduced-motion: reduce` bails out of the effect (no overlay mounted) AND has a `display: none` belt-and-suspenders rule on `.log-book__flip` etc.
