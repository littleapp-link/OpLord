/*! OpLord (c) 2026 littleapp.link */
import { marketDawn } from './market.js';
import { MORALE, cheer, mealtime } from './food.js';
import { captivesDawn } from './broker.js';
import { FEAR, fearDawn, leagued } from './fear.js';
import { errandDawn } from './errand.js';
import { progress } from './jobs.js';
import { refuge, round, shelter } from './patrol.js';
import { endings } from './endings.js';
import { bleed, healed, leads, sore } from './rout.js';
import { mend } from './rest.js';
import { FACTIONS } from '../../data/tables.js';
import { chance, int, rand, range } from '../rng.js';
import { dawn as payday, statsOf, power as powerOf, gainXp } from './band.js';
import { titleUp } from './hero.js';
import { addLoyalty, addMerit, shame, officerXp } from './officers.js';
import { aimFor, CAPTURABLE, SITES, WORLD, closestSite, far, firstOwner, kindOf, marchTo } from './places.js';
import { addServiceMerit, addStanding, checkWon, cool, servicePay } from './politics.js';
import { dawn as rents } from './sites.js';
import { baseDawn } from './base.js';
import { motionDawn } from './motion.js';
import { plunder } from './village.js';
import { dry, isleAt } from '../world/sea.js';
import { fuelBikes } from './trade.js';
import { prisonOf } from './jail.js';
import { garrisonCap, law, wallFactor, worksDone } from './build.js';
import { campTick } from './camp.js';
import { caravanTick } from './caravan.js';
import { household } from './life.js';
import { council, tire } from './diplomacy.js';
import { LEAD, careful, fallsBack, refill, spent, think } from './lead.js';
import { govern } from './govern.js';
import { POWERS, atWar, capture, garrisonOf, holdersOf, liege, live, mayTake, mayWant, neighbours, retakeIn, seatOf, setWar } from './wars.js';
import { LEGION, RAIDERS, YOU } from './types.js';
import { DAY, SEASON, WAR, SIZES } from '../../config/world.js';
export { DAY, SEASON, WAR, SIZES };
export const hourOf = (c ) => (8 + (c.t / DAY) * 24) % 24;
export const dayOf = (c ) => Math.floor(c.t / DAY + 8 / 24) + 1;
export const seasonOf = (c ) => Math.floor(c.t / (DAY * SEASON)) + 1;
export const isNight = (c ) => { const h = hourOf(c); return h >= 20 || h < 6; };
export const isStorm = (c ) => c.storm !== null && c.t >= c.storm.from && c.t < c.storm.until;
function weather(c ) {
if (!c.storm || c.t >= c.storm.until) {
const s = c.event?.card === 'season-of-storms' ? 0.5 : 1, from = c.t + Math.round(range(c, WAR.storm[0] * DAY, WAR.storm[1] * DAY) * s);
c.storm = { from, until: from + WAR.stormLen };
}
const swift = c.officers.some((o) => o.companion === 5 && o.post.k === 'wing'), warn = WAR.warn + (swift ? 60 : 0);
return c.storm.from - c.t === warn ? [{ k: 'storm', inSecs: warn }] : [];
}
const BOOSTED = ['drought', 'fuel-shortage', 'broken-rail', 'legion-offensive', 'great-alliance'];
const P = (id ) => FACTIONS.findIndex((f) => f.id === id);
export const boostOf = (c , power ) => (c.event && BOOSTED.includes(c.event.card) && c.event.powers.includes(power) ? WAR.boost : 1);
export function dealCard(c , card ) {
const free = (p ) => p >= 0 && p < 18 && !c.gone[p] && !c.sworn[p], all = (l , n = l.length) => (l.length >= n && l.every(free) ? l : null);
const next = (p ) => neighbours(c, p).filter((q) => free(q) && q !== LEGION);
switch (card) {
case 'drought': return all([P('dam-wardens'), ...next(P('dam-wardens')).slice(0, 2)], 3);
case 'fuel-shortage': return all([P('refinery-crew'), P('highway-kin')]);
case 'broken-rail': return all([P('rail-union'), P('scrap-kings')]);
case 'legion-offensive': return all([LEGION, ...next(LEGION).slice(0, 2)], 3);
case 'great-alliance': return all([LEGION, ...next(LEGION).slice(0, 3)], 4);
case 'harvest': return all([P('green-dome'), P('canal-folk')]);
case 'water-pact': case 'lost-convoy': {
const pairs = [];
for (const a of POWERS) if (free(a) && a !== LEGION) for (const b of next(a)) if ((a < b || !next(b).includes(a)) && (card === 'lost-convoy' || atWar(c, a, b))) pairs.push([a, b]);
return pairs.length ? pairs[int(c, 0, pairs.length - 1)] : null;
}
case 'raider-king': { const towns = SITES.filter((s) => s.kind === 'town' && c.sites[s.id] .owner < 18); return towns.length ? [c.sites[towns[int(c, 0, towns.length - 1)] .id] .owner] : null; }
case 'season-of-storms': return [];
}
}
export const CARDS = ['drought', 'fuel-shortage', 'broken-rail', 'water-pact', 'legion-offensive', 'great-alliance', 'raider-king', 'harvest', 'season-of-storms', 'lost-convoy'];
function endCard(c ) {
const evs = [];
for (const key of Object.keys(c.flags)) if (key.startsWith('card:')) {
const [, a, b] = key.split(':').map(Number) , on = c.flags[key] === 1;
delete c.flags[key];
if (atWar(c, a, b) !== on || c.gone[a] || c.gone[b] || c.sworn[a] || c.sworn[b]) continue;
setWar(c, a, b, !on); evs.push({ k: on ? 'peace' : 'war', a, b });
}
c.armies = c.armies.filter((a) => a.power !== RAIDERS); delete c.flags['convoyX']; delete c.flags['convoyY'];
c.event = null; return evs;
}
export function drawCard(c ) {
const evs = endCard(c); c.season = seasonOf(c);
if (!chance(c, 0.75)) return evs;
const deck = [...CARDS];
let card = 'season-of-storms', powers = null;
while (!powers) { card = deck.splice(int(c, 0, deck.length - 1), 1)[0] ; powers = dealCard(c, card); }
c.event = { card, powers, until: c.season * SEASON * DAY }; evs.push({ k: 'card', card, powers });
const flip = (a , b , on ) => { if (atWar(c, a, b) === on) return; setWar(c, a, b, on); if (atWar(c, a, b) === on) { c.flags[`card:${a}:${b}`] = on ? 1 : 2; evs.push({ k: on ? 'war' : 'peace', a, b }); } };
const [a, ...others] = powers;
if (BOOSTED.includes(card)) {
for (const b of others) flip(a , b, true);
if (card === 'great-alliance') for (const x of others) for (const y of others) if (x < y) flip(x, y, false);
for (const m of c.armies) if (powers.includes(m.power) && m.officer === null) m.men = Math.round(m.men * WAR.boost);
} else if (card === 'water-pact') flip(a , others[0] , false);
else if (card === 'raider-king') {
const towns = SITES.filter((s) => s.kind === 'town' && c.sites[s.id] .owner === a), t = towns[int(c, 0, towns.length - 1)] , at = openGround(c, t.x, t.y, t.r + 90, t.r + 260);
c.armies.push({ id: c.nextId++, power: RAIDERS, commander: null, men: WAR.king, ...at, target: t.id, wait: 0, state: 'rest', officer: null });
} else if (card === 'lost-convoy') {
const A = SITES[seatOf(a )] , B = SITES[seatOf(others[0] )] , at = openGround(c, (A.x + B.x) / 2, (A.y + B.y) / 2, 0, 250);
c.flags['convoyX'] = Math.round(at.x); c.flags['convoyY'] = Math.round(at.y);
} else if (card === 'season-of-storms' && c.storm && c.storm.from > c.t + WAR.warn) { const wait = Math.max(WAR.warn + 61, Math.round((c.storm.from - c.t) / 2)); c.storm = { from: c.t + wait, until: c.t + wait + WAR.stormLen }; }
return evs;
}
function openGround(c , x , y , from , to ) {
let best = { x, y }, gap = -Infinity;
for (let i = 0; i < 40; i++) {
const a = range(c, 0, Math.PI * 2), d = range(c, from, to), p = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
if (!dry(p.x, p.y, 60)) continue;
const s = closestSite(p.x, p.y) , free = far(p.x, p.y, s.x, s.y) - s.r;
if (free > gap) { gap = free; best = p; }
if (free > 80) return p;
}
return best;
}
export const quality = (power ) => { const f = FACTIONS[power]; return f ? Math.pow((f.hp / f.taken) * f.damage * (f.melee + f.aim) / 2, WAR.keen / 2) : 1; };
const yours = (c , men ) => men.reduce((n, s) => n + Math.pow(powerOf(statsOf(c, s)) / 100, WAR.keen), 0) / Math.max(1, men.length);
const officerOf = (c , a ) => (a.officer === null ? null : c.officers.find((o) => o.id === a.officer) ?? null);
export function edge(c , a ) {
const o = officerOf(c, a); if (o) return (o.men.length ? yours(c, o.men) : 1) * (1 + o.valour / 400);
const k = a.commander === null ? undefined : c.commanders[a.commander];
return quality(a.power) * (1 + (leads(c, k) ? k.valour : 0) / 400);
}
function guardEdge(c , site ) {
const s = c.sites[site] , base = quality(s.owner), men = [...s.left, ...holdersOf(c, site).flatMap((o) => o.men)], n = s.troops + men.length;
return n && men.length ? (base * s.troops + yours(c, men) * men.length) / n : base;
}
export const fells = (c , n , e , f , of ) => { const x = (n * WAR.kill * e) / f * range(c, 0.4, 1.6), whole = Math.floor(x); return Math.min(of, whole + (chance(c, x - whole) ? 1 : 0)); };
export function clashOnce(r , a , ea , b , eb ) {
while (a > WAR.tired && b > WAR.tired) { const da = fells(r, b, eb, ea, a), db = fells(r, a, ea, eb, b); a -= da; b -= db; }
return a <= WAR.tired ? (b <= WAR.tired ? -1 : 1) : 0;
}
export function hurt(c , a , n ) {
const o = officerOf(c, a); a.men -= n;
if (o) for (let i = 0; i < n && o.men.length; i++) o.men.splice(int(c, 0, o.men.length - 1), 1);
}
function hurtSite(c , site , n ) {
const s = c.sites[site] , ours = holdersOf(c, site);
for (let i = 0; i < n; i++) { if (s.troops > 0) s.troops--; else if (s.left.length) s.left.splice(int(c, 0, s.left.length - 1), 1); else { const g = ours.find((o) => o.men.length); if (g) g.men.splice(int(c, 0, g.men.length - 1), 1); } }
}
const mayFight = (c , a ) => { const o = officerOf(c, a); return !(o && fallsBack(c, o)) && ready(c, a); };
const ready = (c , a ) => a.state !== 'gone' && a.men > 0 && !live(c, a.x, a.y);
const home = (c , a ) => closestSite(a.x, a.y, (s) => s.kind !== 'settlement' && c.sites[s.id] .owner === a.power)?.id ?? -1;
const full = (c , power ) => Math.round(WAR.full * boostOf(c, power));
export function chooseTarget(c , a ) {
let best = null, low = Infinity; const e = edge(c, a);
for (const id of CAPTURABLE) {
const s = c.sites[id] , S = SITES[id] ; if (S.kind === 'citadel' || !atWar(c, a.power, s.owner)) continue;
const d = far(a.x, a.y, S.x, S.y); if (d > WAR.reach || !mayWant(c, id, a.power)) continue;
if (firstOwner(id) === a.power && s.retake > 0) continue;
const odds = (garrisonOf(c, id) * WAR.wall[S.kind] * wallFactor(c, id) * guardEdge(c, id)) / (a.men * e), score = d / 700 + odds * 1.6 + rand(c) * 1.2 - (firstOwner(id) === a.power ? 0.4 : 0) - (boostOf(c, a.power) > 1 && boostOf(c, s.owner) > 1 ? 1 : 0) - (s.owner === YOU && leagued(c, a.power) ? FEAR.pull : 0);
if (odds < WAR.dare && score < low) { low = score; best = id; }
}
return best;
}
const send = (a , site ) => { a.target = site; a.state = 'march'; };
function goHome(c , a ) { const h = home(c, a); if (h >= 0) send(a, h); else { a.state = 'rest'; a.wait = 30; } }
function musterOfficers(c ) {
if (!c.officers.length && !c.armies.some((a) => a.power === YOU)) return;
c.armies = c.armies.filter((a) => a.power !== YOU || c.officers.some((o) => o.id === a.officer && o.post.k === 'field'));
for (const o of c.officers) {
if (o.post.k !== 'field') continue;
let a = c.armies.find((m) => m.officer === o.id);
if (!a) {
a = { id: c.nextId++, power: YOU, commander: null, men: o.men.length, x: c.x, y: c.y, target: o.post.site ?? -1, wait: 0, state: 'march', officer: o.id };
c.armies.push(a);
}
a.men = o.men.length;
if (o.post.site !== null || o.post.order === 'join') { o.post.x = a.x; o.post.y = a.y; }
}
}
const held = (c , by , at ) => { const site = prisonOf(c, by, at.x, at.y); return site === null ? { k: 'hurt', until: c.t + 2 * DAY } : { k: 'held', by, site }; };
export const taught = (c , o , his , theirs ) => { for (const m of o.men) gainXp(c, m, theirs); return officerXp(c, o, his); };
export function beaten(c , o , by ) {
o.men = []; shame(o); o.post = by < 18 && o.companion === null && chance(c, 0.33) ? held(c, by, c.armies.find((a) => a.officer === o.id) ?? c) : { k: 'hurt', until: c.t + 2 * DAY };
return [{ k: 'officer', id: o.id, what: 'beaten' }, ...addLoyalty(c, o, -5)];
}
function moveOfficer(c , a , o ) {
if (o.post.k !== 'field') return;
const p = o.post, direct = (x , y , stop ) => { const go = Math.min(WAR.pace * 1.25, far(a.x, a.y, x, y) - stop); if (go > 0) { const q = aimFor(a.x, a.y, x, y, go), d = far(a.x, a.y, q.x, q.y), k = d > 0 ? Math.min(1, go / d) : 0; if (d > go * 1.5 && Math.abs(q.x - a.x) > WORLD.w / 2) { a.x = q.x; a.y = q.y; } else { a.x += (q.x - a.x) * k; a.y += (q.y - a.y) * k; } a.state = 'march'; } else a.state = 'rest'; };
if (p.order === 'attack' && p.site !== null && !atWar(c, YOU, c.sites[p.site] .owner) && c.sites[p.site] .owner !== YOU && c.sites[p.site] .owner !== RAIDERS) { p.order = 'join'; p.site = null; }
if (p.order === 'siege' && c.realm.camp?.site !== p.site) { p.order = 'join'; p.site = null; }
{
const back = fallsBack(c, o), s = back ? refuge(c, a, Infinity, true) : o.auto ? shelter(c, a) : null;
if (back && s === null) { direct(c.x, c.y, 30); return; }
if (s !== null) { const S = SITES[s] , d = far(a.x, a.y, S.x, S.y); if (d > 0.01) { Object.assign(a, marchTo(a.x, a.y, s, Math.min(WAR.pace * 1.25, d))); a.state = 'march'; } else { a.state = 'rest'; if (back) delete c.flags[`fall:${o.id}`]; } a.target = s; return; }
}
if (p.order === 'join') { direct(c.x, c.y, 30); return; }
if (p.site === null) {
if (p.order !== 'patrol') { direct(p.x, p.y, 0); return; }
const r = round(c, a, o); if (r.k === 'stay') a.state = 'rest'; else if (r.k === 'at') direct(r.x, r.y, r.stop); else { const S = SITES[r.site] , d = far(a.x, a.y, S.x, S.y) - r.stop; if (d > 0) { Object.assign(a, marchTo(a.x, a.y, r.site, Math.min(WAR.pace * 1.25, d))); a.state = 'march'; } else a.state = 'rest'; }
return;
}
const s = SITES[p.site] , foe = atWar(c, YOU, c.sites[p.site] .owner), stop = p.order === 'patrol' ? s.r + 80 : p.order === 'siege' ? s.r + 75 : foe ? s.r + 60 : 0, d = far(a.x, a.y, s.x, s.y);
a.target = p.site;
const host = p.order === 'defend' && !foe ? c.armies.filter((q) => q.power !== YOU && q.men > 0 && q.target === p.site && q.state === 'siege' && atWar(c, YOU, q.power)).reduce((n, q) => n + q.men * edge(c, q), 0) : 0;
const foeArmy = a.men * edge(c, a) < host * WAR.sally ? undefined : p.order === 'defend' && !foe ? c.armies.find((q) => q.power !== YOU && q.men > 0 && q.target === p.site && q.state === 'siege' && atWar(c, YOU, q.power)) : undefined;
if (foeArmy && far(a.x, a.y, foeArmy.x, foeArmy.y) < 400) { direct(foeArmy.x, foeArmy.y, 30); return; }
if (d <= stop + 0.01) {
if (foe && p.order === 'attack') a.state = 'siege';
else if (p.order === 'patrol') { const w = 0.03, dx = a.x - s.x, dy = a.y - s.y; a.x = s.x + dx * Math.cos(w) - dy * Math.sin(w); a.y = s.y + dx * Math.sin(w) + dy * Math.cos(w); a.state = 'march'; }
else a.state = 'rest';
return;
}
Object.assign(a, marchTo(a.x, a.y, p.site, Math.min(WAR.pace * 1.25, d - stop))); a.state = 'march';
}
function moveArmies(c , busy ) {
const evs = [];
for (const a of c.armies) {
if (a.state === 'gone') {
if (a.power === YOU) continue;
if (--a.wait > 0) continue;
const seat = seatOf(a.power), at = c.sites[seat] .owner === a.power ? SITES[seat] : closestSite(a.x, a.y, (s) => s.kind !== 'settlement' && c.sites[s.id] .owner === a.power);
if (at && live(c, at.x, at.y)) { a.wait = 30; continue; }
if (at) Object.assign(a, { x: at.x, y: at.y, target: at.id, men: 12, state: 'rest', wait: int(c, WAR.rest[0], WAR.rest[1]) }); else a.wait = WAR.rally;
continue;
}
const o = officerOf(c, a);
if (busy.has(a.id)) continue;
if (o) { const was = a.state; moveOfficer(c, a, o); if (a.state === 'siege' && was !== 'siege') evs.push(...alarm(c, a)); continue; }
if (a.men <= 0) { if (a.power === RAIDERS) { a.state = 'gone'; a.wait = 1e9; } else { a.state = 'gone'; a.wait = WAR.rally; a.men = 0; } continue; }
if (a.power === RAIDERS) continue;
if (a.state === 'rest') {
const at = SITES[a.target], own = at && c.sites[a.target] .owner === a.power;
if (!own) { goHome(c, a); continue; }
const village = SITES[a.target] .kind === 'settlement', q = c.sites[a.target] ;
if (village) { if (a.men < full(c, a.power) && q.militia >= 1) { if (c.t % WAR.levy === a.id % WAR.levy) { q.militia--; a.men++; } continue; } a.wait = Math.min(a.wait, 1); }
else if (a.men < full(c, a.power) && c.t % WAR.refill === a.id % WAR.refill) a.men++;
else if (a.men > full(c, a.power) && c.t % WAR.refill === a.id % WAR.refill) a.men--;
if (--a.wait > 0) continue;
if (a.men < full(c, a.power) * WAR.short) { const v = closestSite(a.x, a.y, (s) => s.kind === 'settlement' && s.id !== a.target && c.sites[s.id] .owner === a.power && c.sites[s.id] .militia >= 3 && !live(c, s.x, s.y)); if (v && far(a.x, a.y, v.x, v.y) < WAR.levyReach) { send(a, v.id); continue; } }
const t = a.men >= 14 && chance(c, boostOf(c, a.power) > 1 ? WAR.boldCard : leagued(c, a.power) ? FEAR.bold : WAR.bold) ? chooseTarget(c, a) : null;
if (t !== null) send(a, t);
else if (chance(c, 0.3)) { const l = CAPTURABLE.filter((s) => c.sites[s] .owner === a.power); send(a, l[int(c, 0, l.length - 1)] ); }
else a.wait = int(c, WAR.rest[0], WAR.rest[1]);
continue;
}
const S = SITES[a.target] , owner = c.sites[a.target] .owner, foe = atWar(c, a.power, owner);
if (owner !== a.power && (!foe || a.men <= WAR.tired || !mayWant(c, a.target, a.power))) { goHome(c, a); continue; }
const stop = foe ? S.r + 60 : 0, d = far(a.x, a.y, S.x, S.y);
if (d > stop + 0.01) { Object.assign(a, marchTo(a.x, a.y, a.target, Math.min(WAR.pace, d - stop))); a.state = 'march'; }
else if (foe) { if (a.state !== 'siege') { a.state = 'siege'; evs.push(...alarm(c, a)); } }
else { a.state = 'rest'; a.wait = int(c, WAR.rest[0], WAR.rest[1]); }
}
c.armies = c.armies.filter((a) => a.wait < 1e8);
return evs;
}
const alarm = (c , a ) => (c.sites[a.target] .owner === YOU ? [{ k: 'yourSiteAttacked', site: a.target, by: a.power }] : []);
function clash(c , busy ) {
const evs = [];
const list = c.armies.filter((a) => mayFight(c, a)), slips = (a ) => a.officer === null && a.power !== RAIDERS && a.men <= WAR.tired && a.state === 'march' && c.sites[a.target]?.owner === a.power;
for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
const a = list[i] , b = list[j] ;
if (Math.abs(a.x - b.x) > WAR.meet || !atWar(c, a.power, b.power) || far(a.x, a.y, b.x, b.y) > WAR.meet || a.men <= 0 || b.men <= 0 || slips(a) || slips(b)) continue;
const ea = edge(c, a), eb = edge(c, b), da = fells(c, b.men, eb, ea, a.men), db = fells(c, a.men, ea, eb, b.men);
hurt(c, a, da); hurt(c, b, db); busy.add(a.id); busy.add(b.id);
for (const [m, foe] of [[a, b], [b, a]] ) {
const o = officerOf(c, m);
if (o && m.men > 0 && careful(o) && spent(c, o) && chance(c, LEAD.slip)) { c.flags[`fall:${o.id}`] = c.t + DAY; busy.delete(m.id); evs.push({ k: 'officer', id: o.id, what: 'withdrew' }); break; }
if (o ? m.men > 0 : m.men > WAR.tired) continue;
tire(c, m.power, 5);
if (o) evs.push(...beaten(c, o, foe.power)); else if (m.power !== RAIDERS && m.men > 0) { const k = c.commanders.find((q) => q.id === m.commander), v = c.commanders.find((q) => q.id === foe.commander); if (k) shame(k); if (v) v.fame += 4; goHome(c, m); busy.delete(m.id); }
const w = officerOf(c, foe); if (w && foe.men > 0) { addMerit(c, w, 1); evs.push(...taught(c, w, 60, 15)); evs.push(...addLoyalty(c, w, 2)); }
}
}
return evs;
}
function sieges(c , busy ) {
const evs = [], under = new Set (), n0 = c.armies.length;
for (let i = 0; i < n0; i++) {
const a = c.armies[(i + c.t) % n0]; if (!a || a.state !== 'siege') continue;
under.add(a.target);
const S = SITES[a.target] , s = c.sites[a.target] ;
if (busy.has(a.id) || a.men <= 0 || live(c, a.x, a.y) || live(c, S.x, S.y) || !atWar(c, a.power, s.owner)) continue;
const n = garrisonOf(c, a.target), wall = WAR.wall[S.kind] * wallFactor(c, a.target), ea = edge(c, a), eg = guardEdge(c, a.target), o = officerOf(c, a);
if (S.kind !== 'citadel' && n * wall * eg < a.men * ea) for (const q of holdersOf(c, a.target)) if (careful(q) && spent(c, q) && chance(c, LEAD.slip)) { c.flags[`fall:${q.id}`] = c.t + DAY; evs.push({ k: 'officer', id: q.id, what: 'withdrew' }); }
if (n > 0) {
const lost = fells(c, n * wall, eg, ea, a.men), won = fells(c, a.men, ea, eg, n);
hurt(c, a, lost); hurtSite(c, a.target, S.kind === 'citadel' ? Math.min(won, Math.max(0, s.troops - 10)) : won);
if (o && a.men < 1) { bleed(c, a.target); evs.push(...beaten(c, o, s.owner)); }
}
const left = s.troops + s.left.length + holdersOf(c, a.target).reduce((m, q) => m + q.men.length, 0);
if (left > 0 || a.men <= 0 || S.kind === 'citadel' || !mayTake(c, a.target, a.power)) continue;
const site = a.target; evs.push(...capture(c, site, a.power));
for (const m of c.armies) if (m.state === 'siege' && m.target === site && m !== a && m.officer === null) goHome(c, m);
if (o) { s.troops = 0; if (o.post.k === 'field') o.post.order = 'defend'; addMerit(c, o, 3); evs.push(...taught(c, o, 120, 25), { k: 'officer', id: o.id, what: 'took' }, ...addLoyalty(c, o, 2)); }
else { const k = c.commanders.find((q) => q.id === a.commander); if (k) k.fame += 10; const stay = Math.min(s.troops, Math.floor(a.men / 2)); s.troops = Math.max(1, stay); a.men -= stay; send(a, site); }
}
if (c.t % WAR.guard === 0) for (const id of CAPTURABLE) { const s = c.sites[id] , top = garrisonCap(c, id); if (s.troops < top && !under.has(id) && !sore(c, id) && c.realm.camp?.site !== id && !live(c, SITES[id] .x, SITES[id] .y)) s.troops = Math.min(top, s.troops + (s.owner === YOU && law(c, 'conscription') ? 2 : 1)); }
return evs;
}
function retakes(c ) {
const evs = [];
for (const id of CAPTURABLE) {
const s = c.sites[id] , first = firstOwner(id), S = SITES[id] ; if (s.owner === first || c.gone[first] || s.fief) continue;
if (s.retake > 0) { s.retake--; continue; }
if (live(c, S.x, S.y) || !atWar(c, first, s.owner)) continue;
if (!mayTake(c, id, first)) continue;
s.retake = retakeIn(c);
if (!chance(c, WAR.retake)) continue;
if (s.owner !== YOU) { evs.push(...capture(c, id, first)); continue; }
const ready = c.armies.filter((a) => a.power === first && a.state !== 'gone' && a.state !== 'siege').sort((a, b) => far(a.x, a.y, S.x, S.y) - far(b.x, b.y, S.x, S.y))[0];
if (ready && S.kind !== 'citadel') { ready.men = Math.max(ready.men, 14); send(ready, id); }
}
return evs;
}
export function callBattle(c ) {
const near = new Map ();
for (const id of CAPTURABLE) { const o = c.sites[id] .owner, S = SITES[id] ; if (o < 18) near.set(o, Math.min(near.get(o) ?? Infinity, far(c.x, c.y, S.x, S.y))); }
const lord = liege(c); let best = null, low = Infinity;
for (const [a, da] of near) for (const [b, db] of near) if (a < b && atWar(c, a, b)) { const d = da + db + range(c, 0, 700) - (a === lord || b === lord ? 1500 : 0); if (d < low) { low = d; best = [a, b]; } }
if (!best) return null;
if (chance(c, 0.5)) best.reverse();
const roll = rand(c); let size = 0, sum = 0; for (let i = 0; i < SIZES.length; i++) { sum += SIZES[i] .p; if (roll < sum) { size = i; break; } }
if (!dry(c.x, c.y, 1) || isleAt(c.x, c.y)) return null;
const [lo, hi] = SIZES[size] .men, [a, b] = best, at = openGround(c, c.x, c.y, 260, 560), S = closestSite(at.x, at.y) ;
const more = Math.min(boostOf(c, a), boostOf(c, b));
return {
id: c.nextId++, a, b, size: size , menA: Math.round(int(c, lo, hi) * more), menB: Math.round(int(c, lo, hi) * more), x: Math.round(at.x), y: Math.round(at.y), site: null, startsIn: WAR.muster, joined: null,
name: { en: `Battle of ${S.name.en}`, zh: `${S.name.zh}之戰` },
};
}
export function joinBattle(c , side ) {
const b = c.battle; if (!b) return { ok: false, why: 'none' };
if (b.joined !== null) return { ok: false, why: 'already' };
const foe = side === 0 ? b.b : b.a; if (liege(c) === foe || c.sworn[foe]) return { ok: false, why: 'service' };
b.joined = side; addStanding(c, foe, -15); return { ok: true };
}
export function endBattle(c , side , yourKills = 0) {
const b = c.battle; if (!b) return [];
c.battle = null; c.battleIn = int(c, WAR.battleEvery[0], WAR.battleEvery[1]);
if (b.joined !== null) {
const ally = b.joined === 0 ? b.a : b.b, won = side === b.joined;
addStanding(c, ally, (won ? 12 : 0) + (ally === LEGION ? yourKills : 0), true);
if (won && c.enlisted?.power === ally) addServiceMerit(c, 1);
for (const k of c.commanders) if (k.power === ally && k.state === 'free') k.like = Math.min(100, k.like + (won ? 6 : 3));
}
const task = b.joined !== null && side === b.joined && (b.joined === 0 ? b.a : b.b) === liege(c) ? progress(c, { k: 'beside' }) : [];
return [...task, { k: 'battleOver', id: b.id, winner: side === 0 ? b.a : b.b }];
}
export const battleOdds = (menA , qa , menB , qb ) => { const x = (menA * qa) ** 2, y = (menB * qb) ** 2; return x / (x + y); };
function battles(c ) {
const b = c.battle;
if (b) {
b.startsIn--;
if (b.startsIn > 0 || b.joined !== null) return [];
if (live(c, b.x, b.y) && b.startsIn > -WAR.battleMax) return [];
return endBattle(c, chance(c, battleOdds(b.menA, quality(b.a), b.menB, quality(b.b))) ? 0 : 1);
}
if (--c.battleIn > 0) return [];
c.battle = callBattle(c); if (!c.battle) { c.battleIn = 60; return []; }
return [{ k: 'battle', id: c.battle.id }];
}
function morning(c ) {
healed(c); marketDawn(c);
c.stats.days = Math.floor(c.t / DAY);
const fed = mealtime(c), r = rents(c), pay = servicePay(c); c.hero.chits += r.tax + pay;
const d = payday(c); if (d.left) cheer(c, MORALE.unpaid); mend(c); fuelBikes(c);
return [...fed, ...captivesDawn(c), ...r.evs, ...d.evs, ...govern(c), ...council(c), ...fearDawn(c), ...errandDawn(c), ...household(c), ...baseDawn(c), ...plunder(c), ...motionDawn(c), ...endings(c), { k: 'day', tax: r.tax, pay, wages: d.wages, left: d.left }];
}
export function tick(c ) {
c.t++;
const evs = weather(c), busy = new Set ();
if (seasonOf(c) > c.season && (c.season > 0 || c.t >= 2 * DAY)) evs.push(...drawCard(c));
think(c); refill(c); musterOfficers(c);
evs.push(...clash(c, busy), ...moveArmies(c, busy), ...sieges(c, busy), ...retakes(c), ...battles(c));
cool(c); evs.push(...worksDone(c), ...campTick(c), ...caravanTick(c));
if (Math.floor(c.t / DAY) > c.stats.days) evs.push(...morning(c));
if (c.t % 5 === 0) evs.push(...titleUp(c));
evs.push(...checkWon(c));
return evs;
}
export function pass(c , secs ) { const evs = []; for (let i = 0; i < secs; i++) evs.push(...tick(c)); return evs; }
