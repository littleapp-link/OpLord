/*! OpLord (c) 2026 littleapp.link */
import { WEAPONS } from '../../data/tables.js';
import { MASTERY } from '../../config/road.js';
export { MASTERY };
export const CRAFTS = ['blade', 'heavy', 'pole', 'sidearm', 'long-gun'] ;
const HEAVY = ['sledgehammer', 'old-axle'];
export function craftOf(weapon ) { const w = WEAPONS.find((q) => q.id === weapon); return !w ? -1 : HEAVY.includes(w.id) ? 1 : CRAFTS.indexOf(w.type ); }
export const stepOf = (level ) => MASTERY.first + MASTERY.more * level;
export function craftLevel(c , i ) { let left = c.hero.mastery[i] ?? 0, level = 0; while (level < MASTERY.top && left >= stepOf(level)) { left -= stepOf(level); level++; } return { level, part: level >= MASTERY.top ? 1 : left / stepOf(level) }; }
export function practise(c , weapon , rank , blunt = false) {
const i = craftOf(weapon); if (i < 0) return []; const was = craftLevel(c, i).level; if (was >= MASTERY.top) return [];
c.hero.mastery[i] = Math.round((c.hero.mastery[i] + (MASTERY.kill[rank] ?? 1) * (blunt ? MASTERY.blunt : 1)) * 100) / 100;
const now = craftLevel(c, i).level; return now > was ? [{ k: 'mastery', craft: i, level: now }] : [];
}
export function edgeOf(c , weapon ) { const i = craftOf(weapon), n = i < 0 ? 0 : craftLevel(c, i).level; return i >= 3 ? { hit: 1, aim: 1 + n * MASTERY.aim, reload: 1 - n * MASTERY.reload } : { hit: 1 + n * MASTERY.hit, aim: 1, reload: 1 }; }
