/*! OpLord (c) 2026 littleapp.link */
import { chance } from '../rng.js';
import { SITES, far } from './places.js';
import { LEGION, YOU } from './types.js';
import { JAIL } from '../../config/people.js';
import { COURT } from '../../config/road.js';
export { JAIL };
const KEEPS = { citadel: 0, city: 200, town: 500, outpost: 1400 };
export function prisonOf(c , by , x , y ) {
return SITES.filter((s) => s.kind !== 'settlement' && c.sites[s.id] .owner === by).sort((a, b) => far(a.x, a.y, x, y) + KEEPS[a.kind] - far(b.x, b.y, x, y) - KEEPS[b.kind] )[0]?.id ?? null;
}
export const escapeChance = (o ) => JAIL.escape + o.wits * JAIL.wits;
export const jailers = (c , site , night ) => Math.max(4, Math.round((JAIL.guards[SITES[site] .kind] + c.hero.renownLevel) * (night ? JAIL.night : 1)));
export const heldAt = (c , site ) => c.officers.filter((o) => o.post.k === 'held' && o.post.site === site);
export const swapFor = (c , o ) => { const p = o.post; return p.k === 'held' ? c.commanders.find((k) => k.state === 'caught' && k.power === p.by) ?? null : null; };
export function exchange(c , o ) { const k = swapFor(c, o); if (!k) return { ok: false, why: 'none' };
k.state = 'free'; k.like = Math.min(100, k.like + 10); delete c.flags[`no:${k.id}`]; o.post = { k: 'idle' }; return { ok: true }; }
export function jailDawn(c ) {
const evs = [], safe = c.sites.some((q, i) => q.owner === YOU && ['town', 'city', 'citadel'].includes(SITES[i] .kind));
for (const o of c.officers) { const p = o.post; if (p.k !== 'held') continue; if (c.sites[p.site] .owner !== p.by) { const s = SITES[p.site] , to = prisonOf(c, p.by, s.x, s.y); if (c.sites[p.site] .owner === YOU || to === null) { o.post = { k: 'idle' }; evs.push({ k: 'jail', what: 'freed', name: o.name }); continue; } o.post = { ...p, site: to }; } if (chance(c, escapeChance(o))) { o.post = { k: 'hurt', until: c.t + 480 }; evs.push({ k: 'jail', what: 'escaped', name: o.name }); } }
for (const k of c.commanders) if (k.state === 'caught' && k.like < COURT.keptMost) k.like = Math.min(COURT.keptMost, k.like + COURT.kept);
for (const k of c.commanders) if (k.state === 'caught' && chance(c, safe ? JAIL.fleeSafe : JAIL.flee)) { k.state = 'free'; delete c.flags[`no:${k.id}`]; evs.push({ k: 'jail', what: 'fled', name: k.name }); }
return evs;
}
export function openCells(c , power ) {
const evs = []; for (const o of c.officers) if (o.post.k === 'held' && o.post.by === power) { o.post = { k: 'idle' }; evs.push({ k: 'jail', what: 'freed', name: o.name }); }
for (const k of c.commanders) if (k.power === power && k.state === 'caught') { k.state = 'free'; k.like = Math.min(100, k.like + 10); delete c.flags[`no:${k.id}`]; }
return evs;
}
export const sells = (by ) => by !== LEGION;
