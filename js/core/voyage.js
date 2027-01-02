/*! OpLord (c) 2026 littleapp.link */
import { withYou } from './campaign/rest.js';
import { progress } from './campaign/jobs.js';
import { FACTIONS } from '../data/tables.js';
import { WORLD } from '../data/map.js';
import { isStorm } from './campaign/clock.js';
import { addRenown, addXp } from './campaign/hero.js';
import { addStanding, crime, hostile } from './campaign/politics.js';
import { SEA, SHIPS, isleHeld, salvage, treasure, wreckFull } from './campaign/sea.js';
import { RAIDERS, } from './campaign/types.js';
import { line } from './fight/muster.js';
import { newOrder } from './fight/orders.js';
import { angDiff, Space } from './fight/space.js';
import { step, you } from './fight/step.js';
import { DT, } from './fight/types.js';
import { chance, int, range } from './rng.js';
import { ISLES, PORTS, WRECKS, isSea, isleAt, landing, shore } from './world/sea.js';
export const DECK = { w: 34, h: 13 } ;
function washedUp(x , y ) { for (let d = 10; d < 2600; d += 12) for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, q = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; if (q.x > 20 && q.x < WORLD.w - 20 && !isSea(q.x, q.y)) { shore(q, false); return { x: q.x + Math.cos(a) * 4, y: q.y + Math.sin(a) * 4 }; } } const p = PORTS[0] ; return { x: p.x, y: p.y - 6 }; }
export class Voyage {
boats = []; cd = 0; sail = 15; p ; prey = null; isle = null; hull = 0;
constructor(p ) { this.p = p; }
get aboard() { return this.p.c.realm.ship?.aboard === true; }
near() { const s = this.p.c.realm.ship, u = you(this.p.w); return !!s && !s.aboard && s.hp > 0 && this.p.mode === 'roam' && !this.p.inFight && Math.hypot(s.x - u.x, s.y - u.y) < 22; }
men() { const s = this.p.c.realm.ship; return s ? Math.min(SHIPS[s.kind].crew, this.p.company().length) : 0; }
embark() {
const p = this.p, s = p.c.realm.ship; if (!s || !this.near()) return false;
s.aboard = true; this.boats = []; this.sail = int(p.c, 8, 16); this.settle(); return true;
}
settle() {
const p = this.p, w = p.w, s = p.c.realm.ship , me = you(w); w.units = [me]; w.horses = [{ id: w.nextId++, x: s.x, y: s.y, dir: 1.5, hp: s.hp, maxHp: SHIPS[s.kind].hp, stamina: 100, rider: me.id, kind: s.kind }]; this.hull = w.horses[0] .id;
me.horse = this.hull; me.side = 2; me.x = s.x; me.y = s.y; me.vx = me.vy = 0; me.act = 'idle'; me.actT = 0; w.orders = {}; w.morale = {}; w.siege = null; p.c.x = s.x; p.c.y = s.y; p.reset(); p.sp = p.window(s.x, s.y); w.drive = { fuel: true, road: true, storm: isStorm(p.c) };
}
ashore() {
const p = this.p, w = p.w, me = you(w), s = p.c.realm.ship , q = landing(me.x, me.y); if (!q) { p.note({ k: 'sea', what: 'noLand' }); return false; }
s.aboard = false; s.x = me.x; s.y = me.y; this.boats = []; p.endStake(null); this.p.c.x = q.x; this.p.c.y = q.y; w.horses = []; me.horse = null; me.side = 0; me.vx = me.vy = 0; p.sp = p.window(q.x, q.y); p.place(q.x, q.y, me.dir); p.muster(); p.refresh();
const isle = isleAt(q.x, q.y, 3); this.isle = null; if (isle && isleHeld(p.c, isle.id)) this.nest(isle.id); return true;
}
nest(id ) {
const p = this.p, c = p.c, s = ISLES[id] , n = Math.min(22, 6 + c.hero.renownLevel * 2 + Math.floor(this.men() / 3)), me = you(p.w); this.isle = id;
line(p.w, p.levy(RAIDERS, n, c.hero.renownLevel > 3 ? 1 : 0).map((f) => ({ ...f, stats: { ...f.stats, mounted: false } })), 1, s.x, s.y, Math.atan2(me.y - s.y, me.x - s.x), { mind: 'march', homeX: me.x, homeY: me.y }); p.note({ k: 'sea', what: 'held', n, isle: id }); p.beginFight();
}
settled(won ) {
const p = this.p, c = p.c;
if (this.isle !== null) { const id = this.isle; this.isle = null; if (won) { const t = treasure(c, id); p.tell(t.evs); p.note({ k: 'sea', what: 'chest', n: t.chits, item: t.item, isle: id }); } return; }
if (!this.aboard) return; const b = this.prey; this.prey = null; if (b) this.boats = this.boats.filter((q) => q !== b);
if (won && b) { const n = 40 + b.crew * 10 + Math.round(SHIPS[b.kind].price * SEA.prize * Math.max(0.3, b.hp / b.max)); c.hero.chits += n; p.note({ k: 'sea', what: 'boarded', n }); this.beaten(b); } const keep = this.boats; this.settle(); this.boats = keep;
}
step(input ) {
const p = this.p, w = p.w, c = p.c, ship = c.realm.ship , me = you(w), k = SHIPS[ship.kind], ev = [], cmds = input.cmds.filter((q) => q.k === 'heal');
ev.push(...step(w, p.sp, { mx: input.mx, my: input.my, block: false, cmds })); this.cd = Math.max(0, this.cd - DT);
c.x = ship.x = me.x; c.y = ship.y = me.y; c.hero.medkits = me.medkits; c.hero.hp = Math.max(0.01, me.hp / me.maxHp);
const h = w.horses.find((q) => q.id === this.hull); if (h) h.hp = Math.max(1, ship.hp);
if (Math.hypot(me.x - (p.sp.ox + 120), me.y - (p.sp.oy + 120)) > 55) { const n = p.window(me.x, me.y); if (n.ox !== p.sp.ox || n.oy !== p.sp.oy) p.sp = n; }
for (const q of input.cmds) { if (q.k === 'attack') this.volley(q.a, ev); if (q.k === 'mount') { this.ashore(); return ev; } }
for (const b of [...this.boats]) this.drive(b, ev);
if (!this.aboard || p.mode !== 'roam') return ev;
this.boats = this.boats.filter((b) => b.hp > 0 && Math.hypot(b.x - me.x, b.y - me.y) < 170); if (p.stake && !this.boats.some((b) => b.foe)) p.endStake(null);
if (Math.hypot(me.vx, me.vy) > 2 && (this.sail -= DT) <= 0 && !this.boats.some((b) => b.foe)) { this.sail = int(c, SEA.sail[0], SEA.sail[1]); this.meet(); }
if (ship.hp <= 0) this.sink(); void k; return ev;
}
face(power , crew , jump ) {
const p = this.p, c = p.c, me = you(p.w), kind = crew > 14 ? 'gunboat' : crew > 7 ? 'barge' : 'skiff', max = Math.round(SHIPS[kind].hp * 0.65); let x = me.x + 46, y = me.y;
for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, qx = me.x + Math.cos(a) * 46, qy = me.y + Math.sin(a) * 46; if (qx > 20 && qx < WORLD.w - 20 && !isleAt(qx, qy, 14) && isSea(qx, qy)) { x = qx; y = qy; break; } }
const b = { id: c.nextId++, kind, power, x, y, dir: Math.atan2(me.y - y, me.x - x), v: 0, hp: max, max, crew, cd: 3, foe: true, goX: me.x, goY: me.y }; this.boats = [b]; this.sail = 60; if (jump) this.board(b);
}
meet() {
const p = this.p, c = p.c, me = you(p.w), a = Math.atan2(me.vy, me.vx) + range(c, -0.9, 0.9); let x = me.x + Math.cos(a) * 95, y = me.y + Math.sin(a) * 95; x = Math.min(WORLD.w - 30, Math.max(30, x)); y = Math.min(WORLD.h - 30, Math.max(30, y));
if (!isSea(x, y) || isleAt(x, y, 14) || Math.hypot(x - me.x, y - me.y) < 40) { this.sail = 10; return; }
const port = [...PORTS].sort((q, r) => Math.hypot(q.x - me.x, q.y - me.y) - Math.hypot(r.x - me.x, r.y - me.y))[0] , land = c.sites[port.site] .owner, roll = int(c, 0, 99), lv = c.hero.renownLevel, big = lv >= 5 && chance(c, 0.4) ? 'gunboat' : lv >= 2 && chance(c, 0.55) ? 'barge' : 'skiff';
const enemy = land < RAIDERS && hostile(c, land), what = roll < 55 ? 'pirates' : roll < 80 || !enemy ? 'trader' : 'patrol', kind = what === 'trader' ? 'barge' : big, crew = what === 'trader' ? int(c, 3, 6) : int(c, kind === 'skiff' ? 4 : kind === 'barge' ? 9 : 14, kind === 'skiff' ? 7 : kind === 'barge' ? 14 : 20), max = Math.round(SHIPS[kind].hp * (what === 'pirates' ? 0.6 : 0.8));
this.boats.push({ id: c.nextId++, kind, power: what === 'pirates' ? RAIDERS : land < RAIDERS ? land : 16, x, y, dir: a + Math.PI, v: 0, hp: max, max, crew, cd: 3, foe: what !== 'trader', goX: me.x + Math.cos(a) * -300, goY: me.y + Math.sin(a) * -300 }); p.note({ k: 'sea', what, n: crew });
}
drive(b , ev ) {
const p = this.p, c = p.c, me = you(p.w), d = Math.hypot(me.x - b.x, me.y - b.y), to = Math.atan2(me.y - b.y, me.x - b.x), top = SHIPS[b.kind].speed * 0.88; let go = Math.atan2(b.goY - b.y, b.goX - b.x), want = top * 0.6;
if (b.foe) { const eager = b.crew > this.men() || c.realm.ship .hp < SHIPS[c.realm.ship .kind].hp * 0.4, runs = b.hp < b.max * 0.3 && !eager; go = runs ? to + Math.PI : d > 34 || eager ? to : to + (b.id % 2 ? 1.25 : -1.25) * (d < 18 ? 1.5 : 1); want = top; }
const off = angDiff(go, b.dir), turn = 1.3 * DT; b.dir += Math.max(-turn, Math.min(turn, off)); b.v += Math.max(-4 * DT, Math.min(2.5 * DT, want - b.v)); b.x += Math.cos(b.dir) * b.v * DT; b.y += Math.sin(b.dir) * b.v * DT; if (p.sp.push(b, 2.5)) b.dir += 1.5 * DT;
if (d < 6) { const a = to + Math.PI; b.x = me.x + Math.cos(a) * 6; b.y = me.y + Math.sin(a) * 6; }
if (!b.foe) return; b.cd -= DT;
if (b.cd <= 0 && d < SEA.range * 0.85) {
b.cd = 3.2; const hit = chance(c, d < 20 ? 0.85 : 0.65), n = Math.round((3 + b.crew * 0.9 + (b.kind === 'gunboat' ? 26 : 0)) * range(c, 0.7, 1.2)); this.smoke(b.x, b.y, me.x, me.y, b.crew, hit, -b.id, ev);
if (hit) { c.realm.ship .hp -= n; ev.push({ k: 'hit', id: me.id, by: -b.id, x: me.x, y: me.y, dmg: n, crit: false, charge: false, mount: true }); }
}
if (d < 7 && b.crew > this.men() * 0.8 && b.cd < 2) this.board(b);
}
smoke(x , y , tx , ty , n , hit , id , ev ) { for (let i = 0; i < Math.min(5, 1 + n / 4); i++) ev.push({ k: 'shot', id, x: x + range(this.p.w, -3, 3), y: y + range(this.p.w, -1, 1), tx: tx + range(this.p.w, -2.5, 2.5), ty: ty + range(this.p.w, -1.5, 1.5) + (hit ? 0 : 4), hit }); }
volley(a , ev ) {
const p = this.p, c = p.c, me = you(p.w), s = c.realm.ship , k = SHIPS[s.kind]; if (this.cd > 0) return;
const b = this.boats.filter((q) => q.foe && Math.hypot(q.x - me.x, q.y - me.y) < SEA.range && (a === null || Math.abs(angDiff(Math.atan2(q.y - me.y, q.x - me.x), a)) < 0.7)).sort((q, r) => Math.hypot(q.x - me.x, q.y - me.y) - Math.hypot(r.x - me.x, r.y - me.y))[0]; if (!b) { this.cd = 0.4; ev.push({ k: 'far', id: me.id, x: me.x, y: me.y, wall: false }); return; }
this.cd = SEA.reload; const d = Math.hypot(b.x - me.x, b.y - me.y), hit = chance(c, d < 20 ? 0.92 : 0.75), n = Math.round((k.volley * (0.35 + 0.65 * (this.men() / k.crew)) + k.gun) * range(c, 0.8, 1.2)); this.smoke(me.x, me.y, b.x, b.y, this.men() + 2, hit, me.id, ev); if (k.gun) ev.push({ k: 'bomb', id: me.id, x: hit ? b.x : b.x + 5, y: b.y });
if (!hit) return; b.hp -= n; b.crew = Math.max(1, b.crew - (chance(c, (n % 24) / 24) ? 1 : 0) - Math.floor(n / 24)); ev.push({ k: 'hit', id: -b.id, by: me.id, x: b.x, y: b.y, dmg: n, crit: false, charge: false, mount: false });
if (b.hp <= 0) { const gain = 30 + b.crew * 6; c.hero.chits += gain; p.tell(addXp(c, 10 + b.crew)); p.tell(addRenown(c, 2)); p.note({ k: 'sea', what: 'sank', n: gain }); this.beaten(b); }
}
beaten(b ) { const c = this.p.c; if (b.power === RAIDERS) { this.p.endStake(true); if (c.job?.kind === 'pirates') this.p.tell(progress(c, { k: 'work' })); } else if (b.foe) c.realm.tired[b.power] = Math.min(100, (c.realm.tired[b.power] ?? 0) + 3); }
prize() { if (!this.aboard || this.p.mode !== 'roam') return null; const me = you(this.p.w); return this.boats.filter((b) => b.hp > 0 && Math.hypot(b.x - me.x, b.y - me.y) < SEA.board + 3).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0] ?? null; }
board(b ) {
const p = this.p, c = p.c, w = p.w, me = you(w), s = c.realm.ship ; if (p.mode !== 'roam') return; const at = { x: s.x, y: s.y }, sp = new Space(240, [], Math.max(0, Math.min(WORLD.w - 240, Math.floor(at.x - 120))), Math.max(0, Math.min(WORLD.h - 240, Math.floor(at.y - 120))), WORLD.w, WORLD.h, true); sp.blocked.fill(0); sp.deck = { x: at.x - DECK.w / 2, y: at.y - DECK.h / 2, w: DECK.w, h: DECK.h };
if (!b.foe) { crime(c, true, 2); if (b.power < RAIDERS) addStanding(c, b.power, -15); } this.prey = b; p.sp = sp; p.mode = 'deck'; w.units = [me]; w.horses = []; me.horse = null; me.side = 0; me.x = at.x - 9; me.y = at.y; me.vx = me.vy = 0; me.dir = 0; me.act = 'idle';
const look = b.power === RAIDERS ? 'raiders' : FACTIONS[b.power] .id, own = p.company().slice(0, this.men()).map((f) => ({ ...f, bike: false, stats: { ...f.stats, mounted: false } })), van = p.stake?.k === 'van' ? c.realm.caravans.find((v) => p.stake?.k === 'van' && v.id === p.stake.id) : undefined, theirs = van ? p.vanMen(van).map((f) => ({ ...f, stats: { ...f.stats, mounted: false } })) : [], foe = p.levy(b.power, b.crew, c.hero.renownLevel > 4 ? 1 : 0).map((f) => ({ ...f, look, stats: { ...f.stats, mounted: false } }));
line(w, own, 0, at.x - 8, at.y, 0); if (theirs.length) line(w, theirs, 0, at.x - 13, at.y, 0); line(w, foe, 1, at.x + 8, at.y, Math.PI); for (const u of w.units) sp.push(u, 0.5); for (const g of Object.keys(w.orders).map(Number)) w.orders[g] = newOrder('charge'); p.beginFight(); p.power(b.power);
}
sink() {
const p = this.p, c = p.c, me = you(p.w); c.realm.ship = null; this.boats = []; p.endStake(null); for (const g of Object.keys(c.hero.goods)) c.hero.goods[g] = Math.floor(c.hero.goods[g] / 2); for (const s of withYou(c)) s.hp = Math.max(0.05, s.hp * 0.6);
p.w.horses = []; me.horse = null; me.side = 0; me.hp = Math.max(1, Math.round(me.maxHp * Math.min(0.4, me.hp / me.maxHp))); c.hero.hp = me.hp / me.maxHp; const at = washedUp(me.x, me.y); p.sp = p.window(at.x, at.y); p.place(at.x, at.y, -1.5); p.w.safeT = 8; p.note({ k: 'sea', what: 'lost' }); p.muster(); p.refresh();
}
wreck() { if (!this.aboard || this.p.mode !== 'roam') return null; const me = you(this.p.w), i = WRECKS.findIndex((q) => Math.hypot(q.x - me.x, q.y - me.y) < 14); return i >= 0 && wreckFull(this.p.c, i) ? i : null; }
dive() { const i = this.wreck(); if (i === null || this.boats.some((b) => b.foe)) return { ok: false, why: 'none' }; const r = salvage(this.p.c, i); if (r.ok && chance(this.p.c, 0.3)) this.sail = 3; return r; }
forget() { this.isle = null; this.prey = null; this.boats = []; }
}
