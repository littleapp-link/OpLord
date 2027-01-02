/*! OpLord (c) 2026 littleapp.link */
import { WEAPONS } from '../../data/tables.js';
import { chance, rand } from '../rng.js';
import { angDiff, dist, } from './space.js';
import { CHIEF, FIGHT, YOURS } from '../../config/fight.js';
export { FIGHT, YOURS };
export const weaponOf = (id ) => WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
export const held = (u ) => weaponOf(u.arms[u.w] );
export const isGun = (w ) => w.mag !== null;
export const alive = (u ) => u.act !== 'dead';
const apart = (w , u ) => (u.kind !== 'you' && w.orders[u.group]?.form === 'loose' ? FIGHT.loose : 1);
export const foes = (a , b ) => a.side !== b.side && a.side !== 2 && b.side !== 2;
export function spirit(w , u ) {
const o = w.orders[u.group], m = w.morale[u.group] ?? FIGHT.morale;
const k = w.perks[u.group];
return (k ? (o?.k === 'charge' ? k.charge : 1) * (w.fightT < 8 ? k.first : 1) : 1) * (o?.k === 'charge' && o.t < 6 && u.horse === null ? 1.15 : o?.k === 'hold' && o.form === 'wall' && u.horse === null ? FIGHT.wallHit : 1) * (w.hornT > 0 && u.side === 0 && u.kind !== 'you' ? 1.1 : 1) * (m < FIGHT.wavers && u.kind !== 'you' ? 0.8 : 1);
}
const frontal = (t , x , y , arc ) => Math.abs(angDiff(Math.atan2(y - t.y, x - t.x), t.dir)) <= arc;
const free = (u ) => u.act === 'idle' || u.act === 'block';
const forged = (w , u ) => (u.kind === 'you' ? (1 + 0.06 * (w.forge[u.arms[u.w] ?? ''] ?? 0)) * (w.craft?.[u.arms[u.w] ?? '']?.hit ?? 1) : 1);
export const speedBonus = (u , t ) => {
const d = Math.max(0.01, dist(u, t)), c = (u.vx * (t.x - u.x) + u.vy * (t.y - u.y)) / d;
return Math.min(FIGHT.closingMax, Math.max(0, c * FIGHT.closing));
};
export const reachOf = (u ) => held(u).range + (u.horse !== null ? 0.9 : 0);
export const hitChance = (aim , d , range , moving , fast = false) =>
Math.min(0.95, Math.max(0.05, FIGHT.aim * aim * (1 - 0.5 * (d / range) ** 2) * (moving ? FIGHT.moving : 1) * (fast ? FIGHT.fast : 1)));
export const yourChance = (aim , d , range , far , moving , fast = false) =>
Math.min(0.97, Math.max(0.05, YOURS.aim * aim * (d <= range ? 1 - YOURS.near * (d / range) ** 2 : ((1 - YOURS.near) * (far - d)) / Math.max(0.1, far - range)) * (moving ? YOURS.moving : 1) * (fast ? YOURS.fast : 1)));
export const carries = (w , u ) => { const g = held(u), mine = u.kind === 'you', k = w.gunRange * (mine ? w.youRange : 1); return { sure: g.range * k, far: (mine ? g.far : g.range) * k }; };
const walks = (u ) => Math.hypot(u.vx, u.vy) > 1 && u.cls !== 'mounted-gunner';
export const chanceOn = (w , u , t ) => {
const { sure, far } = carries(w, u), d = dist(u, t), fast = Math.hypot(t.vx, t.vy) > FIGHT.fastSpeed;
return (u.kind === 'you' ? yourChance(u.aim * (w.craft?.[u.arms[u.w] ?? '']?.aim ?? 1), d, sure, far, walks(u), fast) : hitChance(u.aim, d, sure, walks(u), fast)) * (t.wall ? 0.5 : 1) * (w.orders[t.group]?.form === 'loose' ? 0.75 : 1);
};
export function aimAt(w , sp , u , a ) {
const reach = carries(w, u).far; let best = null, score = Infinity;
for (const t of w.units) {
if (!alive(t) || !foes(u, t)) continue;
const d = dist(u, t), off = Math.abs(angDiff(Math.atan2(t.y - u.y, t.x - u.x), a ?? u.dir));
if (d > reach || (a !== null && off > FIGHT.cone / 2 + Math.atan2(0.5, d)) || !(u.wall || t.wall || sp.clear(u.x, u.y, t.x, t.y))) continue;
const s = d * (1 + off * (a === null ? 0.5 : 2)) * (u.cls === 'marksman' && (t.kind === 'officer' || t.cls === 'gunner') ? 0.4 : 1);
if (s < score) { score = s; best = t; }
}
return best;
}
export const canShoot = (w , sp , u , t ) => (dist(u, t) > carries(w, u).far ? 'far' : u.wall || t.wall || sp.clear(u.x, u.y, t.x, t.y) ? 'ok' : 'wall');
export function startMelee(u , move , a , windup , way = move === 'thrust' ? 3 : move === 'heavy' ? 0 : 1 + (u.id + Math.floor(u.cd * 100) + u.kills) % 2) {
if (!free(u) || u.cd > 0 || isGun(held(u))) return false;
u.act = 'windup'; u.actT = windup; u.move = move; u.dir = a; u.way = way;
u.cd = windup + held(u).every * (move === 'heavy' ? 1.3 : 1);
return true;
}
const locked = (w , by , t ) => (t.horse === null && w.orders[t.group]?.form === 'wall' && w.orders[t.group] .k === 'hold' && frontal(t, by.x, by.y, 1.2) ? FIGHT.locked : 1);
export function landMelee(w , u , ev ) {
ev.push({ k: 'swing', id: u.id, move: u.move, a: u.dir });
const reach = reachOf(u) + 0.4, arc = FIGHT.arc[u.move] / 2;
const inArc = w.units.filter((t) => alive(t) && foes(u, t) && !t.wall && dist(u, t) <= reach && (dist(u, t) < 0.6 || Math.abs(angDiff(Math.atan2(t.y - u.y, t.x - u.x), u.dir)) <= arc))
.sort((a, b) => dist(u, a) - dist(u, b));
for (const t of u.move === 'slash' ? inArc : inArc.slice(0, 1)) {
const from = Math.atan2(u.y - t.y, u.x - t.x);
if (t.act === 'block' && Math.abs(angDiff(from, t.dir)) <= FIGHT.blockArc) {
const right = !w.full ? true : t.kind === 'you' ? t.way === u.way : u.kind === 'you' ? chance(w, FIGHT.guess + t.rank * 0.12) : true;
if (!right) { hurt(w, t, held(u).damage * FIGHT.mult[u.move] * u.damage * u.melee * forged(w, u) * FIGHT.wrong, u, ev, {}); continue; }
if (u.move !== 'heavy' || (w.full && (t.kind === 'you' || u.kind === 'you'))) {
const parry = t.blockT <= FIGHT.parry;
if (parry) { u.act = 'stun'; u.actT = FIGHT.parryStun; }
ev.push({ k: parry ? 'parry' : 'block', id: t.id, x: t.x, y: t.y });
continue;
}
t.act = 'stun'; t.actT = 0.5;
}
hurt(w, t, held(u).damage * FIGHT.mult[u.move] * u.damage * u.melee * forged(w, u) * apart(w, u) * locked(w, u, t) * (1 + speedBonus(u, t)) * spirit(w, u) * (0.9 + rand(w) * 0.2), u, ev, {});
}
hitGate(w, u, ev);
}
export function hurt(w , t , raw , by , ev , o ) {
if (t.kind === 'you' && w.safeT > 0) return;
const h = t.horse !== null ? w.horses.find((q) => q.id === t.horse) : undefined;
const car = h?.kind ? FIGHT.car[h.kind] ?? 1 : 1; raw *= car * (t.side === 0 ? w.harm ?? 1 : 1) * (w.siege && t.side !== w.siege.attacker ? w.siege.cover ?? 1 : 1);
if (o.bullet && h && chance(w, car < 1 ? FIGHT.carHit : FIGHT.mountHit)) {
const d = Math.round(raw);
h.hp -= d; ev.push({ k: 'hit', id: t.id, by: by.id, x: t.x, y: t.y, dmg: d, crit: false, charge: false, mount: true });
if (h.hp <= 0) { h.rider = null; t.horse = null; t.chargeT = 0; t.act = 'floor'; t.actT = FIGHT.floor; }
return;
}
const ranks = by.kind !== 'you' && t.kind !== 'you' && !o.brace ? (o.bullet ? FIGHT.ranksGun : FIGHT.ranks) : t.kind === 'you' && t.hurtT < 0.35 ? 0.4 : 1, most = t.kind === 'you' ? t.maxHp * FIGHT.oneBlow : Infinity, d = Math.max(1, Math.round(Math.min(most, raw * t.taken * ranks * (w.orders[t.group]?.k === 'hold' ? w.perks[t.group]?.hold ?? 1 : 1))));
t.hp -= d; t.hurtT = 0;
if (t.kind !== 'you') { t.target ??= by.id; t.lastX = by.x; t.lastY = by.y; if (t.mind === 'idle' || t.mind === 'search') { t.mind = 'fight'; t.seenT = 0; t.wait = 0.2; } }
ev.push({ k: 'hit', id: t.id, by: by.id, x: t.x, y: t.y, dmg: d, crit: !!o.crit, charge: !!o.charge, mount: false });
if (t.hp > 0) return;
t.hp = 0; t.act = 'dead'; t.actT = 0; t.vx = t.vy = 0;
if (h) { h.rider = null; h.x = t.x + 1; h.y = t.y; t.horse = null; }
ev.push({ k: 'down', id: t.id, x: t.x, y: t.y });
if (by.kind === 'you') w.felled++;
by.kills++;
shake(w, t.group, (-100 / Math.max(1, w.heads[t.group] ?? 1)) * (t.pinT > 0 ? 2 : 1));
if (t.kind === 'officer') { for (const g of Object.keys(w.morale)) if (sideOf(+g) === t.side) shake(w, +g, +g === t.group ? -15 : -5); else shake(w, +g, 15); }
if (t.chief) shake(w, t.group, CHIEF.falls);
if (t.kind === 'you') for (const g of Object.keys(w.morale)) if (sideOf(+g) === 0) shake(w, +g, -15);
shake(w, by.group, 2);
}
export const sideOf = (group ) => (group >= 20 ? 1 : 0);
export const shake = (w , group , by ) => { w.morale[group] = Math.min(100, Math.max(0, (w.morale[group] ?? FIGHT.morale) + (by < 0 ? by * (w.perks[group]?.nerve ?? 1) * w.steady * (w.brave?.[sideOf(group) === 0 ? 0 : 1] ?? 1) : by))); };
export function shoot(w , sp , u , a , ev , on ) {
const g = held(u);
if (!free(u) || u.cd > 0 || u.reload > 0 || !isGun(g)) return false;
if ((u.ammo[u.w] ?? 0) <= 0) { startReload(u, ev); return false; }
const mine = u.kind === 'you', { sure } = carries(w, u), reachG = sure, can = on ? canShoot(w, sp, u, on) : 'ok', best = on ? (can === 'ok' ? on : null) : aimAt(w, sp, u, a);
if (mine && !best && !w.siege && (on || a === null)) { u.cd = 0.25; if (on) u.dir = Math.atan2(on.y - u.y, on.x - u.x); ev.push({ k: 'far', id: u.id, x: u.x, y: u.y, wall: can === 'wall' }); return false; }
if (best) u.dir = Math.atan2(best.y - u.y, best.x - u.x); else if (a !== null) u.dir = a;
u.act = 'idle'; u.cd = g.every ; u.ammo[u.w] --;
const ord = w.orders[u.group], volley = ord?.volley && u.kind !== 'you' ? 1.25 : 1;
const odds = best ? chanceOn(w, u, best) : 0;
for (let i = 0; i < g.pellets; i++) {
const hit = !!best && alive(best) && chance(w, odds);
const sway = hit ? 0 : (rand(w) - 0.5) * 0.25, far = best ? dist(u, best) + (hit ? 0 : 4) : reachG;
if (i < 3) ev.push({ k: 'shot', id: u.id, x: u.x, y: u.y, tx: u.x + Math.cos(u.dir + sway) * far, ty: u.y + Math.sin(u.dir + sway) * far, hit });
if (best && u.cls === 'gunner' && dist(u, best) < g.range) best.pinT = 1.2;
if (!hit) continue;
if (shielded(w, u, best )) { ev.push({ k: 'block', id: best .id, x: best .x, y: best .y }); continue; }
const crit = u.still >= FIGHT.steady && chance(w, FIGHT.crit);
hurt(w, best , g.damage * u.damage * forged(w, u) * volley * spirit(w, u) * (crit ? FIGHT.critMult : 1), u, ev, { crit, bullet: true });
}
for (const t of w.units) if (alive(t) && foes(u, t) && t.kind !== 'you' && (t.mind === 'idle' || t.mind === 'search') && dist(u, t) < FIGHT.hear) { t.mind = 'search'; t.seenT = 0; t.lastX = u.x; t.lastY = u.y; }
if (!best && w.siege) hitGate(w, u, ev);
if (u.ammo[u.w] === 0) startReload(u, ev);
return true;
}
function shielded(w , by , t ) {
const wall = w.orders[t.group]?.form === 'wall' && frontal(t, by.x, by.y, 1.2) ? 0.6 : 0;
if (t.cls === 'shieldman' && t.act !== 'floor' && t.act !== 'stun' && frontal(t, by.x, by.y, 1.2)) return chance(w, 0.7);
const a = Math.atan2(by.y - t.y, by.x - t.x), cover = w.units.some((f) => f.cls === 'shieldman' && f !== t && f.side === t.side && alive(f) && dist(f, t) < 2.2 && Math.abs(angDiff(Math.atan2(f.y - t.y, f.x - t.x), a)) < 0.6);
return (cover || wall > 0) && chance(w, cover ? 0.7 : wall);
}
export function hitGate(w , u , ev , bomb = 0) {
const s = w.siege; if (!s || u.side !== s.attacker) return;
const g = held(u), r = bomb ? 4 : isGun(g) ? g.range : reachOf(u) + 0.6;
for (const t of s.gates) {
if (t.hp <= 0) continue;
const nx = Math.max(t.rect.x, Math.min(u.x, t.rect.x + t.rect.w)), ny = Math.max(t.rect.y, Math.min(u.y, t.rect.y + t.rect.h));
if (!bomb && (Math.hypot(nx - u.x, ny - u.y) > r || !frontal(u, nx, ny, 0.9))) continue;
if (bomb && Math.hypot(nx - u.x, ny - u.y) > 14) continue;
t.hp -= w.gateMul * (bomb || forged(w, u) * g.damage * g.pellets * u.damage * (isGun(g) ? 0.25 : 0.5));
ev.push({ k: t.hp > 0 ? 'gate' : 'gateDown', id: u.id, x: nx, y: ny });
return;
}
}
export function throwBomb(w , u , x , y , ev , gate = false) {
u.bombs--; u.cd = 2.5; u.dir = Math.atan2(y - u.y, x - u.x); ev.push({ k: 'bomb', id: u.id, x, y });
if (gate) { hitGate(w, u, ev, 600); return; }
for (const t of w.units) if (alive(t) && foes(u, t) && Math.hypot(t.x - x, t.y - y) <= 3) { hurt(w, t, 90 * u.damage, u, ev, {}); if (alive(t) && t.horse === null) { t.act = 'floor'; t.actT = 0.8; } }
}
export function startReload(u , ev ) {
const g = held(u);
if (!isGun(g) || u.reload > 0 || u.ammo[u.w] === g.mag || (u.spare && !(u.spare[u.w] > 0))) return;
u.reload = g.reload ; ev.push({ k: 'reload', id: u.id, x: u.x, y: u.y });
}
export const chargeMax = (u , w ) => (u.cls === 'lancer' ? 5 : FIGHT.chargeMax) + (u.kind !== 'you' && w?.orders[u.group]?.form === 'wedge' ? FIGHT.wedge : 0);
export const charging = (u , w ) => u.horse !== null && u.chargeT >= FIGHT.chargeTime && u.ridden.length < chargeMax(u, w);
export function rideInto(w , u , ev ) {
if (!charging(u, w)) return;
const sp = Math.hypot(u.vx, u.vy), arm = u.arms.map(weaponOf).filter((q) => !isGun(q)).sort((a, b) => b.range - a.range)[0];
const touch = 1.2 + (arm?.range ?? 1.5) * 0.35;
for (const t of w.units) {
if (!alive(t) || t.wall || !foes(u, t) || u.ridden.includes(t.id) || dist(u, t) > touch) continue;
if (((t.x - u.x) * u.vx + (t.y - u.y) * u.vy) / Math.max(0.01, sp * dist(u, t)) < 0.2) continue;
if (t.cls === 'spearman' && t.still > 0.15 && t.act !== 'stun' && t.act !== 'floor' && frontal(t, u.x, u.y, 1.1)) {
ev.push({ k: 'brace', id: t.id, x: t.x, y: t.y }); u.vx *= -0.2; u.vy *= -0.2; u.chargeT = 0; u.ridden = [];
hurt(w, u, weaponOf("rebar-spear").damage * FIGHT.brace * t.damage, t, ev, { brace: true });
const h = w.horses.find((q) => q.id === u.horse); if (h && alive(u) && u.kind !== 'you') { h.rider = null; u.horse = null; u.act = 'floor'; u.actT = FIGHT.floor; }
return;
}
const back = Math.abs(angDiff(Math.atan2(u.y - t.y, u.x - t.x), t.dir)) > Math.PI / 3;
hurt(w, t, (arm?.damage ?? 20) * u.damage * u.melee * forged(w, u) * (1 + speedBonus(u, t)) * (u.cls === 'lancer' ? 1.3 : 1) * spirit(w, u) * FIGHT.chargeKeep ** u.ridden.length, u, ev, { charge: true });
u.ridden.push(t.id); u.rideT = 0;
if (alive(t)) { t.act = 'floor'; t.actT = FIGHT.floor; const a = Math.atan2(t.y - u.y, t.x - u.x); t.vx = Math.cos(a) * 7; t.vy = Math.sin(a) * 7; }
if (back && (w.shockT[t.group] ?? -99) < w.tick - 60) { w.shockT[t.group] = w.tick; shake(w, t.group, -10); }
if (u.ridden.length >= chargeMax(u, w)) return;
}
}
