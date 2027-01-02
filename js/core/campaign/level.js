/*! OpLord (c) 2026 littleapp.link */
import { SITES } from './places.js';
import { YOU, } from './types.js';
import { LEVEL } from '../../config/fight.js';
export { LEVEL };
export const LEVELS = ['normal', 'easy', 'hard'] ;
export const levelIs = (c ) => LEVELS[c.flags['level'] ?? 0] ?? 'normal';
export const setLevel = (c , l ) => { c.flags['level'] = LEVELS.indexOf(l); };
export const armiesAt = (c , site ) => { const S = SITES[site] , o = c.sites[site] .owner; return o === YOU || o > 17 ? [] : c.armies.filter((a) => a.power === o && a.men > 0 && a.state !== 'siege' && a.state !== 'gone' && Math.hypot(a.x - S.x, a.y - S.y) < S.r + LEVEL.near); };
export const helpAt = (c , site ) => (levelIs(c) === 'hard' ? Math.min(LEVEL.most[SITES[site] .kind] , armiesAt(c, site).reduce((n, a) => n + a.men, 0)) : 0);
