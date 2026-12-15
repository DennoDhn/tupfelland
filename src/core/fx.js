// Partikel und Lichteffekte auf einer Canvas-Ebene über der Szene.
// Sparsam dosiert: wenige, langsame Partikel; der „ruhige Modus“ reduziert weiter.
// Außerdem: der Tupfen-Übergang zwischen den Orten (Markenzeichen von Tupfelland).

const TAU = Math.PI * 2;
const DOT_COLORS = ['#F6B58E', '#F7D774', '#9CC5A1', '#8EC5E8', '#B9A6D9', '#F4A6B8', '#FFF6E6'];

const F = {
  cv: null, ctx: null, w: 0, h: 0, dpr: 1,
  parts: [], ambient: null, calm: false, raf: 0, last: 0,
  curtain: null, cctx: null,
};

export function initFx(canvas, curtain) {
  F.cv = canvas; F.ctx = canvas.getContext('2d');
  F.curtain = curtain; F.cctx = curtain.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
  F.last = performance.now();
  loop(F.last);
}

export function setCalm(c) { F.calm = !!c; }

function resize() {
  F.dpr = Math.min(2, window.devicePixelRatio || 1);
  F.w = window.innerWidth; F.h = window.innerHeight;
  for (const c of [F.cv, F.curtain]) {
    c.width = Math.round(F.w * F.dpr);
    c.height = Math.round(F.h * F.dpr);
  }
}

/* ------------------------------------------------------ Umgebungspartikel */

const AMBIENT = {
  snow: { n: 46, make: (r) => ({ x: r() * F.w, y: r() * F.h, s: 1.5 + r() * 3.5, vy: 14 + r() * 22, ph: r() * TAU, a: 0.55 + r() * 0.4 }) },
  petals: { n: 16, make: (r) => ({ x: r() * F.w, y: r() * F.h, s: 4 + r() * 4, vy: 16 + r() * 16, ph: r() * TAU, rot: r() * TAU, a: 0.75 }) },
  leaves: { n: 14, make: (r) => ({ x: r() * F.w, y: r() * F.h, s: 6 + r() * 5, vy: 22 + r() * 18, ph: r() * TAU, rot: r() * TAU, c: ['#E39150', '#F2B65A', '#D9704A', '#C9A04E'][Math.floor(r() * 4)], a: 0.9 }) },
  fireflies: { n: 18, make: (r) => ({ x: r() * F.w, y: F.h * (0.35 + r() * 0.6), s: 2 + r() * 2, ph: r() * TAU, sp: 0.4 + r() * 0.6, a: 1 }) },
  motes: { n: 12, make: (r) => ({ x: r() * F.w, y: r() * F.h, s: 1.5 + r() * 2.5, ph: r() * TAU, sp: 0.2 + r() * 0.3, a: 0.5 }) },
};

/** kind: snow | petals | leaves | fireflies | motes | null */
export function setAmbientFx(kinds) {
  const list = (Array.isArray(kinds) ? kinds : [kinds]).filter(Boolean);
  F.ambient = list.map(kind => {
    const def = AMBIENT[kind];
    const n = Math.round(def.n * (F.calm ? 0.35 : 1));
    return { kind, items: Array.from({ length: n }, () => def.make(Math.random)) };
  });
}

function drawAmbient(dt, t) {
  const c = F.ctx;
  for (const sys of F.ambient || []) {
    for (const p of sys.items) {
      switch (sys.kind) {
        case 'snow': {
          p.y += p.vy * dt; p.x += Math.sin(t * 0.0008 + p.ph) * 12 * dt;
          if (p.y > F.h + 10) { p.y = -10; p.x = Math.random() * F.w; }
          c.globalAlpha = p.a; c.fillStyle = '#fff';
          c.beginPath(); c.arc(p.x, p.y, p.s, 0, TAU); c.fill();
          break;
        }
        case 'petals': case 'leaves': {
          p.y += p.vy * dt; p.x += Math.sin(t * 0.0009 + p.ph) * 30 * dt + 8 * dt; p.rot += dt * 1.2;
          if (p.y > F.h + 20) { p.y = -20; p.x = Math.random() * F.w; }
          c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = p.a;
          c.fillStyle = sys.kind === 'petals' ? '#F8C3CF' : p.c;
          c.beginPath(); c.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, TAU); c.fill();
          c.restore();
          break;
        }
        case 'fireflies': case 'motes': {
          p.ph += dt * p.sp;
          const x = p.x + Math.sin(p.ph * 1.3) * 30, y = p.y + Math.cos(p.ph) * 18;
          const glow = sys.kind === 'fireflies' ? 0.45 + 0.55 * Math.max(0, Math.sin(p.ph * 2.2)) : 0.35;
          c.globalAlpha = glow * p.a;
          if (sys.kind === 'fireflies') {
            const g = c.createRadialGradient(x, y, 0, x, y, p.s * 6);
            g.addColorStop(0, 'rgba(255,244,170,1)'); g.addColorStop(1, 'rgba(255,230,120,0)');
            c.fillStyle = g; c.beginPath(); c.arc(x, y, p.s * 6, 0, TAU); c.fill();
            c.fillStyle = '#FFFBE0';
          } else c.fillStyle = '#FFFFFF';
          c.beginPath(); c.arc(x, y, p.s, 0, TAU); c.fill();
          break;
        }
      }
    }
  }
  c.globalAlpha = 1;
}

/* --------------------------------------------------------- Effekt-Bursts */

function star(c, r) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const rr = i % 2 ? r * 0.42 : r;
    const a = i * Math.PI / 4 - Math.PI / 2;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
}

/** Funkeln an einer Bildschirmposition (CSS-Pixel). */
export function burst(x, y, { kind = 'sparkle', n = 14, colors, spread = 1 } = {}) {
  if (kind === 'star') { kind = 'sparkle'; colors = colors || ['#FFE27A', '#FFF3B0', '#FFFFFF', '#F7C46A']; }
  const count = Math.round(n * (F.calm ? 0.5 : 1));
  for (let i = 0; i < count; i++) {
    const a = Math.random() * TAU, sp = (80 + Math.random() * 220) * spread;
    F.parts.push({
      kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0, max: 0.7 + Math.random() * 0.6, s: kind === 'dots' ? 5 + Math.random() * 9 : 6 + Math.random() * 8,
      rot: Math.random() * TAU, c: (colors || (kind === 'sparkle' ? ['#FFF3B0', '#FFFFFF', '#FFD98A'] : DOT_COLORS))[i % (colors || DOT_COLORS).length],
    });
  }
}

/** Weicher Ring als Rückmeldung für jede Berührung. */
export function touchRing(x, y, color = 'rgba(255,255,255,.85)') {
  F.parts.push({ kind: 'ring', x, y, life: 0, max: 0.55, s: 0, c: color });
}

/** Regentropfen aus einer Wolke. */
export function rain(x, y, w = 120, n = 16, color = 'rgba(160,205,235,.9)') {
  for (let i = 0; i < n; i++) {
    F.parts.push({ kind: 'drop', x: x + (Math.random() - 0.5) * w, y: y + Math.random() * 10, vx: 0, vy: 260 + Math.random() * 120, life: -Math.random() * 0.8, max: 1.1, s: 3, c: color });
  }
}

function drawParts(dt) {
  const c = F.ctx;
  F.parts = F.parts.filter(p => p.life < p.max);
  for (const p of F.parts) {
    p.life += dt;
    if (p.life < 0) continue;
    const k = p.life / p.max;
    if (p.kind === 'ring') {
      c.globalAlpha = (1 - k) * 0.9;
      c.strokeStyle = p.c; c.lineWidth = 4 * (1 - k) + 1;
      c.beginPath(); c.arc(p.x, p.y, 14 + k * 46, 0, TAU); c.stroke();
      continue;
    }
    p.x += (p.vx || 0) * dt; p.y += p.vy * dt;
    if (p.kind === 'drop') {
      c.globalAlpha = 1 - k; c.fillStyle = p.c;
      c.beginPath(); c.ellipse(p.x, p.y, 2.4, 7, 0, 0, TAU); c.fill();
      continue;
    }
    p.vx *= 0.96; p.vy = p.vy * 0.96 + 260 * dt; p.rot += dt * 3;
    c.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    c.fillStyle = p.c;
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    const s = p.s * (1 - k * 0.5);
    if (p.kind === 'sparkle') star(c, s); else { c.beginPath(); c.arc(0, 0, s * 0.6, 0, TAU); }
    c.fill(); c.restore();
  }
  c.globalAlpha = 1;
}

/* ------------------------------------------------------------ Hauptloop */

function loop(t) {
  const dt = Math.min(0.05, (t - F.last) / 1000);
  F.last = t;
  const c = F.ctx;
  c.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
  c.clearRect(0, 0, F.w, F.h);
  if (!document.hidden) {
    drawAmbient(dt, t);
    drawParts(dt);
    drawCurtain(dt);
  }
  F.raf = requestAnimationFrame(loop);
}

/* ------------------------------------------------- Tupfen-Übergang */

const T = { active: false, phase: 0, t: 0, ox: 0, oy: 0, resolve: null, dots: null };

function makeDots() {
  const sp = Math.max(46, Math.min(F.w, F.h) / 12);
  const dots = [];
  let row = 0;
  for (let y = -sp; y < F.h + sp; y += sp * 0.87, row++) {
    for (let x = (row % 2) * sp / 2 - sp; x < F.w + sp; x += sp) {
      dots.push({ x, y, c: DOT_COLORS[(Math.random() * DOT_COLORS.length) | 0] });
    }
  }
  return { dots, sp };
}

function drawCurtain(dt) {
  const c = F.cctx;
  c.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
  if (!T.active) return;
  c.clearRect(0, 0, F.w, F.h);
  T.t += dt;
  const dur = 0.55, maxD = Math.hypot(F.w, F.h);
  const { dots, sp } = T.dots;
  const R = sp * 0.82;
  if (T.phase === 2) {
    for (const d of dots) { c.fillStyle = d.c; c.beginPath(); c.arc(d.x, d.y, R, 0, TAU); c.fill(); }
    return;
  }
  for (const d of dots) {
    const dist = Math.hypot(d.x - T.ox, d.y - T.oy) / maxD; // 0..1
    let k;
    if (T.phase === 0) k = (T.t / dur) * 1.6 - dist;           // wachsen vom Tipp-Punkt aus
    else k = 1 - ((T.t / dur) * 1.6 - (1 - dist));            // schrumpfen zum Rand hin
    k = Math.max(0, Math.min(1, k * 2.2));
    if (k <= 0) continue;
    const e = 1 - Math.pow(1 - k, 3);
    c.fillStyle = d.c;
    c.beginPath(); c.arc(d.x, d.y, R * e, 0, TAU); c.fill();
  }
  if (T.phase === 0 && T.t > dur * 1.05) {
    c.fillStyle = '#FFF6E6';
    for (const d of dots) { c.fillStyle = d.c; c.beginPath(); c.arc(d.x, d.y, R, 0, TAU); c.fill(); }
    const r = T.resolve; T.resolve = null; T.phase = 2; // warten
    if (r) r();
  } else if (T.phase === 1 && T.t > dur * 1.05) {
    T.active = false;
    c.clearRect(0, 0, F.w, F.h);
    F.curtain.style.pointerEvents = 'none';
  }
}

/** Deckt den Bildschirm mit Tupfen ab. */
export function cover(x = F.w / 2, y = F.h / 2) {
  if (F.calm) {
    // ruhiger Modus: einfache Blende
    F.curtain.style.pointerEvents = 'auto';
    return new Promise(res => {
      T.active = false;
      const c = F.cctx; let a = 0;
      const step = () => { a = Math.min(1, a + 0.12); c.clearRect(0, 0, F.w, F.h); c.globalAlpha = a; c.fillStyle = '#FFF6E6'; c.fillRect(0, 0, F.w, F.h); c.globalAlpha = 1; if (a < 1) requestAnimationFrame(step); else res(); };
      step();
    });
  }
  T.dots = makeDots();
  T.active = true; T.phase = 0; T.t = 0; T.ox = x; T.oy = y;
  F.curtain.style.pointerEvents = 'auto';
  return new Promise(res => { T.resolve = res; });
}

export function uncover() {
  if (F.calm) {
    const c = F.cctx; let a = 1;
    const step = () => { a = Math.max(0, a - 0.1); c.clearRect(0, 0, F.w, F.h); c.globalAlpha = a; c.fillStyle = '#FFF6E6'; c.fillRect(0, 0, F.w, F.h); c.globalAlpha = 1; if (a > 0) requestAnimationFrame(step); else F.curtain.style.pointerEvents = 'none'; };
    step();
    return;
  }
  T.active = true; T.phase = 1; T.t = 0;
  F.curtain.style.pointerEvents = 'none'; // Szene sofort bedienbar
}

export const viewport = () => ({ w: F.w, h: F.h });
