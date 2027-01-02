/*! OpLord (c) 2026 littleapp.link */
import { rand } from '../rng.js';
import { alive, chargeMax, charging, FIGHT, foes, held, isGun, landMelee, rideInto, shoot, startMelee, startReload, throwBomb, weaponOf } from './combat.js';
import { think } from './mind.js';
import { command as giveOrder, horn, tickOrders } from './orders.js';
import { tickSiege } from './siege.js';
import { angDiff, dist, } from './space.js';
import { DT, } from './types.js';
import { DRIVE, SPEED, HEAL as REST, BOMB, MOUNT_REACH } from '../../config/fight.js';
export { DRIVE, SPEED, REST, BOMB, MOUNT_REACH };
export const you = (w ) => w.units[0] ;
export const horseOf = (w , u ) => (u.horse === null ? undefined : w.horses.find((h) => h.id === u.horse));
export function step(w , sp , input ) {
const ev = [];
w.tick++;
const p = you(w);
const shut = w.siege?.gates.length ? w.units.map((u) => [u, u.x, u.y] ) : [];
if (alive(p)) command(w, sp, p, input, ev);
tickOrders(w, ev);
w.walls = w.units.filter((u) => alive(u) && u.horse === null && w.orders[u.group]?.form === 'wall' && (w.orders[u.group] .k === 'hold' || w.orders[u.group] .k === 'follow') && u.mind !== 'flee' && u.cls === 'shieldman');
const turn = w.tick % 2 ? w.units : [...w.units].reverse();
for (const u of turn) think(w, sp, u, ev);
for (const u of turn) if (alive(u)) { timers(w, u, ev); move(w, sp, u, u === p ? input : null); }
for (const u of turn) if (alive(u) && u.horse !== null) { const was = charging(u, w), k = horseOf(w, u)?.kind; chargeClock(w, u, !!k && k !== 'bike'); if (!was && charging(u, w)) ev.push({ k: 'charge', id: u.id, x: u.x, y: u.y }); rideInto(w, u, ev); }
separate(w, sp);
for (const [u, x, y] of shut) if ((u.x !== x || u.y !== y) && !u.wall && !sp.inside(x, y, 0) && !sp.clear(x, y, u.x, u.y)) { u.x = x; u.y = y; u.vx = u.vy = 0; const h = horseOf(w, u); if (h) { h.x = x; h.y = y; } }
if (w.siege) tickSiege(w, ev);
const edge = (u ) => u.x < sp.ox + 1.2 || u.y < sp.oy + 1.2 || u.x > sp.ox + sp.size - 1.2 || u.y > sp.oy + sp.size - 1.2;
w.units = w.units.filter((u) => { const gone = u !== p && u.mind === 'flee' && alive(u) && (edge(u) || (dist(u, p) > 60 && u.wait < -6)); if (gone) { if (u.ref >= 0) w.ranAway.push(u.ref); if (u.horse !== null) w.horses = w.horses.filter((h) => h.id !== u.horse); } return !gone; });
return ev;
}
function command(w , sp , p , input , ev ) {
for (const c of input.cmds) {
if (c.k === 'weapon' && p.arms[c.i] !== undefined && c.i !== p.w && p.act !== 'windup') { p.w = c.i; p.reload = 0; p.cd = Math.max(p.cd, 0.25); if (isGun(held(p)) && p.ammo[p.w] === 0) startReload(p, ev); }
if (c.k === 'reload') startReload(p, ev);
if (c.k === 'heal' && p.medkits > 0 && p.heal <= 0 && p.hp < p.maxHp) { p.medkits--; p.heal = REST.over; }
if (c.k === 'mount') mount(w, p, sp);
if (c.k === 'horn') horn(w, ev);
if (c.k === 'bomb' && p.bombs > 0 && p.cd <= 0 && (p.act === 'idle' || p.act === 'block')) {
const pick = w.units.find((q) => q.id === c.on && alive(q) && foes(p, q) && dist(p, q) < BOMB), g = pick ? undefined : w.siege?.gates.find((q) => q.hp > 0 && Math.hypot(q.x - p.x, q.y - p.y) < 13), t = pick ?? w.units.filter((q) => alive(q) && foes(p, q) && dist(p, q) < BOMB).sort((a, b) => dist(p, a) - dist(p, b))[0];
if (g) throwBomb(w, p, g.x, g.y, ev, true); else throwBomb(w, p, t ? t.x : p.x + Math.cos(p.dir) * 9, t ? t.y : p.y + Math.sin(p.dir) * 9, ev);
}
if (c.k === 'order') giveOrder(w, c);
if (c.k !== 'attack') continue;
const on = c.on === undefined || c.on < 0 ? undefined : w.units.find((t) => t.id === c.on && alive(t) && foes(p, t));
if (isGun(held(p))) { if ((p.ammo[p.w] ?? 0) <= 0) ev.push({ k: 'empty', id: p.id, x: p.x, y: p.y }); shoot(w, sp, p, c.a, ev, on); continue; }
const near = w.units.filter((t) => alive(t) && foes(p, t) && dist(p, t) < held(p).range + 2).sort((a, b) => dist(p, a) - dist(p, b))[0];
startMelee(p, c.move, on && dist(p, on) < 14 ? Math.atan2(on.y - p.y, on.x - p.x) : c.a ?? (near ? Math.atan2(near.y - p.y, near.x - p.x) : p.dir), 0.1, c.way);
}
if (input.block && p.act === 'idle' && p.cd <= 0.3) { p.act = 'block'; p.blockT = 0; p.actT = 99; }
if (input.guard !== undefined) p.way = input.guard;
if (!input.block && p.act === 'block') { p.act = 'idle'; p.actT = 0; }
if (p.act === 'block') { const n = w.units.filter((t) => alive(t) && foes(p, t) && dist(p, t) < 5).sort((a, b) => dist(p, a) - dist(p, b))[0]; if (n) p.dir = Math.atan2(n.y - p.y, n.x - p.x); }
}
export function mount(w , u , sp ) {
if (u.horse !== null) { const h = horseOf(w, u); if (h) { h.rider = null; h.x = u.x + Math.cos(u.dir + 1.6) * 1.4; h.y = u.y + Math.sin(u.dir + 1.6) * 1.4; if (sp && !sp.clear(u.x, u.y, h.x, h.y, 0.3)) { h.x = u.x; h.y = u.y; } } u.horse = null; u.chargeT = 0; u.ridden = []; return; }
if (u.act !== 'idle' && u.act !== 'block') return;
const h = w.horses.filter((q) => q.rider === null && q.hp > 0 && dist(q, u) < MOUNT_REACH && (!sp || sp.clear(u.x, u.y, q.x, q.y))).sort((a, b) => dist(a, u) - dist(b, u))[0];
if (h) { h.rider = u.id; u.horse = h.id; u.x = h.x; u.y = h.y; u.dir = h.dir; u.act = 'idle'; }
}
function timers(w , u , ev ) {
u.cd = Math.max(0, u.cd - DT); u.hurtT += DT; u.blockT += DT; u.pinT = Math.max(0, u.pinT - DT);
u.still = Math.hypot(u.vx, u.vy) < 0.5 ? u.still + DT : 0;
if (u.reload > 0 && (u.reload -= DT / (u.kind === 'you' ? w.youReload * (w.craft?.[u.arms[u.w] ?? '']?.reload ?? 1) : 1)) <= 0) { u.reload = 0; const mag = held(u).mag ?? 0; if (u.spare) { const n = Math.min(mag - (u.ammo[u.w] ?? 0), u.spare[u.w] ?? 0); u.ammo[u.w] = (u.ammo[u.w] ?? 0) + n; u.spare[u.w] -= n; } else u.ammo[u.w] = mag; }
if (u.spare && isGun(held(u)) && u.reload <= 0 && !((u.ammo[u.w] ?? 0) > 0) && !(u.spare[u.w] > 0)) { const i = u.arms.findIndex((a) => !isGun(weaponOf(a))); if (i >= 0) { u.w = i; ev.push({ k: 'dry', id: u.id, x: u.x, y: u.y }); } }
if (u.heal > 0) { u.heal -= DT; u.hp = Math.min(u.maxHp, u.hp + (REST.medkit / REST.over) * DT); if (u.heal <= 0) ev.push({ k: 'healed', id: u.id, x: u.x, y: u.y }); }
else if (u.hurtT > REST.after && u.hp < u.maxHp * REST.upTo) u.hp += REST.rate * DT;
if (u.actT > 0 && (u.actT -= DT) <= 0) {
if (u.act === 'windup') { landMelee(w, u, ev); if ((u.act ) === 'windup') { u.act = 'swing'; u.actT = 0.16; } }
else { u.act = 'idle'; u.actT = 0; }
}
}
function move(w , sp , u , input ) {
const h = horseOf(w, u);
let a = 0, want = 0, sprint = false;
if (input) { const m = Math.min(1, Math.hypot(input.mx, input.my)); if (m > 0.12) { a = Math.atan2(input.my, input.mx); want = m; sprint = m > 0.9; } }
else { u.goX = Math.min(sp.world - 2, Math.max(2, u.goX)); u.goY = Math.min(sp.worldH - 2, Math.max(2, u.goY)); const d = Math.hypot(u.goX - u.x, u.goY - u.y); if (d > 0.3) { a = u.side === 2 ? Math.atan2(u.goY - u.y, u.goX - u.x) : sp.heading(u.x, u.y, u.goX, u.goY, h ? 0.75 : 0.4); want = Math.min(1, d); sprint = u.run; if (u.still > 1 && d > 2) a += u.id % 2 ? 1.5 : -1.5; } }
if (u.act === 'stun' || u.act === 'floor' || u.wall) want = 0;
if (h) {
const you = u.kind === 'you', car = h.kind && (you || h.kind !== 'bike') ? DRIVE[h.kind] : null, on = you ? w.drive : { fuel: true, road: false, storm: w.drive.storm }, canRun = sprint && h.stamina > 0, top = want === 0 ? 0 : car ? want * (on.fuel ? (on.road ? car.road : car.off) * (on.storm ? DRIVE.storm : 1) : DRIVE.empty) : canRun ? (u.kind === 'you' ? w.youGallop : SPEED.gallop) : SPEED.horse * want, v = Math.hypot(u.vx, u.vy);
if (!car) h.stamina = h.kind ? 100 : Math.min(100, Math.max(0, h.stamina + (v > SPEED.horse + 1 ? -SPEED.horseDrain : SPEED.horseGain) * DT));
const facing = v > 0.5 ? Math.atan2(u.vy, u.vx) : h.dir, turn = (v > 8 ? 2.6 : v > 4 ? 3.6 : 6) * DT, off = want > 0 ? angDiff(a, facing) : 0;
const na = facing + Math.max(-turn, Math.min(turn, off)), slow = Math.abs(off) > 1.9 ? 0.35 : 1;
const nv = v < top * slow ? Math.min(top * slow, v + 7 * DT) : Math.max(top * slow, v - 12 * DT);
u.vx = Math.cos(na) * nv; u.vy = Math.sin(na) * nv; h.dir = na;
if (u.act === 'idle' && (nv > 0.5 || want > 0)) u.dir = na;
} else {
const slowed = u.act === 'block' || u.act === 'windup' || u.heal > 0, runs = sprint && !slowed && u.stamina > 0;
u.stamina = Math.min(100, Math.max(0, u.stamina + (runs && want > 0 ? -SPEED.drain : SPEED.gain) * DT));
const ord = w.orders[u.group], top = want * u.pace * (u.pinT > 0 ? 0.6 : 1) * (u.kind === 'you' ? 1 : ord?.form === 'wall' ? 0.5 : ord?.k === 'charge' && ord.t < 6 ? 1.1 : ord?.k === 'follow' && u.mind !== 'fight' && Math.hypot(u.goX - u.x, u.goY - u.y) > 14 ? 1.75 : 1) * (slowed ? SPEED.slow : runs ? SPEED.run : SPEED.walk) * (held_up(w, u) ? FIGHT.wallHold : 1), k = u.act === 'floor' ? 0.08 : 0.35;
u.vx += (Math.cos(a) * top - u.vx) * k; u.vy += (Math.sin(a) * top - u.vy) * k;
if (u.act === 'idle' && want > 0.05 && !(u.kind !== 'you' && u.mind === 'fight' && isGun(held(u)) && u.cd > 0.5)) u.dir = a;
}
const x0 = u.x, y0 = u.y;
if (u.wall) return;
u.x += u.vx * DT; u.y += u.vy * DT;
if (sp.push(u, h ? 0.7 : 0.4)) { if (h) slide(u, x0 + u.vx * DT, y0 + u.vy * DT); else { u.vx = (u.x - x0) / DT; u.vy = (u.y - y0) / DT; } }
if (h) { h.x = u.x; h.y = u.y; }
}
function held_up(w , u ) { return u.side !== 2 && u.mind !== 'flee' && w.walls.some((t) => foes(u, t) && dist(u, t) < 2.1); }
function slide(u , wx , wy ) {
const px = Math.abs(wx - u.x), py = Math.abs(wy - u.y), v = Math.hypot(u.vx, u.vy); if (v < 0.5) return;
if (px > py) { u.vy = (u.vy < 0 ? -1 : 1) * Math.max(Math.abs(u.vy), v * 0.55); u.vx = 0; } else { u.vx = (u.vx < 0 ? -1 : 1) * Math.max(Math.abs(u.vx), v * 0.55); u.vy = 0; }
}
function chargeClock(w , u , car ) {
if (Math.hypot(u.vx, u.vy) >= FIGHT.chargeSpeed && !car) u.chargeT += DT; else { u.chargeT = 0; u.ridden = []; }
u.rideT += DT;
if (u.ridden.length > 0 && u.ridden.length < chargeMax(u, w) && u.rideT > 1) { u.chargeT = 0; u.ridden = []; }
if (u.ridden.length >= chargeMax(u, w)) { u.chargeT = 0; u.ridden = []; u.vx *= 0.7; u.vy *= 0.7; }
}
function separate(w , sp ) {
const us = w.units.filter((u) => alive(u) && !u.wall).sort((a, b) => a.x - b.x);
for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length && us[j] .x - us[i] .x < 2; j++) {
const a = us[i] , b = us[j] , r = (a.horse !== null ? 0.95 : 0.62) + (b.horse !== null ? 0.95 : 0.62);
let dx = b.x - a.x, dy = b.y - a.y; const d2 = dx * dx + dy * dy;
if (d2 >= r * r) continue;
let d = Math.sqrt(d2); if (d < 0.01) { dx = rand(w) - 0.5; dy = rand(w) - 0.5; d = Math.hypot(dx, dy) || 1; }
const push = r - d, ma = a.horse !== null ? 5 : 1, mb = b.horse !== null ? 5 : 1;
a.x -= (dx / d) * push * (mb / (ma + mb)); a.y -= (dy / d) * push * (mb / (ma + mb));
b.x += (dx / d) * push * (ma / (ma + mb)); b.y += (dy / d) * push * (ma / (ma + mb));
}
for (const u of us) sp.push(u, u.horse !== null ? 0.7 : 0.4);
}
export { weaponOf };
