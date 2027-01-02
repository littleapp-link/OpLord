/*! OpLord (c) 2026 littleapp.link */
import { CAPTURABLE, SITES } from './places.js';
import { LEGION, YOU, } from './types.js';
import { POWERS, atWar, holds, liege, seatOf } from './wars.js';
import { END } from '../../config/world.js';
export { END };
export const ENDINGS = ['legion', 'peace', 'loyal', 'whole'] ;
const IS = {
legion: (c) => c.gone[LEGION] === true,
peace: (c) => POWERS.filter((p) => p !== LEGION && !c.gone[p] && (c.sworn[p] || c.standing[p] >= END.standing)).length >= END.friends && !POWERS.some((p) => p !== LEGION && !c.gone[p] && atWar(c, p, YOU)) && c.sites.some((q, i) => q.owner === YOU && ['city', 'citadel'].includes(SITES[i] .kind)),
loyal: (c) => { const l = c.pledged === null ? null : liege(c); return l !== null && holds(c, l) >= END.realm && c.sites[seatOf(LEGION)] .owner === l; },
whole: (c) => CAPTURABLE.every((q) => c.sites[q] .owner === YOU),
};
export const reached = (c , e ) => c.flags[`end:${e}`] === 1;
export function endings(c ) { return ENDINGS.filter((e) => !reached(c, e) && IS[e](c)).map((id) => { c.flags[`end:${id}`] = 1; return { k: 'ending' , id }; }); }
