/*! OpLord (c) 2026 littleapp.link */
import { chance, int } from '../rng.js';
import { addRenown } from './hero.js';
import { CAPTURABLE, SITES, WORLD, far } from './places.js';
import { addServiceMerit, addStanding } from './politics.js';
import { dry } from '../world/sea.js';
import { LEGION } from './types.js';
import { atWar, liege } from './wars.js';
import { DAY } from '../../config/world.js';
import { ERRAND } from '../../config/road.js';
export { ERRAND };
export const ERRANDS = ['levy', 'order', 'desert', 'march'];
export const isErrand = (j ) => ERRANDS.includes(j.kind);
export function makeErrand(c ) {
const lord = liege(c); if (lord === null) return null;
const own = CAPTURABLE.filter((s) => c.sites[s] .owner === lord).sort((a, b) => far(c.x, c.y, SITES[a] .x, SITES[a] .y) - far(c.x, c.y, SITES[b] .x, SITES[b] .y)), near = own.filter((s) => far(c.x, c.y, SITES[s] .x, SITES[s] .y) < ERRAND.near), from = own[0]; if (from === undefined) return null;
const job = (kind , to , pay , count = 0, x = SITES[to] .x, y = SITES[to] .y) => ({ kind, from, to, pay, x: Math.round(x), y: Math.round(y), until: null, step: 0, count });
const list = ['desert']; if (c.band.length >= ERRAND.levy[1] + 2) list.push('levy'); if (own.length > 1) list.push('order');
if (CAPTURABLE.some((s) => c.sites[s] .owner !== LEGION && atWar(c, lord, c.sites[s] .owner))) list.push('march');
const kind = list[int(c, 0, list.length - 1)] ;
if (kind === 'levy') { const n = int(c, ERRAND.levy[0], ERRAND.levy[1]); return job(kind, near[int(c, 0, Math.max(0, near.length - 1))] ?? from, n * ERRAND.levyPay, n); }
if (kind === 'order') { const far1 = own.slice(1), to = far1[int(c, 0, Math.min(3, far1.length - 1))] ; return job(kind, to, ERRAND.order + Math.round(far(c.x, c.y, SITES[to] .x, SITES[to] .y) / 40) * 2); }
if (kind === 'desert') { const S = SITES[from] ; for (let i = 0; i < 30; i++) { const a = (int(c, 0, 359) * Math.PI) / 180, d = S.r + int(c, 180, 420), x = S.x + Math.cos(a) * d, y = S.y + Math.sin(a) * d; if (x > 40 && y > 40 && x < WORLD.w - 40 && y < WORLD.h - 40 && dry(x, y, 40) && SITES.every((q) => far(x, y, q.x, q.y) > q.r + 25)) return job(kind, from, ERRAND.desert, 1, x, y); } return null; }
const foe = CAPTURABLE.filter((s) => c.sites[s] .owner !== LEGION && atWar(c, lord, c.sites[s] .owner)).sort((a, b) => far(c.x, c.y, SITES[a] .x, SITES[a] .y) - far(c.x, c.y, SITES[b] .x, SITES[b] .y))[0] ;
return job(kind, foe, ERRAND.march, 1);
}
export function aimAgain(c , j ) {
const lord = liege(c); if ((j.kind !== 'levy' && j.kind !== 'order') || c.sites[j.to] .owner === lord) return true;
const to = CAPTURABLE.filter((s) => c.sites[s] .owner === lord).sort((a, b) => far(j.x, j.y, SITES[a] .x, SITES[a] .y) - far(j.x, j.y, SITES[b] .x, SITES[b] .y))[0]; if (to === undefined) return false;
j.to = j.from = to; j.x = Math.round(SITES[to] .x); j.y = Math.round(SITES[to] .y); return true;
}
export function errandDawn(c ) {
if (liege(c) === null) { c.offer = null; return []; }
if (c.offer && ((c.flags['errand'] ?? 0) < c.t - ERRAND.days * DAY || !aimAgain(c, c.offer))) c.offer = null;
if (c.offer || c.job || (c.flags['errand'] ?? -1e9) > c.t - ERRAND.wait * DAY || !chance(c, ERRAND.chance)) return [];
return askErrand(c).ok ? [{ k: 'errand' }] : [];
}
export function askErrand(c ) { if (liege(c) === null) return { ok: false, why: 'noService' }; if (c.job) return { ok: false, why: 'busy' }; if (c.offer) return { ok: true }; const j = makeErrand(c); c.flags['errand'] = c.t; if (!j) return { ok: false, why: 'none' }; c.offer = j; c.flags['errandOf'] = liege(c) ; return { ok: true }; }
export function answerErrand(c , yes ) { const j = c.offer; if (!j) return { ok: false, why: 'none' }; if (yes && c.job) return { ok: false, why: 'busy' }; if (yes && !aimAgain(c, j)) { c.offer = null; return { ok: false, why: 'none' }; } c.offer = null; c.flags['errand'] = c.t; if (yes) c.job = { ...j, until: c.t + ERRAND.days * DAY }; return { ok: true }; }
export function errandDone(c , j ) {
const lord = liege(c); c.job = null; if (lord === null) return [];
c.hero.chits += j.pay; addStanding(c, lord, ERRAND.standing, true); if (c.enlisted) addServiceMerit(c, ERRAND.merit);
for (const k of c.commanders) if (k.power === lord && k.state === 'free') k.like = Math.min(100, k.like + 2);
return [{ k: 'job', what: 'done', pay: j.pay }, ...addRenown(c, ERRAND.renown)];
}
export function errandFailed(c ) { const lord = liege(c); c.job = null; if (lord === null) return []; addStanding(c, lord, ERRAND.failed); return [{ k: 'job', what: 'failed', pay: 0 }]; }
export function handLevy(c , site ) {
const j = c.job; if (!j || j.kind !== 'levy' || j.to !== site || c.sites[site] .owner !== liege(c)) return { ok: false, why: 'none' };
if (c.band.length < j.count) return { ok: false, why: 'fewBand' };
const go = new Set([...c.band].sort((a, b) => a.rank - b.rank || a.xp - b.xp || a.id - b.id).slice(0, j.count).map((m) => m.id)); c.band = c.band.filter((m) => !go.has(m.id)); c.sites[site] .troops += j.count;
return { ok: true, evs: errandDone(c, j) };
}
