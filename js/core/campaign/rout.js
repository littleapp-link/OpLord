/*! OpLord (c) 2026 littleapp.link */
import { DAY } from './clock.js';
import { ROUT } from '../../config/people.js';
export { ROUT };
export const leads = (c , k ) => !!k && k.state === 'free' && !((c.flags[`down:${k.id}`] ?? 0) > c.t);
export const fell = (c , commander ) => { c.flags[`down:${commander}`] = c.t + ROUT.days * DAY; };
export function rout(c , a ) {
const k = a.commander === null ? undefined : c.commanders.find((q) => q.id === a.commander); if (k?.state === 'free') fell(c, k.id);
a.men = 0; a.state = 'gone'; a.wait = (!k || k.state === 'free' ? ROUT.days : ROUT.leaderless) * DAY;
}
export const bleed = (c , site ) => { c.flags[`sore:${site}`] = c.t + ROUT.sore * DAY; };
export const sore = (c , site ) => (c.flags[`sore:${site}`] ?? 0) > c.t;
export function healed(c ) { for (const k of Object.keys(c.flags)) if ((k.startsWith('down:') || k.startsWith('sore:') || k.startsWith('rob:') || k.startsWith('fall:')) && c.flags[k] <= c.t) delete c.flags[k]; }
