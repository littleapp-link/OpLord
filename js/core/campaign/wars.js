/*! OpLord (c) 2026 littleapp.link */
import { shame } from './officers.js';
import { chance, int } from '../rng.js';
import { CAPTURABLE, NEXT, SITES, far, firstOwner, kindOf, roadLength } from './places.js';
import { addRenown, loseRenown } from './hero.js';
import { sacked } from './build.js';
import { progress } from './jobs.js';
import { isErrand } from './errand.js';
import { addServiceMerit } from './politics.js';
import { LEGION, RAIDERS, YOU } from './types.js';
import { FALL_GAP, GROWTH, LIVE } from '../../config/world.js';
export { FALL_GAP, GROWTH, LIVE };
export const POWERS = Array.from({ length: 18 }, (_, i) => i);
export const seatOf = (power ) => (SITES.find((s) => s.owner === power && (s.kind === 'citadel' || s.kind === 'city')) ?? SITES.find((s) => s.owner === power))?.id ?? -1;
export const startCount = (power ) => CAPTURABLE.reduce((n, s) => n + (firstOwner(s) === power ? 1 : 0), 0);
export const holds = (c , power ) => { let n = 0; for (const s of CAPTURABLE) if (c.sites[s] .owner === power) n++; return n; };
export const live = (c , x , y ) => far(c.x, c.y, x, y) <= LIVE;
export const liege = (c ) => c.enlisted?.power ?? c.pledged;
export const atWar = (c , a , b ) => a !== b && (c.war[a]?.[b] ?? false);
const put = (c , a , b , on ) => { if (a !== b) { if (on && !c.war[a] [b]) { const k = a < b ? `${a}:${b}` : `${b}:${a}`; delete c.realm.allies[k]; delete c.realm.truce[k]; }
c.war[a] [b] = on; c.war[b] [a] = on; } };
export function settleWars(c ) {
if (c.enlisted && c.gone[c.enlisted.power]) c.enlisted = null;
if (c.pledged !== null && c.gone[c.pledged]) c.pledged = null;
const lord = liege(c);
if (c.flags['errandOf'] !== undefined && c.flags['errandOf'] !== lord) { delete c.flags['errandOf']; c.offer = null; if (c.job && isErrand(c.job)) c.job = null; }
for (const q of POWERS) {
if (q === lord || c.sworn[q] || c.gone[q]) c.declared[q] = false;
put(c, YOU, q, q !== lord && !c.gone[q] && !c.sworn[q] && (c.declared[q] || q === LEGION || (lord !== null && atWar(c, lord, q))));
}
for (const s of POWERS) if (c.sworn[s]) for (const q of POWERS) put(c, s, q, !c.sworn[q] && !c.gone[q] && atWar(c, YOU, q));
for (const p of POWERS) { put(c, RAIDERS, p, !c.gone[p]); if (c.gone[p]) for (const q of POWERS) put(c, p, q, false); }
put(c, RAIDERS, YOU, true);
}
export function setWar(c , a , b , on ) { put(c, a, b, on); settleWars(c); }
export function mayWant(c , site , by ) {
const from = c.sites[site] .owner;
if (SITES[site] .kind === 'settlement' || from === by) return false;
if (by === YOU) return true;
return holds(c, from) > 1 && holds(c, by) < startCount(by) + GROWTH;
}
export const mayTake = (c , site , by ) => mayWant(c, site, by) && (by === YOU || c.t - (c.flags['lastFall'] ?? -FALL_GAP) >= FALL_GAP);
export const governorOf = (c , site ) => c.officers.find((o) => o.post.k === 'governor' && o.post.site === site) ?? null;
export function holdersOf(c , site ) {
if (c.sites[site] .owner !== YOU) { const g = governorOf(c, site); return g ? [g] : []; }
const S = SITES[site] , inside = (o ) => { const a = c.armies.find((q) => q.officer === o.id); return !!a && a.state !== 'siege' && far(a.x, a.y, S.x, S.y) < S.r; };
return c.officers.filter((o) => (o.post.k === 'governor' || o.post.k === 'drill') && o.post.site === site || o.post.k === 'field' && inside(o)).sort((a, b) => +(b.post.k === 'governor') - +(a.post.k === 'governor'));
}
export function garrisonOf(c , site ) {
const s = c.sites[site] ;
return s.troops + s.left.length + holdersOf(c, site).reduce((n, o) => n + o.men.length + 1, 0);
}
export function neighbours(c , power ) {
const near = new Map (), mine = CAPTURABLE.filter((s) => c.sites[s] .owner === power);
for (const m of mine) for (const s of CAPTURABLE) { const o = c.sites[s] .owner; if (o !== power && o < 18) near.set(o, Math.min(near.get(o) ?? Infinity, roadLength(m, s))); }
const touching = new Set ();
for (const s of SITES) if (c.sites[s.id] .owner === power) for (const r of NEXT[s.id] ) { const o = c.sites[r] .owner; if (o !== power && o < 18) touching.add(o); }
const list = [...near].sort((a, b) => a[1] - b[1] || a[0] - b[0]).map((n) => n[0]);
return list.filter((p, i) => i < 3 || touching.has(p));
}
export const retakeIn = (c ) => int(c, 240, 480);
export function transfer(c , site , to ) {
const s = c.sites[site] ;
s.owner = to; s.fief = false; s.vassal = null; s.works = null; s.retake = to === firstOwner(site) ? 0 : retakeIn(c);
for (const v of SITES) if (v.kind === 'settlement' && v.lord === site) c.sites[v.id] .owner = to;
if (to !== YOU) for (const o of c.officers) { if (o.post.k === 'drill' && o.post.site === site) o.post = { k: 'idle' }; else if (o.post.k === 'field' && o.post.order === 'defend' && o.post.site === site) o.post = { k: 'field', order: 'join', site: null, x: o.post.x, y: o.post.y }; }
if (to !== YOU) { s.left = []; const g = governorOf(c, site); if (g) { g.post = { k: 'idle' }; s.governor = null; } }
}
const RENOWN = { citadel: 100, city: 50, town: 25, outpost: 15, settlement: 0 } ;
export function capture(c , site , by ) {
const s = c.sites[site] , from = s.owner, evs = [];
if (from === by) return evs;
if (from === YOU) for (const gov of holdersOf(c, site)) {
gov.men = []; if (s.governor === gov.id) s.governor = null; shame(gov);
gov.post = by < 18 && gov.companion === null && chance(c, 0.33) ? { k: 'held', by, site } : { k: 'hurt', until: c.t + 960 };
evs.push({ k: 'officer', id: gov.id, what: 'beaten' });
}
if (from === YOU) loseRenown(c, Math.round(RENOWN[SITES[site] .kind] / 2));
transfer(c, site, by);
s.troops = by === YOU ? 0 : Math.max(3, Math.round(kindOf(site).garrison * 0.4));
s.loyalty = by === firstOwner(site) ? 60 : 40; s.tax = 1; sacked(c, site);
c.realm.tired[from] = Math.min(100, (c.realm.tired[from] ?? 0) + 12); c.realm.tired[by] = Math.max(0, (c.realm.tired[by] ?? 0) - 4);
if (by !== YOU) c.flags['lastFall'] = c.t;
evs.push(by === firstOwner(site) ? { k: 'retaken', site, by } : { k: 'fell', site, by, from });
if (by === YOU) {
c.stats.taken++;
if (c.enlisted) addServiceMerit(c, 3);
if (from < 18 && liege(c) !== null && liege(c) !== from) evs.push(...progress(c, { k: 'beside' }));
if (from < 18) {
if (c.sworn[from]) c.sworn[from] = false;
if (liege(c) === from) { c.enlisted = null; c.pledged = null; }
if (!c.declared[from]) { c.declared[from] = true; evs.push({ k: 'war', a: YOU, b: from }); }
c.standing[from] = Math.min(c.standing[from] , -60);
for (const p of POWERS) if (p !== from && p !== LEGION && atWar(c, p, from)) c.standing[p] = Math.min(100, c.standing[p] + 15);
settleWars(c);
}
evs.push(...addRenown(c, RENOWN[SITES[site] .kind]));
}
if (from < 18 && holds(c, from) === 0) {
c.gone[from] = true; c.armies = c.armies.filter((a) => a.power !== from); settleWars(c);
evs.push({ k: 'gone', power: from, by });
if (by === YOU) evs.push(...addRenown(c, 150));
}
return evs;
}
