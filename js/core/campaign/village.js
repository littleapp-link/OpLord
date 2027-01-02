/*! OpLord (c) 2026 littleapp.link */
import { chance } from '../rng.js';
import { SITES } from './places.js';
import { addStanding, hostile } from './politics.js';
import { RAIDERS, YOU } from './types.js';
import { atWar, neighbours } from './wars.js';
import { VILLAGE } from '../../config/money.js';
export { VILLAGE };
export const GIFTS = ['well', 'school', 'tower'] ;
export const has = (c , site , g ) => c.flags[`vil:${site}:${g}`] === 1;
export function endow(c , site , g ) {
const o = c.sites[site]?.owner; if (o === undefined || SITES[site] .kind !== 'settlement') return { ok: false, why: 'none' }; if (o !== YOU && hostile(c, o)) return { ok: false, why: 'hostile' };
if (has(c, site, g)) return { ok: false, why: 'already' }; if (c.hero.chits < VILLAGE.price[g]) return { ok: false, why: 'chits' };
c.hero.chits -= VILLAGE.price[g]; c.flags[`vil:${site}:${g}`] = 1; if (o < RAIDERS) addStanding(c, o, VILLAGE.standing); if (g === 'well') c.sites[site] .wealth = Math.min(100, c.sites[site] .wealth + 10); return { ok: true };
}
export function plunder(c ) {
const evs = [], foes = neighbours(c, YOU).filter((p) => p < RAIDERS && atWar(c, p, YOU)); if (!foes.length) return evs;
for (const s of SITES) if (s.kind === 'settlement' && c.sites[s.id] .owner === YOU && c.sites[s.id] .wealth > 10 && chance(c, has(c, s.id, 'tower') ? VILLAGE.raidTower : VILLAGE.raid)) { const q = c.sites[s.id] ; q.wealth = Math.max(0, q.wealth - VILLAGE.loss); q.militia = Math.floor(q.militia / 2); evs.push({ k: 'plundered', site: s.id, by: foes[Math.floor(c.t / 480) % foes.length] }); }
return evs;
}
