/*! OpLord (c) 2026 littleapp.link */
import { fameMen } from './hero.js';
import { CLASSES, FACTIONS, UPGRADES } from '../../data/tables.js';
import { SITES } from './places.js';
import { plainStats } from '../fight/muster.js';
import { chance } from '../rng.js';
import { DAY } from './clock.js';
import { addLoyalty, healOfficers, officerPay, onWing } from './officers.js';
import { jailDawn } from './jail.js';
import { BUILD, levelOf } from './build.js';
import { hostile } from './politics.js';
import { YOU } from './types.js';
import { BAND } from '../../config/people.js';
export { BAND };
export const today = (c ) => Math.floor(c.t / DAY);
const classOf = (id ) => CLASSES.find((k) => k.id === id);
const mountedClass = (id ) => classOf(id)?.mounted ?? false;
const sideOf = (from ) => (from < 0 ? 'militia' : FACTIONS[from]?.id ?? 'militia');
export function bandLimit(c ) {
const k = c.hero.skill.command, low = Math.min(k, BAND.commandTurn);
return BAND.base + low * BAND.commandLow + (k - low) * BAND.commandHigh + fameMen(c.hero.renown);
}
export const everyone = (c ) => [...c.band, ...c.officers.flatMap((o) => o.men)];
export const findSoldier = (c , id ) => everyone(c).find((s) => s.id === id) ?? c.sites.flatMap((q) => q.left).find((s) => s.id === id);
export const newSoldier = (c , from , cls , rank ) => ({ id: c.nextId++, from, cls, rank, xp: 0, kills: 0, hp: 1, mount: mountedClass(cls) });
const sold = (c , site , id ) => { const f = c.flags[`hire:${site}:${id}`] ?? 0; return Math.floor(f / 1000) === today(c) ? f % 1000 : 0; };
export function hireOptions(c , site ) {
const s = SITES[site], st = c.sites[site];
if (!s || !st) return [];
const mine = st.owner === YOU, standing = mine ? 100 : c.standing[st.owner] ?? 0, bad = !mine && hostile(c, st.owner);
const out = (id , cls , rank , from , price , stock , need ) => {
const why = bad ? 'hostile' : standing < need ? 'standing' : stock < 1 ? 'stock' : c.band.length >= bandLimit(c) ? 'full' : c.hero.chits < price ? 'chits' : undefined;
return { id, cls, rank, from, price, stock, ...(why ? { why } : {}) };
};
if (s.kind === 'settlement') return [out('militia', 'rookie', c.flags[`vil:${site}:school`] ? 1 : 0, -1, BAND.militia, Math.floor(st.militia), -100)];
const from = mine ? s.owner : st.owner, f = FACTIONS[from], a = BAND.daily[s.kind] ;
if (s.kind === 'outpost' && (!mine || !f || f.cost === null)) return mine ? [out('militia', 'rookie', 0, -1, BAND.militia * 2, Math.max(0, a.soldier - sold(c, site, 'militia')), -100)] : [];
if (!f || f.cost === null || !f.signature) return [];
const left = (id ) => Math.max(0, a[id] - sold(c, site, id));
const list = [out('soldier', 'rookie', 0, from, Math.round(BAND.soldier * f.cost), left('soldier'), 0)];
if (a.rider) list.push(out('rider', 'rider', 1, from, Math.round(BAND.rider * f.cost), left('rider'), BAND.riderStanding));
if (a.guard) list.push(out('guard', f.signature, 2, from, Math.round(BAND.guard * f.cost), left('guard'), BAND.guardStanding));
return list;
}
export function hire(c , site , id , n = 1) {
const o = hireOptions(c, site).find((q) => q.id === id);
if (!o || !Number.isInteger(n) || n < 1) return { ok: false, why: 'none' };
if (o.why) return { ok: false, why: o.why };
if (n > o.stock) return { ok: false, why: 'stock' };
if (c.band.length + n > bandLimit(c)) return { ok: false, why: 'full' };
const cost = o.price * n;
if (c.hero.chits < cost) return { ok: false, why: 'chits' };
c.hero.chits -= cost;
if (o.id === 'militia') c.sites[site] .militia -= n; else c.flags[`hire:${site}:${o.id}`] = today(c) * 1000 + sold(c, site, o.id) + n;
const men = Array.from({ length: n }, () => newSoldier(c, o.from, o.cls, o.rank));
c.band.push(...men);
return { ok: true, ids: men.map((s) => s.id), cost };
}
export function dismiss(c , soldierId ) {
const i = c.band.findIndex((s) => s.id === soldierId);
if (i < 0) return { ok: false, why: 'none' };
c.band.splice(i, 1);
return { ok: true };
}
export function nextClasses(s ) {
if (s.rank >= 3) return [];
const next = CLASSES.filter((k) => k.from === s.cls).map((k) => k.id );
return next.length ? next : [s.cls];
}
const stepOf = (rank ) => UPGRADES[rank];
export const upgradeXp = (s ) => stepOf(s.rank)?.xp ?? 0;
export const upgradeCost = (_c , s , cls ) => (stepOf(s.rank)?.fee ?? 0) + (mountedClass(cls) && !mountedClass(s.cls) ? BAND.toRider : 0);
export const canUpgrade = (c , s ) => s.rank < 3 && s.xp >= upgradeXp(s) && c.hero.chits >= Math.min(...nextClasses(s).map((k) => upgradeCost(c, s, k)));
export function upgrade(c , soldierId , cls ) {
const s = findSoldier(c, soldierId);
return s ? raiseTo(c, s, cls) : { ok: false, why: 'none' };
}
export function raiseTo(c , s , cls ) {
if (s.rank >= 3) return { ok: false, why: 'top' };
if (!nextClasses(s).includes(cls)) return { ok: false, why: 'class' };
if (s.xp < upgradeXp(s)) return { ok: false, why: 'xp' };
const cost = upgradeCost(c, s, cls);
if (c.hero.chits < cost) return { ok: false, why: 'chits' };
c.hero.chits -= cost;
s.xp -= upgradeXp(s);
if (mountedClass(cls) && !mountedClass(s.cls)) s.mount = true;
s.cls = cls; s.rank = (s.rank + 1) ;
return { ok: true, cost };
}
export function upgradeAll(c , cls ) {
let n = 0, cost = 0;
const ready = everyone(c).filter((s) => s.rank < 3 && s.xp >= upgradeXp(s) && nextClasses(s).includes(cls)).sort((a, b) => b.xp - a.xp || a.id - b.id);
if (!ready.length) return { ok: false, why: 'none' };
for (const s of ready) { const d = upgrade(c, s.id, cls); if (d.ok) { n++; cost += d.cost; } }
return n ? { ok: true, n, cost } : { ok: false, why: 'chits' };
}
const BRANCH = { shieldman: [0], spearman: [1], fighter: [0, 1], shooter: [2], marksman: [2], gunner: [2], rider: [3], lancer: [3], 'mounted-gunner': [3], support: [4], sapper: [4], medic: [4] };
export function dealUpgrades(c , men = everyone(c), chits = c.hero.chits, whole = everyone(c)) {
const have = [0, 0, 0, 0, 0], all = c.mix.reduce((a, b) => a + b, 0) || 1, twin = {}; for (const m of whole) { const b = BRANCH[m.cls]; if (b) for (const i of b) have[i] += 1 / b.length; twin[m.cls] = (twin[m.cls] ?? 0) + 1; }
const short = (i ) => (c.mix[i] / all) * whole.length - have[i] , out = [];
for (const m of men.filter((q) => q.rank < 3 && q.xp >= upgradeXp(q)).sort((a, b) => b.xp - a.xp || a.id - b.id)) {
const want = (k ) => { const b = BRANCH[k] ?? []; return b.reduce((n, i) => n + (b.length > 1 ? Math.max(0, short(i)) : short(i)), 0); };
const cls = [...nextClasses(m)].sort((a, b) => want(b) - want(a) || (twin[a] ?? 0) - (twin[b] ?? 0))[0] , cost = upgradeCost(c, m, cls); if (cost > chits) continue;
chits -= cost; out.push({ id: m.id, cls, cost }); const was = BRANCH[m.cls] ?? [], now = BRANCH[cls] ?? []; for (const i of was) have[i] -= 1 / was.length; for (const i of now) have[i] += 1 / now.length; twin[cls] = (twin[cls] ?? 0) + 1;
}
return out;
}
export function eliteName(s ) {
const f = FACTIONS[s.from];
return s.rank === 3 && f && f.signature === s.cls ? f.eliteName : null;
}
function base(from , cls , rank ) {
const s = plainStats(sideOf(from), cls, rank);
return eliteName({ from, cls, rank }) ? { ...s, hp: s.hp * BAND.signature, damage: s.damage * BAND.signature } : s;
}
export function statsOf(c , s ) {
const b = base(s.from, s.cls, s.rank), o = c.officers.find((q) => q.men.includes(s));
return { ...b, aim: b.aim * (onWing(c, 1) ? BAND.wren : 1) * (o?.trait === 'hawkeye' ? BAND.hawkeye : 1), mounted: b.mounted && s.mount };
}
const named = (from , cls , valour ) => {
const b = base(from, cls, 3), v = 1 + valour * BAND.valour;
return { ...b, hp: b.hp * v, damage: b.damage * v };
};
export function officerStats(c , o ) { const s = named(o.from, o.cls, o.valour); return { ...s, aim: s.aim * (onWing(c, 1) ? BAND.wren : 1) }; }
export const commanderStats = (k ) => named(k.power, k.cls, k.valour);
export const power = (s ) => 100 * Math.sqrt((s.hp / 100 / s.taken) * s.damage * (s.melee + s.aim) / 2);
export function gainXp(c , s , xp ) {
const o = c.officers.find((q) => q.men.includes(s));
s.xp += Math.round(xp * (o ? (1 + o.wits * BAND.wits) * (o.trait === 'drillmaster' ? BAND.drillmaster : 1) : 1));
}
const wageOf = (s ) => BAND.wage + s.rank + (mountedClass(s.cls) ? BAND.mountedWage : 0);
const settled = (o ) => o.post.k === 'governor' && o.duty.last.length > 0;
export const guards = (c ) => [...c.sites.flatMap((q) => q.left), ...c.officers.filter(settled).flatMap((o) => o.men)];
const marching = (c ) => [...c.band, ...c.officers.filter((o) => !settled(o)).flatMap((o) => o.men)];
export const guardPay = (c ) => Math.round((guards(c).reduce((n, s) => n + wageOf(s), 0) / 2) * discount(c));
const discount = (c ) => (onWing(c, 4) ? BAND.ledger : 1);
export function wages(c ) {
const men = marching(c).reduce((n, s) => n + wageOf(s), 0), left = guards(c).reduce((n, s) => n + wageOf(s), 0);
return Math.round((men + left / 2 + c.officers.reduce((n, o) => n + officerPay(o), 0)) * discount(c));
}
export function dawn(c ) {
const evs = [...healOfficers(c), ...jailDawn(c)], due = wages(c), h = c.hero, before = h.chits, paid = new Set ();
let left = 0;
if (before >= due) { h.chits -= due; for (const o of c.officers) paid.add(o.id); }
else {
const cut = discount(c), away = new Set ();
let purse = before / cut, broke = false;
const pay = (n ) => { if (broke || n > purse) { broke = true; return false; } purse -= n; return true; };
for (const o of c.officers) if (pay(officerPay(o))) paid.add(o.id);
const men = [...marching(c).map((s) => ({ s, w: wageOf(s) })), ...guards(c).map((s) => ({ s, w: wageOf(s) / 2 }))];
men.sort((a, b) => b.s.rank - a.s.rank || b.s.xp - a.s.xp || a.s.id - b.s.id);
for (const m of men.filter((q) => !pay(q.w)).reverse()) if (chance(c, BAND.leave)) away.add(m.s.id);
h.chits = Math.min(before, Math.floor(purse * cut));
const stay = (s ) => !away.has(s.id);
c.band = c.band.filter(stay);
for (const o of c.officers) o.men = o.men.filter(stay);
for (const q of c.sites) if (q.left.length) q.left = q.left.filter(stay);
left = away.size;
}
const spent = before - h.chits;
for (const s of everyone(c)) if (!s.mount && mountedClass(s.cls) && h.chits >= BAND.mount) { h.chits -= BAND.mount; s.mount = true; }
for (const o of [...c.officers]) {
if (o.post.k === 'drill' && c.sites[o.post.site]?.owner === YOU) for (const s of o.men) gainXp(c, s, Math.round(BAND.drillXp * (1 + levelOf(c, o.post.site, 'barracks') * BUILD.drill)));
if (!paid.has(o.id)) evs.push(...addLoyalty(c, o, BAND.unpaid));
else evs.push(...addLoyalty(c, o, o.loyalty < BAND.paidCap ? BAND.paid : 0));
}
return { wages: spent, left, evs };
}
