/*! OpLord (c) 2026 littleapp.link */
import { POWERS, atWar } from './wars.js';
import { hostile } from './politics.js';
import { CAPTURABLE } from './places.js';
import { LEGION, YOU, } from './types.js';
import { PACT } from '../../config/money.js';
import { DAY } from '../../config/world.js';
export { PACT };
export const pactWith = (c , p ) => (c.realm.pacts[p] ?? 0) > c.t && !hostile(c, p);
export const pactLeft = (c , p ) => (pactWith(c, p) ? Math.ceil((c.realm.pacts[p] - c.t) / DAY) : 0);
export const pactEnds = (c , from , to ) => [from, to].filter((s) => pactWith(c, c.sites[s] .owner)).length;
export const pactPrice = (c , p ) => PACT.base + PACT.site * CAPTURABLE.filter((s) => c.sites[s] .owner === p).length;
export function signPact(c , p ) {
if (!POWERS.includes(p)) return { ok: false, why: 'notPower' }; if (p === LEGION) return { ok: false, why: 'legion' }; if (c.gone[p]) return { ok: false, why: 'gone' };
if (atWar(c, YOU, p) || hostile(c, p)) return { ok: false, why: 'war' }; if (pactLeft(c, p) > PACT.again) return { ok: false, why: 'already' };
if ((c.standing[p] ?? 0) < PACT.standing && !c.sworn[p]) return { ok: false, why: 'standing' }; const cost = pactPrice(c, p); if (c.hero.chits < cost) return { ok: false, why: 'chits' };
c.hero.chits -= cost; c.realm.pacts[p] = Math.max(c.t, c.realm.pacts[p] ?? 0) + PACT.days * DAY; c.standing[p] = Math.min(100, (c.standing[p] ?? 0) + PACT.thanks); return { ok: true, cost };
}
