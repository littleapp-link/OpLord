/*! OpLord (c) 2026 littleapp.link */
import { openCells } from './jail.js';
import { CAPTURABLE, SITES, closestSite, firstOwner } from './places.js';
import { addRenown } from './hero.js';
import { alliesOf, allied, breakWord, callAllies, inTruce, setTruce } from './diplomacy.js';
import { addLoyalty } from './officers.js';
import { GROWTH, POWERS, atWar, holds, liege, retakeIn, seatOf, settleWars, startCount, transfer } from './wars.js';
import { LEGION, RAIDERS, YOU } from './types.js';
import { POLITICS, WITNESS } from '../../config/people.js';
export { POLITICS, WITNESS };
const no = (why ) => ({ ok: false, why });
const isPower = (p ) => p >= 0 && p < 18;
export function hostile(c , power ) {
if (power === RAIDERS) return true;
if (!isPower(power) || c.gone[power] || c.sworn[power] || liege(c) === power) return false;
return atWar(c, YOU, power) || c.standing[power] <= POLITICS.hostile;
}
export function addStanding(c , power , n , beside = false) {
if (power < 0 || power > RAIDERS || (power === LEGION && n > 0 && !beside)) return;
c.standing[power] = Math.max(-100, Math.min(100, c.standing[power] + n));
}
export function declareWar(c , power ) {
if (!isPower(power)) return no('notPower');
if (c.gone[power]) return no('gone');
if (c.sworn[power]) return no('sworn');
if (liege(c) === power) return no('service');
if (c.declared[power]) return no('already');
const was = atWar(c, YOU, power);
breakWord(c, power); delete c.realm.pacts[power]; c.declared[power] = true;
c.standing[power] = Math.min(c.standing[power] , POLITICS.war);
settleWars(c); const more = []; for (const f of alliesOf(c, power)) if (f !== YOU && !c.sworn[f] && liege(c) !== f && !allied(c, f, YOU) && !inTruce(c, f, YOU) && f !== LEGION) { c.declared[f] = true; c.standing[f] = Math.min(c.standing[f] , POLITICS.war); settleWars(c); more.push({ k: 'war', a: f, b: YOU }); }
return { ok: true, evs: [...(was ? [] : [{ k: 'war' , a: YOU, b: power }]), ...more, ...callAllies(c, power)] };
}
const taken = (c , power ) => CAPTURABLE.filter((s) => c.sites[s] .owner === YOU && firstOwner(s) === power).length;
export const peaceCost = (c , power ) => Math.max(50, Math.round(((POLITICS.peace + POLITICS.peaceSite * taken(c, power)) * (1 - Math.min(80, c.realm.tired[power] ?? 0) / 100)) / 10) * 10);
function noPeace(c , power ) {
if (power === LEGION) return 'legion';
if (!isPower(power)) return 'notPower';
if (!atWar(c, YOU, power) && c.standing[power] > POLITICS.hostile) return 'noWar';
const lord = liege(c);
return lord !== null && atWar(c, lord, power) ? 'service' : null;
}
function calm(c , power ) {
const was = atWar(c, YOU, power);
c.declared[power] = false; c.standing[power] = Math.max(c.standing[power] , POLITICS.calm);
setTruce(c, YOU, power); if (c.realm.ask?.power === power) c.realm.ask = null;
settleWars(c);
return [...(was ? [{ k: 'peace' , a: YOU, b: power }] : []), ...openCells(c, power)];
}
export function buyPeace(c , power ) {
const why = noPeace(c, power); if (why) return no(why);
const cost = peaceCost(c, power);
if (c.hero.chits < cost) return no('chits');
c.hero.chits -= cost;
return { ok: true, evs: calm(c, power) };
}
export function surrender(c , power ) {
const why = noPeace(c, power); if (why) return no(why);
const chits = Math.floor(c.hero.chits / 2), seat = SITES[seatOf(power)] ;
const s = closestSite(seat.x, seat.y, (q) => q.kind !== 'settlement' && c.sites[q.id] .owner === YOU && !c.sites[q.id] .fief);
c.hero.chits -= chits;
if (s) { bringHome(c, s.id); transfer(c, s.id, power); }
return { ok: true, evs: calm(c, power), chits, site: s?.id ?? null };
}
function bringHome(c , site ) { const s = c.sites[site] , lord = c.officers.find((o) => o.id === s.vassal); c.band.push(...s.left); s.left = []; if (lord) addLoyalty(c, lord, -25); }
const servable = (c , power ) =>
!isPower(power) ? 'notPower' : c.gone[power] ? 'gone' : c.sworn.some(Boolean) ? 'lord' : c.declared[power] ? 'war' : null;
export function enlist(c , power ) {
const why = servable(c, power); if (why) return no(why);
if (liege(c) !== null) return no('service');
if (c.standing[power] < POLITICS.enlist) return no('standing');
c.enlisted = { power, rank: 0, merit: 0 }; settleWars(c);
return { ok: true };
}
export const servicePay = (c ) => (c.enlisted ? POLITICS.pay + POLITICS.payRank * c.enlisted.rank : 0);
export function addServiceMerit(c , n ) {
const e = c.enlisted; if (!e) return false;
e.merit += n;
const rank = Math.min(POLITICS.topRank, Math.floor(e.merit / POLITICS.rankMerit)), up = rank > e.rank;
e.rank = rank; return up;
}
export function leaveService(c ) {
if (c.pledged !== null) return breakAway(c, false);
if (!c.enlisted) return no('noService');
addStanding(c, c.enlisted.power, POLITICS.leave); c.enlisted = null; settleWars(c);
return { ok: true, evs: [] };
}
export function fiefOf(c , power ) {
if (holds(c, power) < 2) return null;
return closestSite(c.x, c.y, (s) => s.kind === 'town' && c.sites[s.id] .owner === power)?.id ?? null;
}
export function pledge(c , power , offered = false) {
const why = servable(c, power); if (why) return no(why);
if (c.pledged !== null || (c.enlisted && c.enlisted.power !== power)) return no('service');
if (!offered && c.standing[power] < POLITICS.pledge) return no('standing');
const site = fiefOf(c, power); if (site === null) return no('noTown');
c.enlisted = null; c.pledged = power;
transfer(c, site, YOU); Object.assign(c.sites[site] , { fief: true, retake: 0, loyalty: 60, tax: 1 });
settleWars(c);
return { ok: true, site };
}
export function breakAway(c , keepFief ) {
const power = c.pledged; if (power === null) return no('noService');
const fiefs = CAPTURABLE.filter((s) => c.sites[s] .fief && c.sites[s] .owner === YOU);
c.pledged = null;
if (keepFief && fiefs.length) {
for (const s of fiefs) Object.assign(c.sites[s] , { fief: false, retake: retakeIn(c) });
const d = declareWar(c, power); settleWars(c);
return { ok: true, evs: d.ok ? d.evs.length ? d.evs : [{ k: 'war', a: YOU, b: power }] : [] };
}
for (const s of fiefs) { bringHome(c, s); transfer(c, s, power); }
addStanding(c, power, POLITICS.leave); settleWars(c);
return { ok: true, evs: [] };
}
export function giveSite(c , site , power ) {
const s = c.sites[site];
if (!s || SITES[site] .kind === 'settlement' || s.owner !== YOU) return no('notYours');
if (s.fief) return no('fief');
if (!isPower(power)) return no('notPower');
if (c.gone[power]) return no('gone');
if (atWar(c, YOU, power)) return no('war');
if (holds(c, power) >= startCount(power) + GROWTH) return no('enough');
bringHome(c, site); transfer(c, site, power);
addStanding(c, power, POLITICS.gift[SITES[site] .kind]);
return { ok: true };
}
export function canSwear(c , power ) {
if (!isPower(power)) return no('notPower');
if (power === LEGION) return no('legion');
if (c.gone[power]) return no('gone');
if (c.sworn[power]) return no('sworn');
if (liege(c) !== null) return no('service');
if (c.sites[seatOf(power)] .owner === YOU && c.standing[power] >= 0) return { ok: true };
if (holds(c, power) === 1) return holds(c, YOU) >= POLITICS.oathSites ? { ok: true } : no('weak');
return no(c.sites[seatOf(power)] .owner === YOU ? 'standing' : 'seat');
}
export function swear(c , power ) {
const can = canSwear(c, power); if (!can.ok) return can;
c.sworn[power] = true; c.declared[power] = false; c.standing[power] = Math.max(c.standing[power] , 50);
settleWars(c);
return { ok: true, evs: [{ k: 'sworn', power, by: YOU }, ...openCells(c, power), ...addRenown(c, POLITICS.oathRenown), ...checkWon(c)] };
}
export const overlord = (c ) => POWERS.every((p) => p === LEGION || c.gone[p] || c.sworn[p]) && c.sites[seatOf(LEGION)] .owner === YOU;
export function checkWon(c ) {
if (c.won || !overlord(c)) return [];
c.won = true; return [{ k: 'won' }];
}
export const landOf = (c , x , y ) => c.sites[closestSite(x, y) .id] .owner;
export function crime(c , witnessed , amount ) {
const land = landOf(c, c.x, c.y);
if (!witnessed || amount <= 0 || !isPower(land)) return;
c.heat[land] = Math.min(3, (c.heat[land] ?? 0) + amount); c.fallCooldown = POLITICS.unseen;
}
export const stars = (c , power = landOf(c, c.x, c.y)) => Math.max(0, Math.min(3, Math.ceil(c.heat[power] ?? 0)));
export const seen = (c ) => { c.fallCooldown = POLITICS.unseen; };
export function payFine(c , land = landOf(c, c.x, c.y)) {
const cost = POLITICS.fine * stars(c, land);
if (!cost) return no('none');
if (c.hero.chits < cost) return no('chits');
c.hero.chits -= cost; c.heat[land] = 0;
return { ok: true, cost };
}
export function cool(c ) {
if (!c.heat.some((h) => h > 0)) return;
const land = landOf(c, c.x, c.y), fall = c.fallCooldown <= 0;
c.fallCooldown = Math.max(0, c.fallCooldown - 1);
for (let p = 0; p < c.heat.length; p++) {
if (!c.heat[p]) continue;
if (p !== land && !atWar(c, YOU, p)) c.heat[p] = 0;
else if (fall) c.heat[p] = Math.max(0, Math.round((c.heat[p] - POLITICS.fade) * 100) / 100);
}
}
