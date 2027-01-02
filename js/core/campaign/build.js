/*! OpLord (c) 2026 littleapp.link */
import { chance, int } from '../rng.js';
import { CAPTURABLE, SITES, kindOf } from './places.js';
import { YOU } from './types.js';
import { COST, BUILD, LAW } from '../../config/money.js';
import { DAY } from '../../config/world.js';
export { COST, BUILD, LAW };
export const WORKS = ['walls', 'barracks', 'market', 'farm', 'workshop', 'granary'] ;
export const LAWS = ['conscription', 'free-trade', 'land-grants', 'curfew', 'public-works', 'open-gates'] ;
export const law = (c , l ) => c.realm.laws.includes(l);
export const lawSlots = (c ) => Math.min(LAW.most, Math.floor(CAPTURABLE.filter((s) => c.sites[s] .owner === YOU).length / LAW.need));
export function setLaw(c , l , on ) {
const has = law(c, l); if (has === on) return { ok: false, why: 'already' };
if (!on) { c.realm.laws = c.realm.laws.filter((q) => q !== l); return { ok: true }; }
if (c.realm.laws.length >= lawSlots(c)) return { ok: false, why: 'laws' };
if (c.hero.chits < LAW.cost) return { ok: false, why: 'chits' };
c.hero.chits -= LAW.cost; c.realm.laws.push(l); return { ok: true };
}
export const levelOf = (c , site , w ) => c.sites[site] .build[WORKS.indexOf(w)] ?? 0;
export const topLevel = (site ) => BUILD.top[SITES[site] .kind];
export const garrisonCap = (c , site ) => kindOf(site).garrison + levelOf(c, site, 'barracks') * BUILD.garrison;
export const wallFactor = (c , site ) => 1 + levelOf(c, site, 'walls') * BUILD.wall;
export const foodDays = (c , site ) => BUILD.foodBase + levelOf(c, site, 'granary') * BUILD.food;
export const priceOf = (c , site , w ) => { const n = levelOf(c, site, w) + 1, p = COST[w], fast = c.sites[site] .owner === YOU && law(c, 'public-works'); return { chits: Math.round(p.chits * n * (fast ? 1.1 : 1)), days: fast ? Math.max(1, p.days * n * 0.6) : p.days * n }; };
export function startWork(c , site , w ) {
const s = c.sites[site]; if (!s || s.owner !== YOU || SITES[site] .kind === 'settlement') return { ok: false, why: 'notYours' };
if (s.works) return { ok: false, why: 'busyWorks' };
if (levelOf(c, site, w) >= topLevel(site)) return { ok: false, why: 'topWorks' };
const p = priceOf(c, site, w); if (c.hero.chits < p.chits) return { ok: false, why: 'chits' };
c.hero.chits -= p.chits; s.works = { b: WORKS.indexOf(w), until: Math.round(c.t + p.days * DAY) }; return { ok: true, days: p.days };
}
export function stopWork(c , site ) {
const s = c.sites[site]; if (!s?.works || s.owner !== YOU) return { ok: false, why: 'none' };
const chits = Math.round(priceOf(c, site, WORKS[s.works.b] ).chits / 2); c.hero.chits += chits; s.works = null; return { ok: true, chits };
}
export function worksDone(c ) {
const evs = [];
for (const id of CAPTURABLE) { const s = c.sites[id] ; if (!s.works || s.works.until > c.t) continue; const b = s.works.b; s.works = null; s.build[b] = Math.min(topLevel(id), (s.build[b] ?? 0) + 1); if (s.owner === YOU) evs.push({ k: 'built', site: id, work: b, level: s.build[b] }); }
return evs;
}
export function sacked(c , site ) { const s = c.sites[site] ; s.works = null; s.vassal = null; s.build = s.build.map((n) => (n > 0 && chance(c, 0.5) ? n - 1 : n)); s.wealth = Math.max(0, s.wealth + BUILD.richWar); }
export const wealthTax = (wealth ) => 0.7 + (0.6 * wealth) / 100;
export const richADay = (c , site ) => {
const s = c.sites[site] , mine = s.owner === YOU, under = c.realm.camp?.site === site || c.armies.some((a) => a.state === 'siege' && a.target === site);
return Math.round(((under ? -5 : 0) + (s.wealth < 50 ? BUILD.richDay * 2 : BUILD.richDay * (s.wealth < 80 ? 1 : 0)) + levelOf(c, site, 'farm') * BUILD.farmRich + (c.flags[`vil:${site}:well`] ? 0.6 : 0) + (mine ? (s.tax === 2 ? BUILD.heavy : s.tax === 0 ? BUILD.light : 0) + (law(c, 'open-gates') ? 1 : 0) - (law(c, 'curfew') ? 0.6 : 0) : 0)) * 10) / 10;
};
export function growth(c ) {
let made = 0; c.realm.laws = c.realm.laws.slice(0, lawSlots(c)); for (const q of c.sites) if (q.vassal !== null && !c.officers.some((o) => o.id === q.vassal)) q.vassal = null;
for (const s of SITES) {
const q = c.sites[s.id] ; q.wealth = Math.max(0, Math.min(100, Math.round((q.wealth + richADay(c, s.id)) * 10) / 10));
if (s.kind === 'settlement') continue;
if (q.owner === YOU) made += workshopPay(c, s.id);
else if (!q.works && q.owner < 18 && chance(c, BUILD.aiDay)) { const b = int(c, 0, WORKS.length - 1); if ((q.build[b] ?? 0) < topLevel(s.id)) q.works = { b, until: c.t + COST[WORKS[b] ].days * 2 * DAY }; }
}
return made;
}
export const workshopPay = (c , site ) => Math.round(levelOf(c, site, 'workshop') * BUILD.workshop * wealthTax(c.sites[site] .wealth));
