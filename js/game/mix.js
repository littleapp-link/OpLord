/*! OpLord (c) 2026 littleapp.link */
import { EARS, VOICES as MOST } from '../config/feel.js';
export { EARS, MOST };
export function heard(dx , dy ) {
const d = Math.hypot(dx, dy), fade = Math.min(1, Math.max(0, (EARS.end - d) / 15));
return { gain: fade / (1 + (d / EARS.near) ** 2), pan: Math.max(-1, Math.min(1, dx / EARS.side)) * EARS.wide, tone: Math.max(EARS.least, EARS.clear * Math.exp(-d / EARS.dull)) };
}
export const vary = (r = Math.random) => ({ pitch: 2 ** ((r() * 2 - 1) / 12), loud: 10 ** ((r() * 4 - 2) / 20), tone: 0.8 + r() * 0.45 });
export class Takes { last = new Map (); next(k , n , r = Math.random) { const was = this.last.get(k); let i = Math.floor(r() * (was === undefined ? n : n - 1)); if (was !== undefined && i >= was) i++; i = Math.min(n - 1, i); this.last.set(k, i); return i; } }
export class Voices {
list = []; most ;
constructor(most = MOST) { this.most = most; }
get size() { return this.list.length; }
clean(now ) { this.list = this.list.filter((v) => v.end > now); }
room(now , weight ) {
this.clean(now); if (this.list.length < this.most) return true;
let low = 0; this.list.forEach((v, i) => { if (v.weight < this.list[low] .weight) low = i; });
if (this.list[low] .weight >= weight) return false; this.list.splice(low, 1)[0] .stop(); return true;
}
add(v ) { this.list.push(v); }
clear() { for (const v of this.list) v.stop(); this.list = []; }
}
export const loudness = (v ) => (Math.min(100, Math.max(0, v)) / 100) ** 2;
export const volumeOf = (s , or = 80) => { const n = s === null || s.trim() === '' ? NaN : Number(s); return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : or; };
export function heat(q ) {
if (q.foes <= 0) return 0;
const out = Math.max(0, (q.foes - q.ours) / (q.foes + q.ours)), lost = q.most > 1 ? 1 - q.ours / q.most : 0;
return Math.min(1, Math.max(0, 0.45 * (1 - q.hp) + 0.6 * out + 0.4 * Math.max(0, lost)));
}
export const levelOf = (h , now ) => (h > 0.6 ? 2 : h > 0.3 ? Math.max(1, now === 2 && h > 0.48 ? 2 : 1) : h > 0.2 ? Math.min(1, now) : 0);
