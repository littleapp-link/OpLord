/*! OpLord (c) 2026 littleapp.link */
import { chance, int } from '../rng.js';
import { newSoldier, bandLimit } from './band.js';
import { addRenown, gain, loseRenown } from './hero.js';
import { addStanding, crime, landOf } from './politics.js';
import { cheer } from './food.js';
import { goodsCarried, goodsRoom } from './trade.js';
import { RAIDERS } from './types.js';
export const MEETINGS = {
thirsty: [{ cost: 15, good: { renown: 3, standing: 2 } }, { good: {} }], deserter: [{ risk: 0.25, good: { men: 1 }, bad: { chits: -30 } }, { good: { chits: 25, standing: 2 } }],
gambler: [{ cost: 40, risk: 0.52, good: { chits: 90 }, bad: {} }, { good: {} }], bunker: [{ risk: 0.35, good: { scrap: 4, item: 'revolver' }, bad: { hp: -0.35 } }, { good: { scrap: 1 } }],
doctor: [{ cost: 35, good: { hp: 1, medkits: 1 } }, { good: {} }], orphans: [{ cost: 50, good: { renown: 6, standing: 4 } }, { good: { renown: -1 } }],
toll: [{ cost: 30, good: {} }, { risk: 0.45, good: { chits: 45, renown: 2 }, bad: { hp: -0.25 } }], grave: [{ good: { chits: 60, renown: -4, stars: 1 } }, { good: { renown: 2 } }],
sick: [{ medkit: 1, good: { renown: 4, men: 1 } }, { good: {} }], fuelman: [{ cost: 30, good: { fuel: 5 } }, { risk: 0.5, good: { fuel: 5 }, bad: { stars: 1, standing: -6 } }],
};
const NO_ROOM = 40, KIND = 3;
export const MEETS = Object.keys(MEETINGS);
export const canChoose = (c , id , i ) => { const w = MEETINGS[id] [i]; return c.hero.chits >= (w.cost ?? 0) && c.hero.medkits >= (w.medkit ?? 0); };
export function meeting(c ) { const l = [...MEETS].sort((a, b) => (c.flags[`meet:${a}`] ?? -1) - (c.flags[`meet:${b}`] ?? -1)).slice(0, 4), id = l[int(c, 0, l.length - 1)] ; c.flags[`meet:${id}`] = c.t; return id; }
export function choose(c , id , i ) {
const w = MEETINGS[id] [i], h = c.hero, evs = [], was = { chits: h.chits, medkits: h.medkits, renown: h.renown, hp: h.hp, men: c.band.length, goods: { ...h.goods }, morale: c.morale }, got = { chits: 0, medkits: 0, goods: [], renown: 0, standing: 0, land: -1, men: 0, hp: 0, item: null, stars: 0, morale: 0 }; if (!canChoose(c, id, i)) return { bad: false, evs, got }; h.chits -= w.cost ?? 0; h.medkits -= w.medkit ?? 0;
const bad = w.risk !== undefined && chance(c, w.risk), p = bad ? w.bad ?? {} : w.good, land = landOf(c, c.x, c.y);
if (p.chits) h.chits = Math.max(0, h.chits + p.chits); if (p.medkits) h.medkits += p.medkits; if (p.hp) h.hp = Math.min(1, Math.max(0.1, h.hp + p.hp)); if (p.item) gain(c, p.item);
for (const g of ['scrap', 'seeds', 'medicine', 'fuel'] ) if (p[g]) h.goods[g] = (h.goods[g] ?? 0) + Math.min(p[g] , Math.max(0, goodsRoom(c) - goodsCarried(c)));
if (p.renown) { if (p.renown > 0) evs.push(...addRenown(c, p.renown)); else loseRenown(c, -p.renown); } if (p.standing && land < RAIDERS) { const n = c.standing[land] ; addStanding(c, land, p.standing); got.standing = c.standing[land] - n; got.land = land; } if (p.stars) crime(c, true, p.stars);
for (let k = 0; k < (p.men ?? 0); k++) if (c.band.length < bandLimit(c)) c.band.push(newSoldier(c, -1, 'rookie', 0)); else h.chits += NO_ROOM;
if (c.band.length && (p.renown ?? 0) !== 0) cheer(c, p.renown > 0 ? KIND : -KIND);
Object.assign(got, { chits: h.chits - was.chits, medkits: h.medkits - was.medkits, renown: h.renown - was.renown, hp: Math.round((h.hp - was.hp) * 100), men: c.band.length - was.men, item: p.item ?? null, stars: p.stars ?? 0, morale: c.morale - was.morale, goods: Object.entries(h.goods).filter(([g, n]) => n !== (was.goods[g] ?? 0)).map(([g, n]) => [g, n - (was.goods[g] ?? 0)] ) });
return { bad, evs, got };
}
