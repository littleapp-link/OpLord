/*! OpLord (c) 2026 littleapp.link */
import { judge } from './judge.js';
import { alive, FIGHT, foes, held, isGun, shake, sideOf } from './combat.js';
import { circle } from './plan.js';
import { dist } from './space.js';
import { DT, } from './types.js';
import { HORN } from '../../config/fight.js';
export { HORN };
export const newOrder = (k , x = 0, y = 0, dir = 0, form = 'line') => ({ k, x, y, dir, form, fire: true, t: 0, volley: false });
export const groupOf = (cls ) => (cls === 'shooter' || cls === 'marksman' || cls === 'gunner' ? 2 : cls === 'rider' || cls === 'lancer' || cls === 'mounted-gunner' ? 3 : cls === 'support' || cls === 'medic' || cls === 'sapper' ? 4 : 1);
export function command(w , c ) {
for (const g of c.groups) {
const o = (w.orders[g] ??= newOrder('follow'));
if (c.free) { delete o.told; delete o.open; o.fire = true; continue; } o.told = true; delete o.open; delete o.gate;
if (c.order) { o.k = c.order; o.t = 0; if (c.x !== undefined) { o.x = c.x; o.y = c.y ; } if (c.dir !== undefined) o.dir = c.dir; delete o.leg; if (c.order === 'charge') for (const u of w.units) if (u.group === g && u.mind !== 'flee') { u.think = Math.min(u.think, 0.1); u.wait = Math.min(u.wait, 0.2); } }
if (c.form) o.form = c.form;
if (c.fire !== undefined) { if (c.fire && !o.fire) o.volley = true; o.fire = c.fire; o.t = Math.min(o.t, 2); }
}
}
export function horn(w , ev ) {
const p = w.units[0] ;
if (w.hornCd > 0 || !alive(p)) return false;
w.hornCd = HORN.every; w.hornT = HORN.lasts; ev.push({ k: 'horn', id: p.id, x: p.x, y: p.y });
const near = (u ) => { let d = Infinity; for (const t of w.units) if (alive(t) && foes(u, t)) d = Math.min(d, dist(u, t)); return d; };
const mine = w.units.filter((u) => u.side === 0 && u !== p && alive(u)), mean = mine.reduce((s, u) => s + near(u), 0) / Math.max(1, mine.length), first = near(p) < mean;
for (const g of Object.keys(w.orders).map(Number)) if (sideOf(g) === 0) { if (mine.some((u) => u.group === g && dist(u, p) < HORN.reach)) shake(w, g, HORN.morale * (first ? 2 : 1)); command(w, { k: 'order', groups: [g], order: 'charge' }); }
if (w.orders[8]) delete w.orders[8] .told;
return true;
}
export function tickOrders(w , ev ) {
w.fightT += DT; w.safeT = Math.max(0, w.safeT - DT); w.hornT = Math.max(0, w.hornT - DT); w.hornCd = Math.max(0, w.hornCd - DT);
for (const o of Object.values(w.orders)) { o.t += DT; if (o.volley && o.t > 1.5) o.volley = false; }
judge(w, ev);
if (w.tick % 10 !== 0) return;
if (!w.siege && !w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && dist(u, w.units[0] ) < 150)) for (const g of Object.keys(w.orders).map(Number)) if (sideOf(g) === 0 && g < 8 && w.orders[g] .k === 'charge' && w.orders[g] .t > 1.5) w.orders[g] = { ...w.orders[g] , k: 'follow', t: 0 };
circle(w);
const p = w.units[0] , calm = !w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && dist(u, p) < 25);
const n = {};
for (const shield of [true, false]) for (const u of w.units) if (alive(u) && u.side !== 2 && (u.cls === 'shieldman') === shield) {
u.slot = n[u.group] ?? 0; n[u.group] = u.slot + 1;
if (u.side === 0 && u.mind === 'flee' && dist(u, p) < 10 && u.kind !== 'you' && alive(p)) { u.mind = 'idle'; u.nerve = true; w.morale[u.group] = Math.max(30, w.morale[u.group] ?? 0); ev.push({ k: 'rally', id: u.id, x: u.x, y: u.y }); }
}
for (const g of Object.keys(n).map(Number)) {
if (sideOf(g) === 0 && calm && (w.morale[g] ?? 60) < 100 && w.units.some((u) => u.group === g && alive(u) && dist(u, p) < 10)) shake(w, g, 1 / 3);
const men = w.units.filter((u) => u.group === g && alive(u) && u.kind !== 'you');
if ((w.morale[g] ?? FIGHT.morale) < FIGHT.runs && men.length && men.every((u) => u.mind === 'flee') && !w.orders[g]?.volley && !(w.morale[g + 1000] ?? 0)) { w.morale[g + 1000] = 1; ev.push({ k: 'broke', group: g }); }
}
}
export function placeOf(w , u , o ) {
const p = w.units[0] , count = w.units.reduce((s, q) => s + (q.group === u.group && alive(q) ? 1 : 0), 0), mounted = u.horse !== null, gap = (o.form === 'loose' ? 3 : o.form === 'wall' ? 1.25 : 1.7) * (mounted ? 1.5 : 1);
let row , col , wide ;
if (o.form === 'wedge') { row = Math.floor((Math.sqrt(8 * u.slot + 1) - 1) / 2); col = u.slot - (row * (row + 1)) / 2; wide = row + 1; }
else { const across = Math.max(3, Math.ceil(Math.sqrt(count * (isGun(held(u)) ? 5 : 3)))); row = Math.floor(u.slot / across); col = u.slot % across; wide = Math.min(across, count - row * across); }
const side = (col - (wide - 1) / 2) * gap, deep = row * gap;
let x = o.x, y = o.y, dir = o.dir;
if (o.k === 'follow') {
dir = Math.hypot(p.vx, p.vy) > 1 ? Math.atan2(p.vy, p.vx) : o.dir; o.dir = dir;
const g = u.group % 20, back = g === 1 ? 4 : g === 2 ? 9 : g === 3 ? 5 : 13, wing = g === 3 ? 11 : g >= 5 ? -11 : 0;
x = p.x - Math.cos(dir) * back - Math.sin(dir) * wing; y = p.y - Math.sin(dir) * back + Math.cos(dir) * wing;
}
return { x: x - Math.cos(dir) * deep - Math.sin(dir) * side, y: y - Math.sin(dir) * deep + Math.cos(dir) * side, dir };
}
