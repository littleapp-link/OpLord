/*! OpLord (c) 2026 littleapp.link */
import { SITES } from './places.js';
import { BAND, dealUpgrades, newSoldier, raiseTo, upgradeCost, upgradeXp, wages } from './band.js';
import { BUILD, WORKS, garrisonCap, levelOf, priceOf, startWork, topLevel, } from './build.js';
import { menMost } from './officers.js';
import { FACTIONS } from '../../data/tables.js';
import { YOU, } from './types.js';
import { GOVERN } from '../../config/money.js';
export { GOVERN };
const FIRST = [['walls', 'barracks', 'granary', 'farm', 'market', 'workshop'], ['market', 'farm', 'workshop', 'granary', 'barracks', 'walls'], ['barracks', 'walls', 'farm', 'granary', 'market', 'workshop']];
export const NEW_DUTY = () => ({ build: true, hire: true, train: true, aim: 0, budget: 50, pot: 0, last: [] });
export function nextWork(c , site , aim ) {
const top = topLevel(site), list = FIRST[aim] ?? FIRST[0] ; let best = null, low = 1e9;
list.forEach((w, i) => { const n = levelOf(c, site, w); if (n < top && n * 3 + i < low) { low = n * 3 + i; best = w; } }); return best;
}
export const recruitPrice = (c , site , o ) => Math.round((SITES[site] .owner < 18 ? BAND.soldier * (FACTIONS[SITES[site] .owner]?.cost ?? 1) : BAND.militia * 2) * (1 - o.wits * GOVERN.wits));
export const wanted = (c , site , o ) => menMost(c, o) + Math.round(garrisonCap(c, site) * (o.duty.aim === 1 ? 0.35 : 1));
const spare = (c ) => Math.max(0, Math.floor(c.hero.chits - Math.max(GOVERN.floor, wages(c) * 2)));
function round(c , o , site ) {
const d = o.duty, s = c.sites[site] ; if (!d.build && !d.hire && !d.train) { d.last = [c.stats.days, 0, 0, 0, 0, 0, 0]; return null; }
d.pot = Math.min(GOVERN.pot, d.pot + d.budget); let spent = 0, work = 0, level = 0, hired = 0, raised = 0, poor = 0;
const pay = (n ) => { if (n > d.pot) return false; if (n > spare(c)) { poor = 1; return false; } return true; }, took = (n ) => { d.pot -= n; spent += n; };
const w = d.build && !s.works ? nextWork(c, site, d.aim) : null;
if (w) { const p = priceOf(c, site, w).chits; if (pay(p) && startWork(c, site, w).ok) { took(p); work = WORKS.indexOf(w) + 1; level = levelOf(c, site, w) + 1; } }
const daily = d.budget * (1 - GOVERN.save), small = daily < 2 * recruitPrice(c, site, o), share = Math.round(!small ? daily : c.stats.days % 3 === 0 ? daily * 3 : 0);
const keep = w && !work ? Math.max(0, d.pot - share) : 0, men = [...o.men, ...s.left];
const upgrades = () => { if (!d.train) return; const steps = dealUpgrades(c, men, Math.min(d.pot - keep, spare(c)), men); for (const q of steps) { const m = men.find((k) => k.id === q.id) ; if (spare(c) < upgradeCost(c, m, q.cls) + GOVERN.more) { poor = 1; break; } const r = raiseTo(c, m, q.cls); if (r.ok) { took(r.cost); raised++; } } if (!steps.length && men.some((m) => m.rank < 3 && m.xp >= upgradeXp(m)) && spare(c) < 30) poor = 1; };
const recruits = () => {
if (!d.hire) return; const price = recruitPrice(c, site, o); let n = GOVERN.men + levelOf(c, site, 'barracks') * GOVERN.barracks; const most = wanted(c, site, o);
while (n-- > 0 && o.men.length + s.left.length < most && d.pot - keep >= price) { if (!pay(price + GOVERN.more)) break; const own = o.men.length < menMost(c, o); if (!own && s.left.length >= garrisonCap(c, site)) break; c.hero.chits -= price; took(price); (own ? o.men : s.left).push(newSoldier(c, SITES[site] .owner < 18 ? SITES[site] .owner : -1, 'rookie', 0)); hired++; }
};
if (d.train) { const xp = (d.aim === 2 ? GOVERN.drill : GOVERN.xp) * (1 + levelOf(c, site, 'barracks') * BUILD.drill) * (1 + o.wits * GOVERN.wise) * (o.trait === 'drillmaster' ? BAND.drillmaster : 1); for (const m of men ) m.xp += Math.round(xp); }
if (d.aim === 2) { upgrades(); recruits(); } else { recruits(); upgrades(); }
d.last = [c.stats.days, work, level, hired, raised, spent, poor];
return work || hired || raised || poor ? { k: 'govern', id: o.id, site } : null;
}
export function govern(c ) {
const evs = []; for (const o of c.officers) if (o.post.k === 'governor' && c.sites[o.post.site]?.owner === YOU) { const e = round(c, o, o.post.site); if (e) evs.push(e); } return evs;
}
