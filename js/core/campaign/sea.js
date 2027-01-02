/*! OpLord (c) 2026 littleapp.link */
import { GOODS, WEAPONS } from '../../data/tables.js';
import { chance, int } from '../rng.js';
import { PORTS, berth } from '../world/sea.js';
import { addRenown, gain } from './hero.js';
import { SITES } from './places.js';
import { hostile } from './politics.js';
import { goodsCarried, goodsRoom } from './trade.js';
import { RAIDERS, YOU } from './types.js';
import { SHIPS, SEA } from '../../config/money.js';
import { DAY } from '../../config/world.js';
export { SHIPS, SEA };
export const portOf = (site ) => PORTS.some((p) => p.site === site);
export const harbourOpen = (c , site ) => { const o = c.sites[site]?.owner; return portOf(site) && o !== undefined && o !== RAIDERS && (o === YOU || !hostile(c, o)); };
export function buyShip(c , site , kind ) {
const s = SHIPS[kind], port = PORTS.find((p) => p.site === site); if (!port || !harbourOpen(c, site)) return { ok: false, why: port ? 'hostile' : 'none' };
const old = c.realm.ship, back = tradeIn(c, site); if (old?.kind === kind && inPort(c, site)) return { ok: false, why: 'already' };
if (c.hero.chits + back < s.price) return { ok: false, why: 'chits' }; c.hero.chits += back - s.price; c.realm.ship = { kind, hp: s.hp, ...berth(port), aboard: false }; return { ok: true };
}
export const shipWorth = (c ) => { const s = c.realm.ship; return s ? Math.round(SHIPS[s.kind].price * SEA.back * Math.max(0.2, s.hp / SHIPS[s.kind].hp)) : 0; };
export const tradeIn = (c , site ) => (inPort(c, site) ? shipWorth(c) : 0);
export const inPort = (c , site ) => { const s = c.realm.ship, p = PORTS.find((q) => q.site === site); return !!s && !!p && harbourOpen(c, site) && Math.hypot(s.x - p.x, s.y - p.y) <= 60; };
export function sellShip(c , site ) { if (!inPort(c, site)) return { ok: false, why: c.realm.ship ? 'shipAway' : 'none' }; const n = shipWorth(c); c.hero.chits += n; c.realm.ship = null; return { ok: true, chits: n }; }
export const mendPrice = (c ) => { const s = c.realm.ship; return s ? Math.ceil((SHIPS[s.kind].hp - s.hp) * SEA.mend) : 0; };
export function mendShip(c , site ) { if (!inPort(c, site)) return { ok: false, why: c.realm.ship ? 'shipAway' : 'none' }; const n = mendPrice(c); if (!n) return { ok: false, why: 'whole' }; if (c.hero.chits < n) return { ok: false, why: 'chits' }; c.hero.chits -= n; c.realm.ship .hp = SHIPS[c.realm.ship .kind].hp; return { ok: true }; }
const fresh = (c , key , days ) => (c.flags[key] ?? -1e9) <= c.t - days * DAY;
export const wreckFull = (c , i ) => fresh(c, `wreck:${i}`, SEA.wreckDays);
export function salvage(c , i ) {
if (!wreckFull(c, i)) return { ok: false, why: 'empty' }; const room = goodsRoom(c) - goodsCarried(c); if (room < 1) return { ok: false, why: 'room' };
c.flags[`wreck:${i}`] = c.t; const scrap = Math.min(room, int(c, 3, 7)), fuel = Math.min(room - scrap, int(c, 1, 5)); c.hero.goods['scrap'] = (c.hero.goods['scrap'] ?? 0) + scrap; c.hero.goods['fuel'] = (c.hero.goods['fuel'] ?? 0) + fuel; return { ok: true, scrap, fuel };
}
export const isleHeld = (c , i ) => fresh(c, `isle:${i}`, SEA.isleDays);
export function treasure(c , i ) {
c.flags[`isle:${i}`] = c.t; const chits = int(c, 140, 300); c.hero.chits += chits; const fine = WEAPONS.filter((w) => w.price >= 180 && w.price <= 400), item = chance(c, 0.6) ? fine[int(c, 0, fine.length - 1)] .id : null; if (item) gain(c, item);
const good = GOODS[int(c, 0, GOODS.length - 1)] .id, n = Math.min(4, Math.max(0, goodsRoom(c) - goodsCarried(c))); c.hero.goods[good] = (c.hero.goods[good] ?? 0) + n; return { chits, item, evs: addRenown(c, 8) };
}
export const portName = (site ) => SITES[site] .name;
