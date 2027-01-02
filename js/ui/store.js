/*! OpLord (c) 2026 littleapp.link */
import { SITES } from '../data/map.js';
import { pack, unpack } from '../core/campaign/save.js';
import { dayOf } from '../core/campaign/clock.js';
import { nameIn } from '../i18n/game.js';
const KEY = 'OpLord.save.';
export const SLOTS = ['auto', '1', '2', '3'] ;
const read = (id ) => { try { return localStorage.getItem(KEY + id); } catch { return null; } };
export function writeSave(id , c ) { try { localStorage.setItem(KEY + id, pack(c)); localStorage.setItem(KEY + 'last', id); return true; } catch { return false; } }
export const readSave = (id ) => { const s = read(id); return s ? unpack(s) : null; };
export function newest() { return [read('last') ?? 'auto', ...SLOTS].map((id) => readSave(id)).filter((c) => c !== null)[0] ?? null; }
export function describe(lang ) {
return SLOTS.map((id) => { const c = readSave(id); if (!c) return { id, label: '', empty: true }; let near = SITES[0] , d = Infinity; for (const s of SITES) { const q = Math.hypot(s.x - c.x, s.y - c.y); if (q < d) { d = q; near = s; } } return { id, label: `${c.hero.name} · ${lang === 'zh-HK' ? `第 ${dayOf(c)} 日` : `Day ${dayOf(c)}`} · ${nameIn(lang, near.name)}`, empty: false }; });
}
export const exportText = (c ) => pack(c);
