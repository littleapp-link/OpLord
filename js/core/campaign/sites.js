/*! OpLord (c) 2026 littleapp.link */
import { chance, range } from '../rng.js';
import { BUILD, garrisonCap, growth, law, levelOf, wealthTax } from './build.js';
import { CAPTURABLE, SITES, far, firstOwner, kindOf } from './places.js';
import { bandLimit, gainXp } from './band.js';
import { addMerit } from './officers.js';
import { garrisonOf, governorOf, transfer } from './wars.js';
import { RAIDERS, YOU } from './types.js';
import { TAX, HOLD, VILLAGE_TAX } from '../../config/money.js';
export { TAX, HOLD, VILLAGE_TAX };
export function taxOf(c , site ) {
if (SITES[site] .kind === 'settlement') { const q = c.sites[site] ; return Math.round(VILLAGE_TAX.base + (VILLAGE_TAX.rich * q.wealth) / 100 + VILLAGE_TAX.militia * q.militia); }
const s = c.sites[site] , g = governorOf(c, site);
const gov = g ? (1 + g.wits * HOLD.wits) * (g.trait === 'steward' ? 1 + HOLD.steward : 1) : 1;
return Math.round(kindOf(site).tax * TAX[s.tax].rate * (HOLD.base * 100 + s.loyalty) * gov * (s.fief ? HOLD.fief : 1) * wealthTax(s.wealth) * (1 + levelOf(c, site, 'market') * BUILD.tax) * (law(c, 'free-trade') ? 0.9 : 1) * (c.realm.spouse !== null ? 1.1 : 1) * (s.vassal !== null ? 1 - (law(c, 'land-grants') ? 0.35 : 0.5) : 1) / 100);
}
export const loyaltyADay = (c , site ) => TAX[c.sites[site] .tax].loyalty + levelOf(c, site, 'farm') * BUILD.farmCalm - (law(c, 'conscription') ? 1 : 0) + (c.sites[site] .wealth >= 75 ? 1 : 0) + Math.round((governorOf(c, site)?.wits ?? 0) / HOLD.calmWits);
export function setTax(c , site , tax ) {
if (c.sites[site]?.owner !== YOU || SITES[site] .kind === 'settlement') return { ok: false, why: 'notYours' };
c.sites[site] .tax = tax; return { ok: true };
}
export function dawn(c ) {
let tax = 0; const evs = [], harvest = c.event?.card === 'harvest' ? 2 : 1;
for (const id of CAPTURABLE) {
const s = c.sites[id] ; if (s.owner !== YOU) continue;
tax += taxOf(c, id);
s.loyalty = Math.max(0, Math.min(100, s.loyalty + loyaltyADay(c, id)));
if (s.loyalty >= HOLD.revoltUnder || !chance(c, HOLD.revolt * (law(c, 'curfew') ? 0.5 : 1))) continue;
evs.push({ k: 'revolt', site: id });
if (garrisonOf(c, id) - s.troops >= garrisonCap(c, id) / 2) { s.loyalty = HOLD.revoltUnder; continue; }
const old = firstOwner(id); c.band.push(...s.left); s.left = [];
transfer(c, id, old < 18 && (c.gone[old] || c.sworn[old]) ? RAIDERS : old); s.loyalty = 60;
}
for (const s of SITES) if (s.kind === 'settlement') { if (c.sites[s.id] .owner === YOU) tax += taxOf(c, s.id); const q = c.sites[s.id] , top = Math.round(HOLD.militia * harvest * (0.5 + q.wealth / 100)) + (q.owner === YOU && law(c, 'open-gates') ? 4 : 0) + (c.flags[`vil:${s.id}:school`] ? 5 : 0); q.militia = Math.max(Math.min(q.militia, top), Math.min(top, q.militia + HOLD.militiaDay * harvest)); }
for (const id of CAPTURABLE) { const s = c.sites[id] , n = levelOf(c, id, 'barracks') * HOLD.yard; if (s.owner === YOU && n) for (const m of s.left) gainXp(c, m, n); }
c.prices = c.prices.map(() => Math.round(range(c, 0.9, 1.2) * 100) / 100);
if (Math.floor(c.t / 480) % 10 === 0) for (const o of [...c.officers]) if (o.post.k === 'governor') addMerit(c, o, HOLD.governorMerit);
return { tax: tax + growth(c), evs };
}
const at = (c , site ) => { const s = SITES[site] ; return far(c.x, c.y, s.x, s.y) <= s.r + 40; };
export function leaveMen(c , site , ids ) {
const s = c.sites[site];
if (!s || s.owner !== YOU || SITES[site] .kind === 'settlement') return { ok: false, why: 'notYours' };
if (!at(c, site)) return { ok: false, why: 'far' };
const men = c.band.filter((m) => ids.includes(m.id));
if (!men.length) return { ok: false, why: 'none' };
if (s.left.length + men.length > garrisonCap(c, site)) return { ok: false, why: 'full' };
s.left.push(...men); c.band = c.band.filter((m) => !men.includes(m));
return { ok: true, n: men.length };
}
export function swapMen(c , site , give , take ) {
const s = c.sites[site]; if (!s || s.owner !== YOU || SITES[site] .kind === 'settlement') return { ok: false, why: 'notYours' }; if (!at(c, site)) return { ok: false, why: 'far' };
const a = c.band.filter((m) => give.includes(m.id)), b = s.left.filter((m) => take.includes(m.id)); if (!a.length || a.length !== b.length) return { ok: false, why: 'none' };
c.band = [...c.band.filter((m) => !a.includes(m)), ...b]; s.left = [...s.left.filter((m) => !b.includes(m)), ...a]; return { ok: true, n: a.length };
}
export function fetchMen(c , site , ids ) {
const s = c.sites[site];
if (!s || s.owner !== YOU) return { ok: false, why: 'notYours' };
if (!at(c, site)) return { ok: false, why: 'far' };
const men = s.left.filter((m) => ids.includes(m.id));
if (!men.length) return { ok: false, why: 'none' };
if (c.band.length + men.length > bandLimit(c)) return { ok: false, why: 'full' };
c.band.push(...men); s.left = s.left.filter((m) => !men.includes(m));
return { ok: true, n: men.length };
}
const SERVICES = {
outpost: ['jobs', 'marshal', 'hire'], settlement: ['trader', 'tavern', 'jobs', 'elder', 'hire'], town: ['trader', 'smith', 'tavern', 'stable', 'jobs', 'lord', 'caravan', 'marshal', 'hire'],
city: ['trader', 'smith', 'tavern', 'stable', 'jobs', 'lord', 'house', 'arena', 'caravan', 'marshal', 'hire', 'box'], citadel: ['trader', 'smith', 'tavern', 'stable', 'jobs', 'lord', 'house', 'arena', 'caravan', 'marshal', 'hire', 'box'],
};
export const servicesOf = (kind ) => SERVICES[kind] ?? [];
