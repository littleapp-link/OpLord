/*! OpLord (c) 2026 littleapp.link */
import { chance } from '../rng.js';
import { SITES, closestSite } from './places.js';
import { hostile } from './politics.js';
import { withYou } from './rest.js';
import { YOU } from './types.js';
import { DAY } from '../../config/world.js';
import { FOOD, MORALE } from '../../config/road.js';
export { FOOD, MORALE };
export const FOODS = ['bread', 'pickles', 'meat'] ;
export const mouths = (c ) => 1 + withYou(c).length + Math.ceil(c.captives.length * FOOD.captive);
export const foodDays = (c ) => Math.floor((c.food[0] + c.food[1] + c.food[2] ) / mouths(c));
export const foodKinds = (c ) => c.food.filter((n) => n > 0).length;
export function foodsAt(c , site ) {
const S = SITES[site], o = c.sites[site]?.owner; if (!S || o === undefined || (o !== YOU && (hostile(c, o) || S.kind === 'outpost'))) return [];
return S.kind === 'outpost' ? [0] : S.kind === 'town' ? [0, 1] : S.kind === 'settlement' ? (site % 2 ? [0, 2] : [0, 1]) : [0, 1, 2];
}
export function foodPrice(c , site , kind , days ) {
const room = Math.max(0, mouths(c) * FOOD.most - c.food.reduce((a, b) => a + b, 0)), units = Math.min(Math.ceil(room), Math.ceil(mouths(c) * days));
return { units, chits: Math.ceil(units * FOOD.price[kind] * (c.sites[site] .owner === YOU ? FOOD.own : 1)) };
}
export function buyFood(c , site , kind , days ) {
if (!foodsAt(c, site).includes(kind)) return { ok: false, why: 'stock' };
const q = foodPrice(c, site, kind, days); if (q.units <= 0) return { ok: false, why: 'packs' }; if (c.hero.chits < q.chits) return { ok: false, why: 'chits' };
c.hero.chits -= q.chits; c.food[kind] += q.units; return { ok: true, chits: q.chits };
}
export function restock(c , site ) {
if (c.flags['nocook'] === 1) return [];
const kinds = foodsAt(c, site), all = mouths(c), before = c.hero.chits; if (!kinds.length || foodDays(c) >= FOOD.days) return [];
const need = () => all * FOOD.days - c.food.reduce((a, b) => a + b, 0), one = c.sites[site] .owner === YOU ? FOOD.own : 1;
const buy = (k , want ) => { const n = Math.floor(Math.min(want, need(), Math.max(0, c.hero.chits - FOOD.purse) / (FOOD.price[k] * one))); if (n > 0) { c.food[k] += n; c.hero.chits -= Math.ceil(n * FOOD.price[k] * one); } };
for (const k of kinds) buy(k, Math.ceil((all * FOOD.days) / kinds.length) - c.food[k] );
buy(0, need());
return before > c.hero.chits ? [{ k: 'food', what: 'bought', n: foodDays(c), cost: before - c.hero.chits }] : [];
}
export const cheer = (c , n ) => { c.morale = Math.max(0, Math.min(100, Math.round(c.morale + n))); };
export function moods(c ) {
const kinds = Math.max(0, foodKinds(c) - 1) * MORALE.kind, renown = Math.round(c.hero.renownLevel * MORALE.renown), days = Math.floor((c.t - (c.flags['slept'] ?? 0)) / DAY), tired = Math.max(MORALE.tiredMost, Math.min(0, (days - MORALE.march) * MORALE.tired)) || 0, hungry = c.hunger > 0 ? MORALE.hungry : 0;
return { kinds, renown, tired, hungry, aim: Math.max(0, Math.min(100, MORALE.base + kinds + renown + tired + hungry)) };
}
export function mealtime(c ) {
const evs = [], at = closestSite(c.x, c.y); if (at && Math.hypot(at.x - c.x, at.y - c.y) <= at.r) evs.push(...restock(c, at.id));
const need = mouths(c); let left = need;
for (let turn = 0; turn < 3 && left > 0; turn++) { const have = c.food.flatMap((n, k) => (n > 0 ? [k] : [])); if (!have.length) break; const each = Math.ceil(left / have.length); for (const k of have) { const n = Math.min(each, left, c.food[k] ); c.food[k] -= n; left -= n; } }
if (!c.band.length) { c.hunger = 0; c.morale = Math.max(c.morale, MORALE.base); return evs; }
if (left > 0) { c.hunger++; cheer(c, MORALE.hungry * (left / need)); evs.push({ k: 'food', what: 'hungry', n: Math.ceil(left), cost: 0 }); } else { c.hunger = 0; if (foodDays(c) < FOOD.low) evs.push({ k: 'food', what: 'low', n: foodDays(c), cost: 0 }); }
cheer(c, (moods(c).aim - c.morale) * MORALE.pull);
if (c.morale < MORALE.low) { const n = c.band.length; c.band = c.band.filter(() => !chance(c, MORALE.leave)); if (c.band.length < n) evs.push({ k: 'food', what: 'left', n: n - c.band.length, cost: 0 }); }
return evs;
}
export const stride = (c ) => (!c.band.length ? 1 : c.morale < MORALE.low ? MORALE.slow : c.morale >= MORALE.high ? MORALE.quick : 1);
export const heart = (c ) => (c.morale - 50) * MORALE.fight;
