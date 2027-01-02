/*! OpLord (c) 2026 littleapp.link */
import { TIERS, STOP_REST as REST, PRESS_WAIT as WAIT } from '../config/feel.js';
export { TIERS, REST, WAIT };
const RANK = { hit: 0, kill: 1, smash: 2 };
export function blows(evs , me ) {
const out = new Map ();
evs.forEach((e, i) => {
if (e.k === 'gateDown' && e.id === me) { out.set(-1, { tier: 'smash', x: e.x, y: e.y, id: -1, fell: false }); return; }
if (e.k !== 'hit' || e.by !== me) return;
const n = evs[i + 1], fell = !!n && n.k === 'down' && n.id === e.id, tier = e.charge ? 'smash' : fell ? 'kill' : 'hit', was = out.get(e.id);
if (!was || RANK[tier] > RANK[was.tier] || fell) out.set(e.id, { tier: was && RANK[was.tier] > RANK[tier] ? was.tier : tier, x: e.x, y: e.y, id: e.id, fell });
});
return [...out.values()].sort((a, b) => RANK[b.tier] - RANK[a.tier]);
}
export class HitStop {
left = 0; rest = 0;
get on() { return this.left > 0; }
hit(secs ) { if (secs <= 0 || this.left > 0 || this.rest > 0) return false; this.left = secs; return true; }
tick(dt ) { if (this.left <= 0) { this.rest = Math.max(0, this.rest - dt); return dt; } const used = Math.min(this.left, dt); this.left -= used; if (this.left < 1e-6) { this.left = 0; this.rest = REST; } return dt - used; }
clear() { this.left = this.rest = 0; }
}
export class Presses {
kept = []; guard = 0;
pass(i , after , free , open , dt ) {
const now = [];
for (const c of i.cmds) { if (c.k === 'attack' || c.k === 'bomb' || c.k === 'weapon') this.kept = this.kept.filter((q) => q.c.k !== 'attack' && q.c.k !== 'bomb'); if (after && !free && (c.k === 'attack' || c.k === 'bomb' || c.k === 'mount')) this.kept.push({ c, t: WAIT }); else now.push(c); }
if (after && i.block && !open) this.guard = WAIT;
if (free) { now.push(...this.kept.map((q) => q.c)); this.kept = []; } else this.kept = this.kept.filter((q) => (q.t -= dt) > 0);
const block = i.block || this.guard > 0; this.guard = open ? 0 : Math.max(0, this.guard - dt);
return { ...i, block, cmds: now };
}
clear() { this.kept = []; this.guard = 0; }
}
export class Quake {
force = 0; t = 0; dx = 1; dy = 0; x = 0; y = 0;
static MOST = 5; static FADE = 2.4;
get size() { return Quake.MOST * this.force * this.force; }
add(px , a = 0.8) { const f = Math.sqrt(Math.min(1, Math.max(0, px) / Quake.MOST)); if (f <= this.force) return; if (f > this.force + 0.15) { this.t = 0; this.dx = Math.cos(a); this.dy = Math.sin(a); } this.force = f; }
tick(dt ) {
this.force = Math.max(0, this.force - Quake.FADE * dt); this.t += dt; if (this.force === 0) { this.x = this.y = 0; return; }
const along = this.size * Math.cos(this.t * 50), over = this.size * 0.4 * Math.sin(this.t * 37); this.x = Math.round(this.dx * along - this.dy * over) || 0; this.y = Math.round(this.dy * along + this.dx * over) || 0;
}
}
const KEY = 'OpLord.', get = (k ) => { try { return localStorage.getItem(KEY + k); } catch { return null; } }, put = (k , v ) => { try { localStorage.setItem(KEY + k, v); } catch { } };
let wish = null;
export const lessMotion = () => { try { wish ??= matchMedia('(prefers-reduced-motion: reduce)'); return wish.matches; } catch { return false; } };
export const canBuzz = () => { try { return typeof navigator.vibrate === 'function' && matchMedia('(any-pointer: coarse)').matches; } catch { return false; } };
const kept = get('shake');
let level = kept === 'off' || kept === 'weak' ? kept : 'full', calm = get('calm'), buzzing = get('buzz') !== '0', buzzed = -1e9;
export const shakeLevel = () => (lessMotion() ? 'off' : level);
export const shakeBy = () => ({ off: 0, weak: 0.5, full: 1 })[shakeLevel()];
export const fewFlashes = () => (calm === null ? lessMotion() : calm === '1');
export const FEEL = {
shake: shakeLevel, setShake: (l ) => { level = l; put('shake', l); }, still: lessMotion,
calm: fewFlashes, setCalm: (b ) => { calm = b ? '1' : '0'; put('calm', calm); },
canBuzz, buzz: () => buzzing, setBuzz: (b ) => { buzzing = b; put('buzz', b ? '1' : '0'); if (b) buzz(TIERS.smash.buzz); },
};
export function buzz(ms ) {
const now = performance.now(); if (ms <= 0 || !buzzing || !canBuzz() || now - buzzed < 150 || navigator.userActivation?.hasBeenActive === false) return;
buzzed = now; try { navigator.vibrate(ms); } catch { }
}
