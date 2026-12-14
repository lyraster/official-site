/**
 * Lyraster Hero · Frameless Optical Astrolabe & Resonant Lyre Strings
 * Pure 2D Canvas optical instrument adapting natively to Light & Dark themes.
 * Echoes the Open A1 diamond mark (◆) and the 3D observatory's armillary & lyric waves.
 */

const STRINGS_META = [
  { code: '01', name: 'LYRIC', ratio: 1.00, offset: -0.32 },
  { code: '02', name: 'LYRA',  ratio: 1.15, offset: -0.16 },
  { code: '03', name: 'VEGA',  ratio: 1.32, offset:  0.00 },
  { code: '04', name: 'ASTER', ratio: 1.50, offset:  0.16 },
  { code: '05', name: 'SHION', ratio: 1.72, offset:  0.32 },
];

// Normalized positions for the real Lyra constellation asterism (upper-right quadrant)
const LYRA_STARS = [
  { x: 0.24, y: -0.34, r: 2.8, label: 'α Lyr · Vega', main: true },
  { x: 0.34, y: -0.25, r: 1.5 },
  { x: 0.40, y: -0.30, r: 1.4 },
  { x: 0.36, y: -0.14, r: 1.7 },
  { x: 0.45, y: -0.19, r: 1.6 },
];
const LYRA_EDGES = [
  [0, 1],
  [1, 2],
  [2, 4],
  [4, 3],
  [3, 1],
];

function getPalette(isDark) {
  if (isDark) {
    return {
      ink: [212, 200, 250],       // luminous silver-lilac
      inkMuted: [158, 148, 186],  // slate violet
      brass: [226, 178, 120],     // pale champagne gold
      coreFill: [232, 224, 255],  // bright diamond fill
      coreRim: [226, 178, 120],   // warm gold highlight
      text: 'rgba(212, 200, 250, 0.52)',
      textActive: 'rgba(232, 194, 146, 0.92)',
      halo: 'rgba(182, 158, 248, 0.085)',
    };
  }
  return {
    ink: [75, 52, 142],           // Open A1 brand plum (#4b348e)
    inkMuted: [56, 46, 82],       // deep editorial slate
    brass: [176, 118, 56],        // antique brass (#b07638)
    coreFill: [75, 52, 142],      // crisp plum diamond
    coreRim: [176, 118, 56],      // brass highlight
    text: 'rgba(56, 46, 82, 0.56)',
    textActive: 'rgba(75, 52, 142, 0.95)',
    halo: 'rgba(110, 78, 194, 0.055)',
  };
}

function rgba(rgb, a) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a.toFixed(4)})`;
}

export function initHeroAstrolabe(canvas, { onHoverString } = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 460;
  let height = 460;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Interactive pointer state (normalized -1..1 relative to center)
  let ptrX = 0;
  let ptrY = 0;
  let tgtPtrX = 0;
  let tgtPtrY = 0;
  let lastLocalY = null;
  let pointerInside = false;

  // 5 harmonic lyre strings
  const strings = STRINGS_META.map((meta, idx) => ({
    ...meta,
    idx,
    energy: idx === 2 ? 0.35 : 0.0,
    phase: idx * 1.1,
    activeGlow: 0,
  }));

  // Expanding acoustic resonance ripples
  const ripples = [];
  function spawnRipple(useBrass = false, strength = 0.65) {
    if (ripples.length > 6) ripples.shift();
    ripples.push({ progress: 0, useBrass, strength });
  }

  let coreEnergy = 0.25;
  let activeStringIdx = -1;

  function pluckString(idx, impulse = 0.85) {
    const s = strings[idx];
    if (!s) return;
    s.energy = Math.min(1.0, Math.max(s.energy, impulse));
    s.activeGlow = 1.0;
    coreEnergy = Math.min(1.0, coreEnergy + impulse * 0.45);
    activeStringIdx = idx;
    spawnRipple(idx === 0 || idx === 2, 0.48 + impulse * 0.22);
    if (typeof onHoverString === 'function') onHoverString(idx);
  }

  function strumAll() {
    strings.forEach((_, idx) => {
      setTimeout(() => pluckString(idx, 0.78), idx * 72);
    });
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(260, rect.width || 460);
    height = Math.max(260, rect.height || 460);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  // Tilt angle of the 5 lyre strings (-14 deg)
  const STRING_TILT = -0.245;
  const cosT = Math.cos(-STRING_TILT);
  const sinT = Math.sin(-STRING_TILT);

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    const R = Math.min(rect.width, rect.height) * 0.43;
    const dx = e.clientX - rect.left - cx;
    const dy = e.clientY - rect.top - cy;
    pointerInside = true;
    tgtPtrX = Math.max(-1, Math.min(1, dx / (R * 1.15)));
    tgtPtrY = Math.max(-1, Math.min(1, dy / (R * 1.15)));

    // Project cursor into the tilted lyre-string frame to detect string crossing
    const localX = dx * cosT - dy * sinT;
    const localY = dx * sinT + dy * cosT;
    if (Math.abs(localX) <= R * 0.92 && lastLocalY !== null) {
      for (let i = 0; i < strings.length; i++) {
        const sy = strings[i].offset * R * 1.12;
        if ((lastLocalY - sy) * (localY - sy) <= 0 && Math.abs(localY - lastLocalY) > 0.5) {
          const vel = Math.min(1.0, 0.42 + Math.abs(localY - lastLocalY) * 0.04);
          pluckString(i, vel);
        }
      }
    }
    lastLocalY = localY;
  });

  canvas.addEventListener('pointerleave', () => {
    pointerInside = false;
    lastLocalY = null;
    tgtPtrX = 0;
    tgtPtrY = 0;
  });

  canvas.addEventListener('click', () => {
    strumAll();
  });

  let isVisible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => { isVisible = entries[0].isIntersecting; },
      { threshold: 0.02 }
    ).observe(canvas);
  }

  let lastTs = performance.now();
  let elapsed = 0;
  let nextAmbientPluck = 3.8;

  function drawFrame(now) {
    requestAnimationFrame(drawFrame);
    if (!isVisible) {
      lastTs = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    if (!reducedMotion) elapsed += dt;

    // Gentle ambient breathing pulse when idle so the instrument stays calmly alive
    if (!reducedMotion && !pointerInside && elapsed >= nextAmbientPluck) {
      const idx = Math.floor((elapsed * 0.5) % strings.length);
      strings[idx].energy = Math.max(strings[idx].energy, 0.36);
      strings[idx].activeGlow = Math.max(strings[idx].activeGlow, 0.55);
      coreEnergy = Math.max(coreEnergy, 0.34);
      spawnRipple(idx === 2, 0.32);
      nextAmbientPluck = elapsed + 5.2;
    }

    // Smooth pointer parallax & decay
    const damp = 1 - Math.exp(-6.0 * dt);
    ptrX += (tgtPtrX - ptrX) * damp;
    ptrY += (tgtPtrY - ptrY) * damp;
    coreEnergy *= Math.exp(-1.8 * dt);

    for (const s of strings) {
      s.energy *= Math.exp(-1.45 * dt);
      s.activeGlow *= Math.exp(-1.7 * dt);
      if (!reducedMotion) s.phase += dt * (8.5 * s.ratio);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].progress += dt * 0.44;
      if (ripples[i].progress >= 1.0) ripples.splice(i, 1);
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const pal = getPalette(isDark);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const R = Math.min(width, height) * 0.425;

    // 0. Whisper-quiet optical center aura (no hard box, melts into page)
    const aura = ctx.createRadialGradient(cx, cy, R * 0.04, cx, cy, R * 0.92);
    aura.addColorStop(0, pal.halo);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.92, 0, Math.PI * 2);
    ctx.fill();

    // 1. Outer Celestial Coordinate Dial + Degree Graduations
    ctx.save();
    ctx.translate(cx + ptrX * 2.5, cy + ptrY * 2.5);

    // Subtle outer hairline circle
    ctx.strokeStyle = rgba(pal.inkMuted, isDark ? 0.22 : 0.16);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.stroke();

    // Inner auxiliary meridian circle
    ctx.strokeStyle = rgba(pal.inkMuted, isDark ? 0.13 : 0.10);
    ctx.lineWidth = 0.7;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating 72 degree ticks (every 5°)
    const dialAngle = elapsed * 0.018;
    for (let i = 0; i < 72; i++) {
      const a = dialAngle + (i / 72) * Math.PI * 2;
      const isCardinal = i % 18 === 0;
      const isMajor = i % 6 === 0;
      const inner = R - (isCardinal ? 10 : isMajor ? 6.5 : 3.2);
      const outer = R + (isCardinal ? 2 : 0);

      ctx.strokeStyle = isCardinal
        ? rgba(pal.brass, isDark ? 0.72 : 0.68)
        : isMajor
          ? rgba(pal.ink, isDark ? 0.40 : 0.32)
          : rgba(pal.inkMuted, isDark ? 0.20 : 0.14);
      ctx.lineWidth = isCardinal ? 1.15 : 0.75;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    }

    // Subtle cardinal astronomical markers (00h / 06h / 12h / 18h)
    ctx.font = '500 9px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = pal.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cardinals = [
      { a: -Math.PI / 2, txt: '00°' },
      { a: 0, txt: '90°' },
      { a: Math.PI / 2, txt: '180°' },
      { a: Math.PI, txt: '270°' },
    ];
    for (const c of cardinals) {
      const tx = Math.cos(c.a) * (R + 14);
      const ty = Math.sin(c.a) * (R + 14);
      ctx.fillText(c.txt, tx, ty);
    }

    // Subtle crosshair ticks at cardinal axes
    ctx.strokeStyle = rgba(pal.inkMuted, isDark ? 0.14 : 0.11);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-R * 0.22, 0);
    ctx.lineTo(-R * 0.08, 0);
    ctx.moveTo(R * 0.08, 0);
    ctx.lineTo(R * 0.22, 0);
    ctx.moveTo(0, -R * 0.22);
    ctx.lineTo(0, -R * 0.08);
    ctx.moveTo(0, R * 0.08);
    ctx.lineTo(0, R * 0.22);
    ctx.stroke();
    ctx.restore();

    // 2. Three Counter-Precessing Elliptical Armillary Rings
    const armillaries = [
      { rx: R * 0.88, ry: R * 0.34, rot: -0.44 + elapsed * 0.045, col: pal.ink, alpha: isDark ? 0.34 : 0.26, bead: 0.42 },
      { rx: R * 0.68, ry: R * 0.26, rot: 0.62 - elapsed * 0.065, col: pal.brass, alpha: isDark ? 0.42 : 0.38, bead: 2.65 },
      { rx: R * 0.50, ry: R * 0.45, rot: 0.12 + elapsed * 0.032, col: pal.inkMuted, alpha: isDark ? 0.22 : 0.16, bead: -1.3 },
    ];

    armillaries.forEach((ring, i) => {
      const pMul = (i + 1) * 3.0;
      ctx.save();
      ctx.translate(cx + ptrX * pMul, cy + ptrY * pMul);
      ctx.rotate(ring.rot);

      ctx.strokeStyle = rgba(ring.col, ring.alpha);
      ctx.lineWidth = i === 1 ? 0.95 : 0.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny orbital star bead travelling smoothly along the armillary track
      const ba = ring.bead + elapsed * (i === 1 ? -0.32 : 0.24);
      const bx = Math.cos(ba) * ring.rx;
      const by = Math.sin(ba) * ring.ry;
      ctx.fillStyle = rgba(ring.col, isDark ? 0.90 : 0.85);
      ctx.beginPath();
      ctx.arc(bx, by, i === 1 ? 2.2 : 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 3. Lyra Constellation Micro-Asterism (upper-right quadrant)
    ctx.save();
    ctx.translate(cx + ptrX * 5.0, cy + ptrY * 5.0);
    ctx.strokeStyle = rgba(pal.ink, isDark ? 0.24 : 0.19);
    ctx.lineWidth = 0.75;
    ctx.setLineDash([2, 3.5]);
    ctx.beginPath();
    for (const [a, b] of LYRA_EDGES) {
      ctx.moveTo(LYRA_STARS[a].x * R * 2, LYRA_STARS[a].y * R * 2);
      ctx.lineTo(LYRA_STARS[b].x * R * 2, LYRA_STARS[b].y * R * 2);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    for (const st of LYRA_STARS) {
      const sx = st.x * R * 2;
      const sy = st.y * R * 2;
      if (st.main) {
        // Razor-thin 4-point optical diffraction cross for Vega (α Lyr)
        const arm = 8.5 + Math.sin(elapsed * 2.1) * 1.1;
        ctx.strokeStyle = rgba(pal.brass, isDark ? 0.85 : 0.78);
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy);
        ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm);
        ctx.lineTo(sx, sy + arm);
        ctx.stroke();

        ctx.fillStyle = rgba(pal.coreFill, 0.96);
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '500 9px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = pal.textActive;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.label, sx + 12, sy - 6);
      } else {
        ctx.fillStyle = rgba(pal.ink, isDark ? 0.65 : 0.52);
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 4. Five Interactive Harmonic Lyre Strings (Pluckable Standing Waves)
    ctx.save();
    ctx.translate(cx + ptrX * 6.5, cy + ptrY * 6.5);
    ctx.rotate(STRING_TILT);

    for (let i = 0; i < strings.length; i++) {
      const s = strings[i];
      const sy = s.offset * R * 1.12;
      // Chord half-length clipped cleanly to the inner celestial ring (r = R * 0.90)
      const chordHalf = Math.sqrt(Math.max(100, (R * 0.90) ** 2 - sy * sy));

      const isBrassString = i === 2;
      const baseCol = isBrassString ? pal.brass : pal.ink;
      const alpha = (isDark ? 0.24 : 0.19) + s.activeGlow * (isDark ? 0.62 : 0.56);

      ctx.strokeStyle = rgba(baseCol, alpha);
      ctx.lineWidth = 0.85 + s.activeGlow * 0.7;
      ctx.beginPath();

      const steps = 64;
      const waveAmp = (s.energy * 11.5) + (reducedMotion ? 0 : Math.sin(elapsed * 1.3 + i) * 0.7);
      const osc = Math.sin(s.phase);
      for (let k = 0; k <= steps; k++) {
        const t = k / steps; // 0..1
        const x = -chordHalf + t * chordHalf * 2;
        // Fundamental + subtle 2nd harmonic standing wave pinned at both endpoints
        const env = Math.sin(t * Math.PI);
        const yOff =
          env * waveAmp * osc +
          env * Math.sin(t * Math.PI * 2) * (s.energy * 2.8) * Math.cos(s.phase * 1.6);
        if (k === 0) ctx.moveTo(x, sy + yOff);
        else ctx.lineTo(x, sy + yOff);
      }
      ctx.stroke();

      // Tiny anchor nodes at both string endpoints
      ctx.fillStyle = rgba(baseCol, (isDark ? 0.44 : 0.36) + s.activeGlow * 0.52);
      ctx.beginPath();
      ctx.arc(-chordHalf, sy, 1.6 + s.activeGlow * 1.2, 0, Math.PI * 2);
      ctx.arc(chordHalf, sy, 1.6 + s.activeGlow * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Reveal micro-label smoothly when string is resonating
      if (s.activeGlow > 0.08) {
        ctx.font = '500 8.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = rgba(baseCol, Math.min(0.95, s.activeGlow * 0.95));
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${s.code} · ${s.name}`, chordHalf - 6, sy - 4);
      }
    }
    ctx.restore();

    // 5. Expanding Gossamer Acoustic Resonance Ripples
    ctx.save();
    ctx.translate(cx + ptrX * 7.0, cy + ptrY * 7.0);
    for (const rp of ripples) {
      const easeOut = 1 - Math.pow(1 - rp.progress, 2.4);
      const rad = 16 + easeOut * (R * 0.98);
      const fade = Math.pow(1 - rp.progress, 1.55) * rp.strength;
      const col = rp.useBrass ? pal.brass : pal.ink;

      ctx.strokeStyle = rgba(col, fade * (isDark ? 0.65 : 0.48));
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary subtle overtone echo ring
      if (rad > 28) {
        ctx.strokeStyle = rgba(col, fade * (isDark ? 0.28 : 0.20));
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.88, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 6. Central Open A1 Double-Diamond Core (◆)
    ctx.save();
    ctx.translate(cx + ptrX * 9.5, cy + ptrY * 9.5);
    const breath = 1 + Math.sin(elapsed * 1.9) * 0.04 + coreEnergy * 0.14;
    const outerD = 19 * breath;
    const innerD = 8.2 * breath;

    // Outer hairline diamond frame
    ctx.strokeStyle = rgba(pal.ink, (isDark ? 0.56 : 0.44) + coreEnergy * 0.34);
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(0, -outerD * 1.18);
    ctx.lineTo(outerD * 0.92, 0);
    ctx.lineTo(0, outerD * 1.18);
    ctx.lineTo(-outerD * 0.92, 0);
    ctx.closePath();
    ctx.stroke();

    // Inner crisp filled diamond echoing the exact ◆ inside the Open A1 Logo
    ctx.fillStyle = rgba(pal.coreFill, (isDark ? 0.88 : 0.92));
    ctx.beginPath();
    ctx.moveTo(0, -innerD * 1.06);
    ctx.lineTo(innerD * 0.96, 0);
    ctx.lineTo(0, innerD * 1.06);
    ctx.lineTo(-innerD * 0.96, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle brass resonance rim around inner diamond when plucked
    if (coreEnergy > 0.05) {
      ctx.strokeStyle = rgba(pal.coreRim, coreEnergy * 0.85);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  requestAnimationFrame(drawFrame);

  return {
    pluckString,
    strumAll,
  };
}
