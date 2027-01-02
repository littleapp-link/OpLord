/*! OpLord (c) 2026 littleapp.link */
import { BUILD, levelOf } from './campaign/build.js';
import { commanderStats } from './campaign/band.js';
import { leads, rout } from './campaign/rout.js';
import { addRenown } from './campaign/hero.js';
import { hostile } from './campaign/politics.js';
import { SITES } from './campaign/places.js';
import { YOU, } from './campaign/types.js';
import { capture, holdersOf } from './campaign/wars.js';
import { FACTIONS } from '../data/tables.js';
import { alive } from './fight/combat.js';
import { line, place, plainStats, } from './fight/muster.js';
import { newOrder } from './fight/orders.js';
import { you } from './fight/step.js';
import { layoutOf } from './world/layout.js';
import { DEFENCE, WALLS } from '../config/fight.js';
export { DEFENCE };
export const besiegers = (c , site ) => (c.sites[site]?.owner !== YOU ? [] : c.armies.filter((a) => a.power !== YOU && a.state === 'siege' && a.target === site && a.men > 0 && hostile(c, a.power)));
export const towers = (g , n ) => Array.from({ length: n }, (_, i) => { const off = (7.3 + (i >> 1) * 2.6) * (i % 2 ? -1 : 1), flat = g.dir === 'n' || g.dir === 's'; return { x: g.x + (flat ? off : 0), y: g.y + (flat ? 0 : off) }; });
const gunner = (f ) => ['shooter', 'marksman', 'gunner'].includes(f.cls);
export class Defence {
p ; armies = []; power = 0; gate = { x: 0, y: 0, dir: 0 }; core = { x: 0, y: 0 }; on = false;
constructor(p ) { this.p = p; }
garrison(site ) {
const c = this.p.c, st = c.sites[site] , bags = layoutOf(SITES[site] ).gates.length ? 1 : 1 - levelOf(c, site, 'walls') * BUILD.wall, chiefs = holdersOf(c, site), fit = (n ) => n.hp > 0.05;
return [...chiefs.map((o) => this.p.asFighter(o, 8)), ...chiefs.flatMap((o) => o.men).filter(fit).map((q) => this.p.asFighter(q, 8)), ...st.left.filter(fit).map((q) => this.p.asFighter(q, 8)), ...Array.from({ length: st.troops }, (_, i) => { const cls = i % 2 ? 'shooter' : 'fighter', rank = levelOf(c, site, 'barracks') > 1 ? 2 : 1; return { look: 'militia', cls, rank, ref: -1, stats: plainStats('', cls, rank), group: 8 }; })].map((f) => ({ ...f, mine: false, stats: { ...f.stats, mounted: false, taken: f.stats.taken * DEFENCE.home * bags, damage: f.stats.damage * DEFENCE.blow } }));
}
begin(site ) {
const p = this.p, c = p.c, foes = besiegers(c, site); if (!foes.length || p.mode !== 'roam' || p.sea.aboard) return false;
const s = SITES[site] , l = layoutOf(s), a0 = foes[0] , cap = p.cap, st = c.sites[site] , aid = p.aid(a0.power); p.land(); p.clearField(); p.mode = 'siege'; p.site = site; this.on = true; this.armies = foes.map((a) => a.id); this.power = a0.power;
const g = [...l.gather].sort((a, b) => Math.hypot(a.x - a0.x, a.y - a0.y) - Math.hypot(b.x - a0.x, b.y - a0.y))[0] ?? { x: s.x, y: s.y + s.r + 30 }, door = [...l.gates].sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0], out = Math.atan2(g.y - l.core.y, g.x - l.core.x);
const hp = Math.round((s.kind === 'citadel' ? 24000 : s.kind === 'city' ? 18000 : 6500) * (1 + levelOf(c, site, 'walls') * BUILD.gate));
p.w.siege = { attacker: 1, ...(l.gates.length ? { cover: 1 - levelOf(c, site, 'walls') * WALLS.harm } : {}), core: l.core, flag: l.flag, r: 25, gates: l.gates.map((q) => ({ x: q.x, y: q.y, rect: q.rect, hp, max: hp, dir: q.dir })), hold: 0, cut: false, raise: 0, taken: false, reserves: 0, waveT: 1e9, every: 9, wave: 0 };
p.sp = p.window(s.x, s.y); this.core = { ...l.core }; const from = door ?? { x: l.core.x + Math.cos(out) * 16, y: l.core.y + Math.sin(out) * 16 }, facing = door ? { n: -Math.PI / 2, s: Math.PI / 2, e: 0, w: Math.PI }[door.dir] : out, at = (d , side = 0) => { const q = { x: from.x - Math.cos(facing) * d - Math.sin(facing) * side, y: from.y - Math.sin(facing) * d + Math.cos(facing) * side }; p.sp.push(q, 0.7); return q; };
this.gate = { ...g, dir: facing + Math.PI };
const me = at(DEFENCE.inside + 7); p.place(me.x, me.y, facing);
const all = this.garrison(site), wall = door ? Array.from({ length: l.wallPosts.length + 2 }, (_, i) => { const off = (6 + (i >> 1) * 2.6) * (i % 2 ? -1 : 1), flat = door.dir === 'n' || door.dir === 's'; return { x: door.x + (flat ? off : 0), y: door.y + (flat ? 0 : off) }; }) : [...l.wallPosts].sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y)).slice(0, 4 + 2 * levelOf(c, site, 'walls')), guns = all.filter((f) => gunner(f) && !f.officer).sort((a, b) => b.rank - a.rank).slice(0, wall.length), rest = all.filter((f) => !guns.includes(f));
guns.forEach((f, i) => { const q = wall[i] ; place(p.w, f, 0, q.x, q.y, { wall: true, dir: facing }); });
if (door) for (const q of towers(door, levelOf(c, site, 'walls') * WALLS.crew)) place(p.w, { look: 'militia', cls: 'shooter', rank: 1, ref: -3, group: 8, stats: { ...plainStats('', 'shooter', 1), mounted: false } }, 0, q.x, q.y, { wall: true, dir: facing });
const inside = new Set(holdersOf(c, site).flatMap((o) => [o.id, ...o.men.map((q) => q.id)])), own = [...p.company(), ...aid.filter((f) => !inside.has(f.ref))], room = Math.max(0, Math.floor(cap * DEFENCE.ours) - guns.length), ours = Math.min(own.length, Math.max(room - rest.length, Math.ceil(room * 0.6))), r = at(DEFENCE.inside);
p.linesOf(own.splice(0, ours), 0, me.x - Math.cos(facing) * 3, me.y - Math.sin(facing) * 3, facing); line(p.w, rest.splice(0, Math.max(0, room - ours)), 0, r.x, r.y, facing); p.w.orders[8] = newOrder('hold', r.x, r.y, facing);
const host = foes.flatMap((a) => { const k = a.commander === null ? undefined : c.commanders.find((q) => q.id === a.commander); return [...(leads(c, k) ? [{ look: FACTIONS[a.power] .id, cls: k.cls, rank: 3 , ref: -10 - k.id, stats: commanderStats(k), officer: true }] : []), ...p.levy(a.power, a.men)]; }).map((f) => ({ ...f, stats: { ...f.stats, mounted: false } }));
p.hold(own.concat(rest), host.splice(Math.floor(cap * (1 - DEFENCE.ours)))); p.linesOf(host, 1, g.x, g.y, facing + Math.PI); for (const q of [21, 22, 23, 24]) p.w.orders[q] = newOrder('charge', l.core.x, l.core.y, facing + Math.PI);
for (const u of p.w.units) if (u.side === 0 && !u.wall && u !== you(p.w)) p.sp.push(u, 0.6);
p.beginFight(); p.power(a0.power); void st; return true;
}
away(site ) { const l = layoutOf(SITES[site] ); return [...l.gather].sort((a, b) => Math.hypot(b.x - this.gate.x, b.y - this.gate.y) - Math.hypot(a.x - this.gate.x, a.y - this.gate.y))[0] ?? { x: SITES[site] .x, y: SITES[site] .y + SITES[site] .r + 80 }; }
feed(ours , theirs ) {
const p = this.p, w = p.w, live = (s ) => w.units.reduce((n, u) => n + (u.side === s && alive(u) && u.mind !== 'flee' ? 1 : 0), 0), a = Math.min(ours.length, Math.floor(p.cap * DEFENCE.ours) - live(0), 8), b = Math.min(theirs.length, Math.floor(p.cap * (1 - DEFENCE.ours)) - live(1), 8), fresh = [];
if (a > 0) { const q = { ...this.core }; p.sp.push(q, 1); fresh.push(...line(w, ours.splice(0, a), 0, q.x, q.y, this.gate.dir + Math.PI)); }
if (b > 0) fresh.push(...line(w, theirs.splice(0, b), 1, this.gate.x, this.gate.y, this.gate.dir)); return fresh;
}
down(u ) { const c = this.p.c, st = c.sites[this.p.site ] ; if (u.side === 0 && !u.mine && u.ref === -1 && u.kind === 'soldier') st.troops = Math.max(0, st.troops - 1); if (u.side === 1 && u.kind === 'soldier') { const a = c.armies.find((q) => this.armies.includes(q.id) && q.men > 0); if (a) a.men--; } }
end(site , won , fallen ) {
const c = this.p.c, list = c.armies.filter((a) => this.armies.includes(a.id)); this.on = false; this.armies = [];
if (won) { for (const a of list) rout(c, a); this.p.tell(addRenown(c, DEFENCE.renown)); return; }
if (!fallen) return; const left = list.reduce((n, a) => n + a.men, 0); this.p.tell(capture(c, site, this.power)); c.sites[site] .troops = Math.max(3, Math.round(left * DEFENCE.stay)); for (const a of list) { a.men = Math.floor(a.men * (1 - DEFENCE.stay)); }
}
}
