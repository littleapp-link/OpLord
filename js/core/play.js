/*! OpLord (c) 2026 littleapp.link */
import { headOf, ledGroups } from './campaign/heads.js';
import { CHIEF, WALLS } from '../config/fight.js';
import { towers } from './defence.js';
import { bleed, fell as wounded, leads, rout } from './campaign/rout.js';
import { LEVEL, armiesAt, helpAt, levelIs } from './campaign/level.js';
import { allied } from './campaign/diplomacy.js';
import { FOE_SPOTS, PLAN, drawUp, leadOn, lineGroup, planOf, } from './fight/plan.js';
import { CLASSES, COMPANIONS, FACTIONS, GOODS, SITE_KINDS, WEAPONS } from '../data/tables.js';
import { LASTWELL, SITES, WORLD } from '../data/map.js';
import { bandLimit, statsOf, officerStats, commanderStats } from './campaign/band.js';
import { DAY, WAR, endBattle, isNight, isStorm, joinBattle, pass, tick } from './campaign/clock.js';
import { camp, withYou } from './campaign/rest.js';
import { addRenown, addXp, heroStats, loseRenown, titleUp } from './campaign/hero.js';
import { progress } from './campaign/jobs.js';
import { afterFight, captured, takeLoot, takePrisoners, } from './campaign/outcome.js';
import { BUILD, levelOf } from './campaign/build.js';
import { CARAVAN, endRaid, escortOf, plunderFreight, plunderLost, raidersAt, standAlone } from './campaign/caravan.js';
import { CUP, cupHere, cupWon, practiceLeft, practiceWon, usePractice, wonPractice } from './campaign/life.js';
import { ENGINE, inCamp, keeper, pitch, strike } from './campaign/camp.js';
import { addLoyalty, knockOut } from './campaign/officers.js';
import { newSoldier } from './campaign/band.js';
import { addStanding, crime, declareWar, enlist, hostile, checkWon, landOf, seen, stars } from './campaign/politics.js';
import { bikesReady, burnFuel, carOf, tankLeft, goodsCarried, goodsRoom, madeAt } from './campaign/trade.js';
import { LEGION, RAIDERS, YOU, } from './campaign/types.js';
import { atWar, capture, liege } from './campaign/wars.js';
import { alive, charging, held, isGun, sideOf, startReload } from './fight/combat.js';
import { addUnit, emptyWorld } from './fight/unit.js';
import { line, place, plainStats, } from './fight/muster.js';
import { groupOf, newOrder } from './fight/orders.js';
import { countSiege, gatesUp } from './fight/siege.js';
import { Defence, besiegers } from './defence.js';
import { JAIL, jailers } from './campaign/jail.js';
import { dist, Space } from './fight/space.js';
import { MOUNT_REACH, step, you } from './fight/step.js';
import { DT, NO_INPUT, } from './fight/types.js';
import { chance, int, rand, range } from './rng.js';
import { DUEL, MASTERS } from '../data/legends.js';
import { warm } from './campaign/life.js';
import { bedHeal } from './campaign/base.js';
import { choose, meeting, } from './campaign/meet.js';
import { heart, restock } from './campaign/food.js';
import { edgeOf, practise } from './campaign/mastery.js';
import { keep } from './campaign/broker.js';
import { gateBought } from './campaign/sneak.js';
import { AMBUSHES } from './campaign/jobs.js';
import { fiefOf, pledge } from './campaign/politics.js';
import { gainXp } from './campaign/band.js';
import { cheer } from './campaign/food.js';
import { COURT, DRILL, MORALE, ROUNDS } from '../config/road.js';
import { gain } from './campaign/hero.js';
import { March, } from './march.js';
import { Voyage, } from './voyage.js';
import { PORTS, WRECKS, berth, dry, isSea, isleAt, shore, span } from './world/sea.js';
import { gatePiece, layoutOf, nearestSite, regionAt, roadDist, siteAt, solidOf, wild } from './world/layout.js';
import { START } from './world/start.js';
import { CAP } from '../config/fight.js';
import { ROAD, THEFT, SACK } from '../config/money.js';
export { ROAD, THEFT, SACK };
export { CAP };
const HOST = -1000; const chief = (u ) => u.ref <= -10 && u.ref > HOST;
const MATE = -2;
const LIVE = 180, DROP = 235, WIN = 240;
export class Play {
c ; w ; sp ; mode = 'roam'; cap ;
site = null; inFight = false;
notes = []; calm = 0; liveSites = new Map (); liveArmies = new Map (); secs = 0; asked = -1; here = -1;
start = { own: 0, foes: 0, power: RAIDERS }; felledRanks = []; foeFelled = 0; kills = {}; fallen = [];
camp = { x: 0, y: 0, dir: 0 }; reserve = { ours: [], theirs: [] }; steed = 0; downT = 0; lootAt = null;
mood = new Map (); sea = new Voyage(this); trek = new March(this); byMap = false;
constructor(c , cap = CAP.phone) {
this.c = c; this.cap = cap; this.w = emptyWorld(c.rng ^ 0x5f3759df); this.w.size = WORLD.w; this.w.h = WORLD.h;
const j = c.job, near = j && j.step === 0 && AMBUSHES.includes(j.kind) ? Math.hypot(c.x - j.x, c.y - j.y) : 99;
if (j && near < 75) { const a = near > 1 ? Math.atan2(c.y - j.y, c.x - j.x) : Math.PI / 2; c.x = j.x + Math.cos(a) * 75; c.y = j.y + Math.sin(a) * 75; { const q = { x: c.x, y: c.y }; shore(q, false); c.x = q.x; c.y = q.y; } }
for (const v of c.realm.caravans) if ((v.raid ?? 0) > CARAVAN.wait) v.raid = 60;
this.sp = this.window(c.x, c.y); this.w.safeT = 4; this.putHero(); if (c.realm.ship?.aboard) this.sea.settle(); this.muster(); this.refresh();
}
note(n ) { (this.mode === 'down' ? this.held : this.notes).push(n); } held = [];
place(x , y , dir ) { this.moveHero(x, y, dir); }
levy(power , n , better = 0) { return this.men(power, n, better); }
power(p ) { this.start.power = p; }
asFighter(m , group ) { return 'post' in m ? this.officerF(m, group) : this.fighter(m, group); }
hold(ours , theirs ) { this.reserve = { ours, theirs }; }
wall = new Defence(this); called = false;
defend(site ) { return this.wall.begin(site); }
reset() { this.liveSites.clear(); this.liveArmies.clear(); this.wards = []; }
breach = [];
cut(q ) {
const b = this.breach.find((k) => k.x > q.x - 0.1 && k.x < q.x + q.w + 0.1 && k.y > q.y - 0.1 && k.y < q.y + q.h + 0.1); if (!b) return [q];
return (b.across ? [{ ...q, w: b.x - b.half - q.x }, { ...q, x: b.x + b.half, w: q.x + q.w - b.x - b.half }] : [{ ...q, h: b.y - b.half - q.y }, { ...q, y: b.y + b.half, h: q.y + q.h - b.y - b.half }]).filter((r) => r.w > 0.05 && r.h > 0.05);
}
static rings = new Map ();
fence(s ) {
if (s.kind !== 'outpost' || levelOf(this.c, s.id, 'walls') < 1) return []; let r = Play.rings.get(s.id);
if (!r) { const l = layoutOf(s); r = []; for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * Math.PI * 2, p = { name: 'spikes', x: s.x + Math.cos(a) * (s.r + 2), y: s.y + Math.sin(a) * (s.r + 2) }, q = solidOf(p); if (!q || l.solids.some((k) => q.x < k.x + k.w + 1 && k.x < q.x + q.w + 1 && q.y < k.y + k.h + 1 && k.y < q.y + q.h + 1) || l.gather.some((g) => Math.abs(Math.atan2(Math.sin(Math.atan2(g.y - s.y, g.x - s.x) - a), Math.cos(Math.atan2(g.y - s.y, g.x - s.x) - a))) < 0.3) || isSea(p.x, p.y)) continue; r.push(p); } Play.rings.set(s.id, r); }
return r;
}
shutSite() { return this.mode === 'siege' && this.site !== null ? SITES[this.site] : null; }
window(x , y ) {
const ox = Math.max(0, Math.min(WORLD.w - WIN, Math.floor(x - WIN / 2))), oy = Math.max(0, Math.min(WORLD.h - WIN, Math.floor(y - WIN / 2))), solids = [];
for (const s of SITES ) {
if (s.x + s.r + 12 < ox || s.y + s.r + 12 < oy || s.x - s.r - 12 > ox + WIN || s.y - s.r - 12 > oy + WIN) continue;
const l = layoutOf(s); for (const q of this.fence(s)) solids.push(solidOf(q) ); solids.push(...(this.shutSite()?.id === s.id && this.breach.length ? l.solids.flatMap((q) => this.cut(q)) : l.solids));
if (this.shutSite()?.id === s.id) { this.w.siege .gates.forEach((g) => { if (g.hp > 0) solids.push(g.rect); }); for (const b of l.barricades) solids.push(b.rect); }
}
for (const p of wild(ox, oy, ox + WIN, oy + WIN)) { const r = solidOf(p); if (r) solids.push(r); }
return new Space(WIN, solids, ox, oy, WORLD.w, WORLD.h, this.c.realm.ship?.aboard === true);
}
props(x0 , y0 , x1 , y1 ) {
const out = [...wild(x0, y0, x1, y1)]; const hb = this.c.realm.base; if (hb && hb.x > x0 - 20 && hb.x < x1 + 20 && hb.y > y0 - 20 && hb.y < y1 + 20) { out.push({ name: 'tent', x: hb.x - 6, y: hb.y - 3 }, { name: 'tent', x: hb.x + 6, y: hb.y - 3 }, { name: 'campfire', x: hb.x, y: hb.y + 3 }, { name: 'crates', x: hb.x + 9, y: hb.y + 3 }); if (hb.build[0]) out.push({ name: 'well', x: hb.x - 10, y: hb.y + 4 }); if (hb.build[1]) out.push({ name: 'spikes', x: hb.x - 3, y: hb.y + 9 }); if (hb.build[2]) out.push({ name: 'tank', x: hb.x, y: hb.y - 9 }); if (hb.build[3]) for (const k of [-10, -5, 5, 10]) out.push({ name: 'sandbags', x: hb.x + k, y: hb.y + 12 }); }
{ for (const q of PORTS) if (q.x > x0 && q.x < x1 && q.y > y0 - 10 && q.y < y1 + 10) { const v = q.dir === 'n' || q.dir === 's', o = q.dir === 'n' || q.dir === 'w' ? 1 : -1; out.push({ name: q.dir === 's' ? 'jetty' : `jetty-${q.dir}`, x: q.x, y: q.y }, { name: 'net-rack', x: q.x + (v ? -9 : o * 7), y: q.y + (v ? o * 7 : -9) }); }; for (const q of WRECKS) if (q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1) out.push({ name: 'sunk-tanker', x: q.x, y: q.y }); } if (this.ring) { const g = this.ring; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; out.push({ name: i % 5 ? 'sandbags' : 'lamp', x: g.x + Math.cos(a) * 17.6, y: g.y + Math.sin(a) * 17.6 }); } }
for (const s of SITES ) {
if (s.x + s.r + 14 < x0 || s.y + s.r + 14 < y0 || s.x - s.r - 14 > x1 || s.y - s.r - 14 > y1) continue;
const l = layoutOf(s), at = (p ) => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1; for (const p of l.props) if (at(p)) out.push(p); for (const p of this.fence(s)) if (at(p)) out.push(p);
const war = this.shutSite()?.id === s.id; if (war) { for (const b of l.barricades) if (at(b.prop)) out.push(b.prop); for (const b of this.breach) out.push({ name: b.prop, x: b.x, y: b.y + (b.across ? 1.6 : 1) }); }
l.gates.forEach((g, i) => { const p = gatePiece(g, war ? (this.w.siege .gates[i] .hp > 0 ? 'shut' : 'broken') : 'open'); if (at(p)) out.push(p); });
}
return out;
}
watching = false; bored = false;
get looking() { return this.watching; }
lookAway() { this.bored = this.watching; }
heart() { const l = this.w.units.filter((u) => u.kind !== 'you' && alive(u) && u.mind !== 'flee'); return this.watching && l.length ? { x: l.reduce((s, u) => s + u.x, 0) / l.length, y: l.reduce((s, u) => s + u.y, 0) / l.length } : null; }
watchBattle() {
const c = this.c, b = c.battle; if (!b || b.joined !== null || this.mode !== 'roam' || this.inFight) return;
this.clearField(); this.mode = 'battle'; this.watching = true; this.sp = this.window(b.x, b.y); const me = you(this.w), half = Math.floor(this.cap / 2), put = (x , y ) => { const q = { x, y }; this.sp.push(q, 1.5); return q; }, at = put(b.x, b.y + 27);
this.moveHero(at.x, at.y, -Math.PI / 2); me.side = 2;
const one = this.men(b.a, b.menA), two = this.men(b.b, b.menB), l = put(b.x - 30, b.y - 6), r = put(b.x + 30, b.y - 6); this.linesOf(one.splice(0, half), 0, l.x, l.y, 0); this.linesOf(two.splice(0, half), 1, r.x, r.y, Math.PI); this.reserve = { ours: one, theirs: two };
for (const g of Object.keys(this.w.orders).map(Number)) this.w.orders[g] = newOrder('charge'); this.recount(true);
}
lookOn() {
const w = this.w, c = this.c, b = c.battle, p = you(w); for (const g of Object.keys(w.orders).map(Number)) if (w.orders[g] .k !== 'charge') w.orders[g] = newOrder('charge'); const live = (s ) => w.units.filter((u) => u.side === s && alive(u) && u.mind !== 'flee').length + (s ? this.reserve.theirs.length : this.reserve.ours.length); this.feedReserves();
const far = this.bored || (!!b && Math.hypot(p.x - b.x, p.y - b.y) > 120), a = live(0), z = live(1); if (b && !far && a && z) return;
if (b) this.tell(endBattle(c, a >= z ? 0 : 1)); this.watching = this.bored = false; p.side = 0; this.mode = 'roam'; this.reserve = { ours: [], theirs: [] }; w.felled = 0; this.felledRanks = []; this.foeFelled = 0; this.fallen = []; this.kills = {};
w.units = w.units.filter((u) => u.kind === 'you' || !alive(u)); w.orders = {}; w.morale = {}; this.dropHorses(); this.liveArmies.clear(); this.sp = this.window(c.x, c.y); c.roadIn = Math.max(c.roadIn, 40); this.breather(); this.muster(); this.refresh();
}
putHero() {
const s = heroStats(this.c), h = this.c.hero;
const u = addUnit(this.w, 'you', 0, this.c.x, this.c.y, s.arms.length ? s.arms : ['machete'], { maxHp: Math.round(s.hp), hp: Math.max(1, Math.round(s.hp * Math.min(1, Math.max(0.05, h.hp)))), damage: s.damage, taken: s.taken, melee: s.melee, aim: s.aim, pace: s.pace, medkits: h.medkits, bombs: h.bag.filter((q) => q === 'pipe-bomb').length, dir: -Math.PI / 2, look: 'you', mine: true, group: 0 });
if (h.mount && this.w.horses.length === 0) this.park(u.x + 3, u.y - 2, -Math.PI / 2);
}
park(x , y , dir ) { const m = this.c.hero.mount , kind = carOf(m), id = this.w.nextId++; this.w.horses.push({ id, x, y, dir, hp: m.hp, maxHp: m.max, stamina: 100, rider: null, ...(kind ? { kind } : {}) }); this.steed = id; }
refit() { const u = you(this.w), s = heroStats(this.c), k = Math.min(1, this.c.hero.hp), name = u.arms[u.w], before = u.arms; u.arms = s.arms.length ? s.arms : ['machete']; u.w = Math.max(0, u.arms.indexOf(name ?? '')); { const had = new Map(before.map((a, i) => [a, u.ammo[i] ?? 0])); u.ammo = u.arms.map((a) => had.get(a) ?? this.mag(a)); const belt = new Map(before.map((a, i) => [a, u.spare?.[i]])); u.spare = u.arms.map((a) => (this.inFight ? belt.get(a) : undefined) ?? this.rounds(a)); this.w.craft = Object.fromEntries(u.arms.map((a) => [a, edgeOf(this.c, a)])); } u.maxHp = Math.round(s.hp); u.hp = Math.max(1, Math.round(k * u.maxHp)); u.damage = s.damage; u.taken = s.taken; u.melee = s.melee; u.aim = s.aim; u.pace = s.pace; u.medkits = this.c.hero.medkits; u.bombs = this.c.hero.bag.filter((q) => q === 'pipe-bomb').length; { const m = this.c.hero.mount, own = this.w.horses.find((h) => h.id === this.steed); if (m && own && own.hp > 0 && own.maxHp === m.max && own.kind === carOf(m) && (dist(own, u) < 40 || u.horse !== null)) own.hp = m.hp; else if (m && (u.horse === null || u.horse === this.steed)) { this.w.horses = this.w.horses.filter((h) => h !== own); u.horse = null; this.park(u.x + 2.5, u.y + 1, 0); } } }
mag(id ) { const t = addAmmo(id); return t; }
fighter(s , group ) { return { look: s.from >= 0 ? FACTIONS[s.from] .id : 'militia', cls: s.cls, rank: s.rank, ref: s.id, stats: { ...statsOf(this.c, s), mounted: s.mount && statsOf(this.c, s).mounted }, hp: s.hp, mine: true, ...(group ? { group } : {}) }; }
officerF(o , group ) { return { look: o.from >= 0 ? FACTIONS[o.from] .id : 'militia', cls: o.cls, rank: 3, ref: o.id, stats: officerStats(this.c, o), mine: true, officer: true, ...(group ? { group } : {}) }; }
wings() { return this.c.officers.filter((o) => o.post.k === 'wing').slice(0, 3); }
company() {
const out = [];
for (const g of [1, 2, 3, 4]) { const o = headOf(this.c, g); if (o) out.push(this.officerF(o, g), ...o.men.filter((s) => s.hp > 0.05).map((s) => this.fighter(s, g))); }
this.wings().forEach((o, i) => { const g = o.men.length ? 5 + i : groupOf(o.cls); out.push(this.officerF(o, g), ...o.men.filter((s) => s.hp > 0.05).map((s) => this.fighter(s, g))); });
out.push(...this.c.band.filter((s) => s.hp > 0.05).map((s) => this.fighter(s)));
let bikes = bikesReady(this.c); for (const f of out) if (f.stats.mounted && bikes > 0) { f.bike = true; bikes--; }
return out;
}
friends() {
const c = this.c, out = [];
for (const a of c.armies) { const o = a.power === YOU && a.state !== 'gone' && Math.hypot(a.x - c.x, a.y - c.y) < LIVE - 50 ? c.officers.find((q) => q.id === a.officer && q.post.k === 'field') : undefined; if (o) out.push(this.officerF(o, groupOf(o.cls)), ...o.men.filter((s) => s.hp > 0.05).map((s) => this.fighter(s))); }
return out.map((f) => ({ ...f, mine: false }));
}
mates(foe ) { return this.mateArmies(foe).flatMap((a) => this.men(a.power, Math.min(a.men, 22)).map((f) => ({ ...f, ref: MATE }))); }
mateArmies(foe ) { const c = this.c; return c.armies.filter((a) => a.power !== YOU && a.power < RAIDERS && a.power !== foe && a.state !== 'gone' && a.men > 0 && Math.hypot(a.x - c.x, a.y - c.y) < LIVE - 50 && (allied(c, a.power, YOU) || liege(c) === a.power || c.sworn[a.power] === true) && !hostile(c, a.power) && (foe === RAIDERS || atWar(c, a.power, foe))); }
aid(foe ) { this.mated = this.mateArmies(foe).map((a) => a.id); return [...this.friends(), ...this.mates(foe)]; } mated = [];
muster() {
if (this.inFight || this.mode !== 'roam' || this.sea.aboard) return;
const p = you(this.w), all = this.company().slice(0, isleAt(p.x, p.y, 4) ? this.sea.men() : this.few || this.cap - 14), want = new Set(all.map((f) => f.ref)), have = new Set ();
this.w.units = this.w.units.filter((u) => { if (!u.mine || u.kind === 'you') return true; const keep = want.has(u.ref) && alive(u); if (keep) have.add(u.ref); else this.w.horses = this.w.horses.filter((h) => h.id !== u.horse); return keep; });
all.forEach((f, i) => { const old = this.w.units.find((u) => u.mine && u.ref === f.ref); if (old && (old.cls !== f.cls || old.rank !== f.rank || (old.horse !== null) !== f.stats.mounted || (old.horse !== null && (this.w.horses.find((h) => h.id === old.horse)?.kind === 'bike') !== !!f.bike))) { this.w.horses = this.w.horses.filter((h) => h.id !== old.horse); this.w.units = this.w.units.filter((u) => u !== old); have.delete(f.ref); } if (!have.has(f.ref)) { const a = i * 2.4, r = 3 + Math.sqrt(i) * 1.6; place(this.w, f, 0, p.x + Math.cos(a) * r, p.y + 3 + Math.sin(a) * r); } });
if (isleAt(p.x, p.y, 4)) for (const u of this.w.units) if (u.mine) shore(u, false);
for (const f of all) { const u = this.w.units.find((q) => q.mine && q.ref === f.ref), g = f.group ?? groupOf(f.cls); if (u && u.group !== g) { u.group = g; this.w.orders[g] ??= newOrder('follow', u.x, u.y, u.dir); } }
for (const u of this.w.units) if (u.mine && u.kind === 'soldier') { const s = this.soldier(u.ref); if (s && s.hp > u.hp / u.maxHp) u.hp = Math.round(s.hp * u.maxHp); }
this.recount();
}
topUp() { const p = you(this.w), g = held(p); if (!this.inFight && isGun(g) && p.reload <= 0 && (p.ammo[p.w] ?? 0) < (g.mag ?? 0) && !this.foesNear()) { p.spare = p.arms.map((a) => this.rounds(a)); startReload(p, []); } }
rounds(id ) { const mag = this.mag(id); if (!mag) return 0; const c = this.c, mags = ROUNDS.mags + Math.min(ROUNDS.supportMost, c.band.filter((s) => s.cls === 'support').length * ROUNDS.support) + (c.hero.gear.includes('bandolier') ? ROUNDS.bandolier : 0); return Math.max(mag * mags, Math.round((ROUNDS.least * mags) / ROUNDS.mags)); }
conditions() { const w = this.w, c = this.c, s = heroStats(c), storm = isStorm(c), dark = isNight(c); w.sight = (storm ? 0.5 : 1) * (dark ? 0.7 : 1); w.gunRange = storm ? 0.5 : 1; w.youRange = s.range * (storm && s.stormproof ? 2 : 1); w.youReload = s.reload; w.forge = c.hero.forge; w.full = c.flags['fullBlock'] === 1; w.youGallop = w.units[0]?.horse === this.steed ? c.hero.mount?.gallop ?? 12 : 12; const p = w.units[0], car = p && p.horse !== null ? w.horses.find((h) => h.id === p.horse)?.kind : undefined, went = p ? Math.hypot(p.x - this.was.x, p.y - this.was.y) : 0; if (p) this.was = { x: p.x, y: p.y }; w.drive = { road: car !== undefined && (roadDist(p .x, p .y) < 5 || siteAt(p .x, p .y) !== null), storm, fuel: car === undefined || p .horse !== this.steed || car !== carOf(c.hero.mount) || (this.inFight ? tankLeft(c) > 0 : burnFuel(c, went < 40 ? went : 0)) }; }
was = { x: 0, y: 0 };
officersHelp() { this.conditions(); const w = this.w; w.perks = {}; w.gateMul = this.wings().some((o) => o.companion === 0) ? 1.3 : 1; this.wings().forEach((o, i) => { w.perks[o.men.length ? 5 + i : groupOf(o.cls)] = { charge: o.trait === 'vanguard' ? 1.15 : 1, hold: o.trait === 'wall' ? 0.9 : 1, first: o.trait === 'raider' ? 1.2 : 1, nerve: 1 - o.valour * 0.003 }; }); w.led = ledGroups(this.c); for (const g of [1, 2, 3, 4]) { const o = headOf(this.c, g); if (o) w.perks[g] = { charge: o.trait === 'vanguard' ? 1.15 : 1, hold: o.trait === 'wall' ? 0.9 : 1, first: o.trait === 'raider' ? 1.2 : 1, nerve: 1 - o.valour * 0.003 }; } }
recount(fresh = false) { this.officersHelp(); const w = this.w, n = {}; for (const u of w.units) if (alive(u)) n[u.group] = (n[u.group] ?? 0) + 1; w.heads = n; if (this.inFight && !fresh) return; for (const g of Object.keys(n)) if (sideOf(+g) === 0) w.morale[+g] = Math.max(30, Math.min(100, 60 + this.c.hero.renownLevel * 2.5 + heart(this.c))); for (const g of Object.keys(w.morale)) if (+g >= 1000) delete w.morale[+g]; }
tidy() {
const w = this.w, p = you(w), n = new Set (), owned = new Set (); for (const u of w.units) if (alive(u) && u.mind !== 'flee') n.add(u.group);
for (const g of Object.keys(w.morale).map(Number)) if (g >= 20 && g < 1000 && !n.has(g)) { delete w.morale[g]; delete w.morale[g + 1000]; }
if (this.mode !== 'roam') return;
if (!this.foeLead) for (const g of [21, 22, 23, 24, 25, 26]) delete w.orders[g];
for (const m of [this.liveSites, this.liveArmies]) for (const ids of m.values()) for (const id of ids) owned.add(id);
w.units = w.units.filter((u) => u.mine || u.kind === 'you' || owned.has(u.id) || !(dist(u, p) > DROP)); this.dropHorses();
}
catchUp() {
const w = this.w, p = you(w), men = w.units.filter((u) => u.mine && u !== p && alive(u) && (w.orders[u.group]?.k ?? 'follow') === 'follow'); let i = 0;
for (const u of men) { const d = dist(u, p); if (d < 48 && !(d > 18 && u.still > 5)) continue; const a = p.dir + Math.PI + ((i++ % 7) - 3) * 0.25, q = { x: p.x + Math.cos(a) * (24 + (i % 3) * 3), y: p.y + Math.sin(a) * (24 + (i % 3) * 3) }; this.sp.push(q, 0.7); if (this.sp.clear(q.x, q.y, p.x, p.y)) { u.x = q.x; u.y = q.y; u.still = 0; u.mind = 'idle'; } }
}
dropHorses() { const w = this.w, p = you(w), ids = new Set(w.units.filter(alive).map((u) => u.id)); w.horses = w.horses.filter((h) => (h.rider !== null ? ids.has(h.rider) : dist(h, p) < (h.hp > 0 ? 70 : 50))); }
leash() { if (this.inFight) this.w.orders[9] = newOrder('charge'); else delete this.w.orders[9]; }
fieldArmy(id , officer , x , y ) {
const o = this.c.officers.find((q) => q.id === officer); if (!o) return; const q = { x, y }; this.sp.push(q, 1);
const g = o.post.k === 'field' && o.post.order === 'join' ? 10 : 9, us = line(this.w, [{ ...this.officerF(o, g), mine: false }, ...o.men.filter((s) => s.hp > 0.05).slice(0, 30).map((s) => ({ ...this.fighter(s, g), mine: false }))], 0, q.x, q.y, 0); this.leash(); for (const u of us) { u.homeX = u.x; u.homeY = u.y; } this.liveArmies.set(id, us.map((u) => u.id));
}
men(power , n , rankUp = 0) {
const f = FACTIONS[power] , look = f.id, out = [], sig = f.signature;
for (let i = 0; i < n; i++) {
const r = rand(this.w), rank = Math.min(3, (r < 0.45 ? 0 : r < 0.8 ? 1 : r < 0.96 ? 2 : 3) + rankUp), q = rand(this.w);
let cls = 'rookie';
if (q < f.mounted) cls = rank < 2 ? 'rider' : rand(this.w) < 0.65 ? 'lancer' : 'mounted-gunner';
else if (rank > 0) { const k = rand(this.w), guns = 0.42 * f.aim; if (rank >= 2 && sig && k < 0.3) cls = sig; else if (rand(this.w) < guns) cls = rank < 2 ? 'shooter' : rand(this.w) < 0.6 ? 'marksman' : 'gunner'; else cls = rank < 2 ? 'fighter' : rand(this.w) < 0.5 ? 'spearman' : 'shieldman'; }
if (cls === 'mounted-gunner' && rank < 2) cls = 'rider';
const st = plainStats(look, cls, rank); if (power === RAIDERS && rank === 0 && rand(this.w) < 0.2) st.arms = ['pipe-pistol', 'machete']; else if (cls === 'rookie' && rand(this.w) < 0.35) st.arms = ['rebar-spear'];
out.push({ look, cls, rank, ref: -1, stats: st });
}
if (n >= CHIEF.from) for (let i = 0; i < Math.max(1, Math.round(n / CHIEF.per)); i++) { const f1 = out[Math.floor(((i + 0.5) * n) / Math.max(1, Math.round(n / CHIEF.per)))] , cls = f1.stats.mounted ? f1.cls : 'fighter', st = plainStats(look, cls, 2); f1.cls = cls; f1.rank = 3; f1.chief = true; f1.stats = { ...st, mounted: f1.stats.mounted, hp: st.hp * CHIEF.hp, damage: st.damage * CHIEF.damage }; }
return out;
}
sideTo(power ) { return hostile(this.c, power) ? 1 : 2; }
refresh() {
const p = you(this.w), c = this.c; if (this.sea.aboard) return;
for (const s of SITES ) {
const d = Math.hypot(s.x - p.x, s.y - p.y) - s.r;
if (d < LIVE - 60 && !this.liveSites.has(s.id)) this.fill(s); else if (d > DROP - 60 && this.liveSites.has(s.id)) this.empty(this.liveSites, s.id);
}
for (const a of c.armies) {
const d = Math.hypot(a.x - p.x, a.y - p.y);
if (d < LIVE - 50 && a.men > 0 && a.state !== 'gone' && !this.liveArmies.has(a.id) && this.mode === 'roam') {
if (a.power === YOU) { this.fieldArmy(a.id, a.officer, a.x, a.y); continue; }
const side = this.sideTo(a.power), who = c.commanders.find((k) => k.id === a.commander), fs = this.men(a.power, Math.min(a.men, 22)), t = SITES[a.target] ?? { x: a.x + 100, y: a.y }, dir = Math.atan2(t.y - a.y, t.x - a.x), q = { x: a.x, y: a.y }; this.sp.push(q, 1);
const us = line(this.w, fs, side, q.x, q.y, dir, { homeX: t.x, homeY: t.y });
if (leads(c, who)) us.push(place(this.w, { look: FACTIONS[a.power] .id, cls: who.cls, rank: 3, ref: -10 - who.id, stats: commanderStats(who), officer: true }, side, q.x + Math.cos(dir) * 3, q.y + Math.sin(dir) * 3, { dir }));
if (side === 2) for (const u of us) { u.group = 40; u.homeX = u.x + Math.cos(dir) * 160; u.homeY = u.y + Math.sin(dir) * 160; }
this.liveArmies.set(a.id, us.map((u) => u.id)); if (this.inFight && side === 1) this.host(a);
} else if (d > DROP && this.liveArmies.has(a.id)) this.empty(this.liveArmies, a.id);
}
this.recount();
}
rouse(site ) {
const p = you(this.w), s = SITES[site] , d = Math.hypot(p.x - s.x, p.y - s.y) - s.r, ids = this.liveSites.get(site); if (!ids || this.mood.get(site) !== true || (d > 4 && (d < 40 || this.inFight))) return;
const side = d > 4 ? 2 : 1; let i = 0; for (const u of this.w.units) if (u.kind === 'soldier' && u.side !== side && u.side !== 0 && alive(u) && ids.includes(u.id)) { u.side = side; u.group = side === 1 ? 21 + (i++ % 2) : 40; u.mind = 'idle'; u.target = null; }
if (i) this.recount();
}
host(a ) {
if (this.hosts.has(a.id)) return; this.hosts.add(a.id); const ids = this.liveArmies.get(a.id) ?? [], here = this.w.units.filter((u) => u.kind === 'soldier' && alive(u) && ids.includes(u.id)).length, more = Math.max(0, a.men - here);
if (more) { this.reserve.theirs.push(...this.men(a.power, more).map((f) => ({ ...f, ref: HOST - a.id }))); this.start.foes += more; }
}
hosts = new Set ();
routs(won ) {
const c = this.c, w = this.w; for (const u of w.units) if (chief(u) && !alive(u)) wounded(c, -10 - u.ref);
for (const id of this.hosts) { const a = c.armies.find((q) => q.id === id), ids = this.liveArmies.get(id) ?? []; if (!a) continue; if (won && !w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && (ids.includes(u.id) || u.ref === HOST - id))) { rout(c, a); this.liveArmies.delete(id); } else if (a.men > 0 && a.state === 'rest') a.state = 'march'; }
this.hosts.clear();
}
empty(m , id ) { const ids = new Set(m.get(id)); this.w.units = this.w.units.filter((u) => !ids.has(u.id)); m.delete(id); this.dropHorses(); }
fill(s ) {
const c = this.c, st = c.sites[s.id] , l = layoutOf(s), ids = [], owner = st.owner, foe = owner !== YOU && hostile(c, owner), n = s.kind === 'settlement' ? 0 : Math.min(st.troops, s.kind === 'outpost' ? 10 : 14);
if (owner === YOU) {
const chiefs = c.officers.filter((o) => (o.post.k === 'governor' || o.post.k === 'drill') && o.post.site === s.id), own = [...Array.from({ length: Math.min(n, 12) }, () => ({ look: 'militia', cls: 'fighter', rank: 1, ref: -1, stats: plainStats('', 'fighter', 1) })), ...st.left.slice(0, 16).map((q) => this.fighter(q)), ...chiefs.flatMap((o) => [this.officerF(o), ...o.men.slice(0, 16).map((q) => this.fighter(q))])];
own.forEach((f, i) => { const q = l.posts[i % l.posts.length] , a = { x: q.x + (i % 3) - 1, y: q.y + (Math.floor(i / 3) % 4) - 1 }; this.sp.push(a, 0.5); ids.push(place(this.w, { ...f, mine: false, group: 9 }, 0, a.x, a.y, { homeX: a.x, homeY: a.y, dir: Math.PI / 2 }).id); }); this.leash();
} else if (n > 0 && !(this.mode === 'siege' && this.site === s.id)) this.men(owner, n).forEach((f, i) => { const q = l.posts[i % l.posts.length] ; ids.push(place(this.w, f, 2, q.x + (i % 3) - 1, q.y + Math.floor(i / 3) * 0.6, { group: 40, dir: Math.PI / 2, homeX: q.x, homeY: q.y }).id); });
if (!(foe && s.kind === 'outpost')) {
for (const q of l.spots) ids.push(addUnit(this.w, 'elder', 2, q.x, q.y, [], { look: q.k === 'elder' || q.k === 'lord' ? 'elder' : 'townsfolk', variant: (s.id * 3 + q.k.length) % 8, group: 41 }).id);
const folk = s.kind === 'citadel' ? 14 : s.kind === 'city' ? 10 : s.kind === 'town' ? 7 : 4;
for (let i = 0; i < folk; i++) { const q = { x: l.core.x + range(this.w, -s.r * 0.6, s.r * 0.6), y: l.core.y + range(this.w, -s.r * 0.6, s.r * 0.6) }; this.sp.push(q, 0.5); if (!this.sp.inside(q.x, q.y, 0.3)) ids.push(addUnit(this.w, 'townsfolk', 2, q.x, q.y, [], { look: 'townsfolk', group: 41 }).id); }
}
this.liveSites.set(s.id, ids); this.mood.set(s.id, foe); if (foe) this.rouse(s.id);
}
step(input ) {
const w = this.w, c = this.c, p = you(w); this.notes = this.held; this.held = [];
if (this.mode === 'down') { this.live = []; this.downStep(); return { ev: this.live, notes: this.notes }; }
if (this.sea.aboard && this.mode === 'roam') { const ev = this.sea.step(input); if (w.tick % 30 === 0) { this.secs++; w.drive = { fuel: true, road: true, storm: isStorm(c) }; w.sight = 1; this.tell(tick(c)); } return { ev, notes: this.notes }; }
if (this.boardFirst() && input.cmds.some((q) => q.k === 'mount')) { if (this.sea.embark()) return { ev: [], notes: this.notes }; }
w.hot = this.inFight; const ev = step(w, this.sp, input);
this.account(ev);
c.x = p.x; c.y = p.y; c.hero.medkits = p.medkits; c.hero.hp = Math.max(0, p.hp / p.maxHp); { const h = w.horses.find((q) => q.id === p.horse); const own = w.horses.find((q) => q.id === this.steed); if (own && own.hp > 0 && c.hero.mount) c.hero.mount.hp = Math.max(1, own.hp); if (h && h.id !== this.steed && !carOf(c.hero.mount) && !w.horses.some((q) => q.id === this.steed && q.hp > 0 && dist(q, p) < 70)) { this.steed = h.id; c.hero.mount = { hp: h.hp, max: h.maxHp, gallop: 12 }; } if (!h && this.steed && w.horses.some((q) => q.id === this.steed && q.hp <= 0)) { c.hero.mount = null; this.steed = 0; this.notes.push({ k: 'horseDead' }); } }
if (ev.some((e) => e.k === 'bomb' && e.id === p.id)) { const i = c.hero.bag.indexOf('pipe-bomb'); if (i >= 0) c.hero.bag.splice(i, 1); }
if (Math.hypot(p.x - (this.sp.ox + WIN / 2), p.y - (this.sp.oy + WIN / 2)) > 55 && this.mode === 'roam') { const n = this.window(p.x, p.y); if (n.ox !== this.sp.ox || n.oy !== this.sp.oy) this.sp = n; }
if (ev.some((e) => e.k === 'gateDown')) { this.sp = this.window(this.sp.ox + WIN / 2, this.sp.oy + WIN / 2); this.comeDown(); }
if (w.tick % 30 === 0) this.second();
if (this.watching) this.lookOn(); else if (this.mode === 'arena') this.bout(); else if (!alive(p)) this.goDown(); else if (this.inFight || this.mode !== 'roam') this.judge(ev);
return { ev, notes: this.notes };
}
boardFirst() { const p = you(this.w); return this.sea.near() && p.horse === null && !this.w.horses.some((h) => h.rider === null && h.hp > 0 && dist(h, p) < MOUNT_REACH); }
lull = 0;
nudge() {
const w = this.w, foes = this.mode === 'battle' || this.foeLead ? w.units.filter((u) => u.side === 1 && alive(u) && u.mind !== 'flee') : []; this.lull = foes.length && !w.units.some((u) => u.side === 0 && alive(u) && foes.some((f) => Math.hypot(f.x - u.x, f.y - u.y) < 38)) ? this.lull + 1 : 0;
if (this.lull === 12) for (const g of [21, 22, 23, 24]) if (w.orders[g]) w.orders[g] = newOrder('charge'); if (this.lull >= 30) for (const f of foes) f.mind = 'flee';
}
second() {
this.nudge(); if (this.foeLead) { if (this.inFight) leadOn(this.w, this.foeLead); else this.standDown(); }
this.topUp();
const c = this.c, w = this.w, p = you(w), busy = this.inFight || this.mode !== 'roam'; this.secs++; this.conditions();
this.jobFrom = c.job ? c.job.from : this.jobFrom; const now = tick(c); this.tell(now); if (now.some((e) => e.k === 'day')) this.muster();
this.tidy(); if (this.mode === 'roam' && !this.inFight) this.catchUp();
if (this.mode === 'roam') for (const id of [...this.liveSites.keys()]) this.rouse(id);
if (this.mode === 'roam' && this.secs % 3 === 0) {
for (const id of [...this.liveSites.keys()]) { const o = c.sites[id] .owner; if (this.mood.get(id) !== (o !== YOU && hostile(c, o))) this.empty(this.liveSites, id); }
for (const id of [...this.liveArmies.keys()]) { const a = c.armies.find((q) => q.id === id), u = w.units.find((q) => this.liveArmies.get(id) .includes(q.id) && alive(q)); if (!a || (a.men <= 0 && !this.inFight) || (u && a.power !== YOU && u.side !== this.sideTo(a.power) && !this.inFight)) this.empty(this.liveArmies, id); }
this.refresh();
}
if (this.mode === 'roam') for (const [id, us] of this.liveArmies) { const a = c.armies.find((q) => q.id === id), lead = w.units.find((u) => us.includes(u.id) && alive(u)); if (!a || !lead) continue; const dx = a.x - lead.x, dy = a.y - lead.y; if (a.power === YOU && !this.inFight && !w.orders[lead.group] && Math.hypot(dx, dy) > 0.5) for (const u of w.units) if (us.includes(u.id) && alive(u)) { u.homeX = u.x + dx * 2; u.homeY = u.y + dy * 2; u.mind = 'march'; } a.x = lead.x; a.y = lead.y; }
const near = w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && dist(u, p) < 45 && (u.mind === 'fight' || dist(u, p) < 18));
if (near && !this.inFight && this.mode === 'roam') this.beginFight();
if (this.mode === 'roam') this.opening(p);
if (busy) return;
const s = siteAt(p.x, p.y), sid = s ? s.id : -1; if (sid !== this.here) { this.here = sid; if (s) { c.sites[sid] .seen = true; this.notes.push({ k: 'arrive', site: sid }); if (!c.hero.mount && s.kind === 'settlement' && !hostile(c, c.sites[sid] .owner)) { c.hero.mount = { hp: 80, max: 80, gallop: 10 }; this.refit(); this.notes.push({ k: 'nag' }); } this.tell(restock(c, sid)); this.tell(progress(c, { k: 'arrive', site: sid })); } }
if (c.battle && c.battle.joined === null && c.battle.site === null && this.asked !== c.battle.id && Math.hypot(c.battle.x - p.x, c.battle.y - p.y) < 90) { this.asked = c.battle.id; this.notes.push({ k: 'askBattle', id: c.battle.id }); }
if (s && c.sites[s.id] .owner === YOU) { const n = besiegers(c, s.id).reduce((k, a) => k + a.men, 0); if (n && !this.called) this.notes.push({ k: 'defend', site: s.id }); this.called = n > 0; }
this.jobs(p); this.road(p, s); this.wanted(p);
if (!w.units.some((u) => u.mine && u.kind !== 'you' && u.hp < u.maxHp)) return;
for (const u of w.units) if (u.mine && alive(u) && u.kind !== 'you' && u.hurtT > 10 && u.hp < u.maxHp * 0.5) u.hp += 1; this.saveHp();
}
saveHp() { for (const u of this.w.units) if (u.side === 0 && u.ref >= 0 && u.kind === 'soldier' && alive(u)) { const s = this.soldier(u.ref); if (s) s.hp = Math.max(0.01, u.hp / u.maxHp); } }
soldier(id ) { return this.c.band.find((s) => s.id === id) ?? this.c.officers.flatMap((o) => o.men).find((s) => s.id === id); }
onMap = false;
march(dt ) { this.onMap = true; this.notes = this.held; this.held = []; const met = this.trek.step(dt); if (met?.k === 'arrive') { this.land(); this.arrived(met.site); } return { met, notes: this.notes }; }
land() { const c = this.c, p = you(this.w); if (this.sea.aboard) { this.clearField(); this.sea.settle(); this.sea.boats = []; return; } if (isSea(c.x, c.y)) return; if (p.side === 2) { p.side = 0; p.horse = null; this.w.horses = []; } this.clearField();
this.sp = this.window(c.x, c.y); const q = { x: c.x, y: c.y }; this.sp.push(q, 1); this.moveHero(q.x, q.y, Math.cos(this.trek.dir) < 0 ? Math.PI : 0); p.stamina = 100; p.act = 'idle'; p.actT = 0; const h = this.w.horses.find((k) => k.id === this.steed && k.hp > 0); if (h && siteAt(q.x, q.y) === null) { h.rider = p.id; p.horse = h.id; h.x = p.x; h.y = p.y; } this.secs = 0; this.refit(); this.muster(); this.refresh(); }
arrived(site ) { const c = this.c, s = SITES[site] ; this.here = site; c.sites[site] .seen = true; if (!c.hero.mount && s.kind === 'settlement' && !hostile(c, c.sites[site] .owner)) { c.hero.mount = { hp: 80, max: 80, gallop: 10 }; this.refit(); this.notes.push({ k: 'nag' }); } this.tell(restock(c, site)); this.tell(progress(c, { k: 'arrive', site })); }
faceBand(power , n ) {
this.land(); const c = this.c, p = you(this.w), a = Math.cos(this.trek.dir) < 0 ? Math.PI : 0, q = { x: p.x + Math.cos(a) * 44, y: p.y }; this.sp.push(q, 1); this.w.safeT = 1;
line(this.w, this.men(power, Math.min(n, Math.floor(this.cap / 2)), power === RAIDERS && c.hero.renownLevel > 4 ? 1 : 0), 1, q.x, q.y, a + Math.PI, { mind: 'march', homeX: p.x, homeY: p.y }); this.recount(); this.beginFight(); if (n > Math.floor(this.cap / 2)) { const more = this.men(power, n - Math.floor(this.cap / 2)); this.reserve.theirs.push(...more); this.start.foes += more.length; } this.start.power = power;
}
faceBoat(b , jump ) { this.land(); this.sea.face(b.power, b.n, jump); }
landIsle() { this.land(); this.sea.ashore(); }
startJob() { this.land(); this.jobWait = 0; this.jobLive = false; }
jobAhead() { const j = this.c.job; return !!j && j.step === 0 && AMBUSHES.includes(j.kind) && Math.hypot(j.x - this.c.x, j.y - this.c.y) < 90; }
faceArmy(id ) { const c = this.c, a = c.armies.find((q) => q.id === id); if (!a) return; const S = nearestSite(a.x, a.y), off = S.r + 95, r = Math.hypot(a.x - S.x, a.y - S.y); if (r < off && c.realm.camp?.site !== S.id) { const w0 = Math.atan2(c.y - S.y, c.x - S.x); for (const t of [0, 0.4, -0.4, 0.9, -0.9]) { const at = { x: S.x + Math.cos(w0 + t) * off, y: S.y + Math.sin(w0 + t) * off }; if (dry(at.x, at.y, 60)) { a.x = at.x; a.y = at.y; break; } } }
const k = a.x < S.x && r < off + 1 ? -1 : r < off + 1 ? 1 : Math.cos(this.trek.dir) < 0 ? 1 : -1, q = { x: a.x + 48 * k, y: a.y + 4 }; c.x = q.x; c.y = q.y; this.land(); you(this.w).dir = k > 0 ? Math.PI : 0; }
onTheRoad() { const c = this.c; if (int(c, 0, 99) < 62) this.notes.push({ k: 'meet', id: meeting(c) }); else this.notes.push({ k: 'plight' }); }
stake = null;
endStake(won ) { const k = this.stake; if (k?.k !== 'van') return; this.stake = null; const v = this.c.realm.caravans.find((q) => q.id === k.id); if (v) this.tell(endRaid(this.c, k.id, won ?? chance(this.c, standAlone(this.c, v)))); }
leaveVan(id ) { this.stake = { k: 'van', id }; this.endStake(null); }
saveVan(id , jump = false) {
const c = this.c, v = c.realm.caravans.find((q) => q.id === id); if (!v || v.raid === null) return; if (v.sea) { if (!this.sea.aboard) return; this.faceBoat({ power: RAIDERS, n: raidersAt(c, v), x: v.x, y: v.y }, jump); this.stake = { k: 'van', id }; v.raid = 9999; return; } this.faceBand(RAIDERS, raidersAt(c, v)); this.stake = { k: 'van', id }; v.raid = 9999;
const p = you(this.w), q = { x: p.x + (p.x > this.w.units.find((u) => u.side === 1) .x ? -10 : 10), y: p.y + 14 }, own = this.vanMen(v), n = own.length; this.sp.push(q, 1);
if (n) line(this.w, own, 0, q.x, q.y, 0); this.w.orders[8] = newOrder('charge'); this.recount(); this.start.own += n;
}
vanMen(v ) { const o = escortOf(this.c, v.id); return [...(o ? [this.officerF(o, 8), ...o.men.filter((s) => s.hp > 0.05).map((s) => this.fighter(s, 8))] : []), ...this.men(Math.min(17, SITES[v.from] .owner), v.guards)].map((f) => ({ ...f, group: 8, mine: false })); }
few = 0;
breakIn(id ) {
const c = this.c, o = c.officers.find((q) => q.id === id), h = o?.post; if (!h || h.k !== 'held' || !this.canSave() || this.sea.aboard || this.foesNear()) return false; const s = SITES[h.site] ; if (Math.hypot(s.x - c.x, s.y - c.y) > s.r + 90) return false;
const g = [...layoutOf(s).gather].sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0], n = jailers(c, h.site, isNight(c)); if (!hostile(c, h.by)) { crime(c, true, 2); addStanding(c, h.by, JAIL.standing); }
this.few = JAIL.few; if (g) { c.x = g.x; c.y = g.y; } this.faceBand(h.by, n); this.stake = { k: 'jail', id }; return true;
}
cell = null;
escapeOdds() { return this.cell ? Math.min(0.75, JAIL.you + this.c.hero.skill.march * JAIL.youMarch + (isNight(this.c) ? JAIL.youNight : 0)) : null; }
breakOut() {
const c = this.c, k = this.cell, odds = this.escapeOdds() ?? 0; this.cell = null; if (!k) return { ok: false, chits: 0, men: 0 }; if (!chance(c, odds)) { this.tell(pass(c, DAY)); return { ok: false, chits: 0, men: 0 }; }
const chits = Math.floor(k.chits * JAIL.half), men = k.men.sort((a, b) => b.rank - a.rank || b.xp - a.xp).slice(0, Math.min(Math.ceil(k.men.length * JAIL.half), Math.max(0, bandLimit(c) - c.band.length))); c.hero.chits += chits; for (const m of men) { m.hp = 0.3; c.band.push(m); } this.muster(); return { ok: true, chits, men: men.length };
}
rescue() { this.land(); this.trouble(you(this.w)); }
canLeave() { return this.canSave() && !this.sea.boats.some((b) => b.foe && Math.hypot(b.x - this.c.x, b.y - this.c.y) < 100) && !this.foesNear() && !this.watching; }
foeLead = null; planned = false;
facing() {
const p = you(this.w), us = this.w.units.filter((u) => u.mine && u !== p && u.side === 0 && alive(u)), them = this.w.units.filter((u) => u.side === 1 && alive(u) && dist(u, p) < 120), n = Math.max(1, them.length);
return { us, them, dir: Math.atan2(them.reduce((a, u) => a + u.y, 0) / n - p.y, them.reduce((a, u) => a + u.x, 0) / n - p.x) };
}
canPlan() { if (this.w.siege || this.sea.aboard || this.jobLive || (this.mode !== 'roam' && this.mode !== 'battle')) return false; const { us, them } = this.facing(), [a, b] = this.waiting(); return us.length > 2 && them.length > 0 && us.length + 1 + them.length + a + b >= PLAN.from; }
standDown() { this.foeLead = null; this.planned = false; this.w.steady = 1; }
facingDir() { return this.foeLead ? this.foeLead.dir - Math.PI : this.facing().dir; }
groupsHere() { const on = new Set(this.facing().us.map((u) => u.group)); return [1, 2, 3, 4, 5, 6, 7].filter((g) => on.has(g)); }
lineUp(spots = planOf(this.c.plan)) {
const c = this.c, p = you(this.w), { us, them } = this.facing(), dir = this.facingDir(); if (!them.length) return; const first = this.foeLead === null;
drawUp(this.w, this.sp, us, spots, p.x, p.y, dir, 0); p.dir = dir; const mount = this.w.horses.find((h) => h.id === p.horse); if (mount) mount.dir = dir;
if (first) {
const power = this.start.power, roll = int(c, 0, 99), how = them.length < 8 || (power === RAIDERS && int(c, 0, 99) < (c.hero.renownLevel < 3 ? 85 : 55)) ? 'rush' : roll < 50 ? 'line' : roll < 78 ? 'stand' : 'rush';
this.foeLead = { how, t: 0, dir: dir + Math.PI, done: false }; for (const u of them) { if (u.group < 20 || u.group > 27) u.group = 20 + groupOf(u.cls); else u.group = 20 + lineGroup(u); }
const q = { x: p.x + Math.cos(dir) * 46, y: p.y + Math.sin(dir) * 46 }; this.sp.push(q, 1); drawUp(this.w, this.sp, them, FOE_SPOTS[how].map((k) => ({ ...k })), q.x, q.y, dir + Math.PI, 20);
}
if (!this.inFight) this.beginFight(); this.planned = true; this.w.steady = PLAN.steady; this.w.safeT = Math.max(this.w.safeT, 1); this.recount();
}
road(p , s ) {
const c = this.c; if (this.byMap) return; if (s || (c.flags['opening'] ?? 9) < 5) { c.roadIn = Math.max(c.roadIn, c.stats.days ? 40 : 20); return; }
if (Math.hypot(p.vx, p.vy) < 2 || (c.roadIn -= 1) > 0) return;
c.roadIn = int(c, 90, 180); const roll = int(c, 0, 99), last = c.flags['ambushed'] ?? 0, land = landOf(c, p.x, p.y); c.flags['ambushed'] = 0;
if (roll < 40 && !last) { c.flags['ambushed'] = 1; this.ambush(); }
else if (roll < 65) this.trader(p);
else if (roll < 76) this.patrol(land, 4 + int(c, 0, 4)); else if (roll < 90) this.notes.push({ k: 'meet', id: meeting(c) });
else this.trouble(p);
}
ahead(d ) { const p = you(this.w), a = Math.hypot(p.vx, p.vy) > 1 ? Math.atan2(p.vy, p.vx) : p.dir, q = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; this.sp.push(q, 1); return { ...q, a }; }
trader(p ) { const q = this.ahead(14), n = this.w.nextId; for (let i = 0; i < 2; i++) addUnit(this.w, 'townsfolk', 2, q.x + i * 1.6, q.y + i, ['machete'], { group: 41, homeX: q.x, homeY: q.y, variant: n + i, dir: Math.atan2(p.y - q.y, p.x - q.x) }); this.notes.push({ k: 'trader' }); }
dealOnRoad(what ) {
const c = this.c, h = c.hero, cost = ROAD[what]; if (h.chits < cost) return false; h.chits -= cost;
if (what === 'medkit') h.medkits++; else if (what === 'bomb') h.bag.push('pipe-bomb'); else if (what === 'fuel') h.goods['fuel'] = (h.goods['fuel'] ?? 0) + 5;
else { const land = landOf(c, c.x, c.y); h.chits += int(c, 40, 110); h.medkits++; crime(c, true, 1); if (land < RAIDERS) addStanding(c, land, -10); loseRenown(c, 5); this.marshalIn = 12; for (const u of this.w.units) if (u.group === 41) u.mind = 'flee'; }
this.refit(); return true;
}
patrol(power , n , hunt = false) {
if (power === YOU || power >= RAIDERS) return; const side = hunt ? 1 : this.sideTo(power), q = this.ahead(hunt ? 48 : 40), p = you(this.w), far = { x: q.x + Math.cos(q.a) * -200, y: q.y + Math.sin(q.a) * -200 };
line(this.w, this.men(power, n), side, q.x, q.y, q.a + Math.PI, { mind: 'march', ...(side === 1 ? { homeX: p.x, homeY: p.y } : { homeX: far.x, homeY: far.y }) }); this.recount(); this.notes.push({ k: 'patrol', power, n, how: hunt ? 'hunt' : side === 1 ? 'foe' : 'pass' });
}
trouble(p ) {
const q = this.ahead(38); for (let i = 0; i < 2; i++) addUnit(this.w, 'townsfolk', 2, q.x + i * 1.5, q.y - 2, ['machete'], { group: 41, homeX: q.x, homeY: q.y - 2 });
line(this.w, this.men(RAIDERS, 3 + Math.floor(this.c.band.length / 8)), 1, q.x, q.y + 3, q.a + Math.PI, { homeX: p.x, homeY: p.y }); this.recount(); this.help = true; this.notes.push({ k: 'trouble' });
}
help = false; marshalIn = 25;
wanted(p ) {
const c = this.c, land = landOf(c, p.x, p.y), n = land < RAIDERS ? stars(c, land) : 0; if (!n) { this.marshalIn = Math.max(this.marshalIn, 12); return; }
if (this.w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && dist(u, p) < 45)) { seen(c); return; }
if (--this.marshalIn > 0) return; this.marshalIn = 40; this.patrol(land, 2 + n * 3, true);
}
offer() {
const c = this.c; if (c.hero.renownLevel < 2 || c.enlisted || c.pledged !== null || c.sworn.some(Boolean) || !chance(c, COURT.chance)) return;
const seats = c.hero.renownLevel < COURT.fiefRenown ? [] : FACTIONS.map((_, i) => i ).filter((p) => p < RAIDERS && p !== LEGION && !c.gone[p] && !c.declared[p] && !hostile(c, p) && c.standing[p] >= COURT.fiefStanding && (c.flags[`fief:${p}`] ?? -1e9) < c.t - COURT.again * DAY && fiefOf(c, p) !== null).sort((a, b) => c.standing[b] - c.standing[a] );
if (seats.length) { const power = seats[int(c, 0, Math.min(2, seats.length - 1))] ; c.flags[`fief:${power}`] = c.t; this.notes.push({ k: 'fiefOffer', power, site: fiefOf(c, power) }); return; }
if (c.sites.some((s) => s.owner === YOU)) return;
const all = FACTIONS.map((_, i) => i ).filter((p) => p < RAIDERS && p !== LEGION && !c.gone[p] && !c.sworn[p] && !hostile(c, p) && c.standing[p] >= 0 && !c.flags[`offer:${p}`]); if (!all.length) return;
const power = all[int(c, 0, all.length - 1)] , dry = structuredClone(c); dry.standing[power] = Math.max(dry.standing[power] , 10); if (enlist(dry, power).ok) this.notes.push({ k: 'offer', power });
}
foesNear() { const me = you(this.w), k = this.c.realm.camp, S = k ? SITES[k.site] : null; return this.w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && dist(u, me) < 60 && !(S && Math.hypot(u.x - S.x, u.y - S.y) < S.r + 6)); }
pitchAt(site ) { const r = pitch(this.c, site); if (r.ok) this.outside(site); return r; }
outside(site ) {
const c = this.c, S = SITES[site] ; if (!this.onMap || Math.hypot(c.x - S.x, c.y - S.y) > S.r + 40) return;
const a0 = Math.atan2(c.y - S.y, c.x - S.x) || Math.PI / 2; for (let i = 0; i < 16; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.4, q = { x: S.x + Math.cos(a) * (S.r + 60), y: S.y + Math.sin(a) * (S.r + 60) }; if (dry(q.x, q.y, 20)) { c.x = q.x; c.y = q.y; break; } } this.land();
}
wait(secs ) {
if (!this.canSave() || this.sea.aboard) return null;
if (this.onMap) {
const from = this.c.t; let met = null, seen = this.notes.length, cut = false; this.trek.to(null); this.trek.waiting = true;
while (!met && !cut && this.c.t - from < secs) { met = this.trek.step(0.25); cut = this.notes.slice(seen).some((n) => n.k === 'camp' && needs(n.ev)); seen = this.notes.length; }
this.trek.to(null); if (met) this.trek.call(met); this.refit(); this.muster(); return { cut: cut || met !== null, met: met !== null };
}
if (this.foesNear()) return null;
let gone = 0, cut = false;
while (gone < secs && !cut) { const evs = pass(this.c, 20); gone += 20; this.tell(evs); cut = evs.some(needs); }
this.c.hero.hp = Math.min(1, this.c.hero.hp + gone / 900); this.refit(); this.muster(); return { cut, met: this.foesNear() };
}
acceptFief(power ) { const r = pledge(this.c, power, true); return r.ok ? r.site : null; }
acceptOffer(power ) { const c = this.c, was = c.standing[power] ; c.standing[power] = Math.max(was, 10); if (!enlist(c, power).ok) { c.standing[power] = was; return false; } if (!c.flags[`offer:${power}`]) c.hero.chits += ROAD.welcome; c.flags[`offer:${power}`] = 1; return true; }
ambush() {
const c = this.c, p = you(this.w), n = Math.min(24, int(c, 3, 5) + Math.floor(c.hero.renownLevel * 1.5) + Math.floor(c.band.length / 6)), a = Math.atan2(p.vy, p.vx), q = { x: p.x + Math.cos(a) * 42, y: p.y + Math.sin(a) * 42 }; this.sp.push(q, 1);
line(this.w, this.men(RAIDERS, n, c.hero.renownLevel > 4 ? 1 : 0), 1, q.x, q.y, a + Math.PI, { mind: 'march', homeX: p.x, homeY: p.y }); this.recount();
if (c.hero.renownLevel >= 5 && n < this.company().length * 0.7) { for (const u of this.w.units) if (u.side === 1 && dist(u, q) < 12) u.mind = 'flee'; this.notes.push({ k: 'fear' }); } else this.notes.push({ k: 'ambush', n });
}
live = []; jobLive = false; jobIds = [];
tell(evs ) {
for (const ev of evs) { this.notes.push({ k: 'camp', ev }); if (ev.k === 'day') this.offer(); if (ev.k === 'siege' && (ev.what === 'relief' || ev.what === 'sally')) { const o = this.c.sites[ev.site] .owner; if (o < RAIDERS && !this.sea.aboard) { if (this.onMap) this.trek.call({ k: 'relief', site: ev.site, power: o, n: ev.n, out: ev.what === 'sally' }); else this.patrol(o, ev.n, true); } } if (ev.k === 'job' && ev.what === 'done' && this.jobFrom >= 0) this.c.companionsAt.forEach((at, i) => { if (at === this.jobFrom && !this.c.flags[`favour:${i}`]) { this.c.flags[`favour:${i}`] = 1; this.notes.push({ k: 'favour', who: i }); } }); }
}
jobFrom = -1; jobWait = 0;
jobs(p ) {
const c = this.c, j = c.job; this.jobFrom = j ? j.from : this.jobFrom; if (!j) { this.jobLive = false; this.escort(p); return; }
this.tell(progress(c, { k: 'tick' })); if (!c.job) return;
this.escort(p);
if (this.jobLive && !this.w.units.some((u) => this.jobIds.includes(u.id) && alive(u) && u.mind !== 'flee')) this.jobLive = false;
const d = Math.hypot(j.x - p.x, j.y - p.y), fight = AMBUSHES.includes(j.kind);
if (this.jobWait > 0) { this.jobWait--; return; }
if (fight && !this.jobLive && j.step === 0 && d < 55) {
this.jobLive = true; const n = Math.min(26, (j.kind === 'nest' ? 6 : 5) + Math.floor(c.band.length / 5)), a = Math.atan2(p.y - j.y, p.x - j.x), q = { x: j.x - (j.kind === 'pump' ? Math.cos(a) * 25 : 0), y: j.y - (j.kind === 'pump' ? Math.sin(a) * 25 : 0) }; this.sp.push(q, 1);
const us = line(this.w, this.men(RAIDERS, n), 1, q.x, q.y, a, j.kind === 'pump' ? { mind: 'march', homeX: p.x, homeY: p.y } : {});
this.jobIds = us.map((u) => u.id);
if (j.kind === 'bounty') { const b = us[0] ; b.hp = b.maxHp = 320; b.kind = 'officer'; b.rank = 3; b.damage *= 1.3; } this.recount();
}
if (j.kind === 'storm' && j.step === 0 && d < 8) this.tell(progress(c, { k: 'work' }));
if (j.kind === 'scout' && j.step === 0 && d < 95) this.tell(progress(c, { k: 'work' }));
}
wards = [];
escort(p ) {
const c = this.c, j = c.job, w = this.w, on = !!j && ((j.kind === 'convoy' && (j.step === 1 || Math.hypot(j.x - p.x, j.y - p.y) < 150)) || (j.kind === 'rescue' && j.step === 1));
if (!on) { if (this.wards.length) this.release(); return; }
this.wards = this.wards.filter((id) => w.units.some((u) => u.id === id && alive(u))); const want = j .kind === 'convoy' ? 1 : j .count, wait = j .step === 0 ? j : null;
while (this.wards.length < want) {
const a = p.dir + Math.PI + (this.wards.length - 1) * 0.5, q = wait ? { x: wait.x, y: wait.y } : { x: p.x + Math.cos(a) * 7, y: p.y + Math.sin(a) * 7 }; this.sp.push(q, 1.5);
const u = addUnit(w, 'townsfolk', 0, q.x, q.y, ['machete'], { look: 'townsfolk', mine: false, group: 10, variant: (j .from + this.wards.length) & 7, hp: j .kind === 'convoy' ? 120 : 70, maxHp: j .kind === 'convoy' ? 120 : 70, damage: 0.5, dir: p.dir });
if (j .kind === 'convoy') { const h = { id: w.nextId++, x: q.x, y: q.y, dir: p.dir, hp: 360, maxHp: 360, stamina: 100, rider: u.id, kind: 'truck' }; w.horses.push(h); u.horse = h.id; }
this.wards.push(u.id);
}
w.orders[10] ??= newOrder(wait ? 'hold' : 'follow', wait?.x ?? 0, wait?.y ?? 0, 0); if (!wait && w.orders[10].k !== 'follow') w.orders[10] = newOrder('follow');
for (const id of this.wards) { const u = w.units.find((q) => q.id === id) ; u.mind = u.mind === 'flee' ? 'follow' : u.mind; if (!wait && dist(u, p) > 70 && !this.inFight) { const a = p.dir + Math.PI, q = { x: p.x + Math.cos(a) * 26, y: p.y + Math.sin(a) * 26 }; this.sp.push(q, 1); u.x = q.x; u.y = q.y; const h = w.horses.find((k) => k.id === u.horse); if (h) { h.x = q.x; h.y = q.y; } } }
}
release() { const ids = new Set(this.wards); this.wards = []; this.w.units = this.w.units.filter((u) => !ids.has(u.id)); this.w.horses = this.w.horses.filter((h) => h.rider === null || !ids.has(h.rider)); delete this.w.orders[10]; delete this.w.morale[10]; }
steal(site ) {
const c = this.c, o = c.sites[site] .owner; if (!isNight(c) || o === YOU || o === RAIDERS || !this.canSave() || c.flags[`theft:${site}`] === this.dayNow()) return null; c.flags[`theft:${site}`] = this.dayNow();
if (chance(c, THEFT.caught)) { crime(c, true, 2); addStanding(c, o, -8); loseRenown(c, 3); this.marshalIn = 4; return { item: null }; }
const good = GOODS[int(c, 0, GOODS.length - 1)] .id, n = Math.min(int(c, 2, 4), Math.max(0, goodsRoom(c) - goodsCarried(c))); if (n) c.hero.goods[good] = (c.hero.goods[good] ?? 0) + n; else c.hero.medkits++; return { item: n ? good : 'medkit' };
}
dayNow() { return Math.floor(this.c.t / DAY) + 1; }
sacking = null;
sackWhy(site ) { const c = this.c, o = c.sites[site] .owner; return SITES[site] .kind !== 'settlement' || site === LASTWELL ? 'none' : o === YOU || (o !== RAIDERS && liege(c) === o) || c.sworn[o] ? 'service' : (c.flags[`sack:${site}`] ?? -1e9) > c.t - SACK.days * DAY ? 'sacked' : null; }
sack(site ) {
const c = this.c, s = SITES[site] , st = c.sites[site] ; if (this.sackWhy(site) || !this.canSave() || this.foesNear()) return false; const n = Math.min(24, 5 + Math.round(st.militia) + Math.floor(st.wealth / 20)), l = layoutOf(s), p = you(this.w), a = Math.atan2(p.y - l.core.y, p.x - l.core.x), q = { x: l.core.x, y: l.core.y + 3 };
this.empty(this.liveSites, site); this.liveSites.set(site, []); this.sp.push(q, 1); line(this.w, Array.from({ length: n }, (_, i) => ({ look: 'militia', cls: i % 5 ? 'rookie' : 'shooter', rank: 0, ref: -1, stats: { ...plainStats('militia', i % 5 ? 'rookie' : 'shooter', 0), mounted: false } })), 1, q.x, q.y, a, { mind: 'march', homeX: p.x, homeY: p.y }); this.recount();
this.sacking = site; st.militia = 0; if (st.owner !== RAIDERS) { addStanding(c, st.owner, SACK.standing); crime(c, true, 3); } loseRenown(c, SACK.renown); for (const o of [...c.officers]) if (o.trait === 'steward' || o.trait === 'proud') this.tell(addLoyalty(c, o, -5)); this.beginFight(); return true;
}
sacked(won ) {
const site = this.sacking; if (site === null) return; this.sacking = null; this.liveSites.delete(site); if (!won) return; const c = this.c, st = c.sites[site] , chits = Math.round(SACK.base + st.wealth * SACK.chits), good = madeAt(site)[0] ?? 'seeds', n = Math.min(6, Math.max(0, goodsRoom(c) - goodsCarried(c)));
c.hero.chits += chits; c.hero.goods[good] = (c.hero.goods[good] ?? 0) + n; st.wealth = Math.max(0, st.wealth - 40); c.flags[`sack:${site}`] = c.t; this.notes.push({ k: 'sacked', site, chits, good, n });
}
opening(p ) {
const c = this.c, f = c.flags, at = SITES[LASTWELL] , stage = f['opening'] ?? 9, w = this.w, left = (g ) => w.units.filter((u) => u.group === g && alive(u) && u.mind !== 'flee').length;
if (stage > 4) return;
const next = (n ) => { f['opening'] = n; this.notes.push({ k: 'stage', n }); };
if (!w.units.some((u) => u.group === 25) && stage < 2) { for (const dx of [-2, 2]) addUnit(w, 'raiders', 1, at.x + START.gate.x + dx, at.y + START.gate.y + 8, ['machete'], { look: 'raiders', group: 25, dir: -Math.PI / 2 }); this.recount(); }
if (stage === 0 && (p.horse !== null || p.y < at.y + 58)) next(1);
if (stage <= 1 && (Math.hypot(p.x - at.x, p.y - at.y - START.gate.y) < 26 || left(25) < 2)) next(2);
if (stage === 2 && left(25) === 0 && !this.inFight) {
next(3); const px = at.x + START.pump.x, py = at.y + START.pump.y, arms = [['machete'], ['machete'], ['rebar-spear'], ['pipe-pistol', 'machete'], ['machete'], ['machete'], ['rebar-spear'], ['pipe-pistol', 'machete']];
arms.forEach((a, i) => { const q = { x: px + 34 + (i % 3) * 2, y: py - 10 + i * 1.6 }; this.sp.push(q, 0.6); addUnit(w, 'raiders', 1, q.x, q.y, a, { look: 'raiders', group: 26, mind: 'march', homeX: px + range(w, -4, 4), homeY: py + range(w, 2, 6) }); });
for (let i = 0; i < 6; i++) { const q = { x: at.x + (i - 3) * 2, y: at.y + 6 + (i % 2) * 2 }; this.sp.push(q, 0.6); addUnit(w, 'militia', 0, q.x, q.y, [i % 2 ? 'machete' : 'rebar-spear'], { look: 'militia', mine: true, group: 8, mind: 'march', homeX: px + range(w, -5, 0), homeY: py + range(w, 3, 6) }); }
this.recount();
}
if (stage === 3 && left(26) === 0 && !this.inFight) {
next(4); c.roadIn = 200; c.flags['ambushed'] = 1; for (const cls of ['rookie', 'rookie']) c.band.push(newSoldier(c, -1, cls, 0)); c.hero.chits += 40; w.units = w.units.filter((u) => u.group !== 8 || !alive(u)); this.muster();
}
if (stage === 4 && this.secs % 5 === 0) f['opening'] = 5;
}
beginFight() {
if (this.mode === 'roam') { const here = new Set(this.w.units.filter((u) => u.side === 0 && u.kind !== 'you').map((u) => u.ref)); this.reserve = { ours: this.few || this.sea.aboard || isleAt(you(this.w).x, you(this.w).y, 4) ? [] : [...this.company(), ...this.friends()].filter((f) => !here.has(f.ref)), theirs: [] }; }
{ const p = you(this.w); p.ammo = p.arms.map((a) => this.mag(a)); p.spare = p.arms.map((a) => this.rounds(a)); p.reload = 0; }
this.inFight = true; this.calm = 0; this.w.fightT = 0; this.kills = {}; this.fallen = []; this.felledRanks = []; this.foeFelled = 0; this.w.ranAway = []; this.recount(true);
this.hosts.clear(); const them = this.w.units.filter((u) => u.side === 1 && alive(u)); this.start = { own: this.w.units.filter((u) => u.side === 0 && alive(u)).length + this.reserve.ours.length, foes: them.length + this.reserve.theirs.length, power: Math.max(0, FACTIONS.findIndex((f) => f.id === them[0]?.look)) };
if (them[0]?.look === 'raiders') this.start.power = RAIDERS;
if (this.mode === 'roam' && !this.few && them.length) for (const a of this.mateArmies(this.start.power)) for (const u of this.w.units) if (this.liveArmies.get(a.id)?.includes(u.id) && alive(u)) { u.side = 0; u.group = 9; u.mind = 'idle'; u.target = null; this.start.own++; }
if (them[0]?.look === FACTIONS[LEGION] .id) for (const u of them) if (u.group >= 20) this.w.morale[u.group] = 80;
if (this.mode === 'roam') for (const [id, us] of [...this.liveArmies]) { const a = this.c.armies.find((q) => q.id === id); if (a && a.power !== YOU && them.some((u) => us.includes(u.id))) this.host(a); }
if (this.mode === 'roam') this.leash(); this.notes.push({ k: 'fightStart' });
}
account(ev ) {
const w = this.w, me = you(w), bomb = ev.some((e) => e.k === 'bomb' && e.id === me.id); let mine = -1;
for (const e of ev) {
if (e.k === 'hit') mine = e.by === me.id ? e.id : -1;
if (e.k === 'hit' && e.by === me.id) { const t = w.units.find((u) => u.id === e.id); if (t && t.side === 1) this.lootAt = { x: t.x, y: t.y }; }
if (e.k !== 'down') continue;
const u = w.units.find((q) => q.id === e.id); if (!u) continue;
if (u.side === 1) { this.foeFelled++; this.lootAt = { x: u.x, y: u.y }; this.felledRanks.push(u.kind === 'officer' ? 4 : u.rank); if (mine === u.id && !bomb) { const up = practise(this.c, me.arms[me.w] ?? '', u.kind === 'officer' ? 4 : u.rank, this.mode === 'arena'); if (up.length) { w.craft = Object.fromEntries(me.arms.map((a) => [a, edgeOf(this.c, a)])); this.tell(up); } } }
if (this.wall.on) this.wall.down(u);
if (this.wards.includes(u.id)) { this.wards = this.wards.filter((q) => q !== u.id); this.notes.push({ k: 'ward', kind: this.c.job?.kind === 'rescue' ? 'captive' : 'truck' }); this.tell(progress(this.c, { k: 'lost' })); }
if (u.mine && u.kind !== 'you' && u.ref >= 0) this.fallen.push(u.ref);
else if (u.side === 0 && u.ref >= 0) { const c = this.c, out = (xs ) => xs.filter((s) => s.id !== u.ref); for (const st of c.sites) if (st.left.length) st.left = out(st.left); for (const o of c.officers) { o.men = out(o.men); if (o.id === u.ref) knockOut(c, o); } }
if (u.side === 0 && u.ref === MATE) { const a = this.c.armies.find((q) => this.mated.includes(q.id) && q.men > 0); if (a) a.men--; }
for (const [id, us] of this.liveArmies) if (us.includes(u.id) && u.kind === 'soldier') { const a = this.c.armies.find((q) => q.id === id); if (a) a.men = Math.max(0, a.men - 1); }
if (u.ref <= HOST) { const a = this.c.armies.find((q) => q.id === HOST - u.ref); if (a) a.men = Math.max(0, a.men - 1); }
for (const [id, us] of this.liveSites) if (us.includes(u.id) && u.kind === 'soldier') { this.c.sites[id] .troops = Math.max(0, this.c.sites[id] .troops - 1); bleed(this.c, id); }
}
}
ring = null;
arena(site , cup , bet = 0) {
const c = this.c, S = SITES[site] , k = c.realm.cup; if (!this.canSave() || this.foesNear() || (cup ? !cupHere(c, site) : practiceLeft(c) === 0) || c.hero.chits < bet) return false;
const round = cup ? k .round : practiceWon(c), team = cup ? CUP.teams[round] : 1, foes = cup ? team : 1 + round, me = you(this.w); if (!cup) usePractice(c); c.hero.chits -= bet;
const at = dry(S.x, S.y + S.r + 60, 30) ? { x: S.x, y: S.y + S.r + 60 } : { x: S.x, y: S.y - S.r - 60 }, back = { x: me.x, y: me.y, hp: c.hero.hp }; this.sp = this.window(at.x, at.y); this.sp.push(at, 2); this.clearField(); this.w.horses = []; me.horse = null; this.mode = 'arena'; this.ring = { ...at, back, cup, bet, foes, held: cup ? { ...k , round } : null };
me.x = at.x - 9; me.y = at.y; me.vx = me.vy = 0; me.dir = 0; me.act = 'idle'; me.hp = me.maxHp; const own = c.sites[site] .owner, home = own < RAIDERS ? own : 0, other = int(c, 0, 16);
if (team > 1) { line(this.w, this.men(home, team - 1, round).map((f) => ({ ...f, group: 8, stats: { ...f.stats, mounted: false } })), 0, at.x - 10, at.y + 3, 0); this.w.orders[8] = newOrder('charge'); }
line(this.w, this.men(other === home ? 16 : other, foes, cup ? round : 0).map((f) => ({ ...f, stats: { ...f.stats, mounted: false } })), 1, at.x + 9, at.y, Math.PI); for (const g of [21, 22, 23, 24]) this.w.orders[g] = newOrder('charge');
for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; addUnit(this.w, 'townsfolk', 2, at.x + Math.cos(a) * 19.5, at.y + Math.sin(a) * 19.5, [], { look: 'townsfolk', group: 41, homeX: at.x + Math.cos(a) * 19.5, homeY: at.y + Math.sin(a) * 19.5, variant: i & 7, dir: a + Math.PI }); }
this.beginFight(); return true;
}
duelWhy(master , lord ) {
const c = this.c, m = master === null ? null : MASTERS[master] ; if (m) return c.flags[`master:${master}`] ? 'already' : c.hero.renownLevel < m.renown ? 'renown2' : c.flags[`duel:${master}`] === this.dayNow() ? 'today' : c.hero.chits < DUEL.stake ? 'chits' : null;
return (c.flags[`lordDuel:${lord}`] ?? -1e9) > c.t - DUEL.lordDays * DAY ? 'today' : null;
}
duel(site , master , lord ) {
const c = this.c, S = SITES[site] , me = you(this.w), k = lord === null ? null : c.commanders.find((q) => q.id === lord) ?? null, m = master === null ? null : MASTERS[master] ; if (!this.canSave() || this.foesNear() || this.duelWhy(master, lord) || (!m && !k)) return false;
if (m) { c.hero.chits -= DUEL.stake; c.flags[`duel:${master}`] = this.dayNow(); } else c.flags[`lordDuel:${lord}`] = c.t;
const at = dry(S.x, S.y + S.r + 60, 30) ? { x: S.x, y: S.y + S.r + 60 } : { x: S.x, y: S.y - S.r - 60 }, back = { x: me.x, y: me.y, hp: c.hero.hp }; this.sp = this.window(at.x, at.y); this.sp.push(at, 2); this.clearField(); this.w.horses = []; me.horse = null; this.mode = 'arena'; this.ring = { ...at, back, cup: false, bet: 0, foes: 1, held: null, duel: { master, lord } };
me.x = at.x - 9; me.y = at.y; me.vx = me.vy = 0; me.dir = 0; me.act = 'idle'; me.hp = me.maxHp; const look = FACTIONS[k ? k.power : c.sites[site] .owner < RAIDERS ? c.sites[site] .owner : 0] .id, base = plainStats(look, m ? m.cls : k .cls, 3);
const stats = { ...base, mounted: false, ...(m ? { hp: m.hp, damage: m.hits, arms: [m.weapon, 'machete'] } : { hp: 150 + k .valour, damage: 0.9 + k .valour / 400 }) }; place(this.w, { look, cls: m ? m.cls : k .cls, rank: 3, ref: -1, officer: true, stats }, 1, at.x + 9, at.y, { dir: Math.PI }); for (const g of [21, 22, 23, 24]) this.w.orders[g] = newOrder('charge');
for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, x = at.x + Math.cos(a) * 19.5, y = at.y + Math.sin(a) * 19.5; addUnit(this.w, 'townsfolk', 2, x, y, [], { look: 'townsfolk', group: 41, homeX: x, homeY: y, variant: i & 7, dir: a + Math.PI }); } this.beginFight(); return true;
}
drillWhy(n ) { const c = this.c; return c.band.filter((s) => s.hp > 0.5).length < n ? 'fewBand' : c.flags['drill'] === this.dayNow() ? 'today' : !this.canSave() || this.sea.aboard || this.foesNear() || isSea(c.x, c.y) || isleAt(c.x, c.y, 4) || siteAt(c.x, c.y) !== null ? 'drillOut' : null; }
drill(n ) {
const c = this.c, me = you(this.w); if (n < 1 || n > DRILL.most || this.drillWhy(n)) return false;
c.flags['drill'] = this.dayNow(); const men = [...c.band].filter((s) => s.hp > 0.5).sort((a, b) => b.rank - a.rank || b.xp - a.xp).slice(0, n), at = { x: c.x, y: c.y }, back = { x: c.x, y: c.y, hp: c.hero.hp };
this.sp = this.window(at.x, at.y); this.sp.push(at, 2); this.clearField(); this.w.horses = []; me.horse = null; this.mode = 'arena'; me.x = at.x - 9; me.y = at.y; this.sp.push(me, 1); me.vx = me.vy = 0; me.dir = 0; me.act = 'idle'; me.hp = me.maxHp;
const us = line(this.w, men.map((s) => { const f = this.fighter(s); return { ...f, mine: false, ref: -1, hp: 1, stats: { ...f.stats, mounted: false } }; }), 1, at.x + 9, at.y, Math.PI); for (const u of us) this.sp.push(u, 1); for (const g of [21, 22, 23, 24, 25, 26, 27]) this.w.orders[g] = newOrder('charge');
this.ring = { ...at, back, cup: false, bet: 0, foes: n, held: null, drill: new Map(us.map((u, i) => [u.id, men[i] .id])) }; this.beginFight(); return true;
}
bout() {
const g = this.ring , w = this.w, p = you(w); for (const u of w.units) if (u.group !== 41) { const d = Math.hypot(u.x - g.x, u.y - g.y); if (d > 16) { u.x = g.x + ((u.x - g.x) * 16) / d; u.y = g.y + ((u.y - g.y) * 16) / d; } }
if (!alive(p)) this.boutOver(false); else if (!w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee')) this.boutOver(true);
}
boutOver(won ) {
const g = this.ring , c = this.c, me = you(this.w), felled = this.felledRanks.length; let pay = 0, round = 0; const beaten = g.drill ? this.w.units.filter((u) => g.drill .has(u.id) && !alive(u)).map((u) => g.drill .get(u.id) ) : []; this.ring = null; this.clearField(); this.mode = 'roam'; this.inFight = false; this.w.felled = 0; this.kills = {}; this.fallen = []; this.felledRanks = []; this.foeFelled = 0;
me.act = 'idle'; me.actT = 0; me.kills = 0; c.hero.hp = g.back.hp; me.hp = Math.max(1, Math.round(me.maxHp * g.back.hp)); this.sp = this.window(g.back.x, g.back.y); this.moveHero(g.back.x, g.back.y, Math.PI / 2); this.w.safeT = 3;
if (!g.drill) this.tell(addXp(c, felled * CUP.xp));
if (g.drill) { for (const id of g.drill.values()) { const m = this.soldier(id); if (m) gainXp(c, m, beaten.includes(id) ? DRILL.xp : DRILL.lost); } cheer(c, MORALE.drill); this.notes.push({ k: 'drill', won, n: beaten.length, of: g.drill.size }); this.refit(); this.muster(); this.refresh(); return; }
if (g.duel) { const { master, lord } = g.duel; if (won && master !== null) { c.flags[`master:${master}`] = 1; c.hero.chits += DUEL.stake; gain(c, MASTERS[master] .weapon); this.tell(addRenown(c, DUEL.renown)); } if (lord !== null) { const k = c.commanders.find((q) => q.id === lord); if (k) warm(k, won ? DUEL.lordLike : 2); if (won) this.tell(addRenown(c, DUEL.lordRenown)); else loseRenown(c, 2); } this.notes.push({ k: 'duel', won, master, lord }); this.refit(); this.muster(); this.refresh(); return; }
if (!g.cup) { if (won) { pay = CUP.pay * g.foes; wonPractice(c); } } else if (g.held) { const k = { ...g.held, until: Math.max(g.held.until, c.t + 480) }; round = k.round; c.realm.cup = k;
if (won) { pay = Math.round(g.bet * CUP.odds[round] ); c.realm.cup.round++; if (c.realm.cup.round >= 3) { this.tell(cupWon(c)); pay += 0; round = 3; } } else c.realm.cup = null; }
c.hero.chits += pay; this.notes.push({ k: 'arena', won, cup: g.cup, round: won ? round + (round === 3 ? 0 : 1) : round, pay: pay + (round === 3 ? CUP.prize : 0) }); this.refit(); this.muster(); this.refresh();
}
judge(ev ) {
const w = this.w, p = you(w);
if (this.wall.on) { this.feedReserves(); const s = SITES[this.site ] ; if (w.siege?.taken) this.finish(false); else if (Math.hypot(p.x - s.x, p.y - s.y) > s.r + 130) this.finish(false, true); else if (!this.reserve.theirs.length && !w.units.some((u) => u.side === 1 && alive(u) && u.mind !== 'flee')) this.finish(true); return; }
if (this.mode === 'siege' && ev.some((e) => e.k === 'taken')) { this.finish(true); return; }
this.feedReserves();
const foe = w.units.filter((u) => u.side === 1 && alive(u) && u.mind !== 'flee'), theirs = foe.filter((u) => u.mind === 'fight' || this.foeLead !== null || dist(u, p) < 60), ours = w.units.filter((u) => u.side === 0 && u !== p && alive(u) && u.mind !== 'flee'), close = theirs.some((u) => dist(u, p) < (this.mode === 'roam' ? 60 : 200) || ours.some((q) => dist(q, u) < 45)) || this.reserve.theirs.length > 0;
const sure = () => ours.length + this.reserve.ours.length >= Math.max(3, (theirs.length + this.reserve.theirs.length) * 3), scatter = () => { for (const u of theirs) { u.mind = 'flee'; u.target = null; } };
if (this.mode === 'siege') { const s = SITES[this.site ] ; if (Math.hypot(p.x - s.x, p.y - s.y) > s.r + 130) this.finish(false, true); return; }
if (this.mode === 'battle' && this.c.battle && Math.hypot(p.x - this.c.battle.x, p.y - this.c.battle.y) > 150) { const won = sure() && this.foeFelled > 0; if (won) scatter(); this.finish(won, !won); return; }
this.calm = close ? 0 : this.calm + DT;
if (this.calm > 2) { const still = theirs.length > 0 && !(sure() && this.foeFelled > 0); if (!still) scatter(); this.finish(!still && (this.foeFelled > 0 || this.mode === 'battle'), still); }
}
retreat() { if (this.inFight && this.mode !== 'down') this.finish(false, true); }
feedReserves() {
const w = this.w, live = (s ) => w.units.reduce((n, u) => n + (u.side === s && alive(u) && u.mind !== 'flee' ? 1 : 0), 0), half = Math.floor(this.cap / 2), b = this.c.battle, sg = w.siege;
if (w.tick % 60 >= (this.mode === 'down' ? 2 : 1)) return;
{ const [ra, rb] = this.waiting(), a = live(0) + ra, z = live(1) + rb; w.harm = LEVEL.harm[levelIs(this.c)]; w.brave = [a >= z * 2 ? 0.5 : 1, z >= a * 2 ? 0.5 : 1]; }
if ((this.mode === 'battle' || this.downFrom === 'battle') && b) {
const from = (side ) => { const us = w.units.filter((u) => u.side === side && alive(u)), x = us.reduce((s, u) => s + u.x, 0) / Math.max(1, us.length), foe = w.units.filter((u) => alive(u) && u.side === (side ? 0 : 1)), fx = foe.reduce((s, u) => s + u.x, 0) / Math.max(1, foe.length); return Math.max(10, Math.min(WORLD.w - 10, (us.length ? x : b.x) + (x < fx ? -28 : 28))); };
for (const [side, pool] of [[0, this.reserve.ours], [1, this.reserve.theirs]] ) { const n = Math.min(pool.length, half - live(side), 8); if (n > 0) { const x = from(side), q = { x, y: b.y }; this.sp.push(q, 1); this.fresh(line(w, pool.splice(0, n), side, q.x, q.y, side === 0 ? 0 : Math.PI)); } }
}
if (this.wall.on) { this.fresh(this.wall.feed(this.reserve.ours, this.reserve.theirs)); return; }
if (!sg && (this.mode === 'roam' || (this.mode === 'down' && this.downFrom === 'roam'))) {
const me = you(w), foe = w.units.filter((u) => u.side === 1 && alive(u) && dist(u, me) < 120), fx = foe.length ? foe.reduce((k, u) => k + u.x, 0) / foe.length : me.x + 40, fy = foe.length ? foe.reduce((k, u) => k + u.y, 0) / foe.length : me.y, a = Math.atan2(me.y - fy, me.x - fx);
for (const [side, pool, most] of [[0, this.reserve.ours, this.cap - 14], [1, this.reserve.theirs, half]] ) { const n = Math.min(pool.length, most - live(side), 8); if (n <= 0) continue; const q = side === 0 ? { x: me.x + Math.cos(a) * 22, y: me.y + Math.sin(a) * 22 } : { x: fx - Math.cos(a) * 26, y: fy - Math.sin(a) * 26 }; this.sp.push(q, 1); this.fresh(line(w, pool.splice(0, n), side, q.x, q.y, side === 0 ? a + Math.PI : a, side === 1 ? { mind: 'march', homeX: me.x, homeY: me.y } : {})); }
return;
}
if (sg) { const n = Math.min(this.reserve.ours.length, Math.floor(this.cap * 0.55) - live(0), 8); if (n > 0) this.linesOf(this.reserve.ours.splice(0, n), 0, this.camp.x, this.camp.y, this.camp.dir); }
if (sg && !sg.cut && !sg.taken && sg.waveT-- <= 0 && (sg.reserves > 0 || sg.reserves < 0) && live(1) < half) {
sg.waveT = Math.round(sg.every / 2); const s = SITES[this.site ] , n = sg.reserves < 0 ? sg.wave : Math.min(sg.wave, sg.reserves); if (sg.reserves > 0) sg.reserves -= n;
const q = { x: sg.core.x + range(w, -6, 6), y: sg.core.y - 6 }; this.sp.push(q, 1); this.fresh(line(w, this.men(this.c.sites[s.id] .owner, n, s.kind === 'citadel' ? 2 : 0), 1, q.x, q.y, Math.PI / 2)); for (const g of [21, 22, 23, 24]) w.orders[g] ??= newOrder('charge');
}
}
fresh(us ) { const w = this.w; for (const g of new Set(us.map((u) => u.group))) { w.morale[g] = Math.max(w.morale[g] ?? 60, 50); delete w.morale[g + 1000]; } }
tally() { for (const u of this.w.units) if (u.mine && u.kills > 0) { this.kills[u.ref >= 0 ? u.ref : 0] = u.kills; u.kills = 0; } }
settleHelp(won ) { const share = won ? LEVEL.broken : LEVEL.bled * Math.min(1, this.foeFelled / Math.max(1, this.start.foes)); let n = this.helpers; this.helpers = 0; if (n > 0) for (const a of armiesAt(this.c, this.site )) { const m = Math.min(n, a.men); a.men -= Math.round(m * share); n -= m; } }
helpers = 0;
stood = { all: 0, guards: 0 };
behind(site ) { const k = SITE_KINDS.find((q) => q.id === SITES[site] .kind) ; return k.reserves > 0 ? Math.round(k.reserves * Math.min(1, this.c.sites[site] .troops / Math.max(1, k.garrison))) : k.reserves; }
bled(site ) { const st = this.c.sites[site] , { all, guards } = this.stood, share = all / Math.max(1, all + this.helped); st.troops = Math.max(2, Math.round(guards * (1 - Math.min(1, (this.foeFelled0 * share) / Math.max(1, all))))); bleed(this.c, site); }
helped = 0; foeFelled0 = 0;
lines = null;
siegeOn(site ) { const c = this.c, q = this.lines; this.lines = null; if (!q || c.realm.camp || c.sites[site] .owner === YOU) return; c.realm.camp = q.camp; const o = c.officers.find((k) => k.id === q.by); if (o?.post.k === 'field') o.post = { ...o.post, order: 'siege', site }; }
finish(won , fled = false) {
const c = this.c, w = this.w, mode = this.mode, b = c.battle, def = this.wall.on, fell = w.siege?.taken === true; this.foeFelled0 = this.foeFelled; this.tally();
if (mode === 'siege' && !def) this.settleHelp(won); this.saveHp();
const lead = w.units.find((u) => chief(u) && !alive(u)), r = { won, fled: fled && !won, battle: mode === 'battle' && b ? b.size : null, site: mode === 'siege' && !def ? this.site : null, ownMen: this.start.own, foeMen: Math.max(this.start.foes, this.foeFelled), foePower: this.start.power, kills: this.kills, fallen: this.fallen, heroKills: this.felledRanks.slice(0, w.felled), foeFelled: this.felledRanks, commander: lead ? -10 - lead.ref : null, medics: w.units.filter((u) => u.mine && u.cls === 'medic' && alive(u)).length };
w.felled = 0;
for (const u of w.units) if (u.mine && u.kind === 'soldier' && alive(u) && u.horse === null) { const q = this.soldier(u.ref); if (q && mode !== 'siege' && mode !== 'deck') q.mount = q.mount && !CLASSES.find((k) => k.id === q.cls)?.mounted; }
const s = afterFight(c, r); this.routs(won); s.hurt = w.units.filter((u) => chief(u) && !alive(u)).map((u) => -10 - u.ref).filter((id) => c.commanders.find((k) => k.id === id)?.state === 'free'); for (const u of w.units) if (chief(u) && !alive(u)) u.ref = -1; this.tell(s.evs); if (won) { takeLoot(c, s); keep(c, s.prisoners); } c.roadIn = Math.max(c.roadIn, 40);
if (this.help) { this.help = false; if (won) { c.hero.chits += ROAD.thanks; this.tell(addRenown(c, 2)); this.notes.push({ k: 'thanks', n: ROAD.thanks }); } }
this.sacked(won); this.fallen = []; this.felledRanks = []; this.foeFelled = 0; this.kills = {};
if (this.stake) { const k = this.stake; this.stake = null; if (k.k === 'van') this.tell(endRaid(c, k.id, won)); else if (k.k === 'jail') { const o = c.officers.find((q) => q.id === k.id); if (won && o?.post.k === 'held') { o.post = { k: 'idle' }; this.tell(addLoyalty(c, o, 15)); this.tell([{ k: 'jail', what: 'freed', name: o.name }]); } } else if (k.k === 'lost') { if (won) { delete c.flags['convoyX']; delete c.flags['convoyY']; this.notes.push({ k: 'lostConvoy', ...plunderLost(c) }); } } else if (won) this.notes.push({ k: 'freight', site: k.site, ...plunderFreight(c, k.power, k.site, k.n) }); }
this.few = 0; const site = this.site; if (def) this.wall.end(site , won, fell);
if (mode === 'battle' && b && won) { c.hero.chits += WAR.prize[b.size] ; s.chits += WAR.prize[b.size] ; }
if (mode === 'battle' && b) { this.tell(endBattle(c, won === (b.joined === 0) ? 0 : 1, r.heroKills.length)); }
if (mode === 'siege' && !def && site !== null && won) { const by = c.pledged ?? YOU; this.tell(capture(c, site, by)); if (c.pledged !== null) this.tell(progress(c, { k: 'beside' })); if (by !== YOU) this.tell(addRenown(c, { citadel: 100, city: 50, town: 25, outpost: 15, settlement: 0 }[SITES[site] .kind])); c.sites[site] .troops = Math.max(4, c.sites[site] .troops); if (c.pledged !== null) c.sites[site] .fief = true; this.notes.push({ k: 'taken', site }); this.tell(titleUp(c)); this.tell(checkWon(c)); }
if (mode === 'siege' && !def && site !== null && !won) { this.bled(site); this.siegeOn(site); }
if (c.job && this.jobLive) { this.jobLive = false; if (won) this.tell(progress(c, { k: 'work', n: c.job.kind === 'nest' ? c.job.count : 1 })); }
this.jobWait = 15; const more = won && c.job !== null && c.job.kind === 'pump' && c.job.step === 0 && c.job.count > 0; this.notes.push({ k: 'spoils', s, won, ...(more ? { more: c.job .count } : {}), what: def ? 'defence' : mode === 'siege' ? 'siege' : mode === 'battle' ? 'battle' : 'fight' });
for (const o of Object.values(this.w.orders)) { delete o.told; delete o.open; } this.w.hot = false;
this.inFight = false; this.calm = 0; this.reserve = { ours: [], theirs: [] }; this.standDown();
if (mode !== 'roam') { this.mode = 'roam'; w.siege = null; this.site = null; w.units = w.units.filter((u) => u.kind === 'you' || (u.mine && alive(u)) || (u.side === 2 && alive(u)) || !alive(u)); this.liveArmies.clear(); if (site !== null) this.empty(this.liveSites, site); if (def && fell) { const q = this.wall.away(site ); this.sp = this.window(q.x, q.y); this.sp.push(q, 1); this.moveHero(q.x, q.y, 0); w.safeT = 6; for (const u of w.units) if (u.mine && u.kind !== 'you') { u.x = q.x + (u.id % 7) - 3; u.y = q.y + 3 + (u.id % 5); } } this.sp = this.window(c.x, c.y); }
else w.units = w.units.filter((u) => u.kind === 'you' || alive(u) || u.side === 1);
for (const g of [1, 2, 3, 4, 5, 6, 7]) if (w.orders[g] && !(mode === 'roam' && w.orders[g] .k === 'hold')) w.orders[g] = { ...newOrder('follow'), form: w.orders[g] .form };
for (const u of w.units) if (u.side === 0) { u.mind = 'idle'; u.nerve = false; u.target = null; }
const dead = w.units.filter((u) => !alive(u) && u.kind !== 'you'); if (dead.length > 40) w.units = w.units.filter((u) => alive(u) || u.kind === 'you' || dead.indexOf(u) > dead.length - 40);
this.leash(); this.refit(); this.muster(); this.sea.settled(won);
}
joinBattle(side ) {
const c = this.c, b = c.battle; if (!b || this.mode !== 'roam') return;
if (!joinBattle(c, side).ok) return; const mine = side === 0 ? b.a : b.b, theirs = side === 0 ? b.b : b.a, aid = this.aid(theirs); this.clearField(); this.mode = 'battle'; this.sp = this.window(b.x, b.y); const p = you(this.w), half = Math.floor(this.cap / 2);
const put = (x , y ) => { const q = { x, y }; this.sp.push(q, 1.5); return q; }, at = put(b.x - 38, b.y + 6); this.moveHero(at.x, at.y, 0);
const own = [...this.company(), ...aid], allies = this.men(mine, side === 0 ? b.menA : b.menB), foe = this.men(theirs, side === 0 ? b.menB : b.menA), ownLive = own.slice(0, half - 6), allyLive = allies.splice(0, Math.max(6, half - ownLive.length));
const o = put(b.x - 34, b.y - 4); this.linesOf(ownLive, 0, o.x, o.y, 0); const al = put(b.x - 34, b.y - 22); line(this.w, allyLive.map((f) => ({ ...f, group: 8 })), 0, al.x, al.y, 0); this.w.orders[8] = newOrder('charge');
const e = put(b.x + 34, b.y - 8); this.linesOf(foe.splice(0, half), 1, e.x, e.y, Math.PI); this.reserve = { ours: [...own.slice(ownLive.length), ...allies.map((f) => ({ ...f, group: 8 }))], theirs: foe };
for (const g of [21, 22, 23, 24]) if (this.w.orders[g]) this.w.orders[g] = newOrder('charge', b.x, b.y, Math.PI); this.w.orders[22] && (this.w.orders[22] = newOrder('hold', b.x + 14, b.y, Math.PI));
p.dir = 0; this.beginFight(); this.start.power = theirs;
}
canAttack(site ) { const s = this.c.sites[site] , k = SITE_KINDS.find((q) => q.id === SITES[site] .kind) ; return !k.capturable || this.c.sworn[s.owner] || (s.owner !== YOU && liege(this.c) === s.owner && this.c.pledged === null) ? 'no' : s.owner === YOU || (this.c.pledged !== null && s.owner === this.c.pledged) ? 'yours' : s.owner !== RAIDERS && !atWar(this.c, YOU, s.owner) && !hostile(this.c, s.owner) ? 'peace' : 'yes'; }
attack(site ) {
const c = this.c, s = SITES[site] , st = c.sites[site] , l = layoutOf(s), k = SITE_KINDS.find((q) => q.id === s.kind) ; if (this.mode !== 'roam' || this.canAttack(site) === 'no' || this.canAttack(site) === 'yours') return;
if (s.kind === 'outpost' && c.hero.renownLevel >= 7 && this.company().length >= st.troops * 2 && chance(c, 0.6)) { if (st.owner !== RAIDERS && !c.declared[st.owner]) { const d = declareWar(c, st.owner); if (d.ok) this.tell(d.evs); } this.tell(capture(c, site, c.pledged ?? YOU)); if (c.pledged !== null) this.tell(progress(c, { k: 'beside' })); if (c.pledged !== null) this.tell(addRenown(c, 15)); st.troops = Math.max(4, st.troops); if (c.pledged !== null) st.fief = true; this.empty(this.liveSites, site); this.notes.push({ k: 'gaveUp', site }); this.tell(titleUp(c)); this.tell(checkWon(c)); this.refresh(); return; }
if (st.owner !== RAIDERS && !c.declared[st.owner]) { const d = declareWar(c, st.owner); if (d.ok) for (const e of d.evs) this.notes.push({ k: 'camp', ev: e }); }
const camp = c.realm.camp?.site === site ? c.realm.camp : null, made = (e ) => !!camp?.made[e]; this.lines = camp && { camp: { ...camp, made: [false, false, false, false] }, by: keeper(c)?.id ?? null }; if (camp || !keeper(c)) strike(c);
if (made(3)) st.troops = Math.max(4, Math.round(st.troops * (1 - ENGINE.stoneMen))); const held = this.behind(site);
const p = you(this.w), aid = this.aid(st.owner); this.clearField(); this.empty(this.liveSites, site); this.mode = 'siege'; this.site = site;
const hp = Math.round((s.kind === 'citadel' ? 24000 : s.kind === 'city' ? 18000 : 6500) * (1 + (levelOf(c, site, 'walls') - (s.kind === 'town' ? 0 : 1)) * BUILD.gate) * (made(0) ? ENGINE.ram : 1) * (made(3) ? ENGINE.stones : 1)), big = s.kind === 'citadel';
this.w.siege = { attacker: 0, ...(s.kind === 'town' ? { plain: true } : {}), core: l.core, flag: l.flag, r: 25, gates: l.gates.map((g) => ({ x: g.x, y: g.y, rect: g.rect, hp, max: hp, dir: g.dir })).map((g) => (gateBought(c, site) ? { ...g, hp: 0 } : g)), hold: 0, cut: false, raise: 0, taken: false, reserves: held, waveT: 4, every: big ? 6 : 8, wave: big ? 12 : s.kind === 'city' ? 7 : 5 };
this.helpers = helpAt(c, site); this.helped = this.helpers; this.stood = { all: st.troops + (held < 0 ? 60 : held), guards: st.troops }; if (this.w.siege.reserves < 0) this.w.siege.wave += Math.round(this.helpers / 8); else this.w.siege.reserves += this.helpers;
this.sp = this.window(s.x, s.y); const g = [...l.gather].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] ?? { x: s.x, y: s.y + s.r + 30 }, dir = Math.atan2(l.core.y - g.y, l.core.x - g.x); this.breach = [];
const gate = [...l.gates].sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0];
if (gate && (made(1) || made(2))) { const across = gate.dir === 'n' || gate.dir === 's', way = (off , half , prop ) => { const at = { x: gate.rect.x + gate.rect.w / 2 + (across ? off : 0), y: gate.rect.y + gate.rect.h / 2 + (across ? 0 : off) }, q = l.solids.find((r) => at.x >= r.x && at.x <= r.x + r.w && at.y >= r.y && at.y <= r.y + r.h && (across ? r.w > 3 && r.h < 3 : r.h > 3 && r.w < 3)); if (q) this.breach.push({ x: q.x + q.w / 2, y: q.y + q.h / 2, half, across, prop }); }; if (made(1)) { way(-13, 1.7, 'ladder'); way(13, 1.7, 'ladder'); } if (made(2)) way(18, 1.9, 'siege-tower'); this.w.siege.over = this.breach.length ? (made(2) ? 4 : 2) : 0; this.sp = this.window(s.x, s.y); }
this.moveHero(g.x, g.y, dir);
const own = [...this.company(), ...aid]; this.linesOf(own.splice(0, Math.floor(this.cap * 0.55)), 0, g.x - Math.cos(dir) * 5, g.y - Math.sin(dir) * 5, dir); this.reserve.ours = own; this.camp = { x: g.x, y: g.y, dir };
const def = this.men(st.owner === YOU ? RAIDERS : st.owner, Math.min(Math.max(4, st.troops), Math.floor(this.cap * 0.45)), big || s.kind === 'city' ? 1 : 0), wallMost = l.wallPosts.length ? Math.min(l.wallPosts.length, big ? 14 : s.kind === 'city' ? 10 : l.gates.length ? 6 : 4, Math.floor(def.length / 2)) : 0, onWall = Math.round(wallMost / ((made(3) ? 2 : 1) * (made(1) || made(2) ? 2 : 1))), near = [...l.wallPosts].sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y));
if (this.w.siege.reserves >= 0) this.w.siege.reserves += Math.max(0, st.troops - def.length);
const lv = Math.max(0, levelOf(c, site, 'walls') - (s.kind === 'town' ? 0 : 1)), crew = l.gates.length ? lv * WALLS.crew : 0; this.stood.all += crew; if (l.gates.length) this.w.siege.cover = 1 - lv * WALLS.harm;
if (gate) towers(gate, crew).forEach((q) => place(this.w, { look: FACTIONS[st.owner] .id, cls: 'shooter', rank: 1, ref: -1, stats: { ...plainStats(FACTIONS[st.owner] .id, 'shooter', 1), mounted: false } }, 1, q.x, q.y, { wall: true, dir: dir + Math.PI }));
if (wallMost > onWall) def.length -= wallMost - onWall;
def.forEach((f, i) => { if (i < onWall) { const q = near[i] ; place(this.w, { ...f, cls: 'shooter', stats: { ...plainStats(f.look, 'shooter', f.rank), mounted: false } }, 1, q.x, q.y, { wall: true, dir: dir + Math.PI }); } else { const q = l.posts[i % l.posts.length] ; const o = { x: q.x + (i % 3) - 1, y: q.y + ((i >> 2) % 3) - 1 }; this.sp.push(o, 0.5); place(this.w, { ...f, stats: { ...f.stats, mounted: false } }, 1, o.x, o.y, { dir: dir + Math.PI }); } });
for (const q of [21, 22, 23, 24]) this.w.orders[q] = newOrder('hold', l.core.x, l.core.y, dir + Math.PI);
this.beginFight(); this.start.power = st.owner; if (gateBought(c, site)) this.comeDown();
}
comeDown() { const w = this.w, s = w.siege ; for (const u of w.units) if (u.wall) { u.wall = false; const a = Math.atan2(s.core.y - u.y, s.core.x - u.x); for (let d = 2; d < 14; d += 1) { const q = { x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d }; if (!this.sp.inside(q.x, q.y, 0.5)) { u.x = q.x; u.y = q.y; break; } } } if (s.attacker === 1) for (const g of [21, 23, 24]) if (w.orders[g]) w.orders[g] = newOrder('charge'); }
clearField() { const w = this.w, me = you(w); w.units = [me]; w.horses = w.horses.filter((h) => h.rider === me.id || (me.horse === null && h.rider === null && dist(h, me) < 40)); this.liveArmies.clear(); this.liveSites.clear(); w.orders = {}; w.morale = {}; w.siege = null; this.standDown(); }
moveHero(x , y , dir ) { const p = you(this.w); if (this.c.hero.mount && !this.w.horses.length) this.park(x, y, dir); const h = this.w.horses.find((q) => q.rider === p.id) ?? this.w.horses[0]; p.x = x; p.y = y; p.dir = dir; p.vx = p.vy = 0; if (h) { h.x = p.horse === null ? x + 2 : x; h.y = p.horse === null ? y + 2 : y; } this.c.x = x; this.c.y = y; }
linesOf(fs , side , x , y , dir ) { const back = [0, 0, 5, 1, 10, 3, 3, 3]; for (let g = 1; g <= 7; g++) { const us = fs.filter((f) => (f.group ?? groupOf(f.cls)) === g); if (!us.length) continue; const wing = g === 3 ? 16 : g >= 5 ? -14 - (g - 5) * 8 : 0, q = { x: x - Math.cos(dir) * back[g] - Math.sin(dir) * wing, y: y - Math.sin(dir) * back[g] + Math.cos(dir) * wing }; this.sp.push(q, 1); line(this.w, us, side, q.x, q.y, dir); } for (const u of this.w.units) if (u.side === side && !u.wall) this.sp.push(u, 0.6); }
resync() { if (this.mode !== 'roam' || this.inFight) return; for (const id of [...this.liveSites.keys()]) if (this.c.sites[id] .owner === YOU) this.empty(this.liveSites, id); for (const [id] of [...this.liveArmies]) if (this.c.armies.find((a) => a.id === id)?.power === YOU) this.empty(this.liveArmies, id); this.muster(); this.refresh(); }
goDown() {
const w = this.w; this.downFrom = this.mode === 'down' ? this.downFrom : this.mode; this.saveHp(); this.mode = 'down'; this.downT = 0; this.outcome = null;
for (const g of [1, 2, 3, 4, 5, 6, 7, 8]) if (w.orders[g]) w.orders[g] = newOrder('charge');
}
downFrom = 'roam';
outcome = null; carrier = -1;
breather() { if (this.c.hero.renownLevel === 0) this.c.flags['rested'] = this.c.t + DAY / 2; }
downMost() { return (this.w.siege ? 150 : 45) * (this.upperHand() ? 3 : 1); }
upperHand() { const [a, b] = this.waiting(), n = (side ) => this.w.units.reduce((k, u) => k + (u.side === side && alive(u) && u.mind !== 'flee' ? 1 : 0), 0); return n(0) + a > (n(1) + b) * 1.2; }
downLeft() { return this.mode === 'down' && this.outcome === null ? Math.max(0, this.downMost() - this.downT) : null; }
giveUp() { if (this.downLeft() === null || !this.w.units.some((u) => u.side === 0 && u.kind !== 'you' && alive(u) && u.mind !== 'flee')) return false; this.outcome = 'carried'; this.downT = 0; return true; }
downStep() {
this.downT += DT; const early = (this.c.flags['opening'] ?? 9) < 5;
if (this.outcome === null) {
const w = this.w, me = you(w), ev = [...step(w, this.sp, NO_INPUT), ...step(w, this.sp, NO_INPUT)]; this.account(ev); this.live.push(...ev); this.feedReserves();
if (ev.some((e) => e.k === 'gateDown')) { this.sp = this.window(this.sp.ox + WIN / 2, this.sp.oy + WIN / 2); this.comeDown(); }
const def = this.wall.on, count = w.siege && !def && !w.siege.taken ? countSiege(w) : null; if (count && (!gatesUp(w) || w.siege .cut)) { const flag = w.siege .cut && count.left === 0; for (const g of [1, 2, 3, 4, 5, 6, 7, 8]) { const o = w.orders[g]; if (o && o.k !== (flag ? 'hold' : 'charge')) w.orders[g] = flag ? newOrder('hold', w.siege .flag.x, w.siege .flag.y) : newOrder('charge'); } }
const [ra, rb] = this.waiting(), us = w.units.filter((u) => u.side === 0 && u !== me && alive(u) && u.mind !== 'flee'), them = w.units.filter((u) => u.side === 1 && alive(u) && u.mind !== 'flee' && dist(u, me) < 120);
this.carrier = us.sort((x, y) => dist(x, me) - dist(y, me))[0]?.ref ?? this.carrier;
if (!w.siege && !ra && !rb && us.length >= 3 && us.length >= them.length * 3 && this.downT > 3) this.outcome = 'won';
else if (def && w.siege .taken) this.outcome = us.length ? 'carried' : 'captured'; else if ((!def && w.siege?.taken) || ((!w.siege || def) && !them.length && !rb && us.length)) this.outcome = 'won'; else if (!us.length && !ra) this.outcome = early ? 'carried' : 'captured'; else if (this.downT > this.downMost()) this.outcome = us.length ? 'carried' : 'captured';
if (this.outcome) this.downT = 0; return;
}
if (this.downT < 2.2) return;
const c = this.c, siege = this.w.siege ? this.site : null; if (this.outcome !== 'captured') this.mend();
if (this.outcome === 'won') { const u = you(this.w); for (const q of this.w.units) if (q.side === 1 && alive(q) && siege === null) { q.mind = 'flee'; q.target = null; }
this.mode = siege !== null ? 'siege' : this.downFrom === 'battle' || this.downFrom === 'deck' ? this.downFrom : 'roam'; this.downFrom = 'roam'; u.act = 'idle'; u.actT = 0; u.hp = Math.round(u.maxHp * 0.3); this.c.hero.hp = 0.3; this.w.safeT = 4; this.inFight = true; this.finish(true); return; }
this.foeFelled0 = this.foeFelled; this.tally(); const def = this.wall.on; if (def) this.wall.end(siege , false, this.w.siege .taken || this.outcome === 'captured'); if (siege !== null && !def) this.settleHelp(false); this.routs(false); if (siege !== null && !def) { this.bled(siege); this.siegeOn(siege); }
if (this.outcome === 'captured') this.beaten();
const had = [...c.band], lost = this.outcome === 'captured' ? captured(c, this.fallen) : null; this.few = 0; this.cell = lost ? { chits: lost.chits, men: had.filter((m) => !c.band.includes(m)) } : null; const slept = lost ? pass(c, DAY) : [];
const p = you(this.w), danger = (s ) => c.armies.some((a) => a.men > 0 && a.state !== 'gone' && a.power !== YOU && hostile(c, a.power) && Math.hypot(a.x - s.x, a.y - s.y) < 160), bad = (s ) => { const o = c.sites[s.id] .owner; return o !== YOU && (hostile(c, o) || (c.heat[o] ?? 0) > 0 || o === this.start.power || danger(s)); };
const safe = (SITES ).filter((s) => !bad(s) && s.id !== siege).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] ?? (SITES[LASTWELL] ), l = layoutOf(safe);
const men = this.fallen, b = c.battle;
if (lost) { this.trek.scatter(); this.notes.push({ k: 'captured', chits: lost.chits, men: Array.isArray(lost.men) ? lost.men.length : lost.men, place: safe.id }); this.tell(slept); }
else { const s = afterFight(c, { won: false, fled: false, battle: b?.size ?? null, site: def ? null : siege, ownMen: this.start.own, foeMen: this.start.foes, foePower: this.start.power, kills: this.kills, fallen: men, heroKills: this.felledRanks.slice(0, this.w.felled), foeFelled: this.felledRanks, commander: null, medics: 0 }); const who = this.soldier(this.carrier); this.notes.push({ k: 'carried', by: who ? null : (c.officers.find((o) => o.id === this.carrier)?.name ?? null), place: safe.id, renown: s.renown }); }
if (b && b.joined !== null) this.tell(endBattle(c, b.joined === 0 ? 1 : 0));
if ((c.flags['opening'] ?? 9) < 5) c.flags['opening'] = Math.min(2, c.flags['opening'] ?? 0);
if (c.realm.ship?.aboard) { const h = [...PORTS].sort((m, n) => span(m.x, m.y, p.x, p.y) - span(n.x, n.y, p.x, p.y))[0] ; c.realm.ship.aboard = false; Object.assign(c.realm.ship, berth(h)); }
else if (c.realm.ship && isleAt(p.x, p.y, 6)) { const h = [...PORTS].sort((m, n) => span(m.x, m.y, p.x, p.y) - span(n.x, n.y, p.x, p.y))[0] ; Object.assign(c.realm.ship, berth(h)); }
this.sea.forget(); this.sacking = null; this.help = false; if (this.stake?.k === 'van') this.tell(endRaid(this.c, this.stake.id, false)); this.stake = null; this.wards = []; this.jobIds = [];
c.hero.hp = 0.6; const q = { x: l.spots[0]?.x ?? safe.x, y: (l.spots[0]?.y ?? safe.y) + 2.5 };
this.w = emptyWorld(c.rng ^ c.t); this.w.size = WORLD.w; this.w.h = WORLD.h; this.mode = 'roam'; this.downFrom = 'roam'; this.jobLive = false; this.site = null; this.inFight = false; this.standDown(); this.reserve = { ours: [], theirs: [] }; this.liveSites.clear(); this.liveArmies.clear(); this.sp = this.window(q.x, q.y); this.sp.push(q, 0.6); c.x = q.x; c.y = q.y; c.flags['safeUntil'] = c.t + 10; this.breather();
this.w.safeT = 10; this.putHero(); this.muster(); this.refresh();
}
mend() { for (const id of this.fallen) { const s = this.soldier(id); if (s) s.hp = 0.2; } this.fallen = []; }
beaten() { const c = this.c, f = new Set(this.fallen); for (const o of c.officers) { for (const s of o.men) if (f.has(s.id)) s.hp = 0.2; if (f.has(o.id)) knockOut(c, o); } }
spot() { const p = you(this.w), s = siteAt(p.x, p.y); if (!s || this.mode !== 'roam' || this.inFight) return null; const o = this.c.sites[s.id] .owner, q = layoutOf(s).spots.filter((t) => Math.hypot(t.x - p.x, t.y - p.y) < 3.6).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; return q && (o === YOU || !hostile(this.c, o)) ? { site: s.id, k: q.k } : null; }
target() { const p = you(this.w), s = nearestSite(p.x, p.y), k = this.c.realm.camp; if (k && this.mode === 'roam' && !this.inFight && inCamp(this.c)) return k.site; if (this.mode !== 'roam' || this.inFight || Math.hypot(s.x - p.x, s.y - p.y) > s.r + 45) return null; const a = this.canAttack(s.id); return a === 'yes' || a === 'peace' ? s.id : null; }
waiting() { return [this.reserve.ours.length, this.reserve.theirs.length + Math.max(0, this.w.siege && !this.w.siege.cut ? this.w.siege.reserves : 0)]; }
watched() { const w = this.w, me = you(w); if (this.mode !== 'down') return null; return w.units.filter((u) => u.side === 0 && u !== me && alive(u) && u.mind !== 'flee').sort((a, b) => dist(a, me) - dist(b, me))[0] ?? null; }
canSave() { return this.mode === 'roam' && !this.inFight && (this.c.flags['opening'] ?? 9) > 3; }
takeIn(s ) { const c = this.c, ids = s.prisoners.map((q) => q.id).slice(0, Math.max(0, bandLimit(c) - c.band.length)); if (!ids.length || !takePrisoners(c, s , ids).ok) return 0; this.muster(); return ids.length; }
rest() { const r = camp(this.c, this.w.units.some((u) => u.side === 1 && alive(u) && dist(u, you(this.w)) < 60)); if (!r.ok) return r; this.tell(r.evs); this.refit(); this.muster(); if (r.ambush) { this.c.roadIn = 0; this.ambush(); } return { ok: true, ambush: r.ambush }; }
answer(id , i ) { const r = choose(this.c, id, i); this.tell(r.evs); this.refit(); this.muster(); return r; }
sleepAtBase() { const c = this.c, w = this.wait(160); if (!w) return false; const n = bedHeal(c); c.hero.hp = Math.min(1, c.hero.hp + n); for (const s of withYou(c)) s.hp = Math.min(1, s.hp + n); this.refit(); this.muster(); return true; }
tired() { return this.canSave() && !this.sea.aboard && !this.w.units.some((u) => u.side === 1 && alive(u) && dist(u, you(this.w)) < 60) && siteAt(this.c.x, this.c.y) === null && (this.c.hero.hp < 0.6 || this.c.band.filter((q) => q.hp < 0.6).length > this.c.band.length / 3); }
storm() { return isStorm(this.c); }
region() { const p = you(this.w); return regionAt(p.x, p.y).ground; }
companionsHere(site ) { return this.c.companionsAt.flatMap((s, i) => (s === site && COMPANIONS[i] ? [i] : [])); }
isCharging() { return charging(you(this.w)); }
}
const needs = (e ) => (e.k === 'siege' && e.what !== 'hunger') || e.k === 'yourSiteAttacked' || e.k === 'ask' || e.k === 'errand' || e.k === 'league' || (e.k === 'food' && e.what === 'hungry');
const addAmmo = (id ) => WEAPONS.find((q) => q.id === id)?.mag ?? 0;
