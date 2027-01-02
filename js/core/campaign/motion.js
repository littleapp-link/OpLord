/*! OpLord (c) 2026 littleapp.link */
import { chance, int } from '../rng.js';
import { LAWS, law, lawSlots, } from './build.js';
import { endWar, inTruce, allied, might, startWar } from './diplomacy.js';
import { fiefsOf, grantFief } from './lead.js';
import { addLoyalty } from './officers.js';
import { CAPTURABLE, SITES } from './places.js';
import { declareWar } from './politics.js';
import { LEGION, YOU } from './types.js';
import { POWERS, atWar, holds, neighbours } from './wars.js';
import { COUNCIL } from '../../config/people.js';
import { DAY } from '../../config/world.js';
export { COUNCIL };
const HAWKS = ['vanguard', 'raider', 'proud'], DOVES = ['steward', 'drillmaster', 'wall'];
export function votes(c , m , o ) {
if (m.k === 'war') return HAWKS.includes(o.trait) || (!DOVES.includes(o.trait) && might(c, YOU) > might(c, m.power) * 1.2);
if (m.k === 'peace') return DOVES.includes(o.trait) || (!HAWKS.includes(o.trait) && (c.realm.tired[YOU] ?? 0) >= 30);
if (m.k === 'law') return m.law === 'curfew' || m.law === 'conscription' ? !['steward', 'greedy'].includes(o.trait) : m.law === 'land-grants' ? o.trait !== 'steward' : !['raider'].includes(o.trait);
return o.id === m.officer || !['greedy', 'proud'].includes(o.trait);
}
export const seated = (c ) => c.officers.filter((o) => o.post.k !== 'held');
export const tally = (c , m ) => { const all = seated(c), y = all.filter((o) => votes(c, m, o)).length; return [y, all.length - y]; };
const ruling = (c ) => c.pledged === null && !c.enlisted && holds(c, YOU) >= COUNCIL.sites && seated(c).length >= COUNCIL.officers;
export function stands(c , m ) {
if (m.until <= c.t) return false; const lord = c.pledged, me = lord ?? YOU; if (lord === null && !ruling(c)) return false;
if (lord !== null && (m.k === 'law' || m.k === 'fief')) return false;
if (m.k === 'war') return m.power !== me && !c.gone[m.power] && !c.sworn[m.power] && !atWar(c, me, m.power) && !inTruce(c, me, m.power) && !allied(c, me, m.power); if (m.k === 'peace') return !c.gone[m.power] && atWar(c, me, m.power);
if (m.k === 'law') return !law(c, m.law ) && c.realm.laws.length < lawSlots(c);
return c.sites[m.site] .owner === YOU && c.sites[m.site] .vassal === null && c.officers.some((o) => o.id === m.officer && fiefsOf(c, o).length === 0);
}
export function motionDawn(c ) {
if (c.realm.motion && !stands(c, c.realm.motion)) c.realm.motion = null; if (c.realm.motion || !chance(c, COUNCIL.day)) return [];
const lord = c.pledged, me = lord ?? YOU, base = { power: 0, site: 0, law: '', officer: 0, until: c.t + COUNCIL.days * DAY }, list = []; if (lord === null && !ruling(c)) return [];
for (const p of POWERS) if (p !== LEGION && p !== me && !c.gone[p] && !c.sworn[p]) { if (atWar(c, me, p)) { if ((c.realm.tired[p] ?? 0) >= 30) list.push({ ...base, k: 'peace', power: p }); } else if (neighbours(c, me).includes(p) && !inTruce(c, me, p) && !allied(c, me, p)) list.push({ ...base, k: 'war', power: p }); }
if (lord === null) {
if (c.realm.laws.length < lawSlots(c)) for (const l of LAWS) if (!law(c, l)) list.push({ ...base, k: 'law', law: l });
const site = CAPTURABLE.find((s) => c.sites[s] .owner === YOU && c.sites[s] .vassal === null && !c.sites[s] .fief && (SITES[s] .kind === 'outpost' || SITES[s] .kind === 'town')), man = c.officers.find((o) => o.rank > 0 && !c.sites.some((q) => q.vassal === o.id)); if (site !== undefined && man) list.push({ ...base, k: 'fief', site, officer: man.id });
}
if (!list.length) return []; c.realm.motion = list[int(c, 0, list.length - 1)] ; return [{ k: 'motion' }];
}
export function decide(c , yes ) {
const m = c.realm.motion; if (!m || !stands(c, m)) { c.realm.motion = null; return { ok: false, why: 'none' }; } c.realm.motion = null; let evs = [];
if (c.pledged !== null) {
const lord = c.pledged, mine = chance(c, COUNCIL.own + COUNCIL.ownPer * c.hero.renownLevel), pass = mine ? yes : !yes; for (const k of c.commanders) if (k.power === lord && k.state === 'free' && HAWKS.includes(k.trait) === ((m.k === 'war') === yes)) k.like = Math.min(100, k.like + COUNCIL.like);
if (pass) evs = m.k === 'war' ? startWar(c, lord, m.power) : endWar(c, lord, m.power); return { ok: true, done: pass, evs };
}
if (yes) {
if (m.k === 'war') { const d = declareWar(c, m.power); if (d.ok) evs = d.evs; } else if (m.k === 'peace') evs = endWar(c, YOU, m.power); else if (m.k === 'law') c.realm.laws.push(m.law); else { const o = c.officers.find((q) => q.id === m.officer) ; grantFief(c, m.site, o); }
}
for (const o of seated(c)) evs.push(...addLoyalty(c, o, votes(c, m, o) === yes ? COUNCIL.agree : COUNCIL.against)); return { ok: true, done: yes, evs };
}
