/*! OpLord (c) 2026 littleapp.link */
import { GOODS } from '../../data/tables.js';
import { SITES } from './places.js';
import { BASIC_GOODS, madeAt, specialOf } from './trade.js';
import { MARKET } from '../../config/money.js';
export { MARKET };
export const MIXED = GOODS.length;
const key = (site , i ) => `mk:${site}:${i}`;
export const market = (c , site , i ) => c.flags[key(site, i)] ?? 0;
export const stockMost = (c , site , i ) => { const g = GOODS[i]?.id, w = c.sites[site] .wealth; return !g ? 99 : i >= BASIC_GOODS ? (specialOf(site) === g ? MARKET.special + Math.floor(w / 10) : 0) : madeAt(site).includes(g) ? MARKET.made + Math.floor(w / 10) : MARKET.other + Math.floor(w / 20); };
export const inStock = (c , site , i ) => Math.max(0, Math.floor(stockMost(c, site, i) - Math.max(0, market(c, site, i))));
export function traded(c , site , i , n ) { const v = Math.max(-60, Math.min(60, Math.round((market(c, site, i) + n) * 10) / 10)); if (v) c.flags[key(site, i)] = v; else delete c.flags[key(site, i)]; }
export const dearer = (c , site , i ) => 1 + MARKET.dear * Math.max(0, market(c, site, i));
export const cheaper = (c , site , i , n = 0) => Math.max(MARKET.floor, 1 - MARKET.cheap * (Math.max(0, -market(c, site, i)) + n / 2));
export function marketDawn(c ) {
for (const k of Object.keys(c.flags)) { if (!k.startsWith('mk:')) continue; const [, a, b] = k.split(':'), site = Number(a), i = Number(b), S = SITES[site]; if (!S) { delete c.flags[k]; continue; } const rich = c.sites[site] .wealth / MARKET.rich, v = c.flags[k] ;
const by = v > 0 ? (i < BASIC_GOODS && madeAt(site).includes(GOODS[i] .id) ? MARKET.makesMade : MARKET.makes) + rich : MARKET.uses + rich, w = v > 0 ? Math.max(0, v - by) : Math.min(0, v + by); if (Math.abs(w) < 0.1) delete c.flags[k]; else c.flags[k] = Math.round(w * 10) / 10; }
}
