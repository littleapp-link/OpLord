/*! OpLord (c) 2026 littleapp.link */
import { chance, int } from '../rng.js';
import { foodDays, garrisonCap } from './build.js';
import { SITES, far } from './places.js';
import { atWar } from './wars.js';
import { LEGION, RAIDERS, YOU } from './types.js';
import { beaten, edge, fells, hurt, quality, taught } from './clock.js';
import { addMerit, assign, atHand } from './officers.js';
import { ENGINE } from '../../config/fight.js';
import { DAY } from '../../config/world.js';
export { ENGINE };
export const ENGINES = ['ram', 'ladders', 'tower', 'catapult'] ;
export const walled = (site ) => ['town', 'city', 'citadel'].includes(SITES[site] .kind);
export function canPitch(c , site ) {
const S = SITES[site] , s = c.sites[site] ; if (!walled(site) || s.owner === YOU) return { ok: false, why: 'none' };
if (c.realm.camp && c.realm.camp.site !== site && keeper(c)) return { ok: false, why: 'otherCamp' };
if (far(c.x, c.y, S.x, S.y) > S.r + ENGINE.reach) return { ok: false, why: 'far' };
if (c.band.length + c.officers.reduce((n, o) => n + (o.post.k === 'wing' ? o.men.length + 1 : 0), 0) < ENGINE.men) return { ok: false, why: 'fewMen' };
return { ok: true };
}
export function pitch(c , site ) { const can = canPitch(c, site); if (can.ok) c.realm.camp = { site, since: c.t, made: [false, false, false, false], work: null }; return can; }
export const engineSecs = (c , e ) => Math.round(ENGINE.secs[e] * (c.band.filter((s) => s.cls === 'sapper').length >= ENGINE.sappers ? ENGINE.quick : 1));
export function buildEngine(c , e ) {
const k = c.realm.camp; if (!k) return { ok: false, why: 'none' };
if (k.made[e]) return { ok: false, why: 'already' }; if (k.work) return { ok: false, why: 'busyWorks' };
if (c.hero.chits < ENGINE.chits[e] ) return { ok: false, why: 'chits' };
c.hero.chits -= ENGINE.chits[e] ; k.work = { e, until: c.t + engineSecs(c, e) }; return { ok: true };
}
export const strike = (c ) => { c.realm.camp = null; for (const o of c.officers) if (o.post.k === 'field' && o.post.order === 'siege') o.post = { ...o.post, order: 'join', site: null }; };
export const keeper = (c ) => { const k = c.realm.camp; return (k && c.officers.find((o) => o.post.k === 'field' && o.post.order === 'siege' && o.post.site === k.site)) || null; };
export const canKeep = (c , o ) => (o.post.k === 'hurt' || o.post.k === 'held' ? { ok: false, why: o.post.k } : !atHand(c, o) ? { ok: false, why: 'far' } : o.rank < 1 ? { ok: false, why: 'rank' } : o.men.length < ENGINE.keep ? { ok: false, why: 'fewKeep' } : { ok: true });
export function leaveKeeper(c , o ) {
const k = c.realm.camp, can = canKeep(c, o); if (!k) return { ok: false, why: 'none' }; if (!can.ok) return can;
const old = keeper(c); if (old && old !== o) assign(c, old, { k: 'field', order: 'join', site: null, x: c.x, y: c.y });
return assign(c, o, { k: 'field', order: 'siege', site: k.site, x: c.x, y: c.y });
}
export const inCamp = (c ) => { const k = c.realm.camp; return !!k && far(c.x, c.y, SITES[k.site] .x, SITES[k.site] .y) <= SITES[k.site] .r + ENGINE.leave; };
function holdOut(c , o , site , n ) {
const a = c.armies.find((q) => q.officer === o.id), by = c.sites[site] .owner; if (!a) return []; const men = a.men, me = edge(c, a) * ENGINE.works, they = quality(by); let foe = n;
while (a.men > men * ENGINE.enough && foe > n * ENGINE.enough) { const da = fells(c, foe, they, me, a.men), db = fells(c, a.men, me, they, foe); if (da) hurt(c, a, Math.min(da, a.men)); foe -= db; }
if (foe <= n * ENGINE.enough) { addMerit(c, o, 1); return [{ k: 'siege', what: 'held', site, n: men - a.men }, ...taught(c, o, 80, 20)]; }
strike(c); return [{ k: 'siege', what: 'broken', site, n: men - a.men }, ...(a.men < 1 ? beaten(c, o, by) : [])];
}
export const daysThere = (c ) => (c.realm.camp ? Math.floor((c.t - c.realm.camp.since) / DAY) : 0);
export const foodLeft = (c , site ) => Math.max(0, foodDays(c, site) - daysThere(c));
const stays = (c ) => { const o = keeper(c), a = o && c.armies.find((q) => q.officer === o.id); return !!o && !!a && o.men.length >= ENGINE.keepLeast; };
export function campTick(c ) {
const k = c.realm.camp; if (!k) return [];
const S = SITES[k.site] , s = c.sites[k.site] ; if (s.owner === YOU || (s.owner !== RAIDERS && !atWar(c, YOU, s.owner)) || (!inCamp(c) && !stays(c))) { strike(c); return [{ k: 'siege', what: 'left', site: k.site, n: 0 }]; }
const evs = []; if (k.work && k.work.until <= c.t) { k.made[k.work.e] = true; evs.push({ k: 'siege', what: 'built', site: k.site, n: k.work.e }); k.work = null; }
const gone = c.t - k.since; if (gone === 0 || gone % DAY !== 0) return evs;
c.realm.tired[s.owner] = Math.min(100, (c.realm.tired[s.owner] ?? 0) + 3);
if (foodLeft(c, k.site) === 0) { const least = S.kind === 'citadel' ? ENGINE.leastCitadel : ENGINE.least, n = Math.min(Math.max(0, s.troops - least), Math.max(ENGINE.hungerMin, Math.round(s.troops * ENGINE.hunger))); s.troops -= n; evs.push({ k: 'siege', what: 'hunger', site: k.site, n }); }
const alone = inCamp(c) ? null : keeper(c), come = (e ) => { if (alone) evs.push(...holdOut(c, alone, k.site, e.n)); else evs.push(e); };
if (s.owner < RAIDERS && chance(c, ENGINE.relief * (s.owner === LEGION ? 1.5 : 1))) come({ k: 'siege', what: 'relief', site: k.site, n: int(c, 8, 12) + Math.round(garrisonCap(c, k.site) / 5) });
else if (s.owner < RAIDERS && s.troops >= 10 && chance(c, ENGINE.sally)) { const n = Math.round(s.troops * ENGINE.sallyMen); s.troops -= n; come({ k: 'siege', what: 'sally', site: k.site, n }); }
return evs;
}
