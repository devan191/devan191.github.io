import Lenis from 'lenis';
import { createSky } from './sky.js';
import { createHill } from './hill.js';
import { createBridge } from './bridge.js';
import { createWeb } from './web.js';
import { emblem } from './iso.js';

const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

let sky = null; try { sky = createSky($('#sky')); } catch (e) { console.warn('Sky not drawn:', e.message); } if (!sky) root.classList.add('plain');
const hills = [createHill($('#home .hill'), false, still, sky && $('#sky')), createHill($('#contact .hill'), true, still, sky && $('#sky'))], hillEl = [$('#home'), $('#contact')];
const shower = (n) => { for (let i = 0; i < n; i++) setTimeout(() => sky?.meteor((Math.random() - .1) * innerWidth / innerHeight * .9, .75 + Math.random() * .35), i * 170); };
const bridge = createBridge($('.bridge canvas'), () => shower(5), still), web = createWeb($('#skills'), still); $('#turn').addEventListener('click', () => bridge.turn());

const postbox = $('.postbox'); for (const [e, v] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) postbox.addEventListener(e, () => hills[1].hover(v)); postbox.addEventListener('click', () => { if (!still) hills[1].send(9); });

// ---- layout ----
const links = $$('.top nav a'), anchors = links.map((a) => $(a.getAttribute('href'))), cord = $('.cord'); let vh = innerHeight, max = 1, tops = [], quoteTop = 0, endTop = 0, aboutTop = 0, current = -2, seen = {};
cord.innerHTML = '<svg viewBox="0 0 20 600" preserveAspectRatio="none"><path/></svg><svg class="on" viewBox="0 0 20 600" preserveAspectRatio="none"><path/></svg><i></i>'; { let d = 'M10 0'; for (let i = 0; i < 12; i++) d += ` q${i % 2 ? -9 : 9} 25 0 50`; $$('path', cord).forEach((p) => p.setAttribute('d', d)); }
const thread = $('.on', cord), bead = $('i', cord);
function layout() { vh = innerHeight; const y = scrollY, top = (el) => el.getBoundingClientRect().top + y; tops = anchors.map(top); quoteTop = top($('#quote')); endTop = top($('#contact')); aboutTop = top($('#about')); max = Math.max(1, root.scrollHeight - vh); sky?.resize(); hills.forEach((h) => h.resize()); { const [x, y, h] = hills[1].spot(); postbox.style.cssText = `left:${x - h * .28}px;bottom:${$('#contact .hill').clientHeight - y}px;width:${h * .66}px;height:${h}px`; } bridge.resize(); web.resize(); onScroll(); if (still) paint(0); }
function onScroll() {
  const y = scrollY, p = clamp(y / max); thread.style.clipPath = `inset(0 -8px ${(1 - p) * 100}% -8px)`; bead.style.top = p * 100 + '%'; root.classList.toggle('past', y > vh * .6); let i = tops.length - 1; while (i >= 0 && y < tops[i] - vh * .45) i--; if (y > quoteTop - vh * .5 && y < endTop - vh * .5) i = -1; if (i !== current) { current = i; links.forEach((l, j) => (j === i ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'))); }
  if (!sky) return; const S = sky.S, s = y / vh, q = (y - quoteTop) / vh + 1, e = (y - endTop) / vh + 1, wide = Math.min(1, innerWidth / innerHeight / 1.5); S.s = s; S.end = max / vh; S.dim = smooth(aboutTop - vh * .8, aboutTop + vh * .5, y) * (1 - smooth(-.1, .7, q)) * .62; S.dawn = smooth(.2, 1, e) * .75;
  if (q < -.2) { S.head = [wide < .6 ? .05 : .10 * wide, .44 + s * .95]; S.tail = 1 - smooth(.6, 1.4, s); S.split = 0; } else { const f = smooth(0, 1.15, q), sp = smooth(.75, 1.7, q); S.head = [lerp(.70, .24, f) * wide, lerp(1.25, .30, f) + smooth(0, 1, e) * .16]; S.tail = 1 - .35 * smooth(.3, 1, e); S.split = sp; S.shard = [S.head[0] + .16 * sp * (.5 + .5 * wide), S.head[1] - .02 * sp + .05 * (1 - sp)]; }
  if (still) requestAnimationFrame(() => paint(0));
}
addEventListener('scroll', onScroll, { passive: true }); let rz; const relayout = () => { clearTimeout(rz); rz = setTimeout(layout, 100); }; addEventListener('resize', relayout); document.fonts?.ready.then(relayout); new ResizeObserver(relayout).observe($('main'));

// ---- draw only what is on screen ----
const views = [[hillEl[0], (dt, t) => hills[0].draw(t)], [hillEl[1], (dt, t) => hills[1].draw(t)], [$('.bridge'), (dt) => bridge.frame(dt)], [$('#skills'), (dt) => web.frame(dt)]], live = new Set(), io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)))); views.forEach(([el]) => io.observe(el));
let time = 0; const stillDraw = new Map([[views[0][0], () => hills[0].draw(0)], [views[1][0], () => hills[1].draw(0)], [views[2][0], () => bridge.draw()], [views[3][0], () => web.draw(0)]]);
function paint(dt) { time += dt; sky?.draw(dt); for (const [el, f] of views) if (still) stillDraw.get(el)(); else if (live.has(el)) f(dt, time); }
const lenis = still ? null : new Lenis({ lerp: .11, anchors: false }); let last = 0, n = 0, sum = 0, next = 3;
function loop(now) { requestAnimationFrame(loop); lenis.raf(now); const raw = (now - last) / 1000, dt = Math.min(raw, .05); last = now; if (document.hidden) return; next -= dt; if (next < 0 && (scrollY < vh || scrollY > quoteTop - vh)) { next = 3.5 + Math.random() * 5; shower(1); } moveBall(dt); // changing the sky's quality wipes its canvas, so do it before painting
  if (raw < .3 && sky) { sum += raw; if (++n === 45) { if (sum / n > .024 && sky.quality > .55) sky.quality -= .12; n = sum = 0; } }
  paint(dt); }

// ---- small pleasures ----
addEventListener('pointermove', (e) => { if (still) return; if (sky && e.pointerType === 'mouse') { sky.S.m[0] = lerp(sky.S.m[0], -(e.clientX / innerWidth * 2 - 1), .06); sky.S.m[1] = lerp(sky.S.m[1], e.clientY / innerHeight * 2 - 1, .06); } hills.forEach((h) => h.wind(e.clientX, e.movementX || 0)); }, { passive: true });
[$('#home'), $('#quote'), $('#contact')].forEach((el) => el.addEventListener('click', (e) => { if (still || e.target.closest('a, button')) return; sky?.meteor((e.clientX - innerWidth / 2) / innerHeight + .12, 1 - e.clientY / innerHeight + .12); }));
const ball = document.createElement('button'); ball.type = 'button'; ball.className = 'ball'; ball.setAttribute('aria-label', 'Catch the golden ball'); ball.innerHTML = '<svg viewBox="-40 -22 80 44"><g class="w l"><path d="M-6 -2C-16 -18 -30 -20 -39 -15C-33 -13 -31 -11 -29 -8C-24 -9 -22 -7 -21 -4C-16 -5 -12 -3 -6 1Z"/></g><g class="w r"><path d="M6 -2C16 -18 30 -20 39 -15C33 -13 31 -11 29 -8C24 -9 22 -7 21 -4C16 -5 12 -3 6 1Z"/></g><circle r="8.5"/><path class="d" d="M-8 -2Q0 3 8 -2M-3 -8Q-6 0 -3 8M3 -8Q6 0 3 8"/></svg>';
const B = { x: .8, y: .35, vx: 0, vy: 0, t: 0, away: 9 }; if (!still) document.body.append(ball); let mouse = [-999, -999]; addEventListener('pointermove', (e) => { mouse = [e.clientX, e.clientY]; }, { passive: true });
function moveBall(dt) { B.t += dt; if (B.away > 0) { B.away -= dt; ball.style.visibility = 'hidden'; if (B.away <= 0) { B.x = Math.random() > .5 ? 1.05 : .6; B.y = -.05; } return; } ball.style.visibility = 'visible'; const gx = .74 + .20 * Math.sin(B.t * .43) + .05 * Math.sin(B.t * 1.9), gy = .50 + .24 * Math.sin(B.t * .61 + 1) + .05 * Math.cos(B.t * 2.3); let ax = (gx - B.x) * 5, ay = (gy - B.y) * 5; const dx = B.x * innerWidth - mouse[0], dy = B.y * innerHeight - mouse[1], d = Math.hypot(dx, dy); if (d < 120 && d > 60) { ax += dx / d * .55; ay += dy / d * .55; } else if (d <= 60) { B.vx *= .90; B.vy *= .90; ax = ay = 0; } B.vx += (ax - B.vx * 2.6) * dt; B.vy += (ay - B.vy * 2.6) * dt; B.x += B.vx * dt; B.y += B.vy * dt; ball.style.transform = `translate(${B.x * innerWidth - 48}px,${B.y * innerHeight - 38}px) rotate(${clamp(B.vx * 50, -25, 25)}deg)`; }
function burst(x, y, n) { if (still) return; for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = 'spark'; const a = i / n * 6.283, r = 40 + Math.random() * 60; s.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px`; document.body.append(s); setTimeout(() => s.remove(), 900); } }
ball.addEventListener('click', () => { burst(B.x * innerWidth, B.y * innerHeight, 16); shower(14); B.away = 14; });

// ---- letters open when they come into view, and by hand ----
$$('.leaf').forEach((f) => [...f.children].forEach((c, i) => c.style.setProperty('--i', i))); const letters = $$('.letter'), set = (l, open) => { l.classList.toggle('shut', !open); if (open && live.size) setTimeout(() => { const r = $('.seal', l).getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 22); }, 60); $('button', l).setAttribute('aria-expanded', open); $('.sheet', l).inert = !open; };
if (still || !('IntersectionObserver' in window)) letters.forEach((l) => set(l, true)); else { letters.forEach((l) => set(l, false)); const lo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { lo.unobserve(e.target); setTimeout(() => set(e.target, true), 260 + letters.indexOf(e.target) * 380); } }), { threshold: .45 }); letters.forEach((l) => lo.observe(l)); }
letters.forEach((l) => $('button', l).addEventListener('click', () => set(l, l.classList.contains('shut'))));
$$('.poster canvas').forEach((c) => emblem(c)); new IntersectionObserver(([e]) => e.target.classList.toggle('lit', e.isIntersecting), { threshold: .5 }).observe($('#quote'));
[...links, $('.mark')].forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const el = $(a.getAttribute('href')), y = Math.min(max, el.getBoundingClientRect().top + scrollY); history.replaceState(null, '', a.getAttribute('href')); if (lenis) lenis.scrollTo(y, { duration: clamp(Math.abs(y - scrollY) / vh * .35, 1, 2.6) }); else scrollTo(0, y); el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }));
// a project named in the middle of the skill web leads to its poster
$('#skills').addEventListener('click', (e) => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault(); const p = $$('.poster').find((x) => x.dataset.name === a.dataset.go) || $$('.letter').find((x) => $('h3', x).textContent === a.dataset.go); if (!p) return; const y = p.getBoundingClientRect().top + scrollY - Math.max(80, (vh - p.offsetHeight) / 2); if (lenis) lenis.scrollTo(y, { duration: 1.3, onComplete: () => { if (p.matches('.poster')) { p.classList.add('found'); setTimeout(() => p.classList.remove('found'), 3200); } } }); else scrollTo(0, y); });
const copy = $('#copy'); copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('.mail a').textContent); copy.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('.mail a')); copy.textContent = 'Press Ctrl+C'; } setTimeout(() => { copy.textContent = 'Copy email'; }, 2000); });

layout(); paint(0); if (!still) setTimeout(() => (window.requestIdleCallback || setTimeout)(() => hills[1].prepare()), 1500);
// lift the cover once the main fonts are in (or have taken too long), so nothing is seen half-dressed
const fonts = Promise.all(['400 1em Marcellus', '400 1em "Hanken Grotesk"', '600 1em "Hanken Grotesk"'].map((f) => document.fonts.load(f))).catch(() => {});
Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => { layout(); paint(0); root.classList.add('live'); if (!still) requestAnimationFrame((n0) => { last = n0; loop(n0); }); });
if (import.meta.env.DEV) window.__site = { sky, bridge, web, lenis, B };
