/*! OpLord (c) 2026 littleapp.link */
import { CLASSES, FACTIONS, UPGRADE_GAIN } from '../../data/tables.js';
import { addUnit } from './unit.js';
import { groupOf, newOrder } from './orders.js';
const BIKERS = ['refinery-crew', 'highway-kin'];
export function place(w , f , side , x , y , o = {}) {
const s = f.stats, hp = Math.round(s.hp), group = (f.group ?? groupOf(f.cls)) + (side === 1 ? 20 : 0);
const u = addUnit(w, f.officer ? 'officer' : 'soldier', side, x, y, [...s.arms], { look: f.look, cls: f.cls, rank: f.rank, ref: f.ref, mine: !!f.mine, group, hp: Math.max(1, Math.round(hp * (f.hp ?? 1))), maxHp: hp, damage: s.damage, taken: s.taken, melee: s.melee, aim: s.aim, pace: s.pace, bombs: f.cls === 'sapper' ? 3 : 0, mind: 'idle', ...(f.chief ? { chief: true } : {}), ...o });
if (s.mounted) { const h = { id: w.nextId++, x, y, dir: u.dir, hp: f.bike ? 180 : 120, maxHp: f.bike ? 180 : 120, stamina: 100, rider: u.id, ...(f.bike || (!f.mine && BIKERS.includes(f.look)) ? { kind: 'bike' } : {}) }; w.horses.push(h); u.horse = h.id; }
w.orders[group] ??= newOrder(side === 0 ? 'follow' : 'hold', x, y, u.dir);
return u;
}
export function plainStats(side , cls , rank ) {
const f = FACTIONS.find((q) => q.id === side) ?? { hp: 1, damage: 1, taken: 1, speed: 1, aim: 1, melee: 1 }, c = CLASSES.find((q) => q.id === cls) ?? { hp: 1, melee: 1, aim: 1, speed: 1, mounted: false }, g = UPGRADE_GAIN;
return { hp: 100 * f.hp * c.hp * g.hp ** rank, damage: f.damage * g.damage ** rank, taken: f.taken * g.taken ** rank, melee: f.melee * c.melee, aim: f.aim * c.aim * g.aim ** rank, pace: f.speed * c.speed, arms: armsOf(cls, rank), mounted: c.mounted };
}
export function armsOf(cls , rank ) {
switch (cls) {
case 'shooter': return ['scrap-rifle', 'machete'];
case 'marksman': return ['hunting-rifle', 'machete'];
case 'gunner': return [rank >= 3 ? 'belt-gun' : 'submachine-gun', 'machete'];
case 'spearman': return ['rebar-spear'];
case 'rider': return ['rebar-spear', 'machete'];
case 'lancer': return [rank >= 3 ? 'shock-pike' : 'rebar-spear', 'machete'];
case 'mounted-gunner': return ['submachine-gun', 'machete'];
case 'support': case 'sapper': case 'medic': return ['pipe-pistol', 'machete'];
default: return ['machete'];
}
}
export function line(w , fs , side , x , y , dir , o = {}) {
const across = Math.max(4, Math.ceil(Math.sqrt(fs.length * 3)));
return fs.map((f, i) => { const c = (i % across) - (Math.min(across, fs.length) - 1) / 2, r = Math.floor(i / across); return place(w, f, side, x - Math.sin(dir) * c * 1.8 - Math.cos(dir) * r * 2, y + Math.cos(dir) * c * 1.8 - Math.sin(dir) * r * 2, { dir, ...o }); });
}
