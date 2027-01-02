/*! OpLord (c) 2026 littleapp.link */
import { chance, range } from '../rng.js';
import { alive, FIGHT, foes, held, isGun, reachOf, shoot, startMelee, startReload, throwBomb, weaponOf } from './combat.js';
import { placeOf } from './orders.js';
import { gatesUp } from './siege.js';
import { angDiff, dist, } from './space.js';
import { DT, } from './types.js';
import { BREACH, SENSE } from '../../config/fight.js';
export { SENSE };
export function sees(sp , u , t , k = 1) {
const d = dist(u, t);
if (d > SENSE.sight * k || (d > SENSE.near && Math.abs(angDiff(Math.atan2(t.y - u.y, t.x - u.x), u.dir)) > SENSE.cone / 2)) return false;
return u.wall || t.wall || sp.clear(u.x, u.y, t.x, t.y);
}
function aimAndFire(w , sp , u , a , ev , quick = 1) {
if (u.cd > 0 || u.reload > 0 || (u.aimT += DT) < SENSE.aimTime * quick || !shoot(w, sp, u, a, ev)) return;
const auto = (held(u).every ?? 1) < 0.2;
if (!auto) { u.aimT = 0; u.wait = range(w, 0.2, 0.8); u.cd += range(w, 0, 0.4); } else if ((u.ammo[u.w] ?? 0) % 8 === 0) { u.aimT = 0; u.cd += range(w, 0.2, 0.6); }
}
const go = (u , x , y , run ) => { u.goX = x; u.goY = y; u.run = run; };
const stay = (u ) => go(u, u.x, u.y, false);
function pick(w , sp , u ) {
let best = null, score = Infinity;
const o = w.orders[u.group], gun = isGun(held(u)) || u.arms.some((id) => isGun(weaponOf(id))), hunt = o?.k === 'charge';
const crowd = new Map (); for (const f of w.units) if (f !== u && f.side === u.side && f.target !== null && alive(f)) crowd.set(f.target, (crowd.get(f.target) ?? 0) + 1);
for (const t of w.units) {
if (!alive(t) || !foes(u, t) || t.mind === 'flee' || (t.wall && !gun)) continue;
const d = dist(u, t);
if (d > (hunt ? 130 : SENSE.sight * w.sight) || !(t.id === u.target || hunt || sees(sp, u, t, w.sight))) continue;
let s = d + (crowd.get(t.id) ?? 0) * (u.horse !== null ? 4 : 2) - (t.id === u.target ? 3 : 0);
if (u.cls === 'marksman' && (t.kind === 'officer' || t.cls === 'gunner')) s *= 0.5;
if (u.horse !== null && !gun) s += t.cls === 'spearman' ? 18 : isGun(held(t)) ? -10 : 0;
if (!gun && t.cls === 'shieldman' && d < 5 && w.orders[t.group]?.form === 'wall') s -= 10;
if (s < score) { score = s; best = t; }
}
return best;
}
export function think(w , sp , u , ev ) {
if (u.kind === 'you' || !alive(u)) return;
if (u.side === 2) { bystander(w, u); return; }
u.wait -= DT; u.seenT += DT;
if (u.mind === 'flee') { runAway(w, sp, u); return; }
if ((w.morale[u.group] ?? FIGHT.morale) < FIGHT.runs) { flee(u, ev); return; }
if (!u.nerve && u.hp < u.maxHp * SENSE.hurt) { u.nerve = true; if (u.rank === 0 && u.kind !== 'officer' && chance(w, SENSE.runChance)) { flee(u, ev); return; } }
if (u.reload <= 0 && isGun(held(u)) && u.ammo[u.w] === 0) startReload(u, ev);
if (u.cls === 'medic' && w.tick % 15 === 0) for (const f of w.units) if (f.side === u.side && alive(f) && f.hp < f.maxHp && dist(f, u) <= 5) f.hp = Math.min(f.maxHp, f.hp + 2);
const o = w.orders[u.group];
if (o && obey(w, sp, u, o, ev)) return;
if ((u.think -= DT) <= 0) {
u.think = range(w, 0.25, 0.45);
const t = pick(w, sp, u);
if (t) {
if (u.mind !== 'fight') { u.mind = 'fight'; u.wait = range(w, 0.3, 0.7); for (const f of w.units) if (f !== u && f.side === u.side && alive(f) && f.kind !== 'you' && f.mind !== 'fight' && f.mind !== 'flee' && dist(f, u) < SENSE.alert) { f.mind = 'fight'; f.target = t.id; f.lastX = t.x; f.lastY = t.y; f.seenT = 0; f.wait = range(w, 0.4, 0.9); } }
u.target = t.id;
if (sees(sp, u, t, w.sight)) { u.seenT = 0; u.lastX = t.x; u.lastY = t.y; }
else if (u.seenT > SENSE.forget) { u.mind = 'search'; u.target = null; u.seenT = 0; }
} else if (u.mind === 'fight') { u.mind = 'search'; u.target = null; u.seenT = 0; }
}
if (u.mind === 'fight') { const t = w.units.find((q) => q.id === u.target); if (t && alive(t)) { fight(w, sp, u, t, ev); return; } u.target = null; }
if (u.mind === 'search') {
go(u, u.lastX, u.lastY, true);
if (Math.hypot(u.lastX - u.x, u.lastY - u.y) < 2 || u.seenT > 12) { u.mind = 'idle'; }
return;
}
const lead = u.kind === 'militia' && !o ? w.units.find((q) => q.kind === 'you' && alive(q)) : undefined;
if (u.mind === 'follow' && lead) { const a = (u.id * 2.4) % 6.28; go(u, lead.x + Math.cos(a) * 3.5, lead.y + Math.sin(a) * 3.5, dist(u, lead) > 8); if (Math.hypot(u.goX - u.x, u.goY - u.y) < 1.5) stay(u); return; }
go(u, u.homeX, u.homeY, u.mind === 'march');
if (Math.hypot(u.homeX - u.x, u.homeY - u.y) < 1.5) { stay(u); u.mind = 'idle'; }
}
function obey(w , sp , u , o , ev ) {
const s = w.siege, storm = s && s.attacker === u.side && gatesUp(w) && u.horse === null && u.id % 6 >= (s.over ?? 0), near = u.target === null ? undefined : w.units.find((t) => t.id === u.target && alive(t)), d = near ? dist(u, near) : Infinity;
if (u.wall) { if (near && isGun(held(u))) { u.dir = Math.atan2(near.y - u.y, near.x - u.x); aimAndFire(w, sp, u, u.dir, ev); } pickNow(w, sp, u); return true; }
if (u.bombs > 0 && u.cd <= 0 && u.act === 'idle') {
const g = storm ? s .gates.find((q) => q.hp > 0 && Math.hypot(q.x - u.x, q.y - u.y) < 11) : undefined;
if (g) { throwBomb(w, u, g.x, g.y, ev, true); return true; }
if (near && d < 11 && d > 4 && (near.cls === 'shieldman' || w.units.filter((t) => alive(t) && foes(u, t) && dist(t, near) < 3).length >= 3) && !w.units.some((f) => f.side === u.side && alive(f) && dist(f, near) < 3.5)) { throwBomb(w, u, near.x, near.y, ev); return true; }
}
if (storm && o.k !== 'back' && (o.k === 'charge' || w.siege .attacker === 1)) {
const g = (o.gate !== undefined && s .gates[o.gate]?.hp ? s .gates[o.gate] : undefined) ?? [...s .gates].filter((q) => q.hp > 0).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0] , gd = Math.hypot(g.x - u.x, g.y - u.y), a = Math.atan2(g.y - u.y, g.x - u.x);
if (isGun(held(u)) || (u.cls === 'medic')) { if (near && d < held(u).range * w.gunRange) return false; const b = a + Math.PI + ((u.slot % 7) - 3) * 0.25; go(u, g.x + Math.cos(b) * 11, g.y + Math.sin(b) * 11, gd > 20); pickNow(w, sp, u); return true; }
const off = ((u.slot % 5) - 2) * 1.2, ox = g.dir === 'n' || g.dir === 's' ? off : 0, oy = ox === 0 && off !== 0 && (g.dir === 'e' || g.dir === 'w') ? off : 0;
if (near && d < 4 && !near.wall) return false;
if (u.slot >= BREACH.atGate) { const b = a + Math.PI + ((u.slot % 9) - 4) * 0.22, k = BREACH.wait + Math.floor(u.slot / 9) * 1.5; go(u, g.x + Math.cos(b) * k, g.y + Math.sin(b) * k, gd > k + 6); if (Math.hypot(u.goX - u.x, u.goY - u.y) < 1.5) stay(u); return true; }
if (gd > 3.4 + Math.abs(off) * 0.5) go(u, g.x + ox, g.y + oy, true); else { stay(u); u.dir = a; if (u.cd <= 0) startMelee(u, 'slash', a, 0.35); }
return true;
}
if (o.k === 'charge') { if (!near && u.mind !== 'fight') { pickNow(w, sp, u); if (u.target === null && s && s.attacker === u.side) { go(u, s.core.x + ((u.slot % 5) - 2) * 2, s.core.y + (Math.floor(u.slot / 5) % 4) * 2, true); return true; } } return false; }
if (o.k === 'left' || o.k === 'right') { if (near && d < (u.horse !== null ? 0 : 4)) return false; const q = placeOf(w, u, o); go(u, q.x, q.y, true); if (w.tick % 12 === u.id % 12) pickNow(w, sp, u); return true; }
const at = placeOf(w, u, o), off = Math.hypot(at.x - u.x, at.y - u.y), armed = isGun(held(u)), leash = o.k === 'follow' ? 9 : o.k === 'hold' ? (armed ? 2 : 3.5) : 2.5;
if (u.cls === 'spearman' && o.k === 'hold' && off < 2.5) {
const rider = w.units.find((t) => alive(t) && foes(u, t) && t.horse !== null && dist(u, t) < 20);
if (rider) { stay(u); if (u.act === 'idle') { const a = Math.atan2(rider.y - u.y, rider.x - u.x); u.dir = a; if (dist(u, rider) < reachOf(u) && u.cd <= 0) startMelee(u, 'thrust', a, 0.3); } return true; }
}
if (o.k !== 'back' && near && (d < leash || (armed && o.fire && d < held(u).range * w.gunRange && off < 6))) {
if (armed && d > SENSE.draw) {
if (off > 1.5) go(u, at.x, at.y, off > 6); else stay(u);
if (u.still > 0.1 || u.horse !== null) { u.dir = Math.atan2(near.y - u.y, near.x - u.x); if (u.act === 'idle') aimAndFire(w, sp, u, u.dir, ev, o.volley ? 0.2 : 1); }
if (w.tick % 20 === u.id % 20) pickNow(w, sp, u);
return true;
}
return false;
}
if (w.tick % 12 === u.id % 12) pickNow(w, sp, u);
if (o.k === 'back') { const p = w.units[0] , f = w.units.find((t) => alive(t) && foes(u, t)), a = f ? Math.atan2(p.y - f.y, p.x - f.x) : 0; if (u.side === 0) go(u, p.x + Math.cos(a) * 40 + ((u.slot % 6) - 3) * 1.6, p.y + Math.sin(a) * 40 + Math.floor(u.slot / 6) * 1.6, true); else go(u, at.x, at.y, true); return true; }
if (off > 0.8) go(u, at.x, at.y, off > (o.k === 'follow' ? 4 : 8) || Math.hypot(w.units[0] .vx, w.units[0] .vy) > 4.5); else { stay(u); if (u.act === 'idle') u.dir = near && d < 25 ? Math.atan2(near.y - u.y, near.x - u.x) : at.dir; }
return true;
}
function pickNow(w , sp , u ) { const t = pick(w, sp, u); u.target = t?.id ?? null; if (t) { u.lastX = t.x; u.lastY = t.y; u.seenT = 0; } }
function fight(w , sp , u , t , ev ) {
const d = dist(u, t), a = Math.atan2(t.y - u.y, t.x - u.x), clear = u.wall || t.wall || sp.clear(u.x, u.y, t.x, t.y);
if (u.act !== 'idle' && u.act !== 'block') { stay(u); return; }
const gun = u.arms.findIndex((id, i) => isGun(weaponOf(id)) && (!u.spare || (u.ammo[i] ?? 0) + (u.spare[i] ?? 0) > 0)), blade = u.arms.findIndex((id) => !isGun(weaponOf(id)));
if (gun >= 0 && blade >= 0) { if (u.w === gun && d < SENSE.draw) { u.w = blade; u.reload = 0; } else if (u.w === blade && d > SENSE.draw + 2.5) u.w = gun; }
if (u.horse !== null) {
if (isGun(held(u))) {
const want = held(u).range * w.gunRange * 0.55, b = a + Math.PI + 0.7 * (u.id % 2 ? 1 : -1); go(u, t.x + Math.cos(b) * want, t.y + Math.sin(b) * want, d > want + 6);
if (clear && d < held(u).range * w.gunRange * 0.85 && u.cd <= 0 && u.reload <= 0) { u.dir = a; aimAndFire(w, sp, u, a, ev, 0.5); }
return;
}
if (u.wait <= 0 && (Math.hypot(u.goX - u.x, u.goY - u.y) < 3 || Math.hypot(u.vx, u.vy) < 1)) { const side = chance(w, 0.5) ? 0.5 : -0.5, out = d < 10 ? 18 : -14; u.wait = 1.2; const b = d < 10 ? u.dir + side : a; go(u, (d < 10 ? u.x : t.x) + Math.cos(b) * Math.abs(out), (d < 10 ? u.y : t.y) + Math.sin(b) * Math.abs(out), true); }
if (d < reachOf(u) && u.cd <= 0 && !isGun(held(u))) startMelee(u, 'slash', a, 0.3);
return;
}
if (isGun(held(u))) {
const range0 = held(u).range * w.gunRange, want = range0 * SENSE.keep;
if (!clear || d > want + 1.5) go(u, t.x, t.y, d > want + 5);
else if (d < want * 0.5 && d > SENSE.draw) go(u, u.x - Math.cos(a) * 3, u.y - Math.sin(a) * 3, false);
else { if (chance(w, 0.01)) u.sidestep = -u.sidestep; const b = a + (Math.PI / 2) * u.sidestep; if (u.cd > 0.5) go(u, u.x + Math.cos(b) * 2, u.y + Math.sin(b) * 2, false); else { stay(u); u.dir = a; } }
if (clear && d < range0 * 0.85 && u.cd <= 0 && u.wait <= 0 && u.reload <= 0) { stay(u); u.dir = a; aimAndFire(w, sp, u, a, ev); } else if (!clear) u.aimT = 0;
return;
}
const reach = reachOf(u) + 0.2, press = w.units.filter((f) => f.side === u.side && alive(f) && f.target === t.id && f.horse === null && !isGun(held(f)) && (dist(f, t) < d || (dist(f, t) === d && f.id < u.id))).length;
const swing = t.id * 1e6 + Math.round((w.tick * DT + t.cd) * 10);
if (t.act === 'windup' && d < reachOf(t) + 0.5 && Math.abs(angDiff(a + Math.PI, t.dir)) < 0.8 && u.act === 'idle' && Math.abs(u.swingSeen - swing) > 1) {
u.swingSeen = swing;
if (chance(w, SENSE.blockChance)) { u.act = 'block'; u.actT = 0.7; u.blockT = 0.21; u.dir = a; }
}
if (u.act === 'block') { u.dir = a; stay(u); return; }
if (press >= 3) { const b = a + Math.PI + (u.id % 2 ? 0.5 : -0.5); go(u, t.x + Math.cos(b) * (reach + 2.2), t.y + Math.sin(b) * (reach + 2.2), d > 9); return; }
if (d > reach * 0.85 || !clear) {
const b = a + Math.PI + ((u.id % 3) - 1) * 0.55, off = d < 7 ? reach * 0.7 : 0;
go(u, t.x + Math.cos(b) * off, t.y + Math.sin(b) * off, d > 3);
} else stay(u);
if (d <= reach && clear) {
u.dir = a;
if (u.cd <= 0 && u.wait <= 0) {
const r = range(w, 0, 1), move = t.act === 'block' && r < 0.6 ? 'heavy' : r < 0.62 ? 'slash' : r < 0.85 ? 'thrust' : 'heavy';
if (startMelee(u, move, a, move === 'heavy' ? 0.7 : 0.38)) u.wait = range(w, 0.7, 1.4);
}
}
}
function flee(u , ev ) { u.mind = 'flee'; u.target = null; u.act = u.act === 'floor' ? 'floor' : 'idle'; ev.push({ k: 'flee', id: u.id, x: u.x, y: u.y }); }
function runAway(w , sp , u ) {
if ((u.think -= DT) > 0) return;
u.think = 0.5;
const near = w.units.filter((t) => alive(t) && foes(u, t)).sort((a, b) => dist(u, a) - dist(u, b))[0], a = near ? Math.atan2(u.y - near.y, u.x - near.x) : u.dir;
let best = -Infinity;
for (let i = -3; i <= 3; i++) {
const b = a + i * 0.4, x = u.x + Math.cos(b) * 14, y = u.y + Math.sin(b) * 14;
const s = Math.cos(i * 0.4) * 6 + (sp.clear(u.x, u.y, x, y, 0.4) ? 8 : 0) + Math.max(Math.abs(x - sp.size / 2), Math.abs(y - sp.size / 2)) * 0.2;
if (s > best) { best = s; go(u, x, y, true); }
}
}
function bystander(w , u ) {
if ((u.think -= DT) > 0) return;
const foe = w.units.find((t) => t.side === 1 && alive(t) && t.mind !== 'flee' && dist(u, t) < 14);
if (foe && u.kind === 'townsfolk') { const a = Math.atan2(u.y - foe.y, u.x - foe.x) + range(w, -0.5, 0.5); go(u, u.x + Math.cos(a) * 8, u.y + Math.sin(a) * 8, true); u.think = 0.8; return; }
if (u.kind === 'soldier' || u.kind === 'officer') { u.think = 0.5; if (Math.hypot(u.homeX - u.x, u.homeY - u.y) > 2) go(u, u.homeX, u.homeY, false); else stay(u); return; }
u.think = range(w, 2, 5); go(u, u.homeX + range(w, -4, 4), u.homeY + range(w, -3, 3), false);
if (u.kind !== 'townsfolk') stay(u);
}
