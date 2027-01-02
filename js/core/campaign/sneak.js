/*! OpLord (c) 2026 littleapp.link */
import { chance } from '../rng.js';
import { isNight } from './clock.js';
import { SITES } from './places.js';
import { hostile } from './politics.js';
import { RAIDERS, YOU } from './types.js';
import { DAY } from '../../config/world.js';
import { SNEAK } from '../../config/road.js';
export { SNEAK };
export const sneakable = (c , site ) => { const o = c.sites[site] .owner; return SITES[site] .kind !== 'settlement' && o !== YOU && o !== RAIDERS && hostile(c, o); };
export const sneakChance = (c , site ) => Math.max(SNEAK.least, Math.min(SNEAK.most, SNEAK.base + (isNight(c) ? SNEAK.night : 0) + c.hero.skill.march * SNEAK.march + c.hero.renownLevel * SNEAK.fame + (SNEAK.place[SITES[site] .kind] ?? 0)));
export const insideNow = (c , site ) => (c.flags[`inside:${site}`] ?? 0) > c.t && sneakable(c, site);
export const gateBought = (c , site ) => (c.flags[`gate:${site}`] ?? 0) > c.t;
export const triedToday = (c , site ) => (c.flags[`slip:${site}`] ?? -1e9) > c.t - DAY;
const thrownOut = (c ) => { const lost = Math.floor(c.hero.chits * SNEAK.purse); c.hero.chits -= lost; c.hero.hp = Math.max(0.1, c.hero.hp - SNEAK.hurt); return lost; };
export function slipIn(c , site ) {
if (!sneakable(c, site)) return { ok: false, why: 'none' }; if (triedToday(c, site)) return { ok: false, why: 'today' };
c.flags[`slip:${site}`] = c.t; if (!chance(c, sneakChance(c, site))) return { ok: true, caught: true, lost: thrownOut(c) };
c.flags[`inside:${site}`] = c.t + SNEAK.stay; return { ok: true, caught: false, lost: 0 };
}
export function bribeGate(c , site ) {
if (!insideNow(c, site)) return { ok: false, why: 'none' }; if (SITES[site] .kind === 'outpost') return { ok: false, why: 'none' }; if (gateBought(c, site)) return { ok: false, why: 'already' }; const cost = SNEAK.bribe[SITES[site] .kind] ; if (c.hero.chits < cost) return { ok: false, why: 'chits' };
c.hero.chits -= cost; if (chance(c, SNEAK.gate)) { c.flags[`gate:${site}`] = c.t + DAY; return { ok: true, open: true, lost: 0 }; }
delete c.flags[`inside:${site}`]; return { ok: true, open: false, lost: thrownOut(c) };
}
