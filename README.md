# GummyPop

A vibrant, physics-assisted honeycomb bubble shooter arcade game built with HTML5 Canvas, vanilla JavaScript, and Web Audio.

**Play live:** https://gummypop.mrwengkb.com

---

## Features

- **Honeycomb Hexagonal Grid:** Strictly alternating 12- and 11-gummy rows with 6-neighbor adjacency and zero partial gummies.
- **Dynamic Viewport & Camera Tracking:** Gummy size scales automatically to fit 12 gummies across the playfield width, and the visible gummy grid never exceeds 50% of the screen height—higher levels smoothly scroll down as lower rows are cleared.
- **9 Distinct Gummy Colors + Special Gummies:**
  - Deep crimson Red, canary Yellow, royal Blue, tangerine Orange, lime Green, violet Purple, aqua Teal, dark cocoa Brown, and bubblegum Pink.
  - **Rainbow Gummy:** Hit with any color to clear itself and two hexagonal layers around it (0–1 on Levels 1–20; 0–3 above Level 20).
  - **Black Mystery Gummy:** Hit with any color to reveal a random boost (`+2 Bubbles` or `+1 Swap` chance) or penalty (`-2 Bubbles` or `+2 Gummies` where the black gummy transforms into a non-matching color and the hitting bubble becomes a gummy, still popping if it matches surrounding gummies) (0–2 on Levels 1–20; 0–4 above Level 20).
- **Distinct Bubbles vs. Gummies:** Loaded, previewed, and in-flight bubbles render as semitransparent tinted bubbles and turn into solid glossy gummies only when they stick to the grid.
- **Contiguous Cluster Level Generator:** Level `N` starts with `N + 8` rows generated from connected shapes (horizontal lines, diagonals, single-bends, multi-bend snakes, and organic blobs), progressively introducing more colors and smaller clusters.
- **Billiards-Style Aiming & Bank Shots:** Live dashed trajectory guideline that reflects accurately off both side walls, plus a next-bubble preview inside the launcher base.
- **2+ Chain Pops & Gravity Drops:** Matching a launched bubble with 1 or more same-color gummies immediately pops the entire connected same-color cluster. Any unanchored cluster with no path back to the top ceiling (Row 0) drops off the screen under gravity—preserving split rows that route downward to another anchored cluster.
- **Synthesized Web Audio SFX:** Zero-asset sound effects for launches, wall bounces, chain pops, gravity drops, sticking, level clear, and game over, with a mute toggle in the HUD.

## Controls

- **Desktop:** Move the mouse to aim; click to shoot.
- **Mobile / Touch:** Touch and drag to aim; release to shoot.

## Project Structure

```text
GummyPop/
├── index.html            # App layout, HUD, and victory/game-over modals
├── style.css             # Responsive arcade styling
├── game.js               # Hex grid, level generator, physics, renderer & audio
├── favicon.svg           # Vector favicon
├── favicon.ico           # Multi-size ICO favicon (16x16, 32x32)
├── favicon-16x16.png     # 16x16 PNG favicon
├── favicon-32x32.png     # 32x32 PNG favicon
├── apple-touch-icon.png  # 180x180 Apple touch icon
└── README.md
```

## Running Locally

Open `index.html` directly in any modern browser, or serve the folder with any static HTTP server:

```bash
python3 -m http.server 8000
```
