/*! OpLord (c) 2026 littleapp.link */
import { finale, } from '../art/finale.js';
import { SITES } from '../core/campaign/places.js';
import { dayOf } from '../core/campaign/clock.js';
import { LEGION, YOU, } from '../core/campaign/types.js';
import { POWERS, liege, seatOf } from '../core/campaign/wars.js';
import { isSea } from '../core/world/sea.js';
import { FACTIONS } from '../data/tables.js';
import { WORLD } from '../data/map.js';
import { h } from '../dom.js';
import { s, } from '../i18n/sheets.js';
import { BANNER_COLORS } from './sheets/banner.js';
const LINES = [0.6, 5.2, 9.8] , END = 14.6;
export const overlordFilm = (c ) => { const rest = POWERS.filter((p) => p !== LEGION); return rest.filter((p) => c.gone[p]).length >= rest.filter((p) => !c.gone[p] && c.sworn[p]).length ? 'fire' : 'oath'; };
function castOf(c , film ) {
const b = c.hero.banner, colour = (i ) => BANNER_COLORS[i % BANNER_COLORS.length] , id = (p ) => FACTIONS[p] .id, lord = liege(c), friends = POWERS.filter((p) => p !== LEGION && !c.gone[p]).sort((x, y) => Number(c.sworn[y] ?? false) - Number(c.sworn[x] ?? false) || c.standing[y] - c.standing[x] ), home = SITES[seatOf(LEGION)] ;
const sides = film === 'loyal' && lord !== null && lord < 18 ? [id(lord)] : film === 'fire' ? [id(LEGION)] : friends.length ? friends.map(id) : POWERS.map(id);
return { a: colour(b.a), b: colour(b.b), shape: b.shape, mark: b.mark, dress: c.hero.look, sides, ...(film === 'whole' ? { land: (x , y ) => !isSea(x * WORLD.w, y * WORLD.h), places: [...SITES].sort((p, q) => Math.hypot(p.x - home.x, p.y - home.y) - Math.hypot(q.x - home.x, q.y - home.y)).reverse().map((q) => [q.x / WORLD.w, q.y / WORLD.h, q.kind === 'citadel' || q.kind === 'city' ? 1 : 0] ) } : {}) };
}
const NAME = { fire: 'film.fire', oath: 'film.oath', legion: 'end.legion', peace: 'end.peace', loyal: 'end.loyal', whole: 'end.whole' };
export function showFilm(host , c , film , done , still = false) {
const cv = h('canvas', { class: 'g-film-art', 'aria-hidden': 'true' }), line = h('p', { class: 'g-film-line', role: 'status' }), cast = castOf(c, film), before = document.activeElement; let start = performance.now(), ended = false, shown = -1;
const close = (how ) => { box.remove(); if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true }); done(how); };
const numbers = () => { const held = c.sites.filter((q) => q.owner === YOU).length, rows = [['film.days', dayOf(c)], ['film.felled', c.stats.felled], ['film.battles', c.stats.battles], ['film.taken', c.stats.taken], ['film.held', held], ['film.renown', Math.round(c.hero.renown)]]; return h('dl', { class: 'g-film-stats' }, ...rows.map(([k, n]) => h('div', {}, h('dt', {}, s(k)), h('dd', {}, String(n))))); };
const finish = () => { if (ended) return; ended = true; skip.remove(); line.remove(); const on = h('button', { class: 'btn btn-primary', type: 'button', onclick: () => close('on') }, s('film.on')); box.append(h('div', { class: 'g-film-end' }, h('small', {}, s(film === 'legion' || film === 'peace' || film === 'loyal' ? 'film.chapter' : 'film.over')), h('h2', {}, s(NAME[film])), h('p', {}, s(`film.${film}.3`)), numbers(), on, h('button', { class: 'btn', type: 'button', onclick: () => close('home') }, s('film.home')))); on.focus({ preventScroll: true }); };
const jump = () => { if (performance.now() - start < 900) return; start = Math.min(start, performance.now() - END * 1000); finish(); };
const skip = h('button', { class: 'btn g-film-skip', type: 'button', onclick: (e) => { e.stopPropagation(); jump(); } }, s('film.skip'));
const box = h('div', { class: 'g-film', role: 'dialog', 'aria-modal': 'true', 'aria-label': s(NAME[film]), tabindex: '-1', onclick: () => { if (!ended) jump(); }, onkeydown: (e) => { e.stopPropagation(); const key = (e ).key; if (key === 'Tab') { e.preventDefault(); const all = [...box.querySelectorAll('button')], at = all.indexOf(document.activeElement ); all[(at + ((e ).shiftKey ? all.length - 1 : 1) + all.length) % all.length]?.focus(); return; } if (!ended && (key === 'Escape' || key === 'Enter')) { e.preventDefault(); jump(); } } }, cv, line, skip); host.append(box); box.focus({ preventScroll: true });
const draw = (now ) => {
if (!cv.isConnected) return; const k = Math.max(2, Math.round(Math.min(cv.clientWidth, cv.clientHeight * 0.9) / 132)), w = Math.ceil(cv.clientWidth / k), tall = Math.ceil(cv.clientHeight / k); if (w && (cv.width !== w || cv.height !== tall)) { cv.width = w; cv.height = tall; }
const t = still ? END : (now - start) / 1000; finale(cv, film, t, cast); if (still && !ended) { finish(); return; } const at = LINES.filter((q) => t >= q).length - 1; if (!ended && at !== shown) { shown = at; line.textContent = at < 0 ? '' : s(`film.${film}.${(at + 1) }`); line.classList.remove('on'); void line.offsetWidth; line.classList.add('on'); } if (t >= END) finish(); if (!still) requestAnimationFrame(draw);
};
requestAnimationFrame(draw);
}
