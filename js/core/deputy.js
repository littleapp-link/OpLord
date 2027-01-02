/*! OpLord (c) 2026 littleapp.link */
import { chance } from './rng.js';
import { alive, held, isGun } from './fight/combat.js';
import { dist } from './fight/space.js';
import { you } from './fight/step.js';
import { DT, NO_INPUT, } from './fight/types.js';
import { AUTO as MOST } from '../config/fight.js';
const freshMemory = (seed ) => ({ rng: seed | 0, out: 0, ox: 0, oy: 0, guard: 0 });
export class Deputy {
p ; mem; n = 0; fought = false; notes = []; done = false;
constructor(p ) { this.p = p; this.mem = freshMemory(p.c.rng ^ p.c.t); }
get secs() { return this.n * DT; }
run(ms , most = 1e9) { const t = performance.now(); for (let i = 0; i < most && !this.done && performance.now() - t < ms; i++) this.step(); return this.done; }
step() {
const p = this.p; if (this.done) return; this.n++; if (p.inFight) this.fought = true;
const r = p.step(p.mode === 'down' ? NO_INPUT : this.input()); this.notes.push(...r.notes);
if (r.notes.some((n) => n.k === 'captured' || n.k === 'carried')) { this.done = true; return; }
const waves = p.jobAhead() && (this.fought ? p.c.job .kind === 'pump' : this.secs < 30);
if (!p.inFight && p.mode === 'roam' && !waves && (this.fought ? p.canLeave() : this.secs > 12)) { this.done = true; return; }
if (this.secs > MOST.bad && p.mode !== 'down' && this.n % 30 === 0 && (this.secs > MOST.good || !p.upperHand())) { p.retreat(); this.done = !p.inFight; }
}
alone(me , foe , cmds ) {
const t = foe[0]; if (!t) return { ...NO_INPUT, cmds }; const d = dist(t, me), a = Math.atan2(t.y - me.y, t.x - me.x), away = a + Math.PI, go = (r , m = 1) => { const h = this.p.sp.heading(me.x, me.y, me.x + Math.cos(r) * 14, me.y + Math.sin(r) * 14, 0.7); return { mx: Math.cos(h) * m, my: Math.sin(h) * m, block: false, cmds }; };
if (me.horse !== null) { if (this.turn > 0) { this.turn--; return go(this.way); } if (d < 3 && Math.hypot(me.vx, me.vy) > 5) { this.turn = 70; this.way = Math.atan2(me.vy, me.vx) + (chance(this.mem, 0.5) ? 0.5 : -0.5); } if (me.cd <= 0 && d < 3.5) cmds.push({ k: 'attack', move: 'slash', a: null }); return go(a); }
const gun = me.arms.findIndex((_, i) => isGun(held({ ...me, w: i } )) && (me.ammo[i] ?? 0) > 0); if (d > 4 && gun >= 0 && gun !== me.w && me.reload <= 0) cmds.push({ k: 'weapon', i: gun }); if (d <= 3 && isGun(held(me))) cmds.push({ k: 'weapon', i: 0 });
if (me.cd <= 0 && d < (isGun(held(me)) ? 12 : 2.6)) cmds.push({ k: 'attack', move: 'slash', a: null }); return isGun(held(me)) ? (d < 7 ? go(away) : d > 11 ? go(a) : { ...NO_INPUT, cmds }) : d > 2 ? go(a) : { mx: 0, my: 0, block: t.act === 'windup' && chance(this.mem, 0.5), cmds };
}
met = false; metAt = 0;
turn = 0; way = 0;
input() {
const p = this.p, w = p.w, me = you(w), cmds = [], men = w.units.filter((u) => u.side === 0 && u !== me && alive(u) && u.mind !== 'flee'), foe = w.units.filter((u) => u.side === 1 && alive(u) && u.mind !== 'flee').sort((a, b) => dist(a, me) - dist(b, me)), siege = w.siege;
if (me.hp < me.maxHp * 0.45 && me.medkits > 0 && me.heal <= 0) cmds.push({ k: 'heal' });
const lined = p.planned && !siege, near = lined && foe.length ? Math.min(...men.map((u) => Math.min(...foe.map((f) => dist(u, f))))) : 0;
if (lined && !this.met && (near < 9 || this.secs > 26)) { this.met = true; this.metAt = this.n; cmds.push({ k: 'order', groups: [1, 2, 3, 4, 5, 6, 7].filter((g) => w.orders[g]?.k === 'follow' || (g > 2 && g !== 4 && w.orders[g]?.k === 'hold' && w.orders[g] .form !== 'wall')), order: 'charge' }); } else if (this.p.wall.on) { if (this.n % 150 === 60 && siege .gates.some((g) => g.hp <= 0)) cmds.push({ k: 'order', groups: [1, 2, 3, 4, 5, 6, 7], order: 'charge' }); } else if (lined ? this.met && this.n === this.metAt + 240 : this.n === 40) cmds.push({ k: 'horn' });
if (!siege && (lined ? this.met && this.n >= this.metAt + 240 && (this.n - this.metAt) % 150 === 90 : this.n % 150 === 30)) cmds.push({ k: 'order', groups: [1, 2, 3, 4, 5, 6, 7].filter((g) => !['left', 'right'].includes(w.orders[g]?.k ?? '')), order: 'charge', form: 'line' });
if (men.length < 2 && !siege) return this.alone(me, foe, cmds);
const gun = me.arms.findIndex((_, i) => i !== me.w && isGun(held({ ...me, w: i } )) && (me.ammo[i] ?? 0) + (me.spare?.[i] ?? 0) > 0); if (!isGun(held(me)) && gun >= 0 && me.horse === null) cmds.push({ k: 'weapon', i: gun });
if (foe[0] && dist(foe[0], me) < 14 && me.cd <= 0) cmds.push({ k: 'attack', move: 'slash', a: null });
const mid = men.length ? [...men].sort((a, b) => a.x - b.x)[men.length >> 1] : me, lead = foe[0] ? Math.atan2(mid.y - foe[0].y, mid.x - foe[0].x) : 0;
let at = this.p.wall.on ? { x: siege .core.x + (me.x - siege .core.x) * 0.5, y: siege .core.y + (me.y - siege .core.y) * 0.5 } : { x: mid.x + Math.cos(lead) * 7, y: mid.y + Math.sin(lead) * 7 }; if (siege && !this.p.wall.on && (siege.hold > 0 || siege.cut || !siege.gates.length || siege.gates.some((g) => g.hp <= 0))) at = siege.cut ? siege.flag : men.length > foe.length ? siege.core : at; if ((!foe.length && !siege) || (lined && !this.met)) at = me;
{ const b = p.mode === 'battle' ? p.c.battle : null, r = b ? Math.hypot(at.x - b.x, at.y - b.y) : 0; if (b && r > 110) at = { x: b.x + ((at.x - b.x) * 110) / r, y: b.y + ((at.y - b.y) * 110) / r }; }
const d = Math.hypot(at.x - me.x, at.y - me.y), a = p.sp.heading(me.x, me.y, at.x, at.y, me.horse !== null ? 0.7 : 0.4); return { mx: d > 2 ? Math.cos(a) : 0, my: d > 2 ? Math.sin(a) : 0, block: false, cmds };
}
}
