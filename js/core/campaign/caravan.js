/*! OpLord (c) 2026 littleapp.link */
import { GOODS } from '../../data/tables.js';
import { chance, int } from '../rng.js';
import { PORTS, berth, dry, round, seaWay } from '../world/sea.js';
import { harbourOpen, portOf } from './sea.js';
import { pactEnds, pactWith } from './pact.js';
import { addMerit, assign, officerXp, knockOut } from './officers.js';
import { MARKET, MIXED, cheaper, inStock, traded } from './market.js';
import { guarded } from './patrol.js';
import { atWar } from './wars.js';
import { goodsCarried, goodsPrice, goodsRoom, madeAt, sells } from './trade.js';
import { law } from './build.js';
import { CAPTURABLE, SITES, marchTo, roadLength, far } from './places.js';
import { addStanding, hostile } from './politics.js';
import { YOU } from './types.js';
import { CARAVAN } from '../../config/money.js';
export { CARAVAN };
export const WAYS = [0, 1, 2] ;
export const VAN_WORKS = ['cargo', 'plates', 'pace'] ;
export const CARTS = { sea: false, up: [0, 0, 0] }, SHIP = { sea: true, up: [0, 0, 0] };
const onShip = (k ) => (k.sea ? CARAVAN.up.ship : 1);
export const hold = (k ) => (k.sea ? CARAVAN.hold : 1) * (1 + k.up[0] * CARAVAN.up.cargo * onShip(k));
const paceOf = (k ) => (k.sea ? CARAVAN.sail : CARAVAN.pace) * (1 + k.up[2] * CARAVAN.up.pace * onShip(k));
const lanes = new Map ();
function lane(from , to ) {
const lo = Math.min(from, to), hi = Math.max(from, to), key = `${lo}:${hi}`; let l = lanes.get(key);
if (!l) { const a = PORTS.find((p) => p.site === lo), b = PORTS.find((p) => p.site === hi), at = a && b ? seaWay(berth(a).x, berth(a).y, berth(b).x, berth(b).y) : []; let long = 0; for (let i = 1; i < at.length; i++) long += far(...at[i] , ...at[i - 1] ); lanes.set(key, (l = { at, long: at.length > 1 ? long : Infinity })); }
return l;
}
export function sailed(from , to , gone ) {
const l = lane(from, to); let d = from < to ? gone : l.long - gone; d = Math.max(0, Math.min(l.long, d));
for (let i = 1; i < l.at.length; i++) { const [ax, ay] = l.at[i - 1] , [bx, by] = l.at[i] , n = far(ax, ay, bx, by); if (d <= n || i === l.at.length - 1) { const u = n ? Math.min(1, d / n) : 0; return { x: round(ax + (bx - ax) * u), y: ay + (by - ay) * u }; } d -= n; }
return { x: 0, y: 0 };
}
export const wayLength = (from , to , sea ) => (sea ? lane(from, to).long : roadLength(from, to));
export const caravanSlots = (c ) => Math.min(CARAVAN.most, 1 + Math.floor(CAPTURABLE.filter((s) => c.sites[s] .owner === YOU).length / 2));
export const tripPay = (c , from , to , guards , k = CARTS) => Math.max(5, Math.round((CARAVAN.base + wayLength(from, to, k.sea) * CARAVAN.perMetre) * hold(k) * (1 + pactEnds(c, from, to) * CARAVAN.pact.more) * (0.7 + (CARAVAN.wealth * c.sites[to] .wealth) / 100) * (law(c, 'free-trade') ? CARAVAN.law : 1) * cheaper(c, to, MIXED)) - guards * CARAVAN.wage);
export const tripRisk = (from , to , guards , escort = false, k = CARTS, pacts = 0) => Math.min(0.6, Math.max(0.005, CARAVAN.up.danger ** k.up[1] * CARAVAN.pact.danger ** pacts * ((CARAVAN.risk * wayLength(from, to, k.sea)) / CARAVAN.riskPer) * (1 - guards * CARAVAN.guardCut) * (escort ? CARAVAN.escort : 1)));
const POWERS = Array.from({ length: 18 }, (_, i) => i);
export const landRisk = (c , from , to ) => [from, to].reduce((n, s) => { const o = c.sites[s] .owner; return n * (o === YOU ? CARAVAN.land.yours : POWERS.some((q) => q !== o && atWar(c, o, q)) ? CARAVAN.land.war : 1) * (guarded(c, s) ? CARAVAN.land.patrol : 1) * ((c.flags[`rob:${s}`] ?? 0) > c.t ? CARAVAN.land.robbed : 1); }, 1);
export const riskNow = (c , from , to , guards , escort = false, k = CARTS) => Math.min(0.6, tripRisk(from, to, guards, escort, k, pactEnds(c, from, to)) * landRisk(c, from, to));
export const escortOf = (c , id ) => c.officers.find((o) => o.post.k === 'escort' && o.post.van === id) ?? null;
export const standAlone = (c , v ) => { const o = escortOf(c, v.id); return Math.min(CARAVAN.best, CARAVAN.stand + v.guards * CARAVAN.perGuard + v.up[1] * CARAVAN.up.stand + (o ? CARAVAN.chief + o.valour * CARAVAN.valour + o.men.length * CARAVAN.perMan : 0)); };
export function loadOf(c , from , to , good , k = CARTS) {
const id = GOODS[good] .id, buy = goodsPrice(c, from, id, 'buy'), n = Math.min(inStock(c, from, good), Math.round(CARAVAN.most1 * hold(k)), Math.floor((CARAVAN.load * hold(k)) / buy)); return { n, cost: n * buy, brings: brings(c, from, to, good, n, k) };
}
export function brings(c , from , to , good , n , k ) {
const more = 1 + Math.min(CARAVAN.far, wayLength(from, to, k.sea) / CARAVAN.farAt) + pactEnds(c, from, to) * CARAVAN.pact.more, now = cheaper(c, to, good);
return Math.round(n * goodsPrice(c, to, GOODS[good] .id, 'sell') * (cheaper(c, to, good, n) / now) * CARAVAN.knows * more * (0.85 + c.sites[to] .wealth * 0.003) * (law(c, 'free-trade') ? 1.1 : 1));
}
export function bestLoad(c , from , to , k = CARTS) { let best = null, top = tripPay(c, from, to, 0, k); GOODS.forEach((q, i) => { if (!sells(from, q.id)) return; const l = loadOf(c, from, to, i, k), g = l.brings - l.cost; if (g > top) { top = g; best = i; } }); return best; }
function fill(c , v , good ) { v.load = null; v.qty = v.paid = 0; if (good === null) return; const l = loadOf(c, v.from, v.to, good, v); if (c.hero.chits < l.cost) return; if (!l.n) return; c.hero.chits -= l.cost; v.load = good; v.qty = l.n; v.paid = l.cost; traded(c, v.from, good, l.n); }
const shut = (c , site ) => c.sites[site] .owner !== YOU && hostile(c, c.sites[site] .owner);
export function routes(c , from ) {
const best = (kinds , n ) => SITES.filter((s) => s.id !== from && kinds.includes(s.kind) && !shut(c, s.id) && roadLength(from, s.id) < 2600).map((s) => s.id).sort((a, b) => tripPay(c, from, b, 0) / roadLength(from, b) - tripPay(c, from, a, 0) / roadLength(from, a)).slice(0, n);
return [...best(['town', 'city', 'citadel'], 8), ...best(['settlement'], 4)];
}
export function seaRoutes(c , from ) {
if (!harbourOpen(c, from)) return []; const worth = (s ) => { const b = bestLoad(c, from, s, SHIP), l = b === null ? null : loadOf(c, from, s, b, SHIP); return (l ? l.brings - l.cost : tripPay(c, from, s, 0, SHIP)) / (wayLength(from, s, true) + 500); };
return PORTS.map((p) => p.site).filter((s) => s !== from && ['town', 'city', 'citadel'].includes(SITES[s] .kind) && harbourOpen(c, s) && wayLength(from, s, true) < CARAVAN.reach).map((s) => ({ s, w: worth(s) })).sort((a, b) => b.w - a.w).map((q) => q.s).slice(0, 8);
}
function trip(c , v , from , to , safe , stand ) {
const b = bestLoad(c, from, to, v), l = b === null ? null : loadOf(c, from, to, b, v), win = l ? l.brings - l.cost - v.guards * CARAVAN.wage : tripPay(c, from, to, v.guards, v), risk = riskNow(c, from, to, v.guards, safe, v);
return { to, load: b, win, risk, worth: win - risk * (1 - stand) * (v.worth + (l?.cost ?? 0)) * CARAVAN.fear, long: wayLength(from, to, v.sea) };
}
export function trips(c , v , from = v.from) {
const open = (s ) => (v.sea ? seaRoutes(c, s) : routes(c, s)).filter((q) => !closed(c, v, q)), safe = !!escortOf(c, v.id), stand = standAlone(c, v), list = open(from).map((s) => trip(c, v, from, s, safe, stand));
if (v.way === 2) { const pays = list.filter((q) => q.win > 8), least = Math.min(...pays.map((q) => q.risk)), ok = (q ) => (q.win > 8 ? 2 : 0) + (q.risk <= least * CARAVAN.careful + 0.005 ? 1 : 0); return list.sort((a, b) => ok(b) - ok(a) || b.win / (b.long + 200) - a.win / (a.long + 200) || a.to - b.to); }
const score = new Map(list.map((q) => { let on = 0, far2 = 0; for (const s of open(q.to).slice(0, 6)) { const n = trip(c, v, q.to, s, safe, stand); if (s !== from && n.worth / (n.long + 200) > on / (far2 + 200)) { on = n.worth; far2 = n.long; } } return [q.to, (q.worth + CARAVAN.then * on) / (q.long + CARAVAN.then * far2 + 200)]; }));
return list.sort((a, b) => score.get(b.to) - score.get(a.to) || a.to - b.to);
}
export const nextStop = (c , v ) => trips(c, v)[0]?.to ?? v.to;
export function setWay(c , id , way ) { const v = c.realm.caravans.find((q) => q.id === id); if (!v || !(WAYS ).includes(way)) return { ok: false, why: 'none' }; v.way = way; return { ok: true }; }
export function setGuards(c , id , n ) {
const v = c.realm.caravans.find((q) => q.id === id); if (!v || n < 0) return { ok: false, why: 'none' }; if (v.raid !== null) return { ok: false, why: 'raid' }; if (n > CARAVAN.guards) return { ok: false, why: 'max' };
const by = n - v.guards, cost = by > 0 ? by * CARAVAN.guard : -Math.round((-by * CARAVAN.guard) / 2); if (c.hero.chits < cost) return { ok: false, why: 'chits' };
c.hero.chits -= cost; v.guards = n; v.worth = Math.max(0, v.worth + by * CARAVAN.guard); return { ok: true, cost };
}
export function sendCaravan(c , from , to , guards , load = null, escort = null, sea = false, way = 0) {
const k = sea ? SHIP : CARTS, S = SITES[from] ; if (!['town', 'city', 'citadel'].includes(S.kind) || from === to || shut(c, from) || shut(c, to)) return { ok: false, why: 'none' };
if (sea && (!portOf(from) || !portOf(to) || !harbourOpen(c, from) || !harbourOpen(c, to) || wayLength(from, to, true) > CARAVAN.reach)) return { ok: false, why: 'none' };
if (far(c.x, c.y, S.x, S.y) > S.r + 40) return { ok: false, why: 'far' };
if (c.realm.caravans.length >= caravanSlots(c)) return { ok: false, why: 'caravans' };
const n = Math.max(0, Math.min(CARAVAN.guards, Math.floor(guards))), worth = (sea ? CARAVAN.ship : CARAVAN.price) + n * CARAVAN.guard, cost = worth + (load === null ? 0 : loadOf(c, from, to, load, k).cost); if (c.hero.chits < cost) return { ok: false, why: 'chits' };
const v = { id: c.nextId++, from, to, ...(sea ? sailed(from, to, 0) : { x: S.x, y: S.y }), guards: n, worth, earned: 0, load: null, paid: 0, qty: 0, raid: null, sea, gone: 0, way, up: [0, 0, 0] };
if (escort !== null) { const d = setEscort(c, v, escort); if (!d.ok) return d; } c.hero.chits -= worth; c.realm.caravans.push(v); fill(c, v, load); return { ok: true, cost };
}
export const workPrice = (v , w ) => CARAVAN.up.price[v.up[w] ] ?? null;
export function workOn(c , id , w ) {
const v = c.realm.caravans.find((q) => q.id === id); if (!v || v.up[w] === undefined) return { ok: false, why: 'none' }; if (v.raid !== null) return { ok: false, why: 'raid' };
const cost = workPrice(v, w); if (cost === null) return { ok: false, why: 'max' }; if (c.hero.chits < cost) return { ok: false, why: 'chits' }; c.hero.chits -= cost; v.worth += cost; v.up[w] ++; return { ok: true, cost };
}
export function setEscort(c , v , id ) {
if (v.raid !== null) return { ok: false, why: 'raid' };
const was = escortOf(c, v.id), o = id === null ? null : c.officers.find((q) => q.id === id); if (id !== null && (!o || (o.post.k !== 'wing' && o.post.k !== 'idle'))) return { ok: false, why: 'post' };
if (was) assign(c, was, { k: 'idle' }); return o ? assign(c, o, { k: 'escort', van: v.id }) : { ok: true };
}
const drop = (c , v ) => { const o = escortOf(c, v.id); if (o) assign(c, o, { k: 'idle' }); c.realm.caravans = c.realm.caravans.filter((q) => q !== v); };
export function endCaravan(c , id ) { const v = c.realm.caravans.find((q) => q.id === id); if (!v) return { ok: false, why: 'none' }; if (v.raid !== null) return { ok: false, why: 'raid' }; const chits = Math.round(v.worth / 2) + v.paid; c.hero.chits += chits; drop(c, v); return { ok: true, chits }; }
const turn = (v ) => { [v.from, v.to] = [v.to, v.from]; if (v.sea) v.gone = Math.max(0, wayLength(v.from, v.to, true) - v.gone); };
const atHome = (v ) => (v.sea ? v.gone < 1 : far(v.x, v.y, SITES[v.from] .x, SITES[v.from] .y) <= 1);
const closed = (c , v , site ) => (v.sea ? !harbourOpen(c, site) : shut(c, site));
export const raidersAt = (c , v ) => Math.min(v.sea ? 16 : 28, 6 + v.id % 4 + Math.round(c.hero.renownLevel * 2));
export function endRaid(c , id , saved ) {
const v = c.realm.caravans.find((q) => q.id === id); if (!v || v.raid === null) return []; v.raid = null; const o = escortOf(c, v.id);
if (saved) { const evs = []; if (o) { evs.push(...officerXp(c, o, 40)); addMerit(c, o, 1); } return [...evs, { k: 'caravan', what: 'held', site: v.to, n: 0, id }]; }
if (o) { o.men = o.men.filter(() => !chance(c, 0.35)); knockOut(c, o); } drop(c, v); return [{ k: 'caravan', what: 'lost', site: v.to, n: v.worth + v.paid, id }];
}
export function caravanTick(c ) {
const evs = []; for (const p of Object.keys(c.realm.pacts)) if (!pactWith(c, Number(p))) delete c.realm.pacts[p]; if (!c.realm.caravans.length) return evs;
for (const v of [...c.realm.caravans]) {
if (v.raid !== null) { if (--v.raid <= 0) evs.push(...endRaid(c, v.id, chance(c, standAlone(c, v)))); continue; }
if (closed(c, v, v.to)) {
if (v.way && atHome(v) && !closed(c, v, v.from)) { const to = nextStop(c, v); if (to !== v.to && !closed(c, v, to)) { v.to = to; if (v.sea) v.gone = 0; c.hero.chits += v.paid; fill(c, v, bestLoad(c, v.from, v.to, v)); } continue; }
if (closed(c, v, v.from) || atHome(v)) continue;
c.hero.chits += v.paid; v.load = null; v.paid = 0; v.qty = 1; turn(v);
}
const T = SITES[v.to] , F = SITES[v.from] , long = wayLength(v.from, v.to, v.sea), pace = paceOf(v); let left , open , away ;
if (v.sea) { v.gone = Math.min(long, v.gone + pace); Object.assign(v, sailed(v.from, v.to, v.gone)); left = long - v.gone; open = left > 90 && v.gone > 90; away = long - 180; }
else { Object.assign(v, marchTo(v.x, v.y, v.to, pace)); left = far(v.x, v.y, T.x, T.y); open = left > T.r + 60 && far(v.x, v.y, F.x, F.y) > F.r + 60 && dry(v.x, v.y, 10); away = long - T.r - F.r - 120; }
if (open && chance(c, riskNow(c, v.from, v.to, v.guards, !!escortOf(c, v.id), v) / Math.max(20, away / pace))) { v.raid = CARAVAN.wait; for (const q of [v.from, v.to]) c.flags[`rob:${q}`] = c.t + CARAVAN.land.days * 480; evs.push({ k: 'caravan', what: 'help', site: v.to, n: raidersAt(c, v), id: v.id }); continue; }
if (left > 1) continue;
if (v.load === null && v.qty) { v.qty = 0; turn(v); if (v.sea) v.gone = 0; continue; }
const pay = v.load === null ? tripPay(c, v.from, v.to, v.guards, v) : Math.max(0, brings(c, v.from, v.to, v.load, v.qty, v) - v.guards * CARAVAN.wage); traded(c, v.to, v.load ?? MIXED, -(v.load === null ? MARKET.mixed * hold(v) : v.qty));
c.hero.chits += pay; v.earned += pay - v.paid; const q = c.sites[v.to] , small = SITES[v.to] .kind === 'settlement'; q.wealth = Math.min(100, q.wealth + (small ? CARAVAN.village : CARAVAN.leaves)); if (small) { q.militia = Math.min(24, q.militia + CARAVAN.villageMan); if (q.owner < 18 && q.owner !== YOU) addStanding(c, q.owner, CARAVAN.villageLike); } evs.push({ k: 'caravan', what: 'paid', site: v.to, n: pay - v.paid, id: v.id }); turn(v); if (v.sea) v.gone = 0; if (v.way) v.to = nextStop(c, v); fill(c, v, closed(c, v, v.to) ? null : bestLoad(c, v.from, v.to, v));
}
return evs;
}
export function plunderLost(c ) { const good = int(c, 0, GOODS.length - 1), id = GOODS[good] .id, got = Math.min(int(c, 12, 18), Math.max(0, goodsRoom(c) - goodsCarried(c))), chits = int(c, 260, 420); if (got) c.hero.goods[id] = (c.hero.goods[id] ?? 0) + got; c.hero.chits += chits; return { good, got, chits }; }
export function plunderFreight(c , power , site , n ) {
const made = madeAt(site), good = Math.max(0, GOODS.findIndex((g) => !made.includes(g.id) && chance(c, 0.45))), got = Math.min(int(c, 6, 10) + Math.floor(n / 2), Math.max(0, goodsRoom(c) - goodsCarried(c))), chits = 40 + n * 10, id = GOODS[good] .id;
if (got) c.hero.goods[id] = (c.hero.goods[id] ?? 0) + got; c.hero.chits += chits; const s = c.sites[site] ; s.wealth = Math.max(0, s.wealth - 6); c.realm.tired[power] = Math.min(100, (c.realm.tired[power] ?? 0) + 2); return { good, got, chits };
}
