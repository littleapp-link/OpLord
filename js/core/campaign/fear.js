/*! OpLord (c) 2026 littleapp.link */
import { chance } from '../rng.js';
import { allied, endWar, inTruce, might, startWar } from './diplomacy.js';
import { pactLeft } from './pact.js';
import { SITES, far } from './places.js';
import { LEGION, YOU } from './types.js';
import { POWERS, atWar, holds, liege, neighbours, seatOf } from './wars.js';
import { DAY, DIPLO } from '../../config/world.js';
import { FEAR } from '../../config/road.js';
export { FEAR };
const free = (c , p ) => p !== LEGION && !c.gone[p] && !c.sworn[p];
export const leagued = (c , p ) => (c.flags[`league:${p}`] ?? 0) > c.t;
export const leagueOf = (c ) => POWERS.filter((p) => leagued(c, p));
export function fearful(c ) {
const near = neighbours(c, YOU), d = (p ) => { const s = SITES[seatOf(p)] ; return far(c.x, c.y, s.x, s.y) + (near.includes(p) ? 0 : 1e5); };
return POWERS.filter((p) => free(c, p) && !allied(c, p, YOU) && !inTruce(c, p, YOU) && !pactLeft(c, p) && c.standing[p] < FEAR.friend && c.realm.spouse !== p).sort((a, b) => d(a) - d(b)).slice(0, Math.min(FEAR.most, FEAR.least + Math.floor(Math.max(0, holds(c, YOU) - FEAR.sites) / 4)));
}
export const backing = (c , p ) => might(c, p) + POWERS.reduce((n, q) => n + (q !== p && q !== LEGION && atWar(c, q, YOU) ? might(c, q) * FEAR.pile : 0), 0);
export const dares = (c , p , claim = 0) => backing(c, p) + claim > might(c, YOU) * Math.max(FEAR.thinLeast, DIPLO.onYouRatio - Math.max(0, holds(c, YOU) - FEAR.thinFrom) * FEAR.thin);
export function threat(c , p ) {
if (!free(c, p) || liege(c) !== null) return null; if (leagued(c, p)) return 'league'; if (atWar(c, p, YOU)) return 'war';
if (holds(c, YOU) === 0) return 'landless'; if (allied(c, p, YOU) || inTruce(c, p, YOU)) return 'bound'; if (!neighbours(c, YOU).includes(p)) return 'far'; if (c.standing[p] >= DIPLO.likes) return 'likes';
return dares(c, p) ? 'soon' : 'weak';
}
export function fearDawn(c ) {
const evs = [], mine = holds(c, YOU), f = c.flags; if (liege(c) !== null) { delete f['league']; return evs; }
if (mine >= FEAR.envyFrom) for (const p of neighbours(c, YOU)) if (free(c, p) && !allied(c, p, YOU) && !pactLeft(c, p) && c.realm.spouse !== p && c.standing[p] > FEAR.envyFloor) c.standing[p] = Math.max(FEAR.envyFloor, c.standing[p] - Math.min(FEAR.envyMost, Math.ceil(mine / FEAR.envyPer)));
if (f['leagueEnd'] !== undefined && f['leagueEnd'] <= c.t) { delete f['leagueEnd']; f['leagueRest'] = c.t + FEAR.again * DAY; for (const p of POWERS) delete f[`league:${p}`]; evs.push({ k: 'league', what: 'over', powers: [] }); }
if (f['leagueEnd'] !== undefined) { for (const p of POWERS) if (leagued(c, p) && !atWar(c, p, YOU)) delete f[`league:${p}`]; if (!leagueOf(c).length) f['leagueEnd'] = c.t; return evs; }
if (mine < FEAR.sites) { delete f['league']; return evs; }
if (f['league'] === undefined) {
const l = fearful(c); if ((f['leagueRest'] ?? 0) > c.t || l.length < FEAR.least || !chance(c, FEAR.chance + (mine - FEAR.sites) * FEAR.perSite)) return evs;
f['league'] = c.t + FEAR.talk * DAY; evs.push({ k: 'league', what: 'talk', powers: l }); return evs;
}
if (f['league'] > c.t) return evs;
delete f['league']; const l = fearful(c); if (l.length < FEAR.least) { f['leagueRest'] = c.t + FEAR.again * DAY; evs.push({ k: 'league', what: 'none', powers: [] }); return evs; }
for (const a of l) for (const b of l) if (a < b) { if (atWar(c, a, b)) evs.push(...endWar(c, a, b)); c.realm.allies[`${a}:${b}`] = c.t + FEAR.days * DAY; }
for (const p of l) { f[`league:${p}`] = c.t + FEAR.days * DAY; startWar(c, p, YOU); }
f['leagueEnd'] = c.t + FEAR.days * DAY; evs.push({ k: 'league', what: 'war', powers: l }); return evs;
}
