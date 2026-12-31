(() => {
  'use strict';

  // =========================================================================
  // 1. Gummy Palette (9 distinct colors; Pink clearly separated from Red)
  // =========================================================================
  const GUMMY_COLORS = [
    { id: 'red',    name: 'Red',    base: '#C8102E', light: '#FF4D5E', dark: '#6E0517', rim: '#FF8A95' },
    { id: 'yellow', name: 'Yellow', base: '#F5C400', light: '#FFF275', dark: '#9A6B00', rim: '#FFF8B8' },
    { id: 'blue',   name: 'Blue',   base: '#2248E6', light: '#6D93FF', dark: '#102175', rim: '#B8CDFF' },
    { id: 'orange', name: 'Orange', base: '#FF6A00', light: '#FFA940', dark: '#B83D00', rim: '#FFD28A' },
    { id: 'green',  name: 'Green',  base: '#52C41A', light: '#A3F04A', dark: '#226608', rim: '#D9FF9E' },
    { id: 'purple', name: 'Purple', base: '#7C3AED', light: '#B794F4', dark: '#3E1680', rim: '#DDD6FE' },
    { id: 'teal',   name: 'Teal',   base: '#00A8C6', light: '#5CEEFF', dark: '#00556B', rim: '#BDF7FF' },
    { id: 'brown',  name: 'Brown',  base: '#6E3B23', light: '#9E735E', dark: '#33170A', rim: '#C2A597', isDark: true },
    { id: 'pink',   name: 'Pink',   base: '#FF77C8', light: '#FFC2E7', dark: '#B83280', rim: '#FFE3F4' },
  ];

  const NORMAL_COLOR_COUNT = GUMMY_COLORS.length;
  const COLOR_RAINBOW = 9;
  const COLOR_BLACK = 10;

  const EVEN_COLS = 12;
  const ODD_COLS = 11;
  const SQRT3 = Math.sqrt(3);
  const MIN_AIM_ELEVATION = (10 * Math.PI) / 180; // 10 deg above horizontal
  const SHOT_SPEED_RADII_PER_SEC = 58; // scales cleanly with gummy radius

  // =========================================================================
  // 2. Web Audio Synthesizer (zero external assets)
  // =========================================================================
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playLaunch() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    playBounce() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.06);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    playStick() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.09);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }

    playPop(count) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const pops = Math.min(count, 8);
      for (let i = 0; i < pops; i++) {
        const start = ctx.currentTime + i * 0.032;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const baseFreq = 380 + i * 65;
        osc.frequency.setValueAtTime(baseFreq, start);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.55, start + 0.065);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.08);
      }
    }

    playDrop(count) {
      const ctx = this.ensureContext();
      if (!ctx || count <= 0) return;
      const now = ctx.currentTime + 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.18);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    }

    playWin() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.14, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
    }

    playLose() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [392.0, 349.23, 311.13, 261.63];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.13, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.26);
      });
    }

    playRainbow() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.04;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.13, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    }

    playBoost() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [587.33, 880];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.07;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.14, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.2);
      });
    }

    playPenalty() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [240, 175];
      notes.forEach((freq, idx) => {
        const start = ctx.currentTime + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.09, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.2);
      });
    }

    playSwap() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    }
  }

  // =========================================================================
  // 3. Hexagonal Grid Utilities (Even = 12, Odd = 11)
  // =========================================================================
  function rowCapacity(r) {
    return r % 2 === 0 ? EVEN_COLS : ODD_COLS;
  }

  function isValidCell(r, c) {
    return r >= 0 && c >= 0 && c < rowCapacity(r);
  }

  function getNeighbors(r, c) {
    const even = r % 2 === 0;
    const deltas = even
      ? [
          [-1, -1], [-1, 0],
          [0, -1],           [0, 1],
          [1, -1],  [1, 0],
        ]
      : [
          [-1, 0],  [-1, 1],
          [0, -1],           [0, 1],
          [1, 0],   [1, 1],
        ];
    const result = [];
    for (const [dr, dc] of deltas) {
      const nr = r + dr;
      const nc = c + dc;
      if (isValidCell(nr, nc)) {
        result.push([nr, nc]);
      }
    }
    return result;
  }

  // =========================================================================
  // 4. Level Generator (N + 8 rows, contiguous clusters)
  // =========================================================================
  function generateLevelGrid(level) {
    const numRows = level + 8; // Level 1 = 9 rows, Level 2 = 10 rows, ...
    const numColors = Math.min(GUMMY_COLORS.length, 3 + level); // L1:4, L2:5, ..., L6+:9
    // Shuffle color indices for variety per level while keeping palette vibrant
    const allColorIndices = GUMMY_COLORS.map((_, i) => i);
    for (let i = allColorIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allColorIndices[i], allColorIndices[j]] = [allColorIndices[j], allColorIndices[i]];
    }
    const palette = allColorIndices.slice(0, numColors);

    const grid = [];
    for (let r = 0; r < numRows; r++) {
      grid.push(new Array(rowCapacity(r)).fill(-1));
    }

    // Collect all cell coordinates
    const unfilled = [];
    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < rowCapacity(r); c++) {
        unfilled.push([r, c]);
      }
    }
    // Shuffle seed order
    for (let i = unfilled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [unfilled[i], unfilled[j]] = [unfilled[j], unfilled[i]];
    }

    // Difficulty controls cluster sizes:
    // Lower levels -> bigger connected shapes; higher levels -> smaller, more fragmented clusters
    const maxClusterSize = Math.max(2, Math.round(9 - (level - 1) * 0.7));
    const minClusterSize = Math.max(1, Math.round(4 - (level - 1) * 0.4));

    let clusterCount = 0;

    function pickClusterColor(seedR, seedC) {
      // Prefer a color not already immediately adjacent to keep clusters visually crisp
      const adjColors = new Set();
      for (const [nr, nc] of getNeighbors(seedR, seedC)) {
        if (nr < numRows && grid[nr][nc] !== -1) {
          adjColors.add(grid[nr][nc]);
        }
      }
      const candidates = palette.filter((col) => !adjColors.has(col));
      const pool = candidates.length > 0 ? candidates : palette;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function stepInHexDir(r, c, dir) {
      // 6 hex directions: 0:E, 1:W, 2:NE, 3:NW, 4:SE, 5:SW
      const even = r % 2 === 0;
      let nr = r;
      let nc = c;
      switch (dir) {
        case 0: nc += 1; break;
        case 1: nc -= 1; break;
        case 2: nr -= 1; nc += even ? 0 : 1; break;
        case 3: nr -= 1; nc += even ? -1 : 0; break;
        case 4: nr += 1; nc += even ? 0 : 1; break;
        case 5: nr += 1; nc += even ? -1 : 0; break;
      }
      if (nr >= 0 && nr < numRows && isValidCell(nr, nc) && grid[nr][nc] === -1) {
        return [nr, nc];
      }
      return null;
    }

    for (const [sr, sc] of unfilled) {
      if (grid[sr][sc] !== -1) continue;

      const color = pickClusterColor(sr, sc);
      const targetSize =
        minClusterSize + Math.floor(Math.random() * (maxClusterSize - minClusterSize + 1));

      // Choose shape type: horizontal line, diagonal, single-bend, multi-bend snake, or irregular blob
      const roll = Math.random();
      const placed = [[sr, sc]];
      grid[sr][sc] = color;

      if (targetSize > 1) {
        if (roll < 0.2) {
          // Straight horizontal line
          let dir = Math.random() < 0.5 ? 0 : 1;
          let [cr, cc] = [sr, sc];
          while (placed.length < targetSize) {
            const next = stepInHexDir(cr, cc, dir);
            if (!next) break;
            [cr, cc] = next;
            grid[cr][cc] = color;
            placed.push([cr, cc]);
          }
        } else if (roll < 0.4) {
          // Straight diagonal
          const diagDirs = [2, 3, 4, 5];
          const dir = diagDirs[Math.floor(Math.random() * diagDirs.length)];
          let [cr, cc] = [sr, sc];
          while (placed.length < targetSize) {
            const next = stepInHexDir(cr, cc, dir);
            if (!next) break;
            [cr, cc] = next;
            grid[cr][cc] = color;
            placed.push([cr, cc]);
          }
        } else if (roll < 0.6) {
          // Single-bend shape
          let dir = Math.floor(Math.random() * 6);
          const bendAt = Math.max(1, Math.floor(targetSize / 2));
          let [cr, cc] = [sr, sc];
          while (placed.length < targetSize) {
            if (placed.length === bendAt) {
              const otherDirs = [0, 1, 2, 3, 4, 5].filter((d) => d !== dir);
              dir = otherDirs[Math.floor(Math.random() * otherDirs.length)];
            }
            const next = stepInHexDir(cr, cc, dir);
            if (!next) break;
            [cr, cc] = next;
            grid[cr][cc] = color;
            placed.push([cr, cc]);
          }
        } else if (roll < 0.8) {
          // Multi-bend snake
          let [cr, cc] = [sr, sc];
          while (placed.length < targetSize) {
            const emptyNbrs = getNeighbors(cr, cc).filter(
              ([nr, nc]) => nr < numRows && grid[nr][nc] === -1
            );
            if (emptyNbrs.length === 0) break;
            const [nr, nc] = emptyNbrs[Math.floor(Math.random() * emptyNbrs.length)];
            grid[nr][nc] = color;
            placed.push([nr, nc]);
            cr = nr;
            cc = nc;
          }
        } else {
          // Irregular blob (BFS-like expansion)
          let frontier = [[sr, sc]];
          while (placed.length < targetSize && frontier.length > 0) {
            const fIdx = Math.floor(Math.random() * frontier.length);
            const [fr, fc] = frontier[fIdx];
            const emptyNbrs = getNeighbors(fr, fc).filter(
              ([nr, nc]) => nr < numRows && grid[nr][nc] === -1
            );
            if (emptyNbrs.length === 0) {
              frontier.splice(fIdx, 1);
              continue;
            }
            const [nr, nc] = emptyNbrs[Math.floor(Math.random() * emptyNbrs.length)];
            grid[nr][nc] = color;
            placed.push([nr, nc]);
            frontier.push([nr, nc]);
          }
        }
      }

      clusterCount++;
    }

    // Calculate fair bubble allowance based on actual connected components
    const visited = grid.map((row) => row.map(() => false));
    let actualComponents = 0;
    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < rowCapacity(r); c++) {
        if (!visited[r][c] && grid[r][c] !== -1) {
          actualComponents++;
          const col = grid[r][c];
          const q = [[r, c]];
          visited[r][c] = true;
          while (q.length) {
            const [cr, cc] = q.pop();
            for (const [nr, nc] of getNeighbors(cr, cc)) {
              if (nr < numRows && !visited[nr][nc] && grid[nr][nc] === col) {
                visited[nr][nc] = true;
                q.push([nr, nc]);
              }
            }
          }
        }
      }
    }

    // Generous buffer on lower levels, tighter on higher levels
    const marginFactor = Math.max(1.05, 1.35 - (level - 1) * 0.03);
    const bonusBubbles = Math.max(6, 14 - Math.floor(level * 0.7));
    const bubbleLimit = Math.max(22, Math.round(actualComponents * marginFactor) + bonusBubbles);

    // Randomly place special gummies:
    // Rainbow: max 1 (levels 1-20), max 3 (above level 20); can be 0
    // Black:   max 2 (levels 1-20), max 4 (above level 20); can be 0
    const maxRainbow = level <= 20 ? 1 : 3;
    const maxBlack = level <= 20 ? 2 : 4;
    const rainbowCount = Math.floor(Math.random() * (maxRainbow + 1));
    const blackCount = Math.floor(Math.random() * (maxBlack + 1));

    const allCells = [];
    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < rowCapacity(r); c++) {
        allCells.push([r, c]);
      }
    }
    for (let i = allCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allCells[i], allCells[j]] = [allCells[j], allCells[i]];
    }

    let cursor = 0;
    for (let i = 0; i < rainbowCount && cursor < allCells.length; i++, cursor++) {
      const [r, c] = allCells[cursor];
      grid[r][c] = COLOR_RAINBOW;
    }
    for (let i = 0; i < blackCount && cursor < allCells.length; i++, cursor++) {
      const [r, c] = allCells[cursor];
      grid[r][c] = COLOR_BLACK;
    }

    return { grid, bubbleLimit, palette };
  }

  // =========================================================================
  // 5. Main Game Class
  // =========================================================================
  class GummyPopGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.wrapper = document.getElementById('playfield-wrapper');
      this.hudEl = document.getElementById('hud');

      this.levelDisplay = document.getElementById('level-display');
      this.bubblesDisplay = document.getElementById('bubbles-display');
      this.bubblesPill = document.getElementById('bubbles-pill');
      this.soundBtn = document.getElementById('sound-btn');
      this.restartBtn = document.getElementById('restart-btn');
      this.swapBtn = document.getElementById('swap-btn');
      this.swapCountDisplay = document.getElementById('swap-count');

      this.victoryModal = document.getElementById('victory-modal');
      this.victorySub = document.getElementById('victory-sub');
      this.nextLevelBtn = document.getElementById('next-level-btn');

      this.gameoverModal = document.getElementById('gameover-modal');
      this.gameoverSub = document.getElementById('gameover-sub');
      this.retryBtn = document.getElementById('retry-btn');

      this.sfx = new SoundFX();

      // Layout metrics
      this.width = 400;
      this.height = 700;
      this.dpr = 1;
      this.R = 16; // Gummy radius
      this.D = 32; // Gummy diameter
      this.rowStep = this.R * SQRT3;
      this.maxVisibleGridHeight = 320;
      this.launcherX = 200;
      this.launcherY = 630;

      // Offscreen sprite caches for crisp 60fps glossy gummies & semitransparent bubbles
      this.sprites = [];
      this.bubbleSprites = [];
      this.rainbowSprite = null;
      this.blackSprite = null;

      // Camera scrolling (offset in px; >0 means Row 0 is above viewport)
      this.cameraY = 0;
      this.targetCameraY = 0;

      // Game state
      const savedLevel = parseInt(localStorage.getItem('gummypop_level') || '1', 10);
      this.level = Number.isFinite(savedLevel) && savedLevel >= 1 ? savedLevel : 1;
      this.grid = [];
      this.levelPalette = [0, 1, 2, 3];
      this.bubblesLeft = 30;
      this.swapChances = 0;
      this.currentColor = 0;
      this.nextColor = 1;
      this.aimAngle = -Math.PI / 2; // straight up
      this.isAiming = false;
      this.activeShot = null;
      this.state = 'playing'; // 'playing' | 'won' | 'lost'

      // Visual effects
      this.popParticles = [];
      this.fallingGummies = [];
      this.shockwaves = [];
      this.floatingTexts = [];
      this.launcherRecoil = 0;

      this.lastTime = performance.now();

      this.bindEvents();
      this.resize();
      this.startLevel(this.level);

      requestAnimationFrame((t) => this.loop(t));
    }

    // -----------------------------------------------------------------------
    // Sizing & Sprite Pre-rendering
    // -----------------------------------------------------------------------
    resize() {
      this.width = Math.max(240, Math.floor(this.wrapper.clientWidth));
      this.height = Math.max(360, Math.floor(this.wrapper.clientHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Fit exactly 12 gummies across the playfield width (no partial gummies)
      this.D = this.width / EVEN_COLS;
      this.R = this.D / 2;
      this.rowStep = this.R * SQRT3;

      // GDD Rule: Visible gummy grid height must NEVER exceed 50% of total screen height
      const hudHeight = this.hudEl ? this.hudEl.getBoundingClientRect().height : 54;
      const halfScreenFromPlayfieldTop = Math.floor(window.innerHeight * 0.5) - hudHeight;
      this.maxVisibleGridHeight = Math.max(
        this.D * 2.5,
        Math.min(this.height * 0.5, halfScreenFromPlayfieldTop)
      );

      this.launcherX = this.width / 2;
      this.launcherY = this.height - Math.max(58, this.R * 3.1);

      this.buildGummySprites();
      this.updateCameraTarget(true);
    }

    buildGummySprites() {
      this.sprites = GUMMY_COLORS.map((c) => {
        const size = Math.ceil((this.D + 6) * this.dpr);
        const off = document.createElement('canvas');
        off.width = size;
        off.height = size;
        const octx = off.getContext('2d');
        octx.scale(this.dpr, this.dpr);

        const cx = (this.D + 6) / 2;
        const cy = (this.D + 6) / 2;
        const r = this.R - 0.6;

        // Soft drop shadow
        octx.save();
        octx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        octx.shadowBlur = 4;
        octx.shadowOffsetY = 2;

        // Main gummy body radial gradient
        const grad = octx.createRadialGradient(
          cx - r * 0.32, cy - r * 0.32, r * 0.12,
          cx, cy, r
        );
        grad.addColorStop(0, c.light);
        grad.addColorStop(0.55, c.base);
        grad.addColorStop(1, c.dark);

        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.fillStyle = grad;
        octx.fill();
        octx.restore();

        // Subtle inner translucent bounce light at bottom
        const bounceGrad = octx.createRadialGradient(
          cx, cy + r * 0.55, r * 0.05,
          cx, cy + r * 0.55, r * 0.65
        );
        bounceGrad.addColorStop(0, c.rim + '88');
        bounceGrad.addColorStop(1, 'rgba(255,255,255,0)');
        octx.beginPath();
        octx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
        octx.fillStyle = bounceGrad;
        octx.fill();

        // Crisp glossy candy highlight (top-left oval)
        octx.save();
        octx.translate(cx - r * 0.32, cy - r * 0.34);
        octx.rotate(-Math.PI / 5);
        octx.beginPath();
        octx.ellipse(0, 0, r * 0.34, r * 0.18, 0, 0, Math.PI * 2);
        octx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        octx.fill();
        octx.restore();

        // Secondary tiny specular dot
        octx.beginPath();
        octx.arc(cx - r * 0.54, cy - r * 0.08, r * 0.09, 0, Math.PI * 2);
        octx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        octx.fill();

        // Thin rim outline for crisp separation between neighboring gummies
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        octx.lineWidth = 1;
        octx.stroke();

        return off;
      });

      this.bubbleSprites = GUMMY_COLORS.map((c) => {
        const size = Math.ceil((this.D + 6) * this.dpr);
        const off = document.createElement('canvas');
        off.width = size;
        off.height = size;
        const octx = off.getContext('2d');
        octx.scale(this.dpr, this.dpr);

        const cx = (this.D + 6) / 2;
        const cy = (this.D + 6) / 2;
        const r = this.R - 0.8;

        // Semitransparent bubble interior (hollow/glassy center, richer tint near rim)
        const grad = octx.createRadialGradient(
          cx - r * 0.15, cy - r * 0.15, r * 0.08,
          cx, cy, r
        );
        if (c.isDark) {
          grad.addColorStop(0, c.dark + '38');
          grad.addColorStop(0.55, c.base + '66');
          grad.addColorStop(0.84, c.base + 'BF');
          grad.addColorStop(1, c.dark + 'E6');
        } else {
          grad.addColorStop(0, c.light + '18');
          grad.addColorStop(0.55, c.base + '4A');
          grad.addColorStop(0.84, c.base + 'A6');
          grad.addColorStop(1, c.light + 'D8');
        }

        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.fillStyle = grad;
        octx.fill();

        // Subtle inner bottom rim bounce reflection
        octx.save();
        octx.beginPath();
        octx.arc(cx, cy, r * 0.82, Math.PI * 0.18, Math.PI * 0.72);
        octx.strokeStyle = c.rim + '99';
        octx.lineWidth = Math.max(1.5, r * 0.11);
        octx.lineCap = 'round';
        octx.stroke();
        octx.restore();

        // Crisp curved soap-bubble highlight arc (top-left)
        octx.save();
        octx.beginPath();
        octx.arc(cx, cy, r * 0.74, -Math.PI * 0.86, -Math.PI * 0.42);
        octx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        octx.lineWidth = Math.max(1.8, r * 0.14);
        octx.lineCap = 'round';
        octx.stroke();
        octx.restore();

        // Tiny bright specular sparkle dot
        octx.beginPath();
        octx.arc(cx - r * 0.52, cy + r * 0.06, Math.max(1.2, r * 0.09), 0, Math.PI * 2);
        octx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        octx.fill();

        // Distinct colored bubble membrane outline
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.strokeStyle = c.isDark ? c.light + 'CC' : c.light + 'EC';
        octx.lineWidth = 1.9;
        octx.stroke();

        return off;
      });

      // Rainbow gummy sprite
      {
        const size = Math.ceil((this.D + 6) * this.dpr);
        const off = document.createElement('canvas');
        off.width = size;
        off.height = size;
        const octx = off.getContext('2d');
        octx.scale(this.dpr, this.dpr);

        const cx = (this.D + 6) / 2;
        const cy = (this.D + 6) / 2;
        const r = this.R - 0.6;

        octx.save();
        octx.shadowColor = 'rgba(255, 255, 255, 0.45)';
        octx.shadowBlur = 5;
        let fillStyle;
        if (typeof octx.createConicGradient === 'function') {
          const cg = octx.createConicGradient(-Math.PI / 2, cx, cy);
          cg.addColorStop(0.00, '#ff3b5c');
          cg.addColorStop(0.16, '#ff9f1c');
          cg.addColorStop(0.33, '#ffe600');
          cg.addColorStop(0.50, '#4ade80');
          cg.addColorStop(0.66, '#00d4ff');
          cg.addColorStop(0.83, '#8b5cf6');
          cg.addColorStop(1.00, '#ff3b5c');
          fillStyle = cg;
        } else {
          const lg = octx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
          lg.addColorStop(0.0, '#ff3b5c');
          lg.addColorStop(0.25, '#ffe600');
          lg.addColorStop(0.5, '#4ade80');
          lg.addColorStop(0.75, '#00d4ff');
          lg.addColorStop(1.0, '#8b5cf6');
          fillStyle = lg;
        }
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.fillStyle = fillStyle;
        octx.fill();
        octx.restore();

        // Spherical 3D shading overlay
        const shade = octx.createRadialGradient(
          cx - r * 0.3, cy - r * 0.3, r * 0.1,
          cx, cy, r
        );
        shade.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        shade.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
        shade.addColorStop(1, 'rgba(20, 10, 40, 0.42)');
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.fillStyle = shade;
        octx.fill();

        // Center star sparkle
        octx.save();
        octx.translate(cx, cy);
        octx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        octx.beginPath();
        const outer = r * 0.42;
        const inner = r * 0.14;
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? outer : inner;
          const a = (i * Math.PI) / 4;
          if (i === 0) octx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else octx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        octx.closePath();
        octx.fill();
        octx.restore();

        // Glossy top-left oval
        octx.save();
        octx.translate(cx - r * 0.32, cy - r * 0.34);
        octx.rotate(-Math.PI / 5);
        octx.beginPath();
        octx.ellipse(0, 0, r * 0.32, r * 0.16, 0, 0, Math.PI * 2);
        octx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        octx.fill();
        octx.restore();

        // Bright white rim
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        octx.lineWidth = 1.5;
        octx.stroke();

        this.rainbowSprite = off;
      }

      // Black mystery gummy sprite
      {
        const size = Math.ceil((this.D + 6) * this.dpr);
        const off = document.createElement('canvas');
        off.width = size;
        off.height = size;
        const octx = off.getContext('2d');
        octx.scale(this.dpr, this.dpr);

        const cx = (this.D + 6) / 2;
        const cy = (this.D + 6) / 2;
        const r = this.R - 0.6;

        octx.save();
        octx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        octx.shadowBlur = 4;
        octx.shadowOffsetY = 2;

        const grad = octx.createRadialGradient(
          cx - r * 0.32, cy - r * 0.32, r * 0.1,
          cx, cy, r
        );
        grad.addColorStop(0, '#4a4a5e');
        grad.addColorStop(0.5, '#191924');
        grad.addColorStop(1, '#06060b');

        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.fillStyle = grad;
        octx.fill();
        octx.restore();

        // Glossy candy highlight
        octx.save();
        octx.translate(cx - r * 0.32, cy - r * 0.36);
        octx.rotate(-Math.PI / 5);
        octx.beginPath();
        octx.ellipse(0, 0, r * 0.3, r * 0.15, 0, 0, Math.PI * 2);
        octx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        octx.fill();
        octx.restore();

        // Crisp mystery '?' mark
        octx.save();
        octx.font = `900 ${Math.max(10, Math.round(r * 1.15))}px -apple-system, BlinkMacSystemFont, sans-serif`;
        octx.fillStyle = '#ffd60a';
        octx.textAlign = 'center';
        octx.textBaseline = 'middle';
        octx.shadowColor = 'rgba(255, 214, 10, 0.55)';
        octx.shadowBlur = 4;
        octx.fillText('?', cx, cy + r * 0.08);
        octx.restore();

        // Subtle metallic rim
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.strokeStyle = 'rgba(210, 200, 255, 0.42)';
        octx.lineWidth = 1.4;
        octx.stroke();

        this.blackSprite = off;
      }
    }

    drawGummy(colorIdx, x, y, scale = 1, alpha = 1) {
      let sprite;
      if (colorIdx === COLOR_RAINBOW) sprite = this.rainbowSprite;
      else if (colorIdx === COLOR_BLACK) sprite = this.blackSprite;
      else sprite = this.sprites[colorIdx];
      if (!sprite) return;
      const drawSize = (this.D + 6) * scale;
      this.ctx.save();
      if (alpha < 1) this.ctx.globalAlpha = alpha;
      this.ctx.drawImage(sprite, x - drawSize / 2, y - drawSize / 2, drawSize, drawSize);
      this.ctx.restore();
    }

    drawBubble(colorIdx, x, y, scale = 1, alpha = 1) {
      const sprite = this.bubbleSprites[colorIdx];
      if (!sprite) return;
      const drawSize = (this.D + 6) * scale;
      this.ctx.save();
      if (alpha < 1) this.ctx.globalAlpha = alpha;
      this.ctx.drawImage(sprite, x - drawSize / 2, y - drawSize / 2, drawSize, drawSize);
      this.ctx.restore();
    }

    // -----------------------------------------------------------------------
    // Coordinate Conversions
    // -----------------------------------------------------------------------
    cellToGridPos(r, c) {
      const x = r % 2 === 0 ? this.R + c * this.D : this.D + c * this.D;
      const y = this.R + r * this.rowStep;
      return { x, y };
    }

    cellToScreenPos(r, c) {
      const p = this.cellToGridPos(r, c);
      return { x: p.x, y: p.y - this.cameraY };
    }

    getLowestOccupiedRow() {
      for (let r = this.grid.length - 1; r >= 0; r--) {
        for (let c = 0; c < this.grid[r].length; c++) {
          if (this.grid[r][c] !== -1) return r;
        }
      }
      return -1;
    }

    updateCameraTarget(snapImmediately = false) {
      const maxRow = this.getLowestOccupiedRow();
      if (maxRow < 0) {
        this.targetCameraY = 0;
      } else {
        const gridBottom = this.D + maxRow * this.rowStep;
        this.targetCameraY = Math.max(0, gridBottom - this.maxVisibleGridHeight);
      }
      if (snapImmediately) {
        this.cameraY = this.targetCameraY;
      }
    }

    // -----------------------------------------------------------------------
    // Level Lifecycle & Ammo Management
    // -----------------------------------------------------------------------
    startLevel(level) {
      this.level = level;
      localStorage.setItem('gummypop_level', String(level));

      const { grid, bubbleLimit, palette } = generateLevelGrid(level);
      this.grid = grid;
      this.levelPalette = palette;
      this.bubblesLeft = bubbleLimit;
      this.swapChances = 0;
      this.activeShot = null;
      this.popParticles = [];
      this.fallingGummies = [];
      this.shockwaves = [];
      this.floatingTexts = [];
      this.state = 'playing';
      this.aimAngle = -Math.PI / 2;

      this.currentColor = this.pickRandomRemainingColor();
      this.nextColor = this.pickRandomRemainingColor();

      this.victoryModal.classList.add('hidden');
      this.gameoverModal.classList.add('hidden');

      this.updateCameraTarget(true);
      this.updateHUD();
    }

    getRemainingColors() {
      const present = new Set();
      for (let r = 0; r < this.grid.length; r++) {
        for (let c = 0; c < this.grid[r].length; c++) {
          const val = this.grid[r][c];
          if (val >= 0 && val < NORMAL_COLOR_COUNT) present.add(val);
        }
      }
      return Array.from(present);
    }

    countRemainingGummies() {
      let count = 0;
      for (let r = 0; r < this.grid.length; r++) {
        for (let c = 0; c < this.grid[r].length; c++) {
          if (this.grid[r][c] !== -1) count++;
        }
      }
      return count;
    }

    pickRandomRemainingColor() {
      const rem = this.getRemainingColors();
      if (rem.length === 0) {
        return Math.floor(Math.random() * NORMAL_COLOR_COUNT);
      }
      return rem[Math.floor(Math.random() * rem.length)];
    }

    refreshAmmoColorsIfCleared() {
      const rem = this.getRemainingColors();
      if (rem.length === 0) return;
      if (!rem.includes(this.currentColor)) {
        this.currentColor = rem[Math.floor(Math.random() * rem.length)];
      }
      if (!rem.includes(this.nextColor)) {
        this.nextColor = rem[Math.floor(Math.random() * rem.length)];
      }
    }

    swapBubbles() {
      if (
        this.swapChances <= 0 ||
        this.state !== 'playing' ||
        this.activeShot ||
        this.bubblesLeft <= 1
      ) {
        return;
      }
      if (this.currentColor === this.nextColor) {
        this.spawnFloatingText(this.launcherX, this.launcherY - this.R * 2.5, 'Same color!', '#b7b2d6');
        return;
      }
      const tmp = this.currentColor;
      this.currentColor = this.nextColor;
      this.nextColor = tmp;
      this.swapChances--;
      this.sfx.playSwap();
      this.spawnFloatingText(this.launcherX, this.launcherY - this.R * 2.5, 'Swapped!', '#06d6c7');
      this.updateHUD();
    }

    updateHUD() {
      this.levelDisplay.textContent = `Level ${this.level}`;
      this.bubblesDisplay.textContent = String(this.bubblesLeft);
      if (this.bubblesLeft <= 5 && this.state === 'playing') {
        this.bubblesPill.classList.add('low-bubbles');
      } else {
        this.bubblesPill.classList.remove('low-bubbles');
      }

      if (this.swapBtn && this.swapCountDisplay) {
        this.swapCountDisplay.textContent = String(this.swapChances);
        this.swapBtn.disabled =
          this.swapChances <= 0 || this.state !== 'playing' || this.bubblesLeft <= 1;
      }
    }

    // -----------------------------------------------------------------------
    // Input Handling (Mouse + Touch)
    // -----------------------------------------------------------------------
    bindEvents() {
      window.addEventListener('resize', () => this.resize());

      this.soundBtn.addEventListener('click', () => {
        this.sfx.enabled = !this.sfx.enabled;
        this.soundBtn.textContent = this.sfx.enabled ? '🔊' : '🔇';
      });

      this.restartBtn.addEventListener('click', () => {
        this.startLevel(this.level);
      });

      this.nextLevelBtn.addEventListener('click', () => {
        this.startLevel(this.level + 1);
      });

      this.retryBtn.addEventListener('click', () => {
        this.startLevel(this.level);
      });

      if (this.swapBtn) {
        this.swapBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.sfx.ensureContext();
          this.swapBubbles();
        });
      }

      window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.key === 's' || e.key === 'S') {
          if (this.state === 'playing' && this.swapChances > 0) {
            e.preventDefault();
            this.sfx.ensureContext();
            this.swapBubbles();
          }
        }
      });

      this.canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (this.state === 'playing' && this.swapChances > 0) {
          this.sfx.ensureContext();
          this.swapBubbles();
        }
      });

      const getCanvasPoint = (e) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      };

      const updateAimFromPoint = (pt) => {
        const dx = pt.x - this.launcherX;
        const dy = pt.y - this.launcherY;
        let angle = Math.atan2(dy, dx);
        // Clamp to upper hemisphere with safe margin from horizontal
        if (angle > 0) {
          angle = dx >= 0 ? -MIN_AIM_ELEVATION : -Math.PI + MIN_AIM_ELEVATION;
        } else {
          angle = Math.max(-Math.PI + MIN_AIM_ELEVATION, Math.min(-MIN_AIM_ELEVATION, angle));
        }
        this.aimAngle = angle;
      };

      // Pointer events handle both mouse and touch seamlessly
      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.state !== 'playing') return;
        this.sfx.ensureContext();
        const pt = getCanvasPoint(e);
        this.isAiming = true;
        updateAimFromPoint(pt);
        this.canvas.setPointerCapture(e.pointerId);
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (this.state !== 'playing') return;
        if (e.pointerType === 'mouse' || this.isAiming) {
          updateAimFromPoint(getCanvasPoint(e));
        }
      });

      this.canvas.addEventListener('pointerup', (e) => {
        if (!this.isAiming) return;
        this.isAiming = false;
        if (this.state !== 'playing') return;
        updateAimFromPoint(getCanvasPoint(e));
        this.fireBubble();
      });

      this.canvas.addEventListener('pointercancel', () => {
        this.isAiming = false;
      });
    }

    fireBubble() {
      if (this.activeShot || this.state !== 'playing' || this.bubblesLeft <= 0) return;

      const speed = this.R * SHOT_SPEED_RADII_PER_SEC;
      this.activeShot = {
        x: this.launcherX,
        y: this.launcherY,
        vx: Math.cos(this.aimAngle) * speed,
        vy: Math.sin(this.aimAngle) * speed,
        color: this.currentColor,
      };

      this.bubblesLeft--;
      this.currentColor = this.nextColor;
      this.nextColor = this.pickRandomRemainingColor();
      this.launcherRecoil = 1;

      this.sfx.playLaunch();
      this.updateHUD();
    }

    // -----------------------------------------------------------------------
    // Collision Detection & Trajectory Raycast
    // -----------------------------------------------------------------------
    findCollidingGummy(x, y) {
      const hitDist = this.R * 1.82;
      const hitDistSq = hitDist * hitDist;
      const approxRow = Math.round((y + this.cameraY - this.R) / this.rowStep);
      const minR = Math.max(0, approxRow - 2);
      const maxR = Math.min(this.grid.length - 1, approxRow + 2);

      let closest = null;
      let closestDistSq = hitDistSq;

      for (let r = minR; r <= maxR; r++) {
        const row = this.grid[r];
        for (let c = 0; c < row.length; c++) {
          if (row[c] === -1) continue;
          const pos = this.cellToScreenPos(r, c);
          const dx = x - pos.x;
          const dy = y - pos.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < closestDistSq) {
            closestDistSq = dSq;
            closest = { r, c, color: row[c] };
          }
        }
      }
      return closest;
    }

    computeTrajectory() {
      const points = [{ x: this.launcherX, y: this.launcherY }];
      let x = this.launcherX;
      let y = this.launcherY;
      let vx = Math.cos(this.aimAngle);
      let vy = Math.sin(this.aimAngle);

      const step = Math.max(3, this.R * 0.28);
      const ceilingY = this.R - this.cameraY;
      const maxSteps = 500;

      for (let i = 0; i < maxSteps; i++) {
        x += vx * step;
        y += vy * step;

        // Wall reflections
        if (x <= this.R) {
          x = this.R + (this.R - x);
          vx = Math.abs(vx);
          points.push({ x: this.R, y });
        } else if (x >= this.width - this.R) {
          x = (this.width - this.R) - (x - (this.width - this.R));
          vx = -Math.abs(vx);
          points.push({ x: this.width - this.R, y });
        }

        // Ceiling stop
        if (y <= ceilingY) {
          points.push({ x, y: ceilingY });
          break;
        }

        // Gummy collision stop
        if (this.findCollidingGummy(x, y)) {
          points.push({ x, y });
          break;
        }
      }

      if (points.length === 1) {
        points.push({ x, y });
      }
      return points;
    }

    // -----------------------------------------------------------------------
    // Shot Resolution: 2+ Match Pop vs. Stick + Gravity Drop
    // -----------------------------------------------------------------------
    resolveShotImpact(shot, hitGummy) {
      this.activeShot = null;

      if (hitGummy && hitGummy.color === COLOR_RAINBOW) {
        // Direct hit on Rainbow gummy: clear this gummy and two hex layers around it
        this.triggerRainbowBlast(hitGummy.r, hitGummy.c, shot);
      } else if (hitGummy && hitGummy.color === COLOR_BLACK) {
        // Direct hit on Black mystery gummy: reveal random boost or penalty
        this.triggerBlackGummy(hitGummy, shot);
      } else {
        const cell = this.findNearestEmptyCell(shot.x, shot.y, hitGummy);
        if (cell) {
          const neighbors = getNeighbors(cell.r, cell.c);
          let nearestRainbow = null;
          let nearestRainbowDistSq = Infinity;
          let nearestBlack = null;
          let nearestBlackDistSq = Infinity;
          let hasMatchingNeighbor = false;

          for (const [nr, nc] of neighbors) {
            if (nr >= this.grid.length) continue;
            const val = this.grid[nr][nc];
            if (val === shot.color) {
              hasMatchingNeighbor = true;
            } else if (val === COLOR_RAINBOW) {
              const p = this.cellToScreenPos(nr, nc);
              const dSq = (shot.x - p.x) ** 2 + (shot.y - p.y) ** 2;
              if (dSq < nearestRainbowDistSq) {
                nearestRainbowDistSq = dSq;
                nearestRainbow = { r: nr, c: nc, color: COLOR_RAINBOW };
              }
            } else if (val === COLOR_BLACK) {
              const p = this.cellToScreenPos(nr, nc);
              const dSq = (shot.x - p.x) ** 2 + (shot.y - p.y) ** 2;
              if (dSq < nearestBlackDistSq) {
                nearestBlackDistSq = dSq;
                nearestBlack = { r: nr, c: nc, color: COLOR_BLACK };
              }
            }
          }

          const isNormalMatch = hasMatchingNeighbor || (hitGummy && hitGummy.color === shot.color);

          if (nearestRainbow) {
            // Landed touching a Rainbow gummy (e.g., grazed an adjacent gummy on entry)
            this.triggerRainbowBlast(nearestRainbow.r, nearestRainbow.c, shot);
          } else if (nearestBlack && !isNormalMatch) {
            // Landed touching a Black mystery gummy instead of mismatching
            this.triggerBlackGummy(nearestBlack, shot);
          } else {
            this.ensureRowExists(cell.r);
            this.grid[cell.r][cell.c] = shot.color;

            if (isNormalMatch) {
              // 2+ same-color connection: pop the launched bubble + all connected same-color gummies
              this.popClusterFrom(cell.r, cell.c, shot.color);
              this.applyGravityDrops();
            } else {
              // Color mismatch with no adjacent same-color or special gummy: stick in place
              const pos = this.cellToScreenPos(cell.r, cell.c);
              this.shockwaves.push({
                x: pos.x,
                y: pos.y,
                r: this.R * 0.6,
                maxR: this.R * 1.65,
                alpha: 0.55,
                color: GUMMY_COLORS[shot.color].light,
              });
              this.sfx.playStick();
            }
          }
        } else if (hitGummy && hitGummy.color === shot.color) {
          this.spawnPopEffect(shot.x, shot.y, shot.color);
          this.popClusterFrom(hitGummy.r, hitGummy.c, shot.color);
          this.applyGravityDrops();
        }
      }

      this.trimTrailingEmptyRows();
      this.updateCameraTarget(false);
      this.refreshAmmoColorsIfCleared();
      this.updateHUD();
      this.checkWinOrLoss();
    }

    // Rainbow Gummy: clear itself and 2 hexagonal layers around it (hex distance <= 2)
    triggerRainbowBlast(centerR, centerC, shot) {
      const centerPos = this.cellToScreenPos(centerR, centerC);
      this.spawnPopEffect(shot.x, shot.y, shot.color);

      // BFS up to depth 2 on the hex grid (traversing through empty cells too)
      const visited = new Set([`${centerR},${centerC}`]);
      const queue = [[centerR, centerC, 0]];
      const cellsToClear = [];

      while (queue.length > 0) {
        const [r, c, depth] = queue.shift();
        cellsToClear.push([r, c]);
        if (depth >= 2) continue;

        for (const [nr, nc] of getNeighbors(r, c)) {
          const key = `${nr},${nc}`;
          if (!visited.has(key)) {
            visited.add(key);
            queue.push([nr, nc, depth + 1]);
          }
        }
      }

      for (const [r, c] of cellsToClear) {
        if (r < this.grid.length && this.grid[r][c] !== -1) {
          const col = this.grid[r][c];
          const pos = this.cellToScreenPos(r, c);
          this.spawnPopEffect(pos.x, pos.y, col);
          this.grid[r][c] = -1;
        }
      }

      // Big rainbow shockwave
      this.shockwaves.push({
        x: centerPos.x,
        y: centerPos.y,
        r: this.R * 0.5,
        maxR: this.R * 5.2,
        alpha: 0.9,
        color: '#ffffff',
      });
      this.spawnFloatingText(centerPos.x, centerPos.y, 'RAINBOW BLAST!', '#ffd60a');
      this.sfx.playRainbow();
      this.applyGravityDrops();
    }

    // Black Mystery Gummy: reveal a boost (+2 bubbles, +1 swap) or penalty (-2 bubbles, +2 gummies)
    triggerBlackGummy(hitGummy, shot) {
      const pos = this.cellToScreenPos(hitGummy.r, hitGummy.c);
      const outcomes = ['plus2Bubbles', 'plus1Swap', 'minus2Bubbles', 'plus2Gummies'];
      const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];

      if (outcome === 'plus2Bubbles') {
        this.spawnPopEffect(shot.x, shot.y, shot.color);
        this.spawnPopEffect(pos.x, pos.y, COLOR_BLACK);
        this.grid[hitGummy.r][hitGummy.c] = -1;
        this.bubblesLeft += 2;
        this.spawnFloatingText(pos.x, pos.y, '+2 Bubbles!', '#4ade80');
        this.sfx.playBoost();
        this.applyGravityDrops();
      } else if (outcome === 'plus1Swap') {
        this.spawnPopEffect(shot.x, shot.y, shot.color);
        this.spawnPopEffect(pos.x, pos.y, COLOR_BLACK);
        this.grid[hitGummy.r][hitGummy.c] = -1;
        this.swapChances += 1;
        this.spawnFloatingText(pos.x, pos.y, '+1 Swap!', '#5ceeff');
        this.sfx.playBoost();
        this.applyGravityDrops();
      } else if (outcome === 'minus2Bubbles') {
        this.spawnPopEffect(shot.x, shot.y, shot.color);
        this.spawnPopEffect(pos.x, pos.y, COLOR_BLACK);
        this.grid[hitGummy.r][hitGummy.c] = -1;
        this.bubblesLeft = Math.max(0, this.bubblesLeft - 2);
        this.spawnFloatingText(pos.x, pos.y, '-2 Bubbles!', '#ff4d6d');
        this.sfx.playPenalty();
        this.applyGravityDrops();
      } else {
        // Penalty: +2 gummies
        // 1) Black gummy becomes a normal color different from surrounding gummies and hitting bubble
        const forbidden = new Set([shot.color]);
        for (const [nr, nc] of getNeighbors(hitGummy.r, hitGummy.c)) {
          if (nr < this.grid.length) {
            const val = this.grid[nr][nc];
            if (val >= 0 && val < NORMAL_COLOR_COUNT) {
              forbidden.add(val);
            }
          }
        }
        const preferred = this.levelPalette.filter((c) => !forbidden.has(c));
        const fallback = [];
        for (let c = 0; c < NORMAL_COLOR_COUNT; c++) {
          if (!forbidden.has(c)) fallback.push(c);
        }
        const pool = preferred.length > 0 ? preferred : fallback;
        const transformedColor = pool[Math.floor(Math.random() * pool.length)];
        this.grid[hitGummy.r][hitGummy.c] = transformedColor;

        this.shockwaves.push({
          x: pos.x,
          y: pos.y,
          r: this.R * 0.5,
          maxR: this.R * 2.1,
          alpha: 0.75,
          color: '#ff4d6d',
        });
        this.spawnFloatingText(pos.x, pos.y, '+2 Gummies!', '#ff7a45');
        this.sfx.playPenalty();

        // 2) Hitting bubble becomes a gummy; if it matches surrounding gummies, clear them as normal
        const cell = this.findNearestEmptyCell(shot.x, shot.y, hitGummy);
        if (cell) {
          this.ensureRowExists(cell.r);
          this.grid[cell.r][cell.c] = shot.color;
          const hasMatchingNeighbor = getNeighbors(cell.r, cell.c).some(
            ([nr, nc]) => nr < this.grid.length && this.grid[nr][nc] === shot.color
          );
          if (hasMatchingNeighbor) {
            this.popClusterFrom(cell.r, cell.c, shot.color);
            this.applyGravityDrops();
          }
        }
      }
    }

    spawnFloatingText(x, y, text, color = '#ffffff') {
      const clampedX = Math.max(70, Math.min(this.width - 70, x));
      const clampedY = Math.max(36, Math.min(this.height - 80, y));
      this.floatingTexts.push({
        x: clampedX,
        y: clampedY,
        vy: -52,
        text,
        color,
        life: 1,
        decay: 0.78,
      });
    }

    ensureRowExists(r) {
      while (this.grid.length <= r) {
        this.grid.push(new Array(rowCapacity(this.grid.length)).fill(-1));
      }
    }

    trimTrailingEmptyRows() {
      while (this.grid.length > 0) {
        const last = this.grid[this.grid.length - 1];
        if (last.every((cell) => cell === -1)) {
          this.grid.pop();
        } else {
          break;
        }
      }
    }

    findNearestEmptyCell(x, y, hitGummy) {
      const candidates = [];

      if (hitGummy) {
        // Check empty neighbors of the struck gummy first
        for (const [nr, nc] of getNeighbors(hitGummy.r, hitGummy.c)) {
          const occupied = nr < this.grid.length && this.grid[nr][nc] !== -1;
          if (!occupied) {
            candidates.push({ r: nr, c: nc });
          }
        }
      }

      // Fallback: search a small neighborhood around the impact coordinates
      if (candidates.length === 0) {
        const approxR = Math.max(0, Math.round((y + this.cameraY - this.R) / this.rowStep));
        for (let r = Math.max(0, approxR - 2); r <= approxR + 2; r++) {
          for (let c = 0; c < rowCapacity(r); c++) {
            const occupied = r < this.grid.length && this.grid[r][c] !== -1;
            if (!occupied) {
              candidates.push({ r, c });
            }
          }
        }
      }

      let best = null;
      let bestDistSq = Infinity;
      for (const cand of candidates) {
        const pos = this.cellToScreenPos(cand.r, cand.c);
        const dx = x - pos.x;
        const dy = y - pos.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = cand;
        }
      }
      return best;
    }

    popClusterFrom(startR, startC, color) {
      const queue = [[startR, startC]];
      const visited = new Set([`${startR},${startC}`]);
      const toPop = [];

      while (queue.length > 0) {
        const [r, c] = queue.shift();
        toPop.push([r, c]);

        for (const [nr, nc] of getNeighbors(r, c)) {
          const key = `${nr},${nc}`;
          if (!visited.has(key) && nr < this.grid.length && this.grid[nr][nc] === color) {
            visited.add(key);
            queue.push([nr, nc]);
          }
        }
      }

      for (const [r, c] of toPop) {
        const pos = this.cellToScreenPos(r, c);
        this.spawnPopEffect(pos.x, pos.y, color);
        this.grid[r][c] = -1;
      }

      this.sfx.playPop(toPop.length + 1);
    }

    // GDD 3.2: BFS from all occupied cells in Row 0 (any color)
    applyGravityDrops() {
      if (this.grid.length === 0) return;

      const anchored = new Set();
      const queue = [];

      // Seed BFS with every occupied cell in Row 0 (ceiling)
      for (let c = 0; c < this.grid[0].length; c++) {
        if (this.grid[0][c] !== -1) {
          const key = `0,${c}`;
          anchored.add(key);
          queue.push([0, c]);
        }
      }

      // Traverse all contiguous occupied neighbors (regardless of color, any direction)
      while (queue.length > 0) {
        const [r, c] = queue.shift();
        for (const [nr, nc] of getNeighbors(r, c)) {
          if (nr < this.grid.length && this.grid[nr][nc] !== -1) {
            const key = `${nr},${nc}`;
            if (!anchored.has(key)) {
              anchored.add(key);
              queue.push([nr, nc]);
            }
          }
        }
      }

      // Drop all unanchored occupied cells
      let droppedCount = 0;
      for (let r = 0; r < this.grid.length; r++) {
        for (let c = 0; c < this.grid[r].length; c++) {
          const color = this.grid[r][c];
          if (color !== -1 && !anchored.has(`${r},${c}`)) {
            const pos = this.cellToScreenPos(r, c);
            this.fallingGummies.push({
              x: pos.x,
              y: pos.y,
              vx: (Math.random() - 0.5) * 140,
              vy: -60 - Math.random() * 90,
              color,
              scale: 1,
            });
            this.grid[r][c] = -1;
            droppedCount++;
          }
        }
      }

      if (droppedCount > 0) {
        this.sfx.playDrop(droppedCount);
      }
    }

    spawnPopEffect(x, y, colorIdx) {
      let ringColor = '#ffffff';
      let particleColors = ['#ffffff', '#ffd60a'];

      if (colorIdx === COLOR_RAINBOW) {
        ringColor = '#ffe600';
        particleColors = ['#ff3b5c', '#ff9f1c', '#ffe600', '#4ade80', '#00d4ff', '#8b5cf6', '#ff69b4'];
      } else if (colorIdx === COLOR_BLACK) {
        ringColor = '#ffd60a';
        particleColors = ['#ffd60a', '#b7b2d6', '#3a3a4d'];
      } else if (GUMMY_COLORS[colorIdx]) {
        const c = GUMMY_COLORS[colorIdx];
        ringColor = c.light;
        particleColors = [c.light, c.base];
      }

      this.shockwaves.push({
        x,
        y,
        r: this.R * 0.4,
        maxR: this.R * 1.9,
        alpha: 0.75,
        color: ringColor,
      });

      const count = colorIdx === COLOR_RAINBOW ? 12 : 7;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 70 + Math.random() * 140;
        this.popParticles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: this.R * (0.18 + Math.random() * 0.22),
          color: particleColors[i % particleColors.length],
          life: 1,
          decay: 2.3 + Math.random() * 1.2,
        });
      }
    }

    checkWinOrLoss() {
      const remaining = this.countRemainingGummies();
      if (remaining === 0) {
        this.state = 'won';
        this.sfx.playWin();
        const word = this.bubblesLeft === 1 ? 'bubble' : 'bubbles';
        this.victorySub.textContent = `Level ${this.level} cleared with ${this.bubblesLeft} ${word} left!`;
        setTimeout(() => {
          if (this.state === 'won') {
            this.victoryModal.classList.remove('hidden');
          }
        }, 320);
      } else if (this.bubblesLeft <= 0) {
        this.state = 'lost';
        this.sfx.playLose();
        this.gameoverSub.textContent = `${remaining} ${remaining === 1 ? 'gummy' : 'gummies'} left on Level ${this.level}.`;
        setTimeout(() => {
          if (this.state === 'lost') {
            this.gameoverModal.classList.remove('hidden');
          }
        }, 360);
      }
    }

    // -----------------------------------------------------------------------
    // Update Loop
    // -----------------------------------------------------------------------
    update(dt) {
      // Smooth camera tracking
      const camDiff = this.targetCameraY - this.cameraY;
      if (Math.abs(camDiff) > 0.2) {
        this.cameraY += camDiff * Math.min(1, dt * 10);
      } else {
        this.cameraY = this.targetCameraY;
      }

      // Launcher recoil spring
      if (this.launcherRecoil > 0) {
        this.launcherRecoil = Math.max(0, this.launcherRecoil - dt * 6);
      }

      // Active shot physics (sub-stepped to prevent tunneling)
      if (this.activeShot) {
        const shot = this.activeShot;
        const totalDist = Math.hypot(shot.vx * dt, shot.vy * dt);
        const subSteps = Math.max(1, Math.ceil(totalDist / (this.R * 0.35)));
        const subDt = dt / subSteps;
        const ceilingY = this.R - this.cameraY;

        for (let s = 0; s < subSteps; s++) {
          shot.x += shot.vx * subDt;
          shot.y += shot.vy * subDt;

          // Left / right wall bounce
          if (shot.x <= this.R) {
            shot.x = this.R + (this.R - shot.x);
            shot.vx = Math.abs(shot.vx);
            this.sfx.playBounce();
          } else if (shot.x >= this.width - this.R) {
            shot.x = (this.width - this.R) - (shot.x - (this.width - this.R));
            shot.vx = -Math.abs(shot.vx);
            this.sfx.playBounce();
          }

          // Check gummy collision
          const hit = this.findCollidingGummy(shot.x, shot.y);
          if (hit) {
            this.resolveShotImpact(shot, hit);
            break;
          }

          // Check ceiling collision
          if (shot.y <= ceilingY) {
            shot.y = ceilingY;
            this.resolveShotImpact(shot, null);
            break;
          }
        }
      }

      // Pop particles
      for (let i = this.popParticles.length - 1; i >= 0; i--) {
        const p = this.popParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) {
          this.popParticles.splice(i, 1);
        }
      }

      // Shockwaves
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 14);
        sw.alpha -= dt * 2.8;
        if (sw.alpha <= 0) {
          this.shockwaves.splice(i, 1);
        }
      }

      // Falling unanchored gummies
      for (let i = this.fallingGummies.length - 1; i >= 0; i--) {
        const fg = this.fallingGummies[i];
        fg.x += fg.vx * dt;
        fg.y += fg.vy * dt;
        fg.vy += 1250 * dt;
        if (fg.y - this.R > this.height + 40) {
          this.fallingGummies.splice(i, 1);
        }
      }

      // Floating status texts (Rainbow blast, Black gummy boost/penalty, Swap)
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y += ft.vy * dt;
        ft.vy *= 0.96;
        ft.life -= ft.decay * dt;
        if (ft.life <= 0) {
          this.floatingTexts.splice(i, 1);
        }
      }
    }

    // -----------------------------------------------------------------------
    // Render Loop
    // -----------------------------------------------------------------------
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Subtle ceiling anchor bar when Row 0 is visible
      const ceilingScreenY = -this.cameraY;
      if (ceilingScreenY >= -8) {
        const barGrad = ctx.createLinearGradient(0, ceilingScreenY, 0, ceilingScreenY + 6);
        barGrad.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
        barGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = barGrad;
        ctx.fillRect(0, Math.max(0, ceilingScreenY), this.width, 6);
      }

      // Subtle 50% viewport boundary guide line
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(0, this.maxVisibleGridHeight);
      ctx.lineTo(this.width, this.maxVisibleGridHeight);
      ctx.stroke();
      ctx.restore();

      // Trajectory guide (when ready to fire)
      if (!this.activeShot && this.state === 'playing' && this.bubblesLeft > 0) {
        this.renderTrajectory();
      }

      // Honeycomb gummy grid (only render rows inside visible viewport)
      for (let r = 0; r < this.grid.length; r++) {
        const row = this.grid[r];
        const screenY = this.R + r * this.rowStep - this.cameraY;
        if (screenY + this.R < -4 || screenY - this.R > this.height + 4) continue;
        for (let c = 0; c < row.length; c++) {
          const color = row[c];
          if (color === -1) continue;
          const pos = this.cellToScreenPos(r, c);
          this.drawGummy(color, pos.x, pos.y);
        }
      }

      // Falling unanchored gummies
      for (const fg of this.fallingGummies) {
        this.drawGummy(fg.color, fg.x, fg.y);
      }

      // Active launched bubble (semitransparent until it sticks and becomes a gummy)
      if (this.activeShot) {
        this.drawBubble(this.activeShot.color, this.activeShot.x, this.activeShot.y);
      }

      // Shockwaves
      for (const sw of this.shockwaves) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = Math.max(0, sw.alpha);
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      // Pop particles
      for (const p of this.popParticles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      }

      // Floating text notifications
      for (const ft of this.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 1.4));
        ctx.font = '800 16px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(14, 11, 31, 0.85)';
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      // Bubble launcher (cannon) & next-bubble preview
      this.renderLauncher();
    }

    renderTrajectory() {
      const ctx = this.ctx;
      const pts = this.computeTrajectory();
      if (pts.length < 2) return;

      const c = GUMMY_COLORS[this.currentColor];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.strokeStyle = c.light;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.setLineDash([7, 8]);
      ctx.stroke();

      // Target impact dot
      const end = pts[pts.length - 1];
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(end.x, end.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = c.light;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.restore();
    }

    renderLauncher() {
      const ctx = this.ctx;
      const lx = this.launcherX;
      const ly = this.launcherY;
      const baseR = Math.max(26, this.R * 1.55);

      // Rotating barrel
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(this.aimAngle + Math.PI / 2);
      const recoilOffset = this.launcherRecoil * 6;
      const barrelW = this.R * 1.15;
      const barrelH = this.R * 2.15;

      const barrelGrad = ctx.createLinearGradient(-barrelW / 2, 0, barrelW / 2, 0);
      barrelGrad.addColorStop(0, '#3b3266');
      barrelGrad.addColorStop(0.5, '#6859a8');
      barrelGrad.addColorStop(1, '#2b244d');

      ctx.fillStyle = barrelGrad;
      ctx.beginPath();
      ctx.roundRect(-barrelW / 2, -barrelH + recoilOffset, barrelW, barrelH, [8, 8, 2, 2]);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Launcher circular base
      ctx.save();
      const baseGrad = ctx.createRadialGradient(lx - baseR * 0.25, ly - baseR * 0.25, 4, lx, ly, baseR);
      baseGrad.addColorStop(0, '#4c4080');
      baseGrad.addColorStop(1, '#1e183a');
      ctx.beginPath();
      ctx.arc(lx, ly, baseR, 0, Math.PI * 2);
      ctx.fillStyle = baseGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Currently loaded bubble in firing position
      if (!this.activeShot && this.bubblesLeft > 0 && this.state === 'playing') {
        const offset = this.R * 1.25 - this.launcherRecoil * 5;
        const bx = lx + Math.cos(this.aimAngle) * offset;
        const by = ly + Math.sin(this.aimAngle) * offset;
        this.drawBubble(this.currentColor, bx, by, 1.0);
      }

      // Next bubble preview inside the launcher base
      if (this.bubblesLeft > 1 || (this.activeShot && this.bubblesLeft >= 1)) {
        // Subtle recessed socket
        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly + baseR * 0.12, this.R * 0.66, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(10, 7, 24, 0.65)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        this.drawBubble(this.nextColor, lx, ly + baseR * 0.12, 0.6);

        // Tiny "NEXT" label beneath base
        ctx.save();
        ctx.font = '700 9px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillStyle = 'rgba(183, 178, 214, 0.8)';
        ctx.textAlign = 'center';
        ctx.fillText('NEXT', lx, ly + baseR + 13);
        ctx.restore();
      }
    }

    loop(now) {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;

      this.update(dt);
      this.render();

      requestAnimationFrame((t) => this.loop(t));
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.__gummyPop = new GummyPopGame();
  });
})();
