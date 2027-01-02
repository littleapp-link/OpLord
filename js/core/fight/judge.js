/*! OpLord (c) 2026 littleapp.link */
import { BREACH, JUDGE, SIEGE, WALLS } from '../../config/fight.js';
import { alive, held, hurt, isGun } from './combat.js';
import { dist } from './space.js';
const middle = (l ) => ({ x: l.reduce((n, u) => n + u.x, 0) / l.length, y: l.reduce((n, u) => n + u.y, 0) / l.length });
const INWARD = { n: [0, 1], s: [0, -1], e: [-1, 0], w: [1, 0] };
const men = (w , g ) => w.units.filter((u) => u.group === g && alive(u) && u.kind !== 'you' && !u.wall && u.mind !== 'flee');
function set(o , k , form , x = o.x, y = o.y, dir = o.dir) { if (o.k !== k) { o.k = k; o.t = 0; delete o.leg; } o.form = form; o.x = x; o.y = y; o.dir = dir; }
export function threatened(w ) {
const s = w.siege ; let best = null, top = 0;
for (const g of s.gates) { const n = w.units.reduce((k, u) => k + (u.side === s.attacker && alive(u) && Math.hypot(u.x - g.x, u.y - g.y) < 34 ? 1 : 0), 0), v = n ? n + (g.hp <= 0 ? 1000 : (1 - g.hp / g.max) * 20) : 0; if (v > top) { top = v; best = g; } }
return best;
}
function garrison(w , groups ) {
const s = w.siege , foe = s.attacker, open = s.gates.some((g) => g.hp <= 0), inside = w.units.reduce((n, u) => n + (u.side === foe && alive(u) && Math.hypot(u.x - s.core.x, u.y - s.core.y) < SIEGE.core ? 1 : 0), 0);
s.openT = open ? (s.openT ?? 0) + 1 : 0; const lost = s.cut || inside >= BREACH.lost || s.openT > (s.plain ? BREACH.townStand : BREACH.stand), g = threatened(w);
for (const k of groups) {
const o = w.orders[k], us = men(w, k); if (!o || !us.length || o.told) continue;
if (lost) { set(o, 'charge', 'line'); continue; } if (!g) continue;
const kind = k % 20, back = kind === 2 ? BREACH.guns : kind === 4 ? BREACH.rest : BREACH.foot, [ix, iy] = INWARD[g.dir], x = g.x + ix * back, y = g.y + iy * back, m = middle(us), there = Math.hypot(m.x - x, m.y - y) < 7;
set(o, 'hold', kind === 2 ? 'loose' : there && kind !== 4 && !s.plain ? 'wall' : 'line', x, y, Math.atan2(-iy, -ix));
}
}
function stones(w , ev ) {
const s = w.siege ; if (w.tick % Math.round(WALLS.stoneEvery * 30) !== 0) return;
for (const g of s.gates) {
if (g.hp <= 0) continue; const up = w.units.filter((u) => u.wall && alive(u) && Math.hypot(u.x - g.x, u.y - g.y) < WALLS.stoneFrom).slice(0, WALLS.throwers); if (!up.length) continue;
const below = w.units.filter((u) => u.side === s.attacker && alive(u) && Math.hypot(u.x - g.x, u.y - g.y) < WALLS.stoneAt); up.forEach((u, i) => { const t = below[(w.tick + i * 3) % Math.max(1, below.length)]; if (t) hurt(w, t, WALLS.stone, u, ev, {}); });
}
}
function decide(w , g , taken ) {
const o = w.orders[g], us = men(w, g); if (o?.open && us.some((u) => w.units.some((t) => t.side === 1 && alive(t) && dist(t, u) < JUDGE.takeOver))) { delete o.open; delete o.told; }
if (!o || o.told || !us.length) return;
const s = w.siege, m = middle(us), guns = us.filter((u) => isGun(held(u))).length * 2 > us.length, riders = us.filter((u) => u.horse !== null).length * 2 > us.length;
if (s) {
const shut = s.gates.filter((q) => q.hp > 0), all = w.units.reduce((n, u) => n + (u.side === 0 && alive(u) ? 1 : 0), 0), lead = w.units[0] ;
if (shut.length === s.gates.length && s.gates.length > 1 && g >= 5 && us.length >= 8 && all >= 30) { const near = [...s.gates].sort((a, b) => Math.hypot(a.x - lead.x, a.y - lead.y) - Math.hypot(b.x - lead.x, b.y - lead.y)); o.gate = s.gates.indexOf(near[1] ); } else delete o.gate;
const left = w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee'); if (s.cut && !left) set(o, 'hold', 'line', s.flag.x, s.flag.y); else set(o, 'charge', guns ? 'loose' : 'line'); return;
}
const foes = w.units.filter((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && dist(u, us[0] ) < 130); if (!foes.length) { set(o, 'follow', 'line'); return; }
const packs = new Map (); for (const u of foes) { const l = packs.get(u.group); if (l) l.push(u); else packs.set(u.group, [u]); }
let aim = { x: 0, y: 0 }, id = -1, best = Infinity; for (const [k, l] of packs) { const q = middle(l), v = Math.hypot(q.x - m.x, q.y - m.y) + JUDGE.spread * (taken.get(k) ?? 0); if (v < best) { best = v; aim = q; id = k; } } taken.set(id, (taken.get(id) ?? 0) + 1);
const d = Math.hypot(aim.x - m.x, aim.y - m.y) || 1, dir = Math.atan2(aim.y - m.y, aim.x - m.x), near = Math.min(...foes.map((u) => Math.hypot(u.x - m.x, u.y - m.y))), round = foes.filter((u) => Math.hypot(u.x - m.x, u.y - m.y) < 20).length, at = (k ) => [aim.x - Math.cos(dir) * k, aim.y - Math.sin(dir) * k];
if ((w.morale[g] ?? 60) < JUDGE.tired && near > 5) { set(o, 'back', 'line'); return; }
if (guns) { const back = near < JUDGE.tooNear && w.units.some((u) => u.side === 0 && alive(u) && u.group !== g && u.kind !== 'you' && !isGun(held(u))); if (back) set(o, 'hold', 'loose', m.x - Math.cos(dir) * 9, m.y - Math.sin(dir) * 9, dir); else set(o, 'charge', 'loose'); return; }
if (riders) { if (o.k === 'left' || o.k === 'right') return; if (o.k === 'charge' && (o.t < 9 || near < 8)) return; if (d > 22 && foes.length > 14) { o.dir = dir; set(o, g % 2 ? 'left' : 'right', 'wedge'); } else set(o, 'charge', 'wedge'); return; }
if (round > us.length * JUDGE.odds && !(o.k === 'hold' && o.t > JUDGE.stand) && o.k !== 'charge') { if (o.k !== 'hold') set(o, 'hold', 'wall', m.x, m.y, dir); else o.form = 'wall'; return; }
if (d <= JUDGE.charge || o.k === 'charge') set(o, 'charge', 'line'); else set(o, 'hold', 'line', ...at(JUDGE.charge - 6), dir);
}
export function judge(w , ev ) {
const s = w.siege; if (s && !s.taken) { stones(w, ev); }
if (w.tick % 30 !== 0) return; const side = s ? (s.attacker === 0 ? 1 : 0) : null, own = w.hot ? w.led ?? [] : [];
if (s && s.gates.length) garrison(w, side === 1 ? [21, 22, 23, 24] : [8, ...own]);
if (side !== 0 || !s?.gates.length) { const taken = new Map (); for (const g of own) decide(w, g, taken); }
}
