/*! OpLord (c) 2026 littleapp.link */
import { BAND, newSoldier } from './band.js';
import { edge } from './clock.js';
import { menMost } from './officers.js';
import { CAPTURABLE, SITES, closestSite, far, over, roadLength } from './places.js';
import { hostile } from './politics.js';
import { RAIDERS, YOU } from './types.js';
import { atWar } from './wars.js';
import { PATROL } from '../../config/people.js';
export { PATROL };
const onPatrol = (o ) => o.post.k === 'field' && o.post.order === 'patrol' && o.post.site === null;
const spot = (o ) => (o.post.k === 'field' ? o.post : { x: 0, y: 0 });
const shut = (c , site ) => { const q = c.sites[site] .owner; return q !== YOU && (q === RAIDERS || hostile(c, q)); };
export function zones(c ) {
const key = `${c.t}|${c.officers.map((o) => (onPatrol(o) ? `${o.id},${spot(o).x},${spot(o).y}` : '')).join()}|${c.sites.reduce((n, s, i) => (s.owner === YOU ? (n * 31 + i + 1) | 0 : n), 7)}`, had = known.get(c); if (had?.key === key) return had.map;
const map = share(c); known.set(c, { key, map }); return map;
}
const known = new WeakMap ();
function share(c ) {
const men = c.officers.filter(onPatrol), out = new Map (men.map((o) => [o.id, []])); if (!men.length) return out;
const mine = SITES.filter((s) => c.sites[s.id] .owner === YOU), room = Math.min(PATROL.most, Math.max(1, Math.ceil(mine.length / men.length))), taken = new Set ();
const pairs = mine.flatMap((s) => men.map((o) => ({ s: s.id, o: o.id, d: far(s.x, s.y, spot(o).x, spot(o).y) }))).sort((a, b) => a.d - b.d || a.s - b.s || a.o - b.o);
for (const q of pairs) { const l = out.get(q.o) ; if (taken.has(q.s) || l.length >= room) continue; taken.add(q.s); l.push(q.s); }
for (const o of men) {
const l = out.get(o.id) , hub = l[0] ?? closestSite(spot(o).x, spot(o).y, (s) => !shut(c, s.id))?.id; if (hub === undefined) continue; if (!l.length) l.push(hub);
if (l.length < PATROL.least) for (const s of SITES.filter((q) => !l.includes(q.id) && !shut(c, q.id) && roadLength(hub, q.id) < PATROL.near).sort((a, b) => roadLength(hub, a.id) - roadLength(hub, b.id))) { if (l.length >= PATROL.least) break; l.push(s.id); }
}
return out;
}
const wants = (c , o , site ) => c.flags['nohire'] !== 1 && SITES[site] .kind === 'settlement' && !shut(c, site) && c.sites[site] .militia >= 1 && o.men.length < menMost(c, o) && c.hero.chits >= PATROL.purse + BAND.militia;
function next(c , a , o , last ) {
const l = zones(c).get(o.id) ?? [], short = o.men.length < menMost(c, o) * PATROL.short; let best = -1, top = -1;
for (const s of l) {
if (s === last && l.length > 1) continue; const S = SITES[s] , age = Math.min(2400, c.t - (c.flags[`beat:${s}`] ?? c.t - 1200)) + 60;
const trouble = c.armies.some((q) => q.power !== YOU && q.men > 0 && q.state !== 'gone' && atWar(c, YOU, q.power) && far(q.x, q.y, S.x, S.y) < 600) ? 3 : 1;
const v = (age * trouble * (short && wants(c, o, s) ? 4 : 1) * (c.sites[s] .owner === YOU ? 1 : 0.6)) / (far(a.x, a.y, S.x, S.y) + 200); if (v > top) { top = v; best = s; }
}
return best;
}
const open = (q ) => !SITES.some((s) => Math.abs(s.x - q.x) < s.r && far(s.x, s.y, q.x, q.y) < s.r);
export const refuge = (c , a , most = Infinity, free = false) => closestSite(a.x, a.y, (q) => q.kind !== 'settlement' && c.sites[q.id] .owner === YOU && !(free && c.armies.some((m) => m.power !== YOU && m.men > 0 && m.state === 'siege' && m.target === q.id)) && far(q.x, q.y, a.x, a.y) < most)?.id ?? null;
export function shelter(c , a ) {
const own = a.men * edge(c, a); return c.armies.some((q) => q.power !== YOU && q.men > 0 && q.state !== 'gone' && far(a.x, a.y, q.x, q.y) < PATROL.sees && atWar(c, YOU, q.power) && q.men * edge(c, q) > own * PATROL.fears && open(q)) ? refuge(c, a, 1200) : null;
}
export function round(c , a , o ) {
const own = a.men * edge(c, a), foes = c.armies.filter((q) => q.power !== YOU && q.men > 0 && q.state !== 'gone' && atWar(c, YOU, q.power));
const under = CAPTURABLE.filter((s) => c.sites[s] .owner === YOU && far(a.x, a.y, SITES[s] .x, SITES[s] .y) < PATROL.hears && foes.some((q) => q.target === s && q.state === 'siege'));
for (const s of under) {
const S = SITES[s] , d = far(a.x, a.y, S.x, S.y), nearer = c.officers.filter((q) => q !== o && onPatrol(q)).filter((q) => { const m = c.armies.find((k) => k.officer === q.id); return m && far(m.x, m.y, S.x, S.y) < d; }).length; if (nearer >= PATROL.help) continue;
const host = foes.filter((q) => q.target === s && q.state === 'siege'), all = host.reduce((n, q) => n + q.men * edge(c, q), 0); if (own > all && d < 400) return { k: 'at', x: host[0] .x, y: host[0] .y, stop: 30 }; return { k: 'site', site: s, stop: 0 };
}
const safe = shelter(c, a); if (safe !== null) return { k: 'site', site: safe, stop: 0 };
const prey = foes.find((q) => q.men > 8 && far(a.x, a.y, q.x, q.y) < PATROL.hunt && q.men * edge(c, q) < own && over(a.x, a.y, q.x, q.y) && open(q)); if (prey) return { k: 'at', x: prey.x, y: prey.y, stop: 30 };
const mine = zones(c).get(o.id) ?? [], at = a.target; if (at < 0 || !mine.includes(at)) a.target = next(c, a, o, -1);
if (a.target < 0) return { k: 'stay' };
const S = SITES[a.target] , stop = S.r + PATROL.pass; if (far(a.x, a.y, S.x, S.y) > stop + 0.5) return { k: 'site', site: a.target, stop };
if (wants(c, o, S.id) && a.wait < PATROL.visit * PATROL.hire) { if (++a.wait % PATROL.hire === 0) { c.hero.chits -= BAND.militia; c.sites[S.id] .militia--; o.men.push(newSoldier(c, -1, 'rookie', c.flags[`vil:${S.id}:school`] ? 1 : 0)); a.men = o.men.length; } return { k: 'stay' }; }
a.wait = 0; c.flags[`beat:${S.id}`] = c.t; const to = next(c, a, o, S.id); a.target = to; if (to < 0) return { k: 'stay' };
return { k: 'site', site: to, stop: SITES[to] .r + PATROL.pass };
}
export const guarded = (c , site ) => c.armies.some((a) => a.power === YOU && a.men >= 5 && c.officers.some((o) => o.id === a.officer && onPatrol(o)) && ((zonesOf(c, a.officer )).includes(site)));
const zonesOf = (c , id ) => zones(c).get(id) ?? [];
