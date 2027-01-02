/*! OpLord (c) 2026 littleapp.link */
import { CAPTURABLE, SITES, far } from './places.js';
import { garrisonCap, wallFactor } from './build.js';
import { newSoldier } from './band.js';
import { addLoyalty, menMost, setOut } from './officers.js';
import { YOU } from './types.js';
import { atWar, garrisonOf } from './wars.js';
import { LEAD } from '../../config/people.js';
export { LEAD };
export const stanceOf = (c ) => (c.flags['stance'] ?? 1) ;
export const fiefsOf = (c , o ) => CAPTURABLE.filter((s) => c.sites[s] .owner === YOU && c.sites[s] .vassal === o.id);
const WALL = { outpost: 1.5, town: 1.6, city: 2, citadel: 3, settlement: 1 };
export const oddsAt = (c , site , men ) => (garrisonOf(c, site) * WALL[SITES[site] .kind] * wallFactor(c, site)) / Math.max(1, men * 1.25);
const under = (c , site ) => c.armies.find((a) => a.power !== YOU && a.men > 0 && a.target === site && (a.state === 'siege' || a.state === 'march') && atWar(c, YOU, a.power) && far(a.x, a.y, SITES[site] .x, SITES[site] .y) < 500);
export const fallsBack = (c , o ) => (c.flags[`fall:${o.id}`] ?? 0) > c.t;
export const careful = (o ) => o.post.k === 'field' && (o.auto || o.post.order === 'patrol');
export const spent = (c , o ) => o.men.length < menMost(c, o) * LEAD.weak;
export function think(c ) {
if (c.t % LEAD.every !== 0) return;
const taken = new Set ();
for (const o of c.officers) {
if (o.auto && (o.post.k === 'wing' || o.post.k === 'idle')) o.post = { k: 'field', order: 'join', site: null, x: Math.round(c.x), y: Math.round(c.y) };
if (!o.auto || o.post.k !== 'field' || o.post.order === 'siege' || fallsBack(c, o)) continue;
const a = c.armies.find((q) => q.officer === o.id); if (!a) continue;
const mine = CAPTURABLE.filter((s) => c.sites[s] .owner === YOU), near = (s ) => far(a.x, a.y, SITES[s] .x, SITES[s] .y), men = o.men.length, stance = stanceOf(c);
const go = (order , site ) => { taken.add(site); if (o.post.k === 'field' && (o.post.order !== order || o.post.site !== site)) o.post = { k: 'field', order, site, x: a.x, y: a.y }; };
const home = [...mine].sort((x, y) => near(x) - near(y))[0];
if (home === undefined) { o.post = { k: 'field', order: 'join', site: null, x: a.x, y: a.y }; continue; }
const danger = mine.filter((s) => under(c, s) && !taken.has(s) && near(s) < LEAD.reach).sort((x, y) => near(x) - near(y))[0];
if (danger !== undefined && men >= 5) { go('defend', danger); continue; }
const rounds = () => { if (o.post.k === 'field' && !(o.post.order === 'patrol' && o.post.site === null)) { o.post = { k: 'field', order: 'patrol', site: null, x: SITES[home] .x, y: SITES[home] .y }; a.target = -1; } };
if (men < Math.max(6, menMost(c, o) * LEAD.weak)) { go('defend', home); continue; }
if (a.state === 'siege' && o.post.order === 'attack' && o.post.site !== null && oddsAt(c, o.post.site, men) < LEAD.giveUp) { taken.add(o.post.site); continue; }
const full = men >= menMost(c, o) * LEAD.ready;
if (stance > 0) {
let best = -1, low = Infinity;
for (const s of CAPTURABLE) { const S = SITES[s] , q = c.sites[s] ; if (S.kind === 'citadel' || q.owner === YOU || taken.has(s) || !atWar(c, YOU, q.owner)) continue; const d = near(s); if (d > LEAD.reach * (stance === 2 ? 1.6 : 1)) continue; const odds = oddsAt(c, s, men), score = odds + d / 1500; if (odds < (full ? LEAD.dare : LEAD.sure) * (stance === 2 ? 1.25 : 1) && score < low) { low = score; best = s; } }
if (best >= 0) { go('attack', best); continue; }
}
if (full) { rounds(); continue; }
const thin = [...mine].filter((s) => !taken.has(s)).sort((x, y) => garrisonOf(c, x) / garrisonCap(c, x) + near(x) / 2000 - garrisonOf(c, y) / garrisonCap(c, y) - near(y) / 2000)[0];
go('defend', thin ?? home);
}
}
export function refill(c ) {
if (c.t % LEAD.refill !== 0) return;
for (const o of c.officers) {
if (!o.auto || o.post.k !== 'field' || o.men.length >= menMost(c, o)) continue;
const a = c.armies.find((q) => q.officer === o.id), at = a && a.state === 'rest' ? CAPTURABLE.find((s) => c.sites[s] .owner === YOU && far(a.x, a.y, SITES[s] .x, SITES[s] .y) < SITES[s] .r + 70) : undefined; if (at === undefined) continue;
const own = c.sites[at] .vassal === o.id; if (c.hero.chits < LEAD.purse) continue; c.hero.chits -= own ? LEAD.recruit / 2 : LEAD.recruit;
o.men.push(newSoldier(c, SITES[at] .owner < 18 ? SITES[at] .owner : -1, 'rookie', 0)); if (a) a.men = o.men.length;
}
}
export function setAuto(c , o , on ) {
if (on && o.rank < 1) return { ok: false, why: 'rank' };
if (o.post.k === 'hurt' || o.post.k === 'held') return { ok: false, why: o.post.k };
o.auto = on; const was = o.post; if (on && was.k !== 'field') { for (const s of c.sites) if (s.governor === o.id) s.governor = null; o.post = { k: 'field', order: 'join', site: null, x: Math.round(c.x), y: Math.round(c.y) }; setOut(c, o, was); }
return { ok: true };
}
export function grantFief(c , site , o ) {
const s = c.sites[site]; if (!s || s.owner !== YOU || SITES[site] .kind === 'settlement' || s.fief) return { ok: false, why: 'notYours' };
const old = c.officers.find((q) => q.id === s.vassal);
if (o === null) { if (!old) return { ok: false, why: 'none' }; s.vassal = null; return { ok: true, evs: addLoyalty(c, old, -25) }; }
if (o.rank < 1) return { ok: false, why: 'rankFief' };
if (fiefsOf(c, o).length) return { ok: false, why: 'hasFief' };
const evs = old ? addLoyalty(c, old, -25) : [];
s.vassal = o.id; o.loyalty = Math.min(100, o.loyalty + LEAD.fiefLoyalty); return { ok: true, evs };
}
