/*! OpLord (c) 2026 littleapp.link */
import { cheaper, dearer, inStock, traded } from './market.js';
import { FACTIONS, GEAR, GOODS, WEAPONS } from '../../data/tables.js';
import { rand } from '../rng.js';
import { today } from './band.js';
import { gain, wearNew } from './hero.js';
import { SITES, firstOwner } from './places.js';
import { onWing } from './officers.js';
import { hostile } from './politics.js';
import { YOU } from './types.js';
import { TRADE, SMITH, BIKES, SHIPS, FUEL } from '../../config/money.js';
import { MARCH } from '../../config/world.js';
export { TRADE, SMITH, BIKES };
export function fixed(...n ) { let h = 0x9e3779b9 | 0; for (const v of n) { h = Math.imul(h ^ (v | 0), 0x01000193); h ^= h >>> 15; } return rand({ rng: h }); }
const MADE = {
'refinery-crew': ['fuel'], 'highway-kin': ['fuel'], 'free-harbour': ['fuel'], 'scrap-kings': ['scrap'], 'rail-union': ['scrap'], 'pit-miners': ['scrap'], 'iron-legion': ['scrap'],
'green-dome': ['medicine', 'seeds'], 'canal-folk': ['seeds'], 'dam-wardens': ['seeds'], 'dust-walkers': ['seeds'], 'glass-city': ['medicine'], 'salt-clan': ['medicine'], 'bunker-guard': ['medicine'],
};
export const BASIC_GOODS = 4;
const LAND = [['hides', 'pottery'], ['pottery', 'cloth'], ['hides', 'cloth'], ['salt', 'hides'], ['pottery', 'salt'], ['honey', 'cloth']] ;
export const specialOf = (site ) => { const s = SITES[site]; return s?.kind === 'settlement' ? LAND[s.region] [s.id % 2] : null; };
export const madeAt = (site ) => { const own = specialOf(site); return [...(MADE[FACTIONS[firstOwner(site)]?.id ?? ''] ?? []), ...(own ? [own] : [])]; };
export const sells = (site , good ) => GOODS.findIndex((g) => g.id === good) < BASIC_GOODS || specialOf(site) === good;
export const specialLeft = (c , site ) => inStock(c, site, GOODS.findIndex((g) => g.id === specialOf(site)));
export function goodsPrice(c , site , good , way ) {
const i = GOODS.findIndex((g) => g.id === good), g = GOODS[i];
if (!g) return 0;
const card = c.event?.card, season = good === 'fuel' && card === 'fuel-shortage' ? 2 : good === 'seeds' && card === 'harvest' ? 0.5 : 1;
const buy = Math.max(2, Math.round(g.price * (i >= BASIC_GOODS ? (specialOf(site) === good ? (c.sites[site] .owner === YOU ? TRADE.specialOwn : TRADE.specialMade) : TRADE.specialAway) : madeAt(site).includes(good) ? TRADE.made : TRADE.elsewhere) * (c.prices[i] ?? 1) * season));
return way === 'buy' ? Math.round(buy * dearer(c, site, i)) : Math.max(1, Math.floor(buy * TRADE.goodsBack * cheaper(c, site, i)));
}
export const worth = (item ) => (item === 'medkit' ? TRADE.medkit : (WEAPONS.find((w) => w.id === item) ?? GEAR.find((g) => g.id === item))?.price ?? 0);
const wornLeft = (c , item ) => c.flags[`worn:${item}`] ?? 0;
export function sellPrice(c , item , n = 1) {
const w = Math.min(n, wornLeft(c, item));
return w * Math.floor(worth(item) * TRADE.wornBack) + (n - w) * Math.floor(worth(item) * TRADE.gearBack);
}
export const markWorn = (c , item ) => { c.flags[`worn:${item}`] = wornLeft(c, item) + 1; };
const BASIC = ['machete', 'rebar-spear', 'iron-staff', 'pipe-pistol', 'pipe-bomb', 'goggles', 'hard-hat', 'duster', 'wraps', 'water-flask'];
const MEDIUM = ['twin-cleavers', 'sledgehammer', 'revolver', 'sawn-off', 'scrap-rifle', 'tyre-vest', 'road-boots', 'bandolier'];
const FINE = ['shock-pike', 'pump-shotgun', 'hunting-rifle', 'submachine-gun', 'riot-helmet', 'plate-rig', 'steel-boots', 'scope'];
const KNOWN = { 'dam-wardens': 'hard-hat', 'refinery-crew': 'pipe-bomb', 'sand-riders': 'rebar-spear', 'rail-union': 'scrap-rifle', 'bunker-guard': 'scrap-rifle', 'salt-clan': 'hunting-rifle', 'scrap-kings': 'sledgehammer', 'green-dome': 'water-flask', 'night-market': 'sawn-off', 'storm-watch': 'road-boots', 'pit-miners': 'pipe-bomb', 'canal-folk': 'rebar-spear', 'dust-walkers': 'iron-staff', 'glass-city': 'scope', 'highway-kin': 'sawn-off', 'bone-hunters': 'rebar-spear', 'free-harbour': 'revolver', 'iron-legion': 'plate-rig' };
export function stockOf(c , site ) {
const s = SITES[site], owner = c.sites[site]?.owner;
if (!s || owner === undefined || s.kind === 'outpost') return [];
const day = today(c), k = s.kind, has = (p , salt ) => (_ , i ) => fixed(site, day, salt, i) < p;
const list = k === 'settlement' ? BASIC.filter(has(0.4, 1)) : k === 'town' ? [...BASIC.filter(has(0.8, 1)), ...MEDIUM.filter(has(0.2, 2))] : k === 'city' ? [...BASIC, ...MEDIUM.filter(has(0.75, 2)), ...FINE.filter(has(0.2, 3))] : [...BASIC, ...MEDIUM, ...FINE];
const known = k === 'settlement' ? undefined : KNOWN[FACTIONS[firstOwner(site)]?.id ?? ''];
if (k === 'citadel' && (owner === YOU || (c.standing[owner] ?? 0) >= TRADE.beltStanding)) list.push('belt-gun');
return [...new Set(['medkit', 'machete', ...(known ? [known] : []), ...list])].map((item) => ({ item, price: worth(item) }));
}
const isGood = (id ) => GOODS.some((g) => g.id === id);
export const goodsCarried = (c ) => Object.values(c.hero.goods).reduce((a, b) => a + b, 0);
export const goodsRoom = (c ) => TRADE.carry + (c.realm.ship ? SHIPS[c.realm.ship.kind].hold : 0) + (carOf(c.hero.mount) === 'truck' ? TRADE.truck : c.hero.mount ? TRADE.horse : 0) + c.band.filter((s) => s.cls === 'support').length * TRADE.support;
const clean = (b ) => Object.values(b).every((n) => Number.isInteger(n) && n >= 0);
export function quote(c , site , give , take ) {
let sum = 0;
for (const [id, n] of Object.entries(give)) sum += isGood(id) ? goodsPrice(c, site, id, 'sell') * n : sellPrice(c, id, n);
for (const [id, n] of Object.entries(take)) sum -= (isGood(id) ? goodsPrice(c, site, id, 'buy') : worth(id)) * n;
return sum;
}
export function deal(c , site , give , take ) {
const h = c.hero, s = SITES[site], owner = c.sites[site]?.owner, no = (why ) => ({ ok: false , why });
if (!s || owner === undefined || s.kind === 'outpost') return no('noTrader');
if (owner !== YOU && hostile(c, owner)) return no('hostile');
if (!clean(give) || !clean(take)) return no('none');
const stock = new Set(stockOf(c, site).map((q) => q.item)), has = (id ) => (id === 'medkit' ? h.medkits : isGood(id) ? h.goods[id] ?? 0 : h.bag.filter((b) => b === id).length);
for (const [id, n] of Object.entries(give)) if (n > has(id)) return no('notYours');
for (const [id, n] of Object.entries(take)) if (n > 0 && (isGood(id) ? !sells(site, id) : !stock.has(id))) return no('stock'); else if (n > 0 && id === specialOf(site) && n > specialLeft(c, site)) return no('sold');
const count = (b ) => Object.entries(b).reduce((n, [id, k]) => n + (isGood(id) ? k : 0), 0);
if (count(take) > 0 && goodsCarried(c) - count(give) + count(take) > goodsRoom(c)) return no('room');
const net = quote(c, site, give, take), both = (id ) => GOODS.findIndex((g) => g.id === id);
if (h.chits + net < 0) return no('chits');
for (const [id, n] of Object.entries(take)) if (isGood(id)) traded(c, site, both(id), n);
for (const [id, n] of Object.entries(give)) if (isGood(id)) traded(c, site, both(id), -n);
h.chits += net;
for (const [id, n] of Object.entries(give)) {
if (isGood(id)) h.goods[id] = (h.goods[id] ?? 0) - n;
else if (id === 'medkit') h.medkits -= n;
else {
for (let i = 0; i < n; i++) h.bag.splice(h.bag.lastIndexOf(id), 1);
const w = Math.max(0, wornLeft(c, id) - n);
if (w) c.flags[`worn:${id}`] = w; else delete c.flags[`worn:${id}`];
}
}
for (const [id, n] of Object.entries(take)) if (isGood(id)) h.goods[id] = (h.goods[id] ?? 0) + n; else for (let i = 0; i < n; i++) { gain(c, id); if (i === 0) wearNew(c, id); }
return { ok: true, chits: net };
}
export const smithPrice = (c , id ) => { const n = (c.hero.forge[id] ?? 0) + 1; return { chits: Math.round((40 + worth(id) * SMITH.share) * n), scrap: SMITH.scrap * n }; };
export function better(c , id ) {
const h = c.hero; if (!h.arms.includes(id)) return { ok: false, why: 'none' }; if ((h.forge[id] ?? 0) >= SMITH.most) return { ok: false, why: 'top' };
const p = smithPrice(c, id); if (h.chits < p.chits) return { ok: false, why: 'chits' }; if ((h.goods['scrap'] ?? 0) < p.scrap) return { ok: false, why: 'scrap' };
h.chits -= p.chits; h.goods['scrap'] = h.goods['scrap'] - p.scrap; h.forge[id] = (h.forge[id] ?? 0) + 1; return { ok: true };
}
export const FORGE = { chits: 0.45, per: 45, plus: 2, stock: [...BASIC.slice(0, 4), ...MEDIUM.slice(0, 5), 'shock-pike', 'pump-shotgun', 'hunting-rifle', 'submachine-gun'] } ;
export const forgePrice = (id ) => ({ chits: Math.round(worth(id) * FORGE.chits), scrap: Math.min(24, FORGE.plus + Math.ceil(worth(id) / FORGE.per)) });
export function forgeNew(c , id ) {
if (!FORGE.stock.includes(id)) return { ok: false, why: 'none' }; const p = forgePrice(id), h = c.hero; if (h.chits < p.chits) return { ok: false, why: 'chits' }; if ((h.goods['scrap'] ?? 0) < p.scrap) return { ok: false, why: 'scrap' };
h.chits -= p.chits; h.goods['scrap'] = h.goods['scrap'] - p.scrap; const r = rand(c), n = Math.max(h.forge[id] ?? 0, r < 0.45 ? 0 : r < 0.85 ? 1 : 2); if (n) h.forge[id] = n; gain(c, id); return { ok: true, n };
}
export const carOf = (m ) => (m ? (['bike', 'buggy', 'truck'] ).find((k) => TRADE.mounts[k].gallop === m.gallop) : undefined);
export const tankMost = (c ) => { const k = carOf(c.hero.mount); return k ? FUEL.tank[k] * FUEL.metres : 0; };
export const tankLeft = (c ) => Math.min(tankMost(c), c.flags['tank'] ?? 0);
export const rangeLeft = (c ) => ((tankLeft(c) + (c.hero.goods['fuel'] ?? 0) * FUEL.metres) / (onWing(c, 3) ? FUEL.wrench : 1)) * MARCH.tank;
export function burnFuel(c , metres ) {
if (!tankMost(c)) return true;
let left = tankLeft(c) - metres * (onWing(c, 3) ? FUEL.wrench : 1);
while (left <= 0 && (c.hero.goods['fuel'] ?? 0) > 0) { c.hero.goods['fuel'] -= 1; left += FUEL.metres; }
c.flags['tank'] = Math.max(0, Math.round(left * 100) / 100); return left > 0;
}
export function fillPrice(c , site ) { const units = Math.ceil((tankMost(c) - tankLeft(c)) / FUEL.metres - 0.05); return { units: Math.max(0, units), chits: Math.max(0, units) * goodsPrice(c, site, 'fuel', 'buy') }; }
export function fillUp(c , site ) {
const q = fillPrice(c, site); if (!q.units) return { ok: false, why: 'full' }; if (c.hero.chits < q.chits) return { ok: false, why: 'chits' };
c.hero.chits -= q.chits; c.flags['tank'] = tankMost(c); return { ok: true };
}
export const sellsBikes = (site ) => ['refinery-crew', 'highway-kin'].includes(FACTIONS[firstOwner(site)]?.id ?? '') && ['town', 'city', 'citadel'].includes(SITES[site] .kind);
export function buyBikes(c , site , n ) {
const owner = c.sites[site]?.owner; if (owner === undefined || !sellsBikes(site)) return { ok: false, why: 'none' }; if (owner !== YOU && hostile(c, owner)) return { ok: false, why: 'hostile' };
if (c.realm.bikes + n > BIKES.most) return { ok: false, why: 'full' }; if (c.hero.chits < BIKES.price * n) return { ok: false, why: 'chits' };
c.hero.chits -= BIKES.price * n; c.realm.bikes += n; return { ok: true };
}
export const bikesReady = (c ) => (c.flags['bikesDry'] ? 0 : c.realm.bikes);
export function fuelBikes(c ) { const need = Math.ceil(c.realm.bikes / 4), has = c.hero.goods['fuel'] ?? 0; if (!need) { delete c.flags['bikesDry']; return; } if (has >= need) { c.hero.goods['fuel'] = has - need; delete c.flags['bikesDry']; } else c.flags['bikesDry'] = 1; }
export function buyMount(c , site , kind ) {
const s = SITES[site], owner = c.sites[site]?.owner, m = TRADE.mounts[kind];
if (!s || owner === undefined || !m || s.kind === 'outpost' || (s.kind === 'settlement') !== (kind === 'nag')) return { ok: false, why: 'none' };
if ((kind === 'buggy' || kind === 'truck') && s.kind !== 'city' && s.kind !== 'citadel') return { ok: false, why: 'none' };
if (kind === 'bike' && !sellsBikes(site)) return { ok: false, why: 'none' };
if (kind === 'nag') { if (c.hero.mount) return { ok: false, why: 'mounted' }; }
else if (owner !== YOU && hostile(c, owner)) return { ok: false, why: 'hostile' };
if (c.hero.chits < m.price) return { ok: false, why: 'chits' };
c.hero.chits -= m.price; c.hero.mount = { hp: m.hp, max: m.hp, gallop: m.gallop }; c.flags['tank'] = tankMost(c);
return { ok: true };
}
export const boxHere = (c , site ) => { if (site === -1) { const b = c.realm.base; return !!b && b.build[2] > 0 && Math.hypot(b.x - c.x, b.y - c.y) < 16; } const k = SITES[site]?.kind, o = c.sites[site]?.owner; return o !== undefined && (o === YOU || ((k === 'city' || k === 'citadel') && !hostile(c, o))); };
export function rentBox(c , site ) {
if (!boxHere(c, site)) return { ok: false, why: 'none' };
if (c.hero.box.rented) return { ok: false, why: 'already' };
if (c.hero.chits < TRADE.box) return { ok: false, why: 'chits' };
c.hero.chits -= TRADE.box; c.hero.box.rented = true;
return { ok: true };
}
export function boxMove(c , site , m ) {
const h = c.hero, b = h.box;
if (!b.rented || !boxHere(c, site)) return { ok: false, why: 'none' };
if ('chits' in m) {
if (!Number.isInteger(m.chits) || h.chits < m.chits || b.chits < -m.chits) return { ok: false, why: 'chits' };
h.chits -= m.chits; b.chits += m.chits;
return { ok: true };
}
const [from, to, i] = 'put' in m ? [h.bag, b.items, m.put] : [b.items, h.bag, m.take] , id = from[i];
if (id === undefined) return { ok: false, why: 'none' };
if (to === b.items && b.items.length >= TRADE.boxItems) return { ok: false, why: 'full' };
from.splice(i, 1); to.push(id);
return { ok: true };
}
