/*! OpLord (c) 2026 littleapp.link */
import { chance } from '../rng.js';
import { BAND, bandLimit } from './band.js';
import { classAt } from './outcome.js';
import { SITES } from './places.js';
import { addStanding, hostile } from './politics.js';
import { LEGION, RAIDERS, YOU } from './types.js';
import { BROKER } from '../../config/road.js';
export { BROKER };
export const codeOf = (m ) => (m.from < 0 ? RAIDERS : m.from) * 4 + m.rank;
export const captiveOf = (n ) => ({ from: Math.floor(n / 4), rank: (n % 4) });
export const ropes = (c ) => BROKER.base + Math.floor(c.band.length * BROKER.perMan);
export function keep(c , men ) { const l = men.map(codeOf).sort((a, b) => (b % 4) - (a % 4)).slice(0, Math.max(0, ropes(c) - c.captives.length)); c.captives.push(...l); return l.length; }
export function unrope(c , m ) { const i = c.captives.indexOf(codeOf(m)); if (i >= 0) c.captives.splice(i, 1); }
export const brokerHere = (c , site ) => { const S = SITES[site], o = c.sites[site]?.owner; return !!S && o !== undefined && ['town', 'city', 'citadel'].includes(S.kind) && (o === YOU || !hostile(c, o)); };
export const ransomFor = (l ) => l.reduce((n, k) => n + BROKER.price[k % 4] , 0);
export function sellAll(c , site ) { if (!brokerHere(c, site)) return { ok: false, why: 'none' }; const n = c.captives.length, chits = ransomFor(c.captives); if (!n) return { ok: false, why: 'none' }; c.hero.chits += chits; c.captives = []; return { ok: true, chits, n }; }
export function setFree(c ) { const l = c.captives; if (!l.length) return { ok: false, why: 'none' }; for (const k of l) { const p = Math.floor(k / 4); if (p < LEGION) addStanding(c, p, BROKER.standing); } c.captives = []; return { ok: true, n: l.length }; }
export function takeIn(c , code ) { const i = c.captives.indexOf(code); if (i < 0) return { ok: false, why: 'none' }; if (c.band.length >= bandLimit(c)) return { ok: false, why: 'full' }; if (c.hero.chits < BAND.prisoner) return { ok: false, why: 'chits' };
const { from, rank } = captiveOf(code); c.hero.chits -= BAND.prisoner; c.captives.splice(i, 1); c.band.push({ id: c.nextId++, from, cls: classAt(c, rank), rank, xp: 0, kills: 0, hp: 0.5, mount: false }); return { ok: true }; }
export function captivesDawn(c ) { const n = c.captives.length; if (!n) return []; const lax = Math.max(1, n / Math.max(1, ropes(c))); c.captives = c.captives.filter(() => !chance(c, BROKER.flee * lax)); return c.captives.length < n ? [{ k: 'food', what: 'fled', n: n - c.captives.length, cost: 0 }] : []; }
