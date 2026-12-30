// Small isometric drawing kit: calm geometric buildings on a plain 2D canvas.
export function rng(text) { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const PAL = {
  coral: { top: '#ffc0a3', left: '#e07b78', right: '#8a4470', mist: '#3a3a72' }, teal: { top: '#b4ecdd', left: '#4fa9ad', right: '#24607f', mist: '#1d3f70' }, violet: { top: '#d9ccfa', left: '#8d78d2', right: '#4d3f93', mist: '#2a3474' },
  gold: { top: '#ffe2a8', left: '#dd9d57', right: '#8b5152', mist: '#3d3a68' }, rose: { top: '#ffcbdc', left: '#cf78a8', right: '#724285', mist: '#33376f' }, blue: { top: '#bfe0fb', left: '#6599d6', right: '#305399', mist: '#1c3a72' },
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const GLOW = '#ffe0a0';

export class Iso {
  constructor(c, ox, oy, u) { Object.assign(this, { c, ox, oy, u }); this.light = 1; }
  p(x, y, z) { return [this.ox + (x - y) * .866 * this.u, this.oy + ((x + y) * .5 - z) * this.u]; }
  poly(pts, fill) { const c = this.c; c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...this.p(...q))); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = fill; c.lineWidth = .7; c.stroke(); }
  shade(col, mist, z1, z0, y, fade) { if (!fade) return col; const g = this.c.createLinearGradient(0, this.p(0, 0, z1)[1] + y * this.u * .5, 0, this.p(0, 0, z0)[1] + y * this.u * .5); g.addColorStop(0, col); g.addColorStop(fade === 2 ? .55 : 1, mix(col, mist, fade === 2 ? .75 : .7)); if (fade === 2) g.addColorStop(1, mist + '00'); return g; }
  box(x, y, z, w, d, h, P, fade = 0) { const X = x + w, Y = y + d, Z = z + h, m = X + Y; const f = (col) => this.shade(col, P.mist, Z, z, m, fade); const old = this.c.strokeStyle;
    this.poly([[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]], f(P.left)); this.poly([[X, y, Z], [X, Y, Z], [X, Y, z], [X, y, z]], f(P.right)); this.poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], P.top); this.c.strokeStyle = old; }
  face(side, x, y, z, fn) { const c = this.c, u = this.u, [a, b] = this.p(x, y, z); c.save(); c.transform(.866 * u, (side === 'L' ? .5 : -.5) * u, 0, -u, a, b); fn(c); c.restore(); }
  arch(side, x, y, z, w, h, fill, frame) { this.face(side, x, y, z, (c) => { const go = (e) => { c.beginPath(); c.moveTo(-e, 0); c.lineTo(-e, h - w / 2); c.arc(w / 2, h - w / 2, w / 2 + e, Math.PI, 0, true); c.lineTo(w + e, 0); c.closePath(); }; if (frame) { go(.10); c.fillStyle = frame; c.fill(); } go(0); c.fillStyle = fill; c.fill(); }); }
  win(side, x, y, z, w, h, on) { this.arch(side, x, y, z, w, h, mix('#1a2453', GLOW, on)); if (on > .3) { const [a, b] = this.p(...(side === 'L' ? [x + w / 2, y, z + h / 2] : [x, y - w / 2, z + h / 2])); this.glow(a, b, this.u * h * 1.7, on * .34); } }
  glow(x, y, r, a, col = '255,205,120') { const c = this.c, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  round(cx, cy, z, r, P, path) { const c = this.c, [x, y] = this.p(cx, cy, z), rx = r * 1.2247 * this.u, ry = r * .7071 * this.u, g = c.createLinearGradient(x - rx, 0, x + rx, 0); g.addColorStop(0, P.top); g.addColorStop(.42, P.left); g.addColorStop(1, P.right); c.beginPath(); path(c, x, y, rx, ry); c.fillStyle = g; c.fill(); }
  cyl(cx, cy, z, r, h, P) { const H = h * this.u; this.round(cx, cy, z, r, P, (c, x, y, a, b) => { c.ellipse(x, y, a, b, 0, 0, Math.PI); c.lineTo(x - a, y - H); c.ellipse(x, y - H, a, b, 0, Math.PI, 0, true); c.closePath(); }); const [x, y] = this.p(cx, cy, z + h); this.c.beginPath(); this.c.ellipse(x, y, r * 1.2247 * this.u, r * .7071 * this.u, 0, 0, 7); this.c.fillStyle = P.top; this.c.fill(); }
  dome(cx, cy, z, r, h, P) { const H = h * this.u; this.round(cx, cy, z, r, P, (c, x, y, a, b) => { c.ellipse(x, y, a, b, 0, 0, Math.PI); c.bezierCurveTo(x - a * 1.28, y - H * .52, x - a * .28, y - H * .66, x, y - H); c.bezierCurveTo(x + a * .28, y - H * .66, x + a * 1.28, y - H * .52, x + a, y); c.closePath(); }); const [x, y] = this.p(cx, cy, z + h), c = this.c; c.fillStyle = GLOW; c.beginPath(); c.arc(x, y - this.u * .12, this.u * .11, 0, 7); c.fill(); }
  cone(cx, cy, z, r, h, P) { const H = h * this.u; this.round(cx, cy, z, r, P, (c, x, y, a, b) => { c.ellipse(x, y, a, b, 0, 0, Math.PI); c.lineTo(x, y - H); c.closePath(); }); }
  tree(cx, cy, z, h, P = PAL.teal) { this.cyl(cx, cy, z, .07, h * .3, PAL.coral); this.cone(cx, cy, z + h * .22, .34, h * .8, { top: P.left, left: P.right, right: P.mist }); }
  crenel(x, y, z, w, P) { const s = w / 5; for (const [i, j] of [[0, 0], [2, 0], [4, 0], [0, 2], [0, 4], [4, 2], [2, 4], [4, 4]].sort((a, b) => a[0] + a[1] - b[0] - b[1])) this.box(x + i * s, y + j * s, z, s, s, s * 1.2, P); }
  flag(cx, cy, z, h, t, col = '#e8453c') { const c = this.c, [x, y] = this.p(cx, cy, z), H = h * this.u; c.strokeStyle = '#f3e7d2'; c.lineWidth = Math.max(1, this.u * .06); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - H); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - H); const L = this.u * .95, w = Math.sin(t * 3) * this.u * .10; c.quadraticCurveTo(x + L * .5, y - H - w + this.u * .05, x + L, y - H + this.u * .24 + w); c.quadraticCurveTo(x + L * .5, y - H + this.u * .40 - w, x, y - H + this.u * .5); c.fill(); }
}

// A palace generated from a word: the same word always gives the same building.
export function palace(I, name, { t = 0, lit = 1, base = true } = {}) {
  const r = rng(name + 'v3'), keys = Object.keys(PAL), a = keys[r() * keys.length | 0], b = keys[(keys.indexOf(a) + 1 + (r() * (keys.length - 1) | 0)) % keys.length], A = PAL[a], B = PAL[b], n = 3, s = 2;
  if (base) { I.box(-.5, -.5, -5, 7, 7, 3.6, A, 2); I.box(-.5, -.5, -1.4, 7, 7, 1.4, A); for (let i = 0; i < 3; i++) { I.arch('L', .1 + i * 2.2, 6.5, -1.4, 1.1, 1.05, A.right); I.arch('R', 6.5, 5.9 - i * 2.2, -1.4, 1.1, 1.05, mix(A.right, A.mist, .6)); } }
  const cells = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const mid = i === 1 && j === 1, front = i + j; let h = mid ? 4.6 + r() * 1.8 : r() < .20 ? 0 : (front < 2 ? 2.6 + r() * 3.4 : front === 2 ? 1.4 + r() * 2.4 : .5 + r() * 1.3); cells.push({ i, j, h: Math.round(h * 2) / 2, k: r(), q: r(), P: r() < .68 ? A : B }); }
  cells.sort((p, q) => p.i + p.j - q.i - q.j || p.i - q.i); let flags = 0;
  for (const { i, j, h, k, q, P } of cells) { const x = i * s, y = j * s, O = P === A ? B : A; if (!h) { if (k < .6) I.tree(x + 1, y + 1, 0, 1.5 + k); continue; }
    const m = h > 2.5 ? .22 : .05, w = s - m * 2; I.box(x + m, y + m, 0, w, w, h, P); const lv = Math.floor((h - .5) / 1.3); for (let e = 0; e < lv; e++) { if ((q * 7 + e * 3 + i) % 2 < 1.35) I.win('L', x + m + w * .36, y + m + w, .5 + e * 1.3, w * .28, .72, lit); if ((q * 5 + e * 2 + j) % 2 < 1.2) I.win('R', x + m + w, y + m + w * .64, .5 + e * 1.3, w * .28, .72, lit * .85); }
    if (h <= 1.8 && k > .35) I.arch('L', x + s * .3, y + m + w, 0, s * .4, Math.min(1.1, h * .8), mix(P.right, '#141b46', .5), P.top);
    if (h > 2.5) { I.box(x + .04, y + .04, h, 1.92, 1.92, .22, O); const Z = h + .22; if (k < .42) { I.cyl(x + 1, y + 1, Z, .66, .35, P); I.dome(x + 1, y + 1, Z + .35, .70, 1.9, O); } else if (k < .72) I.cone(x + 1, y + 1, Z, .80, 2.3, O); else I.crenel(x + .1, y + .1, Z, 1.8, P); if (!flags && k >= .72) { I.flag(x + 1, y + 1, Z, 1.9, t); flags++; } }
    else if (k < .3) I.tree(x + 1, y + 1, h, 1.6); else if (k > .75) I.dome(x + 1, y + 1, h, .62, 1.35, O); }
}
export function emblem(canvas) {
  const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height, name = canvas.dataset.seed, r = rng(name), g = c.createLinearGradient(0, 0, 0, H), top = ['#0c1b45', '#1a1548', '#0d2850', '#241649'][r() * 4 | 0], low = ['#4f7fc4', '#a4669f', '#3f98ac', '#c4787f'][r() * 4 | 0]; g.addColorStop(0, top); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.25 + r() * .7})`; const s = r() ** 4 * 2.6 + .7; c.beginPath(); c.arc(r() * W, r() * H * .8, s, 0, 7); c.fill(); }
  const I = new Iso(c, W / 2, H * .50, 24); I.glow(W / 2, H * .46, 240, .30, '190,220,255'); palace(I, name); const m = c.createLinearGradient(0, H * .80, 0, H); m.addColorStop(0, low + '00'); m.addColorStop(1, low); c.fillStyle = m; c.fillRect(0, H * .8, W, H * .2);
}
export { mix };
