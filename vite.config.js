import { defineConfig } from 'vite';
import * as brands from 'simple-icons';

// Writes src/content.js into the page while building, so the text is real HTML:
// it shows before any script runs, and search engines and screen readers can read it.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(\d) (ms|hours|of)\b/g, '$1&nbsp;$2');
const a = (href, text, cls = '') => `<a href="${esc(href)}"${cls && ` class="${cls}"`} target="_blank" rel="noopener">${text}</a>`;
// a torn paper outline that stays the same for the same name
const torn = (name) => { let h = 7; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296), P = [], n = 16, m = 20, w = () => (r() < .16 ? 5 + r() * 5 : r() * 3).toFixed(1);
  for (let i = 0; i <= n; i++) P.push(`${(i / n * 100).toFixed(1)}% ${w()}px`); for (let i = 1; i <= m; i++) P.push(`calc(100% - ${w()}px) ${(i / m * 100).toFixed(1)}%`); for (let i = n; i >= 0; i--) P.push(`${(i / n * 100).toFixed(1)}% calc(100% - ${w()}px)`); for (let i = m; i > 0; i--) P.push(`${w()}px ${(i / m * 100).toFixed(1)}%`); return `polygon(${P.join(',')})`; };
// an icon for each skill, found by name; a skill without one gets its first letters
const ICON = { transformers: 'hugging face', java: 'openjdk', 'react native': 'react' }, BRANDS = new Map(Object.values(brands).map((b) => [b.title.toLowerCase(), b]));
const icon = (n) => { const k = n.toLowerCase(), b = BRANDS.get(ICON[k] || k); if (k === 'sql') return ['#8fc4ff', '<path fill="none" stroke="currentColor" stroke-width="1.9" d="M4 5.500C4 2.500 20 2.500 20 5.500V18.500C20 21.500 4 21.500 4 18.500ZM4 5.500C4 8.500 20 8.500 20 5.500M4 12C4 15 20 15 20 12"/>']; if (!b) return ['#a9d0f2', `<text x="12" y="16.500" text-anchor="middle" font-size="12" fill="currentColor">${esc(n.slice(0, 2))}</text>`]; const c = [0, 2, 4].map((i) => parseInt(b.hex.slice(i, i + 2), 16)), l = (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255, m = l < .5 ? (.5 - l) * 1.25 : 0; return ['#' + c.map((v) => Math.round(v + (255 - v) * m).toString(16).padStart(2, '0')).join(''), `<path fill="currentColor" d="${b.path}"/>`]; };
const initials = (n) => n.split(' ').map((w) => w[0]).join('');
// letterhead: a shield with a comet over an open book, and a printer's flourish
const crest = '<svg class="crest" viewBox="0 0 120 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M37 6Q48 9 60 4Q72 9 83 6V31Q82 49 60 60Q38 49 37 31Z"/><path d="M41 10.500Q50 12 60 8.300Q70 12 79 10.500V31Q78 46 60 55.500Q42 46 41 31Z" stroke-width=".8"/><path d="M60 40Q54 35.500 46.500 37V46Q54 44.500 60 49Q66 44.500 73.500 46V37Q66 35.500 60 40V49"/><path d="M55 28Q62 17 75 14M57 30Q66 22 76 19M53 26Q59 16 70 12.500" stroke-width="1.2"/><path d="M31 20C20 14 14 24 21 27C26 28 26 21 22 22M31 34C22 32 14 36 4 33M89 20C100 14 106 24 99 27C94 28 94 21 98 22M89 34C98 32 106 36 116 33"/></g><path fill="currentColor" d="M53.500 24l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500zM46 13.500l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z"/></svg>';
const flourish = '<svg class="rule" viewBox="0 0 240 20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.300" stroke-linecap="round" d="M108 10C96 0 86 3 87 9C88 14 95 13 94 8M94 12C80 20 66 6 48 10C36 12.500 20 10 4 10M132 10C144 0 154 3 153 9C152 14 145 13 146 8M146 12C160 20 174 6 192 10C204 12.500 220 10 236 10"/><path fill="currentColor" d="M120 2l2.200 5.800L128 10l-5.800 2.200L120 18l-2.200-5.800L112 10l5.800-2.200z"/></svg>';
const parts = ({ me, about, experience, projects, skills }) => ({
  name: me.name.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' '), line: esc(me.line),
  aboutTitle: esc(about.title), about: about.text.map((t) => `<p>${md(t)}</p>`).join(''),
  experience: experience.map((e, i) => `<article class="letter"><div class="env"><div class="inside"></div><div class="flap"><i></i><b></b></div><div class="front"></div><button type="button" class="seal-btn" aria-expanded="true" aria-controls="letter${i}"><span class="sr">Letter: ${esc(e.org)}, ${esc(e.role)}</span><span class="to" aria-hidden="true">${esc(e.org)}</span><span class="seal" aria-hidden="true">${esc(initials(me.name))}</span></button><div class="slot"><div class="sheet" id="letter${i}"><div class="leaf" style="clip-path:${torn(e.org + e.role)}">${crest}<h3>${esc(e.org)}</h3><p class="role">${esc(e.role)}</p><p class="when">${esc(e.when)}</p>${flourish}<p class="first">${md(e.summary)}</p><ul>${e.points.map((p) => `<li>${md(p)}</li>`).join('')}</ul></div></div></div></div></article>`).join(''),
  projects: projects.map((p) => `<li class="poster" data-name="${esc(p.name)}"><div class="paper" style="clip-path:${torn(p.name)}"><p class="kind">${esc(p.kind)}</p><canvas data-seed="${esc(p.name)}" width="560" height="400" aria-hidden="true"></canvas><h3>${esc(p.name)}</h3><p class="what">${md(p.what)}</p><p class="res">${md(p.result)}</p><p class="tools">${p.tools.map(esc).join(', ')}</p><p class="go">${p.live ? a(p.live, `Open<span class="sr"> ${esc(p.name)}</span>`, 'main') : ''}${p.code ? a(p.code, `Code<span class="sr"> for ${esc(p.name)}</span>`) : ''}</p></div><i class="pin"></i></li>`).join(''),
  skills: skills.map(([k, v]) => `<div class="group"><h3>${esc(k)}</h3><ul>${v.map((s) => { const [hue, art] = icon(s), at = [...projects.filter((p) => [...p.tools, ...(p.also || [])].includes(s)).map((p) => p.name), ...experience.filter((e) => (e.also || []).includes(s)).map((e) => '@' + e.org)]; return `<li data-in="${esc(at.join('|'))}" style="--hue:${hue}"><button type="button"><span class="drop"><svg viewBox="0 0 24 24" aria-hidden="true">${art}</svg></span><span class="name">${esc(s)}</span></button></li>`; }).join('')}</ul></div>`).join(''),
  quote: me.quote.map((q) => `<span>${esc(q)}</span>`).join(' '), email: esc(me.email), resume: esc(me.resume), links: me.links.map(([n, u]) => a(u, esc(n))).join(''),
});
const content = () => ({
  name: 'content',
  configureServer(s) { s.watcher.on('change', (f) => f.replace(/\\/g, '/').endsWith('src/content.js') && s.ws.send({ type: 'full-reload' })); },
  transformIndexHtml: { order: 'pre', async handler(html) {
    const { pathToFileURL } = await import('node:url'); const map = parts(await import(pathToFileURL('src/content.js').href + '?v=' + Date.now()));
    return html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in map)) throw new Error('No content for ' + k); return map[k]; });
  } },
});
export default defineConfig({ plugins: [content()] });
