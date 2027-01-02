/*! OpLord (c) 2026 littleapp.link */
import { chance, int } from '../rng.js';
import { dry, isleAt } from '../world/sea.js';
import { gainXp } from './band.js';
import { bandLimit } from './band.js';
import { SITES, WORLD, far } from './places.js';
import { BASE } from '../../config/money.js';
export { BASE };
export const BASE_WORKS = ['beds', 'yard', 'store', 'watch'] ;
export const baseRoom = (c ) => BASE.room + (c.realm.base?.build[3] ?? 0) * BASE.watch;
export const atBase = (c , x = c.x, y = c.y) => !!c.realm.base && far(c.realm.base.x, c.realm.base.y, x, y) < BASE.reach;
export function canFound(c ) {
if (c.realm.base) return { ok: false, why: 'already' }; if (c.realm.ship?.aboard) return { ok: false, why: 'none' };
if (!(dry(c.x, c.y, 25) || isleAt(c.x, c.y, -18)) || SITES.some((s) => far(s.x, s.y, c.x, c.y) < s.r + BASE.gap)) return { ok: false, why: 'tooNear' };
if (c.hero.chits < BASE.price) return { ok: false, why: 'chits' }; return (c.hero.goods['scrap'] ?? 0) < BASE.scrap ? { ok: false, why: 'scrap' } : { ok: true };
}
export function found(c ) {
const can = canFound(c); if (!can.ok) return can; c.hero.chits -= BASE.price; c.hero.goods['scrap'] = c.hero.goods['scrap'] - BASE.scrap;
c.realm.base = { x: Math.round(c.x), y: Math.round(c.y - 6), build: [0, 0, 0, 0], men: [] }; return { ok: true };
}
export const basePrice = (c , w ) => { const n = c.realm.base?.build[w] ?? 0; return (w === 2 && n > 0 ? undefined : BASE.work[n]) ?? null; };
export function buildBase(c , w ) { const b = c.realm.base, p = basePrice(c, w); if (!b) return { ok: false, why: 'none' }; if (p === null || b.build[w] === undefined) return { ok: false, why: 'top' }; if (c.hero.chits < p) return { ok: false, why: 'chits' }; c.hero.chits -= p; b.build[w] ++; return { ok: true }; }
export function abandon(c ) { const b = c.realm.base; if (!b) return { ok: false, why: 'none' }; c.band.push(...b.men.slice(0, Math.max(0, bandLimit(c) - c.band.length))); c.realm.base = null; return { ok: true }; }
export function leaveAtBase(c , ids ) { const b = c.realm.base; if (!b || !atBase(c)) return { ok: false, why: 'none' }; if (b.men.length + ids.length > baseRoom(c)) return { ok: false, why: 'full' }; const go = c.band.filter((s) => ids.includes(s.id)); c.band = c.band.filter((s) => !ids.includes(s.id)); b.men.push(...go); return { ok: true }; }
export function takeFromBase(c , ids ) { const b = c.realm.base; if (!b || !atBase(c)) return { ok: false, why: 'none' }; if (c.band.length + ids.length > bandLimit(c)) return { ok: false, why: 'full' }; c.band.push(...b.men.filter((s) => ids.includes(s.id))); b.men = b.men.filter((s) => !ids.includes(s.id)); return { ok: true }; }
export const bedHeal = (c ) => 0.4 + 0.3 * (c.realm.base?.build[0] ?? 0);
export function baseDawn(c ) {
const b = c.realm.base; if (!b) return []; for (const s of b.men) { s.hp = Math.min(1, s.hp + 0.25 + b.build[0] * 0.2); if (b.build[1]) gainXp(c, s, BASE.yardXp * b.build[1] ); }
if (atBase(c) || !chance(c, BASE.raid)) return []; const n = 4 + c.hero.renownLevel * 2 + int(c, 0, 4), us = b.men.reduce((k, s) => k + 1 + s.rank * 0.5, 0) * (1 + b.build[3] * 0.25);
if (us >= n) { for (const s of b.men) gainXp(c, s, 15); return [{ k: 'base', what: 'held', n }]; }
const lost = Math.min(b.men.length, Math.ceil(b.men.length * BASE.worn)); b.men.splice(0, lost); const up = b.build.flatMap((k, i) => (k > 0 ? [i] : [])); if (up.length) b.build[up[int(c, 0, up.length - 1)] ] --; return [{ k: 'base', what: 'robbed', n: lost }];
}
