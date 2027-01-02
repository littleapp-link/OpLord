/*! OpLord (c) 2026 littleapp.link */
import { stride } from './campaign/food.js';
import { AMBUSHES } from './campaign/jobs.js';
import { ENGINE, keeper } from './campaign/camp.js';
import { besiegers } from './defence.js';
import { FACTIONS } from '../data/tables.js';
import { crime, landOf, addStanding, hostile, stars } from './campaign/politics.js';
import { isNight, isStorm, tick } from './campaign/clock.js';
import { burnFuel, carOf } from './campaign/trade.js';
import { HERO } from './campaign/hero.js';
import { heal, withYou } from './campaign/rest.js';
import { progress } from './campaign/jobs.js';
import { harbourOpen, SHIPS } from './campaign/sea.js';
import { aimFor, far, marchTo, SITES } from './campaign/places.js';
import { WORLD } from '../data/map.js';
import { YOU, RAIDERS, } from './campaign/types.js';
import { chance, int, range } from './rng.js';
import { roadDist, siteAt } from './world/layout.js';
import { PORTS, WRECKS, across, berth, dry, inland, island, isSea, isleAt, landing, portNear, quay, round, seaWay, span } from './world/sea.js';
import { GANGS, MARCH } from '../config/world.js';
export { MARCH };
const atSea = (b ) => b.kind === 'pirates' || b.kind === 'barge' || b.kind === 'warship';
export const lootersAt = (c ) => Math.min(30, 8 + Math.round(c.hero.renownLevel * 2.5));
export class March {
p ; bands = []; goal = null; dir = 0; next = 1; left = 0; marshalIn = 30; calmArmy = new Map (); waiting = false; away = false; asked = -1; kept = null;
tracks = []; unseen = 0; cold = false;
paid = false; course = null; pend = null;
constructor(p ) { this.p = p; }
strength() { return 0.5 + 1.5 * this.p.c.hero.hp + [...this.p.company(), ...this.p.friends()].reduce((n, f) => n + (f.officer ? 3 : 0.8 + f.rank * 0.45) * (0.35 + 0.65 * (f.hp ?? 1)), 0); }
hurt() { return this.p.company().filter((f) => (f.hp ?? 1) < 0.6).length + (this.p.c.hero.hp < 0.6 ? 1 : 0); }
get afloat() { return this.p.sea.aboard || this.ferry; }
get ferry() { return !this.p.sea.aboard && isSea(this.p.c.x, this.p.c.y); }
dry = false;
speed() {
if (this.p.sea.aboard) return SHIPS[this.p.c.realm.ship .kind].speed * MARCH.sail * (isStorm(this.p.c) ? MARCH.storm : 1); if (this.ferry) return MARCH.ferry;
const c = this.p.c, m = c.hero.mount, men = this.p.company(), foot = men.filter((f) => !f.stats.mounted).length, base = !m || (carOf(m) && this.dry) ? MARCH.foot : m.gallop > 16 ? MARCH.car : MARCH.horse * (m.gallop / 12), mix = men.length ? (base * (men.length + 4 - foot) + Math.min(base, MARCH.foot + 0.9) * foot) / (men.length + 4) : base;
return mix * stride(c) * (1 + c.hero.skill.march * HERO.march) * Math.max(MARCH.floor, 1 - men.length * MARCH.perMan) * (roadDist(c.x, c.y) < 14 ? 1 : MARCH.wild) * (isNight(c) ? MARCH.night : 1) * (isStorm(c) ? MARCH.storm : 1);
}
sight() { const c = this.p.c; return MARCH.see * (isNight(c) ? 0.6 : 1) * (isStorm(c) ? 0.5 : 1) * (c.officers.some((o) => o.companion === 5 && o.post.k === 'wing') ? 1.5 : 1); }
sees(b ) { return span(b.x, b.y, this.p.c.x, this.p.c.y) < this.sight() * (this.p.sea.aboard ? 1.5 : 1); }
to(g ) { this.goal = g; this.waiting = false; this.away = false; this.kept = null; this.course = null; this.pend = null; this.tracks = []; this.unseen = 0; }
resume() { const g = this.kept; if (g && !(g.band !== null && !this.bands.some((b) => b.id === g.band && b.calm <= 0))) { this.goal = g; } this.kept = null; }
get moving() { return this.goal !== null || this.waiting; }
step(dt ) {
if (this.pend) { const m = this.pend; this.pend = null; this.kept = this.goal; this.goal = null; this.waiting = false; return m; } if (!this.moving) return null;
let secs = dt * (this.waiting ? MARCH.wait : MARCH.rate); const c = this.p.c;
while (secs > 0) {
const s = Math.min(1, secs), off = this.fromCamp(); secs -= s; if (this.goal) this.walk(s); if (off !== null && this.fromCamp() > Math.max(off, SITES[c.realm.camp .site] .r + ENGINE.leave - 15)) { this.kept = this.goal; this.goal = null; return { k: 'edge', site: c.realm.camp .site }; } for (const b of this.bands) this.roam(b, s);
if ((this.left += s) >= 1) { this.left -= 1; this.second(); }
const met = this.meeting(); if (met) { this.kept = this.goal; this.goal = null; this.waiting = false; return met; } if (!this.moving) return null;
}
void c; return null;
}
fromCamp() { const c = this.p.c, k = c.realm.camp, S = k && !keeper(c) ? SITES[k.site] : null; return S ? span(c.x, c.y, S.x, S.y) : null; }
call(m ) { this.pend = m; }
get pending() { return this.pend !== null; }
fare() { return MARCH.fare + this.p.company().length * MARCH.perHead; }
payFare() { const h = this.p.c.hero, n = this.fare(); if (h.chits < n) return false; h.chits -= n; this.paid = true; this.resume(); return true; }
shipHere(r = 70) { const s = this.p.c.realm.ship, c = this.p.c; return !!s && !s.aboard && s.hp > 0 && far(s.x, s.y, c.x, c.y) < r; }
setSail() { const c = this.p.c, s = c.realm.ship ; s.aboard = true; c.x = s.x; c.y = s.y; this.course = null; this.paid = false; this.resume(); }
plot(g ) {
const c = this.p.c, wild = isleAt(g.x, g.y, 12); let to = g, end = { k: 'open' };
if (wild) { const a = Math.atan2(c.y - wild.y, across(wild.x, c.x)); let d = 10; while (inland(wild.x + Math.cos(a) * d, wild.y + Math.sin(a) * d) > -5 && d < 200) d += 2; to = { x: wild.x + Math.cos(a) * d, y: wild.y + Math.sin(a) * d }; end = { k: 'isle', id: wild.id }; }
else if (!isSea(g.x, g.y)) { const k = island(g.x, g.y), open = PORTS.map((p, i) => ({ p, i })).filter((q) => { const at = quay(q.p); return island(at.x, at.y) === k; }).sort((a, b) => Number(harbourOpen(c, b.p.site)) - Number(harbourOpen(c, a.p.site)) || far(a.p.x, a.p.y, g.x, g.y) - far(b.p.x, b.p.y, g.x, g.y))[0]; if (!open) { this.goal = null; return; } to = berth(open.p); end = { k: 'port', i: open.i }; }
const pts = seaWay(c.x, c.y, to.x, to.y).slice(1); if (!pts.length) { this.goal = null; return; } this.course = { pts, end };
}
sail(s ) {
const c = this.p.c, g = this.goal , ship = c.realm.ship ; let go = this.speed() * s; const move = (dx , dy ) => { const x = round(c.x + dx), y = c.y + dy; if (isSea(x, y)) { if (Math.hypot(dx, dy) > 0.01) this.dir = Math.atan2(dy, dx); c.x = ship.x = x; c.y = ship.y = y; return true; } return false; };
if (g.band !== null) { const b = this.bands.find((q) => q.id === g.band); if (!this.track(b, s) || !b) return; const dx = across(c.x, b.x), dy = b.y - c.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, go / d); if (!move(dx * k, dy * k)) this.goal = null; return; }
if (g.free) { const dx = across(c.x, g.x), dy = g.y - c.y, d = Math.hypot(dx, dy) || 1; if (!move((dx / d) * go, (dy / d) * go)) this.goal = null; return; }
if (!this.course) this.plot(g); const way = this.course; if (!way) return;
while (go > 0 && way.pts.length) { const [qx, qy] = way.pts[0] , dx = across(c.x, qx), dy = qy - c.y, d = Math.hypot(dx, dy), k = d > go ? go / d : 1; if (!move(dx * k, dy * k)) { c.x = ship.x = round(c.x + dx * k); c.y = ship.y = c.y + dy * k; } go -= d; if (k === 1) way.pts.shift(); }
if (way.pts.length) return; this.course = null;
if (way.end.k === 'port') { const p = PORTS[way.end.i] , at = quay(p), b = berth(p); ship.aboard = false; ship.x = b.x; ship.y = b.y; c.x = at.x; c.y = at.y; }
else if (way.end.k === 'isle') this.pend = { k: 'isle', id: way.end.id };
else { const i = WRECKS.findIndex((q) => span(q.x, q.y, c.x, c.y) < 40); this.pend = i >= 0 ? { k: 'wreck', i } : { k: 'spot' }; }
}
track(b , s ) {
const g = this.goal ; if (b) { const l = this.tracks.at(-1); if (!l || span(l.x, l.y, b.x, b.y) > 14) { this.tracks.push({ x: b.x, y: b.y }); if (this.tracks.length > 40) this.tracks.shift(); } this.unseen = this.sees(b) ? 0 : this.unseen + s; }
if (b && this.unseen < MARCH.scent) { g.x = b.x; g.y = b.y; return true; }
this.cold = true; this.tracks = []; this.unseen = 0; g.band = null; this.course = null; return false;
}
walk(s ) {
if (this.p.sea.aboard) { this.sail(s); return; } const c = this.p.c, g = this.goal , isle = isleAt(c.x, c.y, 6); if (isle && this.shipHere(200)) { this.kept = g; this.setSail(); return; } if (isle) this.paid = true;
if (g.army !== undefined) { const a = c.armies.find((q) => q.id === g.army); if (!a || a.men <= 0 || a.state === 'gone' || (!this.sees(a) && span(a.x, a.y, c.x, c.y) > MARCH.see)) { this.cold = true; this.goal = null; return; } g.x = a.x; g.y = a.y; }
if (g.band !== null) { if (!this.track(this.bands.find((q) => q.id === g.band), s)) return; }
let to = g; if (g.band === null && (isSea(g.x, g.y) || isleAt(g.x, g.y))) { const q = c.realm.ship; if (!q) { this.goal = null; return; } if (this.shipHere(60)) { this.kept = g; this.setSail(); return; } const port = portNear(q.x, q.y, 60); to = port ? quay(port) : landing(q.x, q.y, 60) ?? q; }
if (carOf(c.hero.mount) && !this.ferry) this.dry = !burnFuel(c, (this.speed() * s) / MARCH.tank); else this.dry = false;
const go = this.speed() * s, wet = isSea(c.x, c.y), q = aimFor(c.x, c.y, to.x, to.y, 30), dx = across(c.x, q.x), d = Math.hypot(dx, q.y - c.y), left = far(to.x, to.y, c.x, c.y);
if (d > 0.01) { this.dir = Math.atan2(q.y - c.y, dx); const k = Math.min(1, go / d), x = round(c.x + dx * k), y = c.y + (q.y - c.y) * k; if (isSea(x, y) && !wet && !this.paid) { const pier = portNear(c.x, c.y, 40); if (pier) this.pend = { k: 'pier', site: pier.site }; else this.goal = null; return; } c.x = x; c.y = y; }
if (this.paid && !wet && inland(c.x, c.y) > 25) this.paid = false;
if (left <= go + 0.5 && g.site === null && to === g) { c.x = g.x; c.y = g.y; }
}
roam(b , s ) {
const c = this.p.c, wet = atSea(b), d = span(b.x, b.y, c.x, c.y), v = (wet ? MARCH.boat * (b.kind === 'barge' ? 0.7 : 1) : b.kind === 'raiders' ? MARCH.raider : b.kind === 'trader' || b.kind === 'freight' ? MARCH.trader : b.kind === 'patrol' ? MARCH.patrol : MARCH.marshal) * (isStorm(c) ? MARCH.storm : 1) * (wet ? 1 : Math.max(MARCH.floor, 1 - b.n * MARCH.perMan) * (isNight(c) ? MARCH.night : 1) * (b.mind === 'roam' || roadDist(b.x, b.y) < 14 ? 1 : MARCH.wild)) * (1 - (1 - MARCH.spent) * Math.max(0, Math.min(1, (b.ran - MARCH.breath) / MARCH.tiring))); b.calm = Math.max(0, b.calm - s);
const foe = this.foe(b) && (wet ? this.p.sea.aboard : !this.afloat), safe = siteAt(c.x, c.y) !== null, mine = foe && d < 220 ? this.strength() : 0;
b.mind = !foe || b.calm > 0 || (b.kind === 'raiders' && c.hero.renownLevel === 0 && c.t < (c.flags['rested'] ?? 0)) || d > 210 ? 'roam' : b.kind !== 'marshals' && mine > b.n * 1.35 ? 'flee' : safe || mine > b.n * 1.35 ? 'roam' : 'hunt';
b.ran = b.mind === 'flee' ? b.ran + s : Math.max(0, b.ran - s * 0.5);
if (b.mind === 'hunt') { b.gx = b.x + across(b.x, c.x); b.gy = c.y; } else if (b.mind === 'flee') { const a = Math.atan2(b.y - c.y, across(c.x, b.x)), q = { x: b.x + Math.cos(a) * 60, y: b.y + Math.sin(a) * 60 }; b.gx = q.x; b.gy = q.y; }
else if (Math.hypot(b.gx - b.x, b.gy - b.y) < 12) this.sendOn(b);
const at = b.mind === 'roam' && b.site !== null ? marchTo(b.x, b.y, b.site, v * s) : (() => { const e = Math.hypot(b.gx - b.x, b.gy - b.y) || 1, k = Math.min(1, (v * s) / e); return { x: b.x + (b.gx - b.x) * k, y: b.y + (b.gy - b.y) * k }; })();
if (wet ? inland(at.x, at.y) < -15 : !isSea(at.x, at.y)) { if (Math.abs(at.x - b.x) > 0.01) b.dir = at.x < b.x ? -1 : 1; const x = round(at.x); b.gx += x - at.x; b.x = x; b.y = at.y; } else this.sendOn(b);
}
foe(b ) { return b.kind === 'raiders' || b.kind === 'pirates' || b.kind === 'marshals' || ((b.kind === 'patrol' || b.kind === 'warship') && hostile(this.p.c, b.power)); }
sendOn(b ) {
const c = this.p.c; if (atSea(b)) { b.site = null; for (let i = 0; i < 8; i++) { b.gx = b.x + range(c, -500, 500); b.gy = Math.max(60, Math.min(WORLD.h - 60, b.y + range(c, -400, 400))); if (inland(b.gx, b.gy) < -40) return; } return; } if (b.kind === 'raiders') { b.site = null; for (let i = 0; i < 6; i++) { b.gx = b.x + range(c, -260, 260); b.gy = b.y + range(c, -260, 260); if (dry(b.gx, b.gy, 30) && !siteAt(b.gx, b.gy)) return; } return; }
const near = SITES.filter((s) => (b.kind === 'trader' ? s.kind !== 'outpost' : c.sites[s.id] .owner === b.power) && Math.hypot(s.x - b.x, s.y - b.y) > 40).sort((p, q) => Math.hypot(p.x - b.x, p.y - b.y) - Math.hypot(q.x - b.x, q.y - b.y)).slice(0, 4), s = near[int(c, 0, Math.max(0, near.length - 1))]; if (!s) { b.n = 0; return; } b.site = s.id; b.gx = s.x; b.gy = s.y;
}
second() {
const p = this.p, c = p.c; p.tell(tick(c)); heal(c, 1); c.hero.hp = Math.min(1, c.hero.hp + (this.waiting ? 1 / 420 : 1 / 1600)); for (const s of withYou(c)) s.hp = Math.min(1, s.hp + (this.waiting ? 1 / 420 : 1 / 1600)); if (c.hero.mount) c.hero.mount.hp = Math.min(c.hero.mount.max, c.hero.mount.hp + 0.05);
if (c.job) { p.tell(progress(c, { k: 'tick' })); const j = c.job; if (j && j.kind === 'scout' && j.step === 0 && Math.hypot(j.x - c.x, j.y - c.y) < 95) p.tell(progress(c, { k: 'work' })); }
for (const [id, t] of this.calmArmy) if (t <= 1) this.calmArmy.delete(id); else this.calmArmy.set(id, t - 1);
this.bands = this.bands.filter((b) => b.n > 0 && !(span(b.x, b.y, c.x, c.y) > 900 && chance(c, atSea(b) ? 0.2 : 0.02)) && !(b.kind === 'marshals' && !stars(c, b.power)));
this.bands = this.bands.filter((b) => !(b.kind === 'raiders' && b.mind === 'roam' && this.goal?.band !== b.id && span(b.x, b.y, c.x, c.y) > MARCH.see && chance(c, GANGS.leave)));
{ const gangs = this.bands.filter((b) => b.kind === 'raiders').length; if (gangs < GANGS.most && (c.flags['gangs'] ?? 0) <= c.t) this.appear(true); else if (this.bands.filter((b) => !atSea(b)).length - gangs < MARCH.bands) this.appear(false); } if (p.sea.aboard && this.bands.filter(atSea).length < MARCH.boats && chance(c, 0.25)) this.hoist(); if (p.sea.aboard) this.ambushAtSea();
const land = landOf(c, c.x, c.y), n = land < RAIDERS && !this.afloat ? stars(c, land) : 0; if (n && --this.marshalIn <= 0) { this.marshalIn = 90; const a = range(c, 0, 6.28); this.add('marshals', land, 2 + n * 3, c.x + Math.cos(a) * 200, c.y + Math.sin(a) * 200); }
if (!this.waiting && !this.afloat && siteAt(c.x, c.y) === null && (c.roadIn -= 1) <= 0) { c.roadIn = int(c, 260, 460); p.onTheRoad(); }
}
add(kind , power , n , x , y ) { if (!dry(x, y, 20) || (kind !== 'trader' && kind !== 'patrol' && kind !== 'freight' && siteAt(x, y))) return null; const b = { id: this.next++, kind, power, n, x, y, gx: x, gy: y, site: null, mind: 'roam', calm: 0, dir: 1, ran: 0 }; this.sendOn(b); this.bands.push(b); return b; }
navies() { const c = this.p.c; return [...new Set(PORTS.map((q) => c.sites[q.site] .owner))].filter((o) => o < RAIDERS && hostile(c, o)); }
ambushAtSea() { const c = this.p.c, j = c.job; if (!j || j.kind !== 'pirates' || span(j.x, j.y, c.x, c.y) > 330 || this.bands.some((b) => b.kind === 'pirates' && span(b.x, b.y, j.x, j.y) < 420)) return; const n = Math.max(4, Math.min(int(c, 5, 9), 4 + this.p.sea.men())); this.bands.push({ id: this.next++, kind: 'pirates', power: RAIDERS, n, x: j.x, y: j.y, gx: j.x, gy: j.y, site: null, mind: 'roam', calm: 0, dir: 1, ran: 0 }); }
hoist() { const c = this.p.c, a = range(c, 0, 6.28), d = range(c, 330, 700), x = round(c.x + Math.cos(a) * d), y = c.y + Math.sin(a) * d, lv = c.hero.renownLevel; if (y < 40 || y > WORLD.h - 40 || inland(x, y) > -40) return; const foes = this.navies(), job = c.job?.kind === 'pirates', kind = !job && foes.length && chance(c, 0.35) ? 'warship' : chance(c, job ? 0.85 : 0.6) ? 'pirates' : 'barge', b = { id: this.next++, kind, power: kind === 'warship' ? foes[int(c, 0, foes.length - 1)] : RAIDERS, n: kind === 'barge' ? int(c, 3, 6) : kind === 'warship' ? int(c, 7, 11 + Math.min(12, Math.round(lv * 1.5))) : int(c, 4, 7 + Math.min(14, Math.round(lv * 2))), x, y, gx: x, gy: y, site: null, mind: 'roam', calm: 0, dir: 1, ran: 0 }; this.sendOn(b); this.bands.push(b); }
scatter() { this.bands = this.bands.filter((b) => !this.foe(b)); this.p.c.roadIn = Math.max(this.p.c.roadIn, 200); this.marshalIn = Math.max(this.marshalIn, 120); }
appear(gang ) {
const c = this.p.c, r = gang ? 0 : int(c, 62, 99), a = range(c, 0, 6.28), d = this.bands.length < 8 ? range(c, 180, 800) : range(c, MARCH.away + 120, 850), x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d, lv = c.hero.renownLevel;
if (r < 62) { const big = lv > 0 && chance(c, GANGS.bigChance); if (this.add('raiders', RAIDERS, big ? Math.min(GANGS.top, int(c, GANGS.big[0], GANGS.big[1]) + Math.round(lv * GANGS.perLevel)) : int(c, GANGS.small[0], GANGS.small[1]), x, y)) c.flags['gangs'] = c.t + GANGS.every; }
else { const s = SITES.filter((q) => (r < 76 ? q.kind !== 'outpost' : q.kind !== 'settlement' && c.sites[q.id] .owner < RAIDERS)).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]; if (s) this.add(r < 76 ? 'trader' : r < 86 ? 'freight' : 'patrol', r < 76 ? RAIDERS : c.sites[s.id] .owner, r < 76 ? int(c, 2, 5) : r < 86 ? int(c, 5, 8 + Math.round(lv)) : int(c, 5, 11), s.x, s.y); }
}
meeting() {
const c = this.p.c, g = this.goal, near = (x , y , r ) => span(x, y, c.x, c.y) < r, pend = this.pend; if (pend) { this.pend = null; return pend; }
for (const b of this.bands) if (b.calm <= 0 && near(b.x, b.y, atSea(b) ? MARCH.meet * 1.6 : MARCH.meet) && (atSea(b) ? this.p.sea.aboard : !this.afloat) && (g?.band === b.id || b.mind === 'hunt')) return { k: 'band', band: b };
if (!this.afloat && g?.army !== undefined) { const a = c.armies.find((q) => q.id === g.army); if (a && near(a.x, a.y, MARCH.meet + 6)) { this.calmArmy.delete(a.id); return hostile(c, a.power) ? { k: 'army', id: a.id, power: a.power, n: a.men } : { k: 'lord', id: a.id, power: a.power, n: a.men }; } }
{ const s = siteAt(c.x, c.y), n = s && c.sites[s.id] .owner === YOU && !this.afloat ? besiegers(c, s.id).length : 0; if (n && !this.called) { this.called = true; return { k: 'defend', site: s .id }; } if (!n) this.called = false; }
if (!this.afloat) for (const a of c.armies) if (a.power !== YOU && a.men > 0 && a.state !== 'gone' && a.state !== 'siege' && !this.calmArmy.has(a.id) && hostile(c, a.power) && near(a.x, a.y, MARCH.meet + 4) && siteAt(c.x, c.y) === null) return { k: 'army', id: a.id, power: a.power, n: a.men };
if (c.job && c.job.step === 0 && (c.job.kind === 'storm' || AMBUSHES.includes(c.job.kind)) && near(c.job.x, c.job.y, 14)) { if (!this.away) { this.away = true; return { k: 'job' }; } } else this.away = false;
if (g) { const v = c.realm.caravans.find((q) => q.raid !== null && (q.sea ? this.p.sea.aboard && near(q.x, q.y, 40) : !this.afloat && near(q.x, q.y, 18))); if (v) return { k: 'van', id: v.id }; }
{ const x = c.flags['convoyX'], y = c.flags['convoyY']; if (x !== undefined && y !== undefined && !this.afloat && g && near(x, y, 14)) { if (!this.looked) { this.looked = true; return { k: 'lost', n: lootersAt(c) }; } } else this.looked = false; }
{ const b = c.battle; if (b && b.joined === null && b.site === null && this.asked !== b.id && !this.afloat && near(b.x, b.y, 60)) { this.asked = b.id; return { k: 'battle' }; } }
if (!g) return null; if (g.site !== null) { const s = SITES[g.site] ; if (near(s.x, s.y, Math.max(10, s.r * 0.35))) return { k: 'arrive', site: g.site }; } else if (g.band === null && near(g.x, g.y, 1)) return { k: 'spot' }; return null;
}
toll(b ) { return b.n * MARCH.give + 10; }
pay(b ) { const h = this.p.c.hero, n = this.toll(b); if (h.chits < n) return false; h.chits -= n; this.leave(b, 180); return true; }
called = false;
looked = false;
chase(b ) { return atSea(b) ? MARCH.boat : b.kind === 'marshals' ? MARCH.marshal : MARCH.raider; }
slipOdds(b ) { return this.odds(b, this.chase(b)); }
odds(b , v = MARCH.raider) { return Math.max(0.1, Math.min(0.95, 0.45 + (this.p.c.hero.chits < 30 ? 0.3 : 0) + (this.speed() - v) * 0.16 - b.n * 0.004)); }
slip(b ) { if (!chance(this.p.c, this.slipOdds(b))) return false; this.leave(b, 70); return true; }
slipArmy(id , n ) { if (!chance(this.p.c, this.odds({ n }, 4.4))) return false; this.calmArmy.set(id, 80); return true; }
leave(b , secs = MARCH.calm) { b.calm = secs; const c = this.p.c, a = Math.atan2(c.y - b.y, across(b.x, c.x)), x = round(b.x - Math.cos(a) * 30), y = b.y - Math.sin(a) * 30; if (isSea(x, y) === atSea(b)) { b.x = x; b.y = y; } b.gx = b.x; b.gy = b.y; }
gone(b ) { if (b.kind === 'raiders') this.p.c.flags['gangs'] = this.p.c.t + GANGS.peace;
this.bands = this.bands.filter((q) => q !== b); }
robFreight(b ) { const c = this.p.c, friend = !hostile(c, b.power); if (friend) crime(c, true, 2); addStanding(c, b.power, friend ? -20 : -4); delete c.realm.pacts[b.power]; this.p.stake = { k: 'freight', power: b.power, site: b.site ?? 0, n: b.n }; }
rob(b ) { const c = this.p.c, land = landOf(c, c.x, c.y); const wet = b.kind === 'barge'; crime(c, true, wet ? 2 : 1); if (land < RAIDERS) addStanding(c, land, wet ? -15 : -10); if (b.kind === 'patrol' && b.power < FACTIONS.length) addStanding(c, b.power, -15); }
}
