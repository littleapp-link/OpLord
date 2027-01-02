/*! OpLord (c) 2026 littleapp.link */
import { dares, leagued } from './fear.js';
import { openCells } from './jail.js';
import { chance } from '../rng.js';
import { CAPTURABLE, firstOwner } from './places.js';
import { loseRenown } from './hero.js';
import { LEGION, YOU } from './types.js';
import { POWERS, atWar, holds, liege, neighbours, setWar, settleWars } from './wars.js';
import { DIPLO } from '../../config/world.js';
import { DAY } from '../../config/world.js';
export { DIPLO };
const key = (a , b ) => (a < b ? `${a}:${b}` : `${b}:${a}`);
export const inTruce = (c , a , b ) => (c.realm.truce[key(a, b)] ?? 0) > c.t;
export const allied = (c , a , b ) => (c.realm.allies[key(a, b)] ?? 0) > c.t;
export const truceLeft = (c , a , b ) => Math.max(0, Math.ceil(((c.realm.truce[key(a, b)] ?? 0) - c.t) / DAY));
export const allyLeft = (c , a , b ) => Math.max(0, Math.ceil(((c.realm.allies[key(a, b)] ?? 0) - c.t) / DAY));
export const setTruce = (c , a , b , days = DIPLO.truce) => { c.realm.truce[key(a, b)] = c.t + days * DAY; };
export const tire = (c , p , n ) => { if (p >= 0 && p < 20) c.realm.tired[p] = Math.max(0, Math.min(100, c.realm.tired[p] + n)); };
export const alliesOf = (c , p ) => [...POWERS, YOU].filter((q) => q !== p && allied(c, p, q));
export function might(c , p ) {
let n = 0; for (const a of c.armies) if (a.power === p && a.state !== 'gone') n += a.men;
for (const s of CAPTURABLE) if (c.sites[s] .owner === p) n += 5 + c.sites[s] .troops * 0.3;
return p === YOU ? n + c.band.length + c.officers.reduce((k, o) => k + (o.post.k === 'field' ? 0 : o.men.length), 0) : n;
}
const lostTo = (c , p , q ) => CAPTURABLE.filter((s) => firstOwner(s) === p && c.sites[s] .owner === q).length;
const fromCard = (c , a , b ) => c.flags[`card:${a}:${b}`] !== undefined || c.flags[`card:${b}:${a}`] !== undefined;
const free = (c , p ) => p !== LEGION && !c.gone[p] && !c.sworn[p];
export const warsOfPower = (c , p ) => POWERS.filter((q) => q !== LEGION && atWar(c, p, q));
export function startWar(c , a , b ) {
if (atWar(c, a, b)) return [];
const evs = []; delete c.realm.allies[key(a, b)];
const join = (x , y ) => {
if (x === y || atWar(c, x, y)) return;
if (x === YOU || y === YOU) { const p = x === YOU ? y : x; c.declared[p] = true; c.standing[p] = Math.min(c.standing[p] , -60); settleWars(c); } else setWar(c, x, y, true);
if (atWar(c, x, y)) evs.push({ k: 'war', a: x, b: y });
};
join(a, b);
for (const f of alliesOf(c, b)) if (f !== a && f !== YOU && !allied(c, f, a) && !inTruce(c, f, a) && !c.gone[f]) join(f, a);
return evs;
}
export function endWar(c , a , b ) {
if (!atWar(c, a, b)) return [];
if (a === YOU || b === YOU) { const p = a === YOU ? b : a; c.declared[p] = false; c.standing[p] = Math.max(c.standing[p] , -20); settleWars(c); } else setWar(c, a, b, false);
setTruce(c, a, b);
return atWar(c, a, b) ? [] : [{ k: 'peace', a, b }, ...(a === YOU || b === YOU ? openCells(c, a === YOU ? b : a) : [])];
}
export function council(c ) {
const evs = [], r = c.realm;
for (const k of Object.keys(r.truce)) if (r.truce[k] <= c.t) delete r.truce[k];
for (const k of Object.keys(r.allies)) if (r.allies[k] <= c.t) delete r.allies[k];
if (r.ask && (r.ask.until <= c.t || !stillAsks(c))) r.ask = null;
for (const p of POWERS) if (p !== LEGION) { const n = warsOfPower(c, p).length + (atWar(c, p, YOU) ? 1 : 0); tire(c, p, n ? DIPLO.warDay * n : -DIPLO.calmDay); }
for (const a of POWERS) for (const b of POWERS) if (a < b && free(c, a) && free(c, b) && atWar(c, a, b) && !fromCard(c, a, b)) {
const will = (r.tired[a] + r.tired[b] - DIPLO.peaceFrom) / DIPLO.peacePer;
if (will > 0 && chance(c, Math.min(DIPLO.peaceMost, will))) { evs.push(...endWar(c, a, b)); tire(c, a, -20); tire(c, b, -20); }
}
for (const p of POWERS) {
if (!free(c, p)) continue;
const near = neighbours(c, p).filter((q) => free(c, q)), foes = warsOfPower(c, p);
const friend = near.find((q) => q > p && !atWar(c, p, q) && !allied(c, p, q) && (foes.some((f) => atWar(c, q, f)) || (atWar(c, p, LEGION) && atWar(c, q, LEGION))));
if (friend !== undefined && alliesOf(c, p).length < 1 && alliesOf(c, friend).length < 1 && chance(c, DIPLO.allyChance)) { r.allies[key(p, friend)] = c.t + DIPLO.ally * DAY; evs.push({ k: 'ally', a: p, b: friend }); }
if (foes.length >= DIPLO.wars || r.tired[p] > DIPLO.tiredWar || !chance(c, DIPLO.plan)) continue;
const mine = might(c, p); let best = null, top = DIPLO.ratio;
for (const q of near) { if (atWar(c, p, q) || allied(c, p, q) || inTruce(c, p, q)) continue; const score = mine / Math.max(1, might(c, q)) + lostTo(c, p, q) * DIPLO.land + (warsOfPower(c, q).length ? 0.15 : 0); if (score > top) { top = score; best = q; } }
if (best !== null) evs.push(...startWar(c, p, best));
}
evs.push(...towardsYou(c));
return evs;
}
function towardsYou(c ) {
const evs = [], r = c.realm; if (liege(c) !== null || holds(c, YOU) === 0) return evs;
const near = neighbours(c, YOU);
for (const p of POWERS) {
if (!free(c, p)) continue;
if (atWar(c, p, YOU)) {
if (!r.ask && !leagued(c, p) && c.declared[p] && r.tired[p] >= DIPLO.askFrom && chance(c, DIPLO.ask)) { r.ask = { power: p, kind: 'peace', pay: c.t - (c.flags[`paid:${p}`] ?? -1e9) < DIPLO.payAgain * DAY ? 0 : Math.round((r.tired[p] - 30) / 5) * 10 + 20 * lostTo(c, p, YOU), until: c.t + DIPLO.askDays * DAY }; evs.push({ k: 'ask', power: p, kind: 'peace' }); }
continue;
}
if (!near.includes(p)) continue;
if (!r.ask && c.standing[p] >= DIPLO.allyStanding && !allied(c, p, YOU) && chance(c, 0.12)) { r.ask = { power: p, kind: 'ally', pay: 0, until: c.t + DIPLO.askDays * DAY }; evs.push({ k: 'ask', power: p, kind: 'ally' }); continue; }
if (allied(c, p, YOU) || inTruce(c, p, YOU) || c.standing[p] >= DIPLO.likes || warsOfPower(c, p).length >= DIPLO.wars || r.tired[p] > DIPLO.tiredWar) continue;
if (dares(c, p, lostTo(c, p, YOU) * 8) && chance(c, DIPLO.onYou * (c.standing[p] < 0 ? 2 : 1))) evs.push(...startWar(c, p, YOU));
}
return evs;
}
function stillAsks(c ) { const a = c.realm.ask; return !!a && !c.gone[a.power] && !c.sworn[a.power] && liege(c) === null && (a.kind === 'peace') === atWar(c, a.power, YOU); }
export function answer(c , yes ) {
const a = c.realm.ask; if (!a || a.until <= c.t) { c.realm.ask = null; return { ok: false, why: 'none' }; }
const still = stillAsks(c); c.realm.ask = null; if (!yes) { if (a.kind === 'ally') c.standing[a.power] = Math.max(-100, c.standing[a.power] - 5); return { ok: true, evs: [] }; }
if (!still) return { ok: false, why: 'none' };
if (a.kind === 'peace') { c.flags[`paid:${a.power}`] = c.t; c.hero.chits += a.pay; return { ok: true, evs: endWar(c, a.power, YOU) }; }
return bind(c, a.power);
}
function bind(c , p ) { c.realm.allies[key(p, YOU)] = c.t + DIPLO.ally * DAY; return { ok: true, evs: [{ k: 'ally', a: p, b: YOU }] }; }
export function proposeAlliance(c , p ) {
if (p === LEGION) return { ok: false, why: 'legion' };
if (c.gone[p]) return { ok: false, why: 'gone' }; if (c.sworn[p]) return { ok: false, why: 'sworn' };
if (liege(c) !== null) return { ok: false, why: 'service' };
if (holds(c, YOU) === 0) return { ok: false, why: 'site' };
if (atWar(c, YOU, p)) return { ok: false, why: 'war' };
if (allied(c, YOU, p)) return { ok: false, why: 'already' };
return c.standing[p] < DIPLO.allyStanding ? { ok: false, why: 'standing' } : bind(c, p);
}
export function callAllies(c , foe ) {
const evs = []; for (const p of alliesOf(c, YOU)) if (p !== foe && !atWar(c, p, foe) && !allied(c, p, foe) && !inTruce(c, p, foe)) { setWar(c, p, foe, true); if (atWar(c, p, foe)) evs.push({ k: 'war', a: p, b: foe }); }
return evs;
}
export function breakWord(c , p ) {
if (!inTruce(c, YOU, p) && !allied(c, YOU, p)) return;
delete c.realm.truce[key(YOU, p)]; delete c.realm.allies[key(YOU, p)]; loseRenown(c, DIPLO.breakRenown);
for (const q of POWERS) if (q !== p && q !== LEGION && !c.sworn[q]) c.standing[q] = Math.max(-100, c.standing[q] + DIPLO.breakStanding);
}
export const mood = (c , p ) => (c.realm.tired[p] < 30 ? 'fresh' : c.realm.tired[p] < 60 ? 'weary' : 'spent');
