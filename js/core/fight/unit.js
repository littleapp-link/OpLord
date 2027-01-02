/*! OpLord (c) 2026 littleapp.link */
import { FACTIONS } from '../../data/tables.js';
import { int, range } from '../rng.js';
import { FIGHT, weaponOf } from './combat.js';
const SIZE = 160;
const RAIDER = FACTIONS.find((f) => f.id === 'raiders') ;
export function addUnit(w , kind , side , x , y , arms , o = {}) {
const f = kind === 'raiders' ? RAIDER : { hp: 1, damage: 1, taken: 1, melee: 1, aim: 1, speed: 1 }, hp = Math.round((kind === 'you' ? 120 : 100) * f.hp);
const u = {
id: w.nextId++, side, kind, variant: int(w, 0, 7), group: side, x, y, vx: 0, vy: 0, dir: Math.PI / 2, hp, maxHp: hp, damage: f.damage, taken: f.taken, melee: f.melee, aim: f.aim, pace: f.speed,
arms, w: 0, ammo: arms.map((a) => weaponOf(a).mag ?? 0), reload: 0, cd: 0, act: 'idle', actT: 0, move: 'slash', way: 1, blockT: 9, still: 0, stamina: 100, hurtT: 99, heal: 0, medkits: 0,
horse: null, chargeT: 0, ridden: [], rideT: 0, mind: 'idle', target: null, seenT: 99, lastX: x, lastY: y, homeX: x, homeY: y, think: range(w, 0, 0.4), wait: 0, goX: x, goY: y, run: false, nerve: false, sidestep: 1, swingSeen: 0, aimT: 0, look: kind, cls: 'rookie', rank: 0, ref: -1, mine: side === 0 && kind !== 'you', pinT: 0, wall: false, bombs: 0, kills: 0, slot: 0, ...o,
};
w.units.push(u); w.heads[u.group] = (w.heads[u.group] ?? 0) + 1; w.morale[u.group] ??= FIGHT.morale;
return u;
}
export const emptyWorld = (seed ) => ({ v: 1, rng: seed | 0, tick: 0, stage: 0, size: SIZE, steady: 1, walls: [], units: [], horses: [], nextId: 1, morale: {}, heads: {}, over: null, felled: 0, orders: {}, hornT: 0, hornCd: 0, siege: null, ranAway: [], shockT: {}, perks: {}, gateMul: 1, fightT: 0, sight: 1, gunRange: 1, youRange: 1, youReload: 1, youGallop: 12, safeT: 0, forge: {}, full: false, drive: { road: false, storm: false, fuel: true } });
