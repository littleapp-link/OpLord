/*! OpLord (c) 2026 littleapp.link */
import { COURT } from '../../config/road.js';
import { COMPANIONS, OFFICER_RANKS, RENOWN } from '../../data/tables.js';
import { SITES, firstOwner, kindOf } from './places.js';
import { NAMES } from '../../data/people.js';
import { chance, int } from '../rng.js';
import { bandLimit, officerStats, power as rating } from './band.js';
import { DAY } from './clock.js';
import { NEW_DUTY } from './govern.js';
import { xpNeeded, FAME, fameMen } from './hero.js';
import { addStanding } from './politics.js';
import { LEGION, YOU } from './types.js';
import { GROWTH, atWar, holds, startCount, transfer } from './wars.js';
import { OFFICER } from '../../config/people.js';
export { OFFICER };
const TRAITS = ['vanguard', 'wall', 'drillmaster', 'steward', 'raider', 'hawkeye', 'greedy', 'proud'];
export const HIRES = [
{ fee: 80, command: 45, valour: 70, wits: 25, trait: 'wall' }, { fee: 100, command: 30, valour: 60, wits: 55, trait: 'hawkeye' }, { fee: 120, command: 35, valour: 30, wits: 75, trait: 'drillmaster' },
{ fee: 90, command: 40, valour: 40, wits: 70, trait: 'raider' }, { fee: 60, command: 35, valour: 35, wits: 80, trait: 'steward' }, { fee: 150, command: 55, valour: 70, wits: 45, trait: 'vanguard' },
];
export const officerOf = (c , id ) => c.officers.find((o) => o.id === id);
export const onWing = (c , companion ) => c.officers.some((o) => o.companion === companion && o.post.k === 'wing');
export const slots = (c ) => RENOWN[c.hero.renownLevel] .officers + Math.max(0, Math.floor((c.hero.renown - OFFICER.moreFrom) / OFFICER.moreEach));
export const squads = (c ) => RENOWN[c.hero.renownLevel] .squads;
export const chiefs = (c ) => c.officers.filter((o) => o.rank > 0).length;
export const leaders = (c ) => c.officers.length - chiefs(c);
export const roomFor = (c ) => leaders(c) < squads(c);
export const officerPay = (o ) => OFFICER_RANKS[o.rank].pay * (o.trait === 'greedy' ? OFFICER.greedy : 1);
export const menLimit = (o ) => Math.min(OFFICER_RANKS[o.rank].men, OFFICER.menBase + Math.floor(o.command / OFFICER.menPer) + o.level) + fameMen(o.fame, FAME.officerMost);
export const menMost = (c , o ) => menLimit(o) + (c.sites.some((s) => s.vassal === o.id && s.owner === YOU) ? 8 : 0);
export const promotable = (c ) => c.band.filter((s) => s.rank === 3 && s.kills >= OFFICER.kills);
const freeWing = (c ) => ({ k: c.officers.filter((o) => o.post.k === 'wing').length < OFFICER.wings ? 'wing' : 'idle' });
function join(c , o ) {
const id = o.id ?? c.nextId++;
const made = { id, name: { ...o.name }, cls: o.cls, from: o.from, companion: o.companion ?? null, variant: o.variant ?? id, level: o.level ?? 1, xp: 0, points: 0, command: o.command, valour: o.valour, wits: o.wits, loyalty: OFFICER.loyalty, trait: o.trait, rank: 0, merits: 0, fame: o.fame ?? OFFICER.fame, men: [], post: freeWing(c), warned: false, auto: false, duty: { build: false, hire: false, train: false, aim: 0, budget: 100, pot: 0, last: [] } };
c.officers.push(made);
return made;
}
export const takeOn = (c , k ) => join(c, { ...(k.fame === undefined ? {} : { fame: k.fame }), name: k.name, cls: k.cls, from: k.power, command: k.command, valour: k.valour, wits: k.wits, trait: k.trait });
export function promote(c , soldierId ) {
const s = promotable(c).find((q) => q.id === soldierId);
if (!s) return { ok: false, why: 'needs' };
if (!roomFor(c)) return { ok: false, why: 'slots' };
const used = new Set(c.officers.map((o) => o.name.en)), free = NAMES.filter((n) => !used.has(n.en)), g = () => int(c, OFFICER.giftsLow, OFFICER.giftsHigh);
const name = free[int(c, 0, free.length - 1)] , command = g(), valour = g(), wits = g();
c.band.splice(c.band.indexOf(s), 1);
return { ok: true, id: join(c, { id: s.id, name, cls: s.cls, from: s.from, command, valour, wits, trait: TRAITS[int(c, 0, 7)] }).id };
}
const caught = (c , id ) => c.commanders.find((k) => k.id === id && k.state === 'caught');
export const offerChance = (c , k ) =>
Math.min(1, Math.max(0, OFFICER.offerBase + k.like / 200 + OFFICER.offerPer * c.hero.renownLevel + (atWar(c, YOU, k.power) && holds(c, k.power) >= OFFICER.strong ? OFFICER.offerWar : 0)));
export const askIn = (c , id ) => { const at = c.flags[`no:${id}`]; return at === undefined || at === 1 ? 0 : Math.max(0, Math.ceil((at + COURT.ask * DAY - c.t) / DAY)); };
export function offerCommander(c , commanderId ) {
const k = caught(c, commanderId);
if (!k) return { ok: false, why: 'none' };
if (c.hero.renownLevel < 4) return { ok: false, why: 'renown' };
if (!roomFor(c)) return { ok: false, why: 'slots' };
if (askIn(c, k.id) > 0) return { ok: false, why: 'refused' };
if (!chance(c, offerChance(c, k))) { c.flags[`no:${k.id}`] = c.t; return { ok: false, why: 'refused' }; }
k.state = 'yours';
return { ok: true, id: join(c, { name: k.name, cls: k.cls, from: k.power, command: k.command, valour: k.valour, wits: k.wits, trait: k.trait, fame: k.fame }).id };
}
export const ransomOf = (k ) => Math.round(OFFICER.ransomLow + (OFFICER.ransomHigh - OFFICER.ransomLow) * Math.min(1, (k.command + k.valour + k.wits) / 300));
const letLoose = (c , k ) => { k.state = 'free'; delete c.flags[`no:${k.id}`]; };
export function ransom(c , commanderId ) {
const k = caught(c, commanderId);
if (!k) return { ok: false, why: 'none' };
letLoose(c, k); c.hero.chits += ransomOf(k);
return { ok: true, chits: ransomOf(k) };
}
export function release(c , commanderId ) {
const k = caught(c, commanderId);
if (!k) return { ok: false, why: 'none' };
letLoose(c, k); k.like = Math.min(100, k.like + 25);
if (k.power !== LEGION) addStanding(c, k.power, OFFICER.letGo);
return { ok: true };
}
export const companionFee = (c , i ) => (c.flags[`favour:${i}`] || c.flags[`met:${i}`] ? 0 : HIRES[i] .fee);
export function hireCompanion(c , i ) {
const at = c.companionsAt[i], k = COMPANIONS[i], g = HIRES[i];
if (at === null || at === undefined || !k || !g) return { ok: false, why: 'none' };
if (!near(c, at)) return { ok: false, why: 'far' };
if (!roomFor(c)) return { ok: false, why: 'slots' };
const fee = companionFee(c, i);
if (c.hero.chits < fee) return { ok: false, why: 'chits' };
c.hero.chits -= fee; c.companionsAt[i] = null; c.flags[`met:${i}`] = 1;
return { ok: true, id: join(c, { ...g, name: k.name, cls: k.cls, from: -1, companion: i, variant: i, fame: 50 }).id };
}
const near = (c , site ) => { const s = SITES[site]; return !!s && Math.hypot(s.x - c.x, s.y - c.y) <= s.r + OFFICER.reach; };
export function assign(c , o , post ) {
if (o.post.k === 'hurt' || o.post.k === 'held') return { ok: false, why: o.post.k };
if (post.k === 'hurt' || post.k === 'held') return { ok: false, why: 'post' };
if (post.k === 'wing' && c.officers.filter((q) => q !== o && q.post.k === 'wing').length >= OFFICER.wings) return { ok: false, why: 'wings' };
if (post.k === 'field' && o.rank < 1) return { ok: false, why: 'rank' };
if (post.k === 'governor' || post.k === 'drill') {
const st = c.sites[post.site], s = SITES[post.site];
if (!st || !s || s.kind === 'settlement' || st.owner !== YOU) return { ok: false, why: 'site' };
if (post.k === 'governor' && st.governor !== null && st.governor !== o.id) return { ok: false, why: 'taken' };
}
const was = o.post; leavePost(c, o);
o.post = { ...post }; o.auto = false; if (post.k === 'field' && was.k !== 'field') setOut(c, o, was);
if (post.k === 'governor') { c.sites[post.site] .governor = o.id; o.duty.pot = 0; o.duty.last = []; if (!o.duty.build && !o.duty.hire && !o.duty.train) o.duty = NEW_DUTY(); }
return { ok: true };
}
export function setOut(c , o , was ) {
const van = was.k === 'escort' ? c.realm.caravans.find((v) => v.id === was.van) : undefined, at = was.k === 'governor' || was.k === 'drill' ? SITES[was.site] : van && !van.sea ? van : c;
c.armies = c.armies.filter((a) => a.officer !== o.id); c.armies.push({ id: c.nextId++, power: YOU, commander: null, men: o.men.length, x: at.x, y: at.y, target: -1, wait: 0, state: 'march', officer: o.id });
}
function leavePost(c , o ) { for (const s of c.sites) if (s.governor === o.id) s.governor = null; }
export function atHand(c , o ) {
const p = o.post, a = c.armies.find((q) => q.officer === o.id) ?? c;
return p.k === 'governor' || p.k === 'drill' ? near(c, p.site) : p.k === 'field' ? Math.hypot(a.x - c.x, a.y - c.y) <= OFFICER.reach : p.k !== 'held';
}
export function giveMen(c , o , soldierIds ) {
const ids = new Set(soldierIds), men = c.band.filter((s) => ids.has(s.id));
if (!men.length || men.length !== ids.size) return { ok: false, why: 'none' };
if (!atHand(c, o)) return { ok: false, why: 'far' };
if (o.men.length + men.length > menMost(c, o)) return { ok: false, why: 'full' };
c.band = c.band.filter((s) => !ids.has(s.id)); o.men.push(...men);
return { ok: true };
}
export function takeMen(c , o , soldierIds ) {
const ids = new Set(soldierIds), men = o.men.filter((s) => ids.has(s.id));
if (!men.length || men.length !== ids.size) return { ok: false, why: 'none' };
if (!atHand(c, o)) return { ok: false, why: 'far' };
if (c.band.length + men.length > bandLimit(c)) return { ok: false, why: 'full' };
o.men = o.men.filter((s) => !ids.has(s.id)); c.band.push(...men);
return { ok: true };
}
export function swapWith(c , o , give , take ) {
if (!atHand(c, o)) return { ok: false, why: 'far' }; const a = c.band.find((s) => s.id === give), b = o.men.find((s) => s.id === take); if (!a || !b) return { ok: false, why: 'none' };
c.band[c.band.indexOf(a)] = b; o.men[o.men.indexOf(b)] = a; return { ok: true };
}
const fit = (c , o ) => { const r = OFFICER_RANKS[o.rank + 1]; return !!r && o.level >= r.level && o.merits >= r.merits && c.hero.renownLevel >= RENOWN.findIndex((q) => q.name.en === r.renown); };
export function canRaise(c , o ) {
const r = OFFICER_RANKS[o.rank + 1];
if (!r) return { ok: false, why: 'top' };
if (o.level < r.level) return { ok: false, why: 'level' };
if (o.merits < r.merits) return { ok: false, why: 'merits' };
if (!fit(c, o)) return { ok: false, why: 'renown' };
if (o.rank === 0 && chiefs(c) >= slots(c)) return { ok: false, why: 'chiefs' };
return c.hero.chits < r.fee ? { ok: false, why: 'chits' } : { ok: true, fee: r.fee };
}
export function raise(c , o ) {
const d = canRaise(c, o);
if (!d.ok) return d;
const mine = rating(officerStats(c, o)), passed = c.officers.filter((q) => q !== o && q.rank === o.rank && fit(c, q) && rating(officerStats(c, q)) > mine);
c.hero.chits -= d.fee; o.rank = (o.rank + 1) ;
const evs = addLoyalty(c, o, OFFICER.promoted);
for (const q of passed) evs.push(...addLoyalty(c, q, OFFICER.passed));
return { ok: true, evs };
}
export function place(_c , o , g ) {
if (o.points < 1) return { ok: false, why: 'points' };
if (o[g] >= 100) return { ok: false, why: 'top' };
o.points--; o[g]++;
return { ok: true };
}
export function gift(c , o ) {
const day = Math.floor(c.t / DAY) + 1;
if (o.post.k === 'held') return { ok: false, why: 'held' };
if (c.flags[`gift:${o.id}`] === day) return { ok: false, why: 'today' };
if (c.hero.chits < OFFICER.presentPrice) return { ok: false, why: 'chits' };
c.hero.chits -= OFFICER.presentPrice; c.flags[`gift:${o.id}`] = day;
return { ok: true, evs: addLoyalty(c, o, OFFICER.present) };
}
export function addMerit(_c , o , n ) { o.merits += n; o.fame += n * OFFICER.fameMerit; }
export function shame(o ) { o.fame = Math.max(0, o.fame - Math.max(OFFICER.fameLeast, Math.round(o.fame * OFFICER.fameLoss))); }
export function officerXp(_c , o , n ) {
const evs = [];
o.xp += Math.max(0, Math.round(n));
while (o.xp >= xpNeeded(o.level)) { o.xp -= xpNeeded(o.level); o.level++; o.points += OFFICER.points; evs.push({ k: 'officer', id: o.id, what: 'level' }); }
return evs;
}
export function addLoyalty(c , o , n ) {
const low = o.companion !== null ? OFFICER.companionLow : 0;
o.loyalty = Math.min(100, Math.max(low, o.loyalty + n * (o.trait === 'proud' ? 2 : 1)));
if (o.loyalty >= OFFICER.warn) { o.warned = false; return []; }
if (!o.warned) { o.warned = true; return [{ k: 'officer', id: o.id, what: 'warned' }]; }
return n <= 0 && o.loyalty < OFFICER.leave && o.post.k !== 'held' ? walkOut(c, o) : [];
}
function drop(c , o ) {
leavePost(c, o); for (const s of c.sites) if (s.vassal === o.id) s.vassal = null;
c.officers.splice(c.officers.indexOf(o), 1);
delete c.flags[`gift:${o.id}`];
c.armies = c.armies.filter((a) => a.officer !== o.id);
const k = c.commanders.find((q) => q.state === 'yours' && q.name.en === o.name.en && q.power === o.from);
if (k) { k.state = 'free'; k.like = -40; }
}
function walkOut(c , o ) {
const evs = [{ k: 'officer', id: o.id, what: 'left' }], site = o.post.k === 'governor' ? o.post.site : null;
c.band.push(...[...o.men].sort((a, b) => b.rank - a.rank).slice(0, Math.ceil(o.men.length / 2)));
drop(c, o);
if (site === null || c.sites[site]?.owner !== YOU) return evs;
const old = firstOwner(site), st = c.sites[site] ;
if (old < 18 && !c.gone[old] && !c.sworn[old] && holds(c, old) < startCount(old) + GROWTH) {
c.band.push(...st.left); st.left = [];
transfer(c, site, old); st.troops = Math.max(3, Math.round(kindOf(site).garrison * 0.4));
evs.push({ k: 'retaken', site, by: old });
}
return evs;
}
export function dismissOfficer(c , o ) {
if (!c.officers.includes(o)) return { ok: false, why: 'none' };
if (o.post.k === 'held') return { ok: false, why: 'held' };
c.band.push(...o.men); o.men = [];
drop(c, o);
if (o.companion !== null) c.companionsAt[o.companion] = SITES.filter((s) => s.kind !== 'outpost').sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0] .id;
return { ok: true };
}
export function knockOut(c , o ) { if (o.post.k !== 'held') { leavePost(c, o); o.post = { k: 'hurt', until: c.t + OFFICER.hurtDays * DAY }; } }
export function healOfficers(c ) {
return c.officers.flatMap((o) => {
const p = o.post, back = p.k === 'hurt' ? p.until <= c.t : p.k === 'held' && (c.gone[p.by] || c.sworn[p.by] || c.sites[p.site]?.owner === YOU);
if (!back) return [];
o.post = freeWing(c); return [{ k: 'officer', id: o.id, what: 'healed' }];
});
}
export const buyBackPrice = (o ) => OFFICER.buyBack * (1 + o.rank) + 10 * o.level;
export function buyBack(c , o ) {
if (o.post.k !== 'held') return { ok: false, why: 'none' };
if (o.post.by === LEGION) return { ok: false, why: 'legion' };
if (c.hero.chits < buyBackPrice(o)) return { ok: false, why: 'chits' };
c.hero.chits -= buyBackPrice(o); o.post = freeWing(c);
return { ok: true };
}
