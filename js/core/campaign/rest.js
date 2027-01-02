/*! OpLord (c) 2026 littleapp.link */
import { everyone, statsOf } from './band.js';
import { DAY, pass } from './clock.js';
import { maxHp } from './hero.js';
import { SITES, closestSite } from './places.js';
import { hostile } from './politics.js';
import { chance } from '../rng.js';
import { YOU } from './types.js';
import { liege } from './wars.js';
import { MORALE } from '../../config/road.js';
import { REST } from '../../config/people.js';
export { REST };
export const withYou = (c ) => { const here = new Set(c.officers.filter((o) => o.post.k === 'wing' || o.post.k === 'idle' || o.post.k === 'hurt').flatMap((o) => o.men)); return everyone(c).filter((s) => here.has(s) || c.band.includes(s)); };
export function mend(c ) {
for (const q of c.sites) for (const m of q.left) m.hp = Math.min(1, m.hp + REST.roof);
for (const o of c.officers) if (!['wing', 'idle', 'hurt'].includes(o.post.k)) for (const m of o.men) m.hp = Math.min(1, m.hp + (o.post.k === 'governor' || o.post.k === 'drill' ? REST.roof : REST.field));
}
export function heal(c , secs ) {
const h = c.hero;
if (h.hp < REST.half) h.hp = Math.min(REST.half, h.hp + (secs * REST.perSecond) / maxHp(c));
for (const s of everyone(c)) if (s.hp < REST.half) s.hp = Math.min(REST.half, s.hp + (secs * REST.perSecond) / statsOf(c, s).hp);
}
export function friendlyLand(c ) {
const s = closestSite(c.x, c.y), o = s ? c.sites[s.id] .owner : -1;
return o === YOU || (o >= 0 && (o === liege(c) || c.sworn[o] === true || (!hostile(c, o) && (c.standing[o] ?? 0) >= REST.friendly)));
}
export function camp(c , foesNear ) {
if (foesNear) return { ok: false, why: 'foes' };
const ambush = !friendlyLand(c) && chance(c, REST.ambush), evs = pass(c, REST.camp);
rested(c, REST.campHeals);
return { ok: true, ambush, evs };
}
function rested(c , share ) {
const h = c.hero;
c.flags['slept'] = c.t; c.morale = Math.min(100, c.morale + MORALE.rest);
h.hp = Math.min(1, h.hp + share);
if (h.mount) h.mount.hp = Math.min(h.mount.max, h.mount.hp + h.mount.max * share);
for (const s of withYou(c)) s.hp = Math.min(1, s.hp + share);
}
export const tavernCost = (c ) => REST.bed + withYou(c).length * REST.head;
export function tavern(c , site ) {
const s = SITES[site], o = c.sites[site]?.owner;
if (!s || o === undefined || s.kind === 'outpost') return { ok: false, why: 'none' };
if (o !== YOU && hostile(c, o)) return { ok: false, why: 'hostile' };
const cost = tavernCost(c);
if (c.hero.chits < cost) return { ok: false, why: 'chits' };
c.hero.chits -= cost;
const evs = pass(c, DAY - (c.t % DAY));
rested(c, 1);
return { ok: true, cost, evs };
}
