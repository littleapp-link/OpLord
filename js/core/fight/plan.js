/*! OpLord (c) 2026 littleapp.link */
import { alive } from './combat.js';
import { groupOf, newOrder, placeOf } from './orders.js';
import { dist, } from './space.js';
import { PLAN } from '../../config/fight.js';
export { PLAN };
const at = (g , x , y , order , form = 'line') => ({ g, x, y, order, form });
export const PLANS = [
[at(1, 12, 0, 'hold', 'wall'), at(2, 5, 0, 'hold'), at(3, 0, 22, 'right', 'wedge'), at(4, -9, 0, 'hold'), at(5, 9, -16, 'hold'), at(6, 9, 16, 'hold'), at(7, -4, -20, 'hold')],
[at(1, 11, 0, 'hold', 'wall'), at(2, 4, 0, 'hold'), at(3, 2, 26, 'right', 'wedge'), at(4, -9, 0, 'hold'), at(5, 4, -26, 'left', 'wedge'), at(6, 8, 15, 'hold'), at(7, 8, -14, 'hold')],
[at(1, 6, 0, 'charge'), at(2, -1, 0, 'charge'), at(3, 14, 0, 'charge', 'wedge'), at(4, -10, 0, 'hold'), at(5, 8, -16, 'charge', 'wedge'), at(6, 8, 16, 'charge', 'wedge'), at(7, -5, -16, 'charge')],
[at(1, 4, 0, 'follow'), at(2, -4, 0, 'follow'), at(3, 0, 14, 'follow'), at(4, -11, 0, 'follow'), at(5, 0, -14, 'follow'), at(6, -2, -20, 'follow'), at(7, -8, -14, 'follow')],
];
export const planOf = (plan ) => { const base = PLANS[plan.pick] ?? PLANS[0] ; return base.map((q) => ({ ...(plan.pick >= PLANS.length ? plan.own.find((o) => o.g === q.g) ?? q : q) })); };
export const keepIn = (q ) => ({ ...q, x: Math.max(PLAN.back, Math.min(PLAN.front, q.x)), y: Math.max(-PLAN.wide, Math.min(PLAN.wide, q.y)) });
export function drawUp(w , sp , us , spots , x , y , dir , plus ) {
for (const s of spots) {
const g = s.g + plus, men = us.filter((u) => u.group === g && alive(u)); if (!men.length) continue;
const o = newOrder(s.order, x + Math.cos(dir) * s.x - Math.sin(dir) * s.y, y + Math.sin(dir) * s.x + Math.cos(dir) * s.y, dir, s.form), stand = { ...o, k: 'hold' }; if (plus === 0) { o.told = true; o.open = true; } w.orders[g] = o;
men.sort((a, b) => Number(b.cls === 'shieldman') - Number(a.cls === 'shieldman') || a.id - b.id).forEach((u, i) => { u.slot = i; });
for (const u of men) { const q = placeOf(w, u, stand); u.x = q.x; u.y = q.y; u.vx = u.vy = 0; u.dir = dir; u.target = null; u.mind = 'idle'; sp.push(u, 0.5); u.goX = u.homeX = u.x; u.goY = u.homeY = u.y; const h = u.horse === null ? undefined : w.horses.find((k) => k.id === u.horse); if (h) { h.x = u.x; h.y = u.y; h.dir = dir; } }
}
}
const middle = (l ) => ({ x: l.reduce((n, u) => n + u.x, 0) / l.length, y: l.reduce((n, u) => n + u.y, 0) / l.length });
export function circle(w ) {
for (const key of Object.keys(w.orders)) {
const g = Number(key), o = w.orders[g] ; if (o.k !== 'left' && o.k !== 'right') continue; const mine = w.units.filter((u) => u.group === g && alive(u) && u.mind !== 'flee' && u.kind !== 'you'), side = g >= 20 ? 1 : 0; if (!mine.length) continue;
const m = middle(mine), them = w.units.filter((u) => u.side === 1 - side && alive(u) && u.mind !== 'flee' && dist(u, mine[0] ) < 110); if (!them.length) { o.k = 'charge'; o.t = 0; continue; }
const e = middle(them), s = o.k === 'right' ? 1 : -1, half = Math.max(...them.map((u) => Math.abs(-(u.x - e.x) * Math.sin(o.dir) + (u.y - e.y) * Math.cos(o.dir)))), out = Math.min(half, 24) + PLAN.round * 0.55, leg = o.leg ?? 0;
const f = leg === 0 ? -4 : PLAN.behind, a = leg === 0 ? out : out * 0.7; o.x = e.x + Math.cos(o.dir) * f - Math.sin(o.dir) * a * s; o.y = e.y + Math.sin(o.dir) * f + Math.cos(o.dir) * a * s;
const met = leg === 0 && o.t > 3 && w.units.some((u) => u.side === side && u.group !== g && u.horse === null && u.kind !== 'you' && alive(u) && them.some((t) => t.horse === null && dist(t, u) < 4));
if (met) { o.k = 'charge'; o.t = 0; delete o.leg; } else if (Math.hypot(o.x - m.x, o.y - m.y) < 11 || o.t > 16) { if (leg === 0) { o.leg = 1; o.t = 0; } else { o.k = 'charge'; o.t = 0; delete o.leg; if (o.form === 'wall') o.form = 'line'; } }
}
}
export const FOE_SPOTS = {
line: [at(1, 6, 0, 'hold', 'wall'), at(2, -1, 0, 'hold'), at(3, 0, 20, 'left', 'wedge'), at(4, -8, 0, 'hold')],
stand: [at(1, 6, 0, 'hold', 'wall'), at(2, -1, 0, 'hold'), at(3, -4, -20, 'hold', 'wedge'), at(4, -9, 0, 'hold')],
rush: [at(1, 6, 0, 'charge'), at(2, -2, 0, 'charge'), at(3, 6, 18, 'charge', 'wedge'), at(4, -8, 0, 'charge')],
};
export function leadOn(w , l ) {
if (l.how === 'rush') return; l.t++; const foot = w.orders[21], guns = w.orders[22], us = w.units.filter((u) => u.side === 0 && alive(u) && u.mind !== 'flee'), men = w.units.filter((u) => u.group === 21 && alive(u)), all = w.units.filter((u) => u.side === 1 && alive(u) && u.mind !== 'flee');
const line = men.length ? men : all; if (!line.length || !us.length) return; const near = Math.min(...line.map((u) => Math.min(...us.map((q) => dist(u, q)))));
const go = (o , step = 1.5) => { if (o?.k === 'hold') { o.x += Math.cos(l.dir) * step; o.y += Math.sin(l.dir) * step; } }, shooters = w.units.filter((u) => u.group === 22 && alive(u)), far = shooters.length ? Math.min(...shooters.map((u) => Math.min(...us.map((q) => dist(u, q))))) : 0;
if (l.done) { if (far > 18) go(guns, 2); return; }
if (near < 11) { if (foot) { foot.k = 'charge'; foot.t = 0; foot.form = 'line'; } if (near < 6 || !men.length) { l.done = true; for (const g of [23, 24]) if (w.orders[g]?.k === 'hold') { w.orders[g] .k = 'charge'; w.orders[g] .t = 0; } } return; }
if (l.how === 'stand' && l.t < 22) return;
go(foot); go(w.orders[24]); if (far > 16) go(guns);
}
export const lineGroup = (u ) => { const g = u.group % 20; return g >= 1 && g <= 7 ? g : groupOf(u.cls); };
