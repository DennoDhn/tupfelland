// Mal-Engine der Kreativwerkstatt: Pinsel, Fülleimer, Stempel, Radierer, Rückgängig/Wiederholen.
// Gezeichnet wird direkt im pointermove (geringste Verzögerung), mit gebündelten Zwischenpunkten
// (getCoalescedEvents) wo verfügbar. Mehrere Finger malen gleichzeitig.
// Speicher: Rückgängig merkt sich nur das veränderte Rechteck vor und nach jedem Strich.

const TAU = Math.PI * 2;
const UNDO_BYTES = 48 * 1024 * 1024;

export const BRUSHES = {
  finger: { label: 'Fingerfarbe', size: 1.15 },
  wachs: { label: 'Wachsmalstift', size: 0.9 },
  stift: { label: 'Buntstift', size: 0.38 },
  aquarell: { label: 'Wasserfarbe', size: 1.4 },
  regenbogen: { label: 'Regenbogenpinsel', size: 1.0 },
  glitzer: { label: 'Glitzerstab', size: 1.0 },
  stempel: { label: 'Stempel', size: 1.0 },
  eimer: { label: 'Farbeimer', size: 1.0 },
  radierer: { label: 'Radiergummi', size: 1.5 },
};

function hexRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Glitzer: Farbe etwas heller (wie Glitzerkleber). */
function soften(h) {
  const [r, g, b] = hexRgb(h);
  const m = v => Math.round(v + (255 - v) * 0.25);
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}

/** Körnung für Wachsmalstift/Buntstift: Farbe mit kleinen Lücken (Papierstruktur scheint durch). */
const grainCache = new Map();
function grain(ctx, color, fine) {
  const key = color + (fine ? 'f' : 'w');
  if (grainCache.has(key)) return grainCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = color;
  g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'destination-out';
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = fine ? 500 : 900;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = (fine ? 0.15 : 0.25) + rnd() * (fine ? 0.45 : 0.6);
    const r = fine ? 0.6 + rnd() * 1.1 : 0.8 + rnd() * 1.8;
    g.beginPath(); g.arc(rnd() * 128, rnd() * 128, r, 0, TAU); g.fill();
  }
  // feine Querstreifen wie bei echtem Wachs auf Papier
  g.globalAlpha = fine ? 0.12 : 0.18;
  for (let y = 0; y < 128; y += 3) g.fillRect(0, y + rnd(), 128, 0.8);
  const pat = ctx.createPattern(c, 'repeat');
  grainCache.set(key, pat);
  return pat;
}

export class Painter {
  /**
   * paint: Haupt-Canvas (Farbe), wet: Canvas darüber für Wasserfarbe (CSS-Deckkraft < 1),
   * cssSize: Kantenlänge in CSS-Pixeln (Papier ist quadratisch).
   */
  constructor(paint, wet, cssSize, dpr) {
    this.c = paint; this.wet = wet;
    this.ctx = paint.getContext('2d', { willReadFrequently: false });
    this.wctx = wet.getContext('2d');
    this.size = cssSize; this.dpr = dpr;
    for (const x of [this.ctx, this.wctx]) { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineCap = 'round'; x.lineJoin = 'round'; }
    this.brush = 'finger';
    this.color = '#E8574A';
    this.sizeStep = 1;           // 0 klein, 1 mittel, 2 groß
    this.ptrs = new Map();
    this.undo = []; this.redo = [];
    this.before = document.createElement('canvas');
    this.before.width = paint.width; this.before.height = paint.height;
    this.dirty = null;           // Rechteck des laufenden Strichs (CSS-Pixel)
    this.stamp = null;           // { img, w } für den Stempel
    this.barrier = null;         // Uint8Array der Linien eines Ausmalbilds (Maskenauflösung)
    this.maskN = Math.min(640, Math.round(cssSize * 1.2));
    this.onChange = () => {};
    this.onStroke = () => {};    // für Klang/Partikel: (kind, x, y, dist)
    this.hue = 0;
  }

  width() {
    const base = this.size * [0.022, 0.04, 0.07][this.sizeStep];
    return base * (BRUSHES[this.brush]?.size || 1);
  }

  /* ---------------------------------------------------------------- Strich */

  begin(id, x, y, pressure = 0.5, pen = false) {
    if (this.brush === 'eimer') return;
    if (!this.ptrs.size) this.snapshot();
    const p = { x, y, lx: x, ly: y, mx: x, my: y, dist: 0, pr: pen ? pressure : 0.5, pen };
    this.ptrs.set(id, p);
    if (this.brush === 'stempel') { this.placeStamp(x, y); p.lastStamp = 0; return; }
    this.dab(p, x, y);
  }

  move(id, x, y, pressure) {
    const p = this.ptrs.get(id);
    if (!p) return;
    if (p.pen && pressure) p.pr = p.pr * 0.6 + pressure * 0.4;
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < 0.6) return;
    p.dist += d;
    if (this.brush === 'stempel') {
      // Stempelspur: beim Ziehen alle paar Zentimeter ein neuer Abdruck
      if (p.dist - p.lastStamp > this.stampGap()) { this.placeStamp(x, y); p.lastStamp = p.dist; }
      p.x = x; p.y = y;
      return;
    }
    // Glättung: Kurve durch die Mittelpunkte
    const mx = (p.x + x) / 2, my = (p.y + y) / 2;
    this.segment(p, p.mx, p.my, p.x, p.y, mx, my, d);
    p.mx = mx; p.my = my; p.x = x; p.y = y;
  }

  end(id) {
    const p = this.ptrs.get(id);
    if (!p) return;
    if (this.brush !== 'stempel' && this.brush !== 'eimer') this.segment(p, p.mx, p.my, p.x, p.y, p.x, p.y, 0);
    this.ptrs.delete(id);
    if (!this.ptrs.size) this.commit();
  }

  cancelAll() { for (const id of [...this.ptrs.keys()]) this.end(id); }

  grow(x, y, r) {
    const d = this.dirty || (this.dirty = { x0: x, y0: y, x1: x, y1: y });
    d.x0 = Math.min(d.x0, x - r); d.y0 = Math.min(d.y0, y - r);
    d.x1 = Math.max(d.x1, x + r); d.y1 = Math.max(d.y1, y + r);
  }

  dab(p, x, y) {
    const w = this.width() * (p.pen ? 0.4 + p.pr * 1.2 : 1);
    this.segment(p, x, y, x, y, x + 0.01, y, 0, w);
  }

  segment(p, x0, y0, cx, cy, x1, y1, d, wOverride) {
    const b = this.brush;
    let w = wOverride || this.width() * (p.pen ? 0.4 + p.pr * 1.2 : 1);
    const ctx = b === 'aquarell' ? this.wctx : this.ctx;
    this.grow(cx, cy, w); this.grow(x1, y1, w);
    ctx.save();
    ctx.lineWidth = w;
    ctx.globalCompositeOperation = b === 'radierer' ? 'destination-out' : 'source-over';
    switch (b) {
      case 'radierer': ctx.strokeStyle = '#000'; break;
      case 'wachs': ctx.strokeStyle = grain(ctx, this.color, false); break;
      case 'stift': ctx.strokeStyle = grain(ctx, this.color, true); break;
      case 'regenbogen':
        this.hue = (this.hue + d * 0.45) % 360;
        ctx.strokeStyle = `hsl(${this.hue.toFixed(0)} 82% 63%)`;
        break;
      case 'glitzer': ctx.strokeStyle = soften(this.color); ctx.lineWidth = w * 0.7; break;
      default: ctx.strokeStyle = this.color;
    }
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.restore();
    if (b === 'glitzer') this.sparkles(x0, y0, x1, y1, w);
    this.onStroke(b, x1, y1, d);
  }

  sparkles(x0, y0, x1, y1, w) {
    const ctx = this.ctx;
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7));
    for (let i = 0; i < n; i++) {
      if (Math.random() > 0.55) continue;
      const t = Math.random();
      const x = x0 + (x1 - x0) * t + (Math.random() - 0.5) * w * 1.3;
      const y = y0 + (y1 - y0) * t + (Math.random() - 0.5) * w * 1.3;
      const r = 1.5 + Math.random() * w * 0.16;
      ctx.save();
      ctx.fillStyle = ['#FFFFFF', '#FFF3B0', '#FFE27A', '#FFFFFF'][(Math.random() * 4) | 0];
      ctx.globalAlpha = 0.75 + Math.random() * 0.25;
      ctx.translate(x, y);
      ctx.rotate(Math.random() * TAU);
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rr = k % 2 ? r * 0.28 : r;
        const a = (k / 8) * TAU;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  stampGap() { return this.width() * 2.6 + 30; }

  placeStamp(x, y) {
    if (!this.stamp?.img) return;
    const s = this.width() * 2.6 + 34;
    const a = (Math.random() - 0.5) * 0.5;
    this.grow(x, y, s);
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.drawImage(this.stamp.img, -s / 2, -s / 2, s, s);
    ctx.restore();
    this.onStroke('stempel', x, y, 0);
  }

  /** Wasserfarbe: Ebene mit allen Strichen eines Zugs halbtransparent auftragen. */
  commit() {
    if (this.brush === 'aquarell' || this.wetDirty) {
      this.ctx.save();
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.globalAlpha = 0.5;
      this.ctx.drawImage(this.wet, 0, 0);
      this.ctx.restore();
      this.wctx.save(); this.wctx.setTransform(1, 0, 0, 1, 0, 0);
      this.wctx.clearRect(0, 0, this.wet.width, this.wet.height);
      this.wctx.restore();
    }
    this.record();
  }

  /* ---------------------------------------------------------------- Rückgängig */

  snapshot() {
    const b = this.before.getContext('2d');
    b.clearRect(0, 0, this.before.width, this.before.height);
    b.drawImage(this.c, 0, 0);
    this.dirty = null;
  }

  record(full = false) {
    const W = this.c.width, H = this.c.height, k = this.dpr;
    let x0 = 0, y0 = 0, x1 = W, y1 = H;
    if (!full) {
      if (!this.dirty) return;
      const d = this.dirty;
      x0 = Math.max(0, Math.floor(d.x0 * k) - 2); y0 = Math.max(0, Math.floor(d.y0 * k) - 2);
      x1 = Math.min(W, Math.ceil(d.x1 * k) + 2); y1 = Math.min(H, Math.ceil(d.y1 * k) + 2);
    }
    const w = x1 - x0, h = y1 - y0;
    this.dirty = null;
    if (w <= 0 || h <= 0) return;
    const before = this.before.getContext('2d').getImageData(x0, y0, w, h);
    const after = this.ctx.getImageData(x0, y0, w, h);
    this.undo.push({ x: x0, y: y0, before, after, bytes: w * h * 8 });
    this.redo = [];
    let total = this.undo.reduce((s, u) => s + u.bytes, 0);
    while (total > UNDO_BYTES && this.undo.length > 1) total -= this.undo.shift().bytes;
    this.onChange();
  }

  canUndo() { return this.undo.length > 0; }
  canRedo() { return this.redo.length > 0; }

  doUndo() {
    const u = this.undo.pop();
    if (!u) return false;
    this.ctx.putImageData(u.before, u.x, u.y);
    this.redo.push(u);
    this.onChange();
    return true;
  }

  doRedo() {
    const u = this.redo.pop();
    if (!u) return false;
    this.ctx.putImageData(u.after, u.x, u.y);
    this.undo.push(u);
    this.onChange();
    return true;
  }

  /** Ganzes Blatt ersetzen (Laden, Leeren) – als ein Rückgängig-Schritt, wenn gewünscht. */
  replace(drawFn, undoable = true) {
    if (undoable) this.snapshot();
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.c.width, this.c.height);
    this.ctx.restore();
    drawFn?.(this.ctx);
    if (undoable) this.record(true);
    else { this.undo = []; this.redo = []; this.onChange(); }
  }

  /* ---------------------------------------------------------------- Fülleimer */

  /** Linienmaske eines Ausmalbilds setzen (Canvas in beliebiger Größe; deckende Pixel = Grenze). */
  setBarrier(lineCanvas) {
    if (!lineCanvas) { this.barrier = null; return; }
    const N = this.maskN;
    const t = document.createElement('canvas');
    t.width = t.height = N;
    const g = t.getContext('2d');
    g.drawImage(lineCanvas, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data;
    const m = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) m[i] = d[i * 4 + 3] > 70 ? 1 : 0;
    this.barrier = m;
  }

  /**
   * Füllt die zusammenhängende Fläche um (x, y) mit der aktuellen Farbe.
   * Grenzen: Linien des Ausmalbilds und bereits gemalte andere Farben.
   * Liefert die Füllung als Canvas (für die Wellen-Animation) oder null.
   */
  fillAt(x, y, bgRgb = [255, 255, 255]) {
    const N = this.maskN;
    const sx = Math.floor((x / this.size) * N), sy = Math.floor((y / this.size) * N);
    if (sx < 0 || sy < 0 || sx >= N || sy >= N) return null;
    const t = document.createElement('canvas');
    t.width = t.height = N;
    const g = t.getContext('2d', { willReadFrequently: true });
    g.drawImage(this.c, 0, 0, N, N);
    const px = g.getImageData(0, 0, N, N).data;
    const bar = this.barrier;
    // Farbe eines Pixels über dem Hintergrund
    const col = i => {
      const a = px[i * 4 + 3] / 255;
      return [px[i * 4] * a + bgRgb[0] * (1 - a), px[i * 4 + 1] * a + bgRgb[1] * (1 - a), px[i * 4 + 2] * a + bgRgb[2] * (1 - a)];
    };
    const s0 = sy * N + sx;
    if (bar && bar[s0]) return null;
    const seed = col(s0);
    const tol = 60 * 60 * 3;
    const ok = i => {
      if (bar && bar[i]) return false;
      const c = col(i);
      const dr = c[0] - seed[0], dg = c[1] - seed[1], db = c[2] - seed[2];
      return dr * dr + dg * dg + db * db < tol;
    };
    const fill = new Uint8Array(N * N);
    const stack = [s0];
    let count = 0;
    while (stack.length) {
      let i = stack.pop();
      const yy = (i / N) | 0;
      let xx = i - yy * N;
      while (xx > 0 && !fill[i - 1] && ok(i - 1)) { i--; xx--; }
      let up = false, dn = false;
      while (xx < N && !fill[i] && ok(i)) {
        fill[i] = 1; count++;
        if (yy > 0) { const u = i - N; if (!fill[u] && ok(u)) { if (!up) { stack.push(u); up = true; } } else up = false; }
        if (yy < N - 1) { const v = i + N; if (!fill[v] && ok(v)) { if (!dn) { stack.push(v); dn = true; } } else dn = false; }
        i++; xx++;
      }
    }
    if (count < 4) return null;
    // Füllung als Bild, um ein paar Pixel geweitet (damit unter den Linien keine Lücke bleibt)
    const out = document.createElement('canvas');
    out.width = out.height = N;
    const og = out.getContext('2d');
    const img = og.createImageData(N, N);
    const [r, gg, b] = hexRgb(this.color);
    for (let i = 0; i < N * N; i++) if (fill[i]) { img.data[i * 4] = r; img.data[i * 4 + 1] = gg; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255; }
    og.putImageData(img, 0, 0);
    const grown = document.createElement('canvas');
    grown.width = grown.height = N;
    const gg2 = grown.getContext('2d');
    const rad = bar ? 2 : 1;
    for (let dx = -rad; dx <= rad; dx++) for (let dy = -rad; dy <= rad; dy++) gg2.drawImage(out, dx, dy);
    return grown;
  }

  /** Füllung mit einer weichen Welle vom Finger aus auftragen. */
  animateFill(fillCanvas, x, y, done) {
    this.snapshot();
    const ctx = this.ctx, S = this.size;
    const t0 = performance.now(), dur = 480;
    const maxR = Math.hypot(Math.max(x, S - x), Math.max(y, S - y));
    const step = t => {
      const k = Math.min(1, (t - t0) / dur);
      const r = maxR * (1 - Math.pow(1 - k, 3));
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, TAU); ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(fillCanvas, 0, 0, S, S);
      ctx.restore();
      if (k < 1) requestAnimationFrame(step);
      else { this.record(true); done?.(); }
    };
    requestAnimationFrame(step);
  }
}
