/*! OpLord (c) 2026 littleapp.link */
import { itemPic } from './pics.js';
import { CAPTURABLE, SITES, closestSite } from '../../core/campaign/places.js';
import { POLITICS, breakAway, buyPeace, canSwear, declareWar, enlist, fiefOf, giveSite, hostile, leaveService, peaceCost, pledge, servicePay, surrender, swear } from '../../core/campaign/politics.js';
import { PACT, pactLeft, pactPrice, signPact } from '../../core/campaign/pact.js';
import { DIPLO, allied, answer, inTruce, proposeAlliance } from '../../core/campaign/diplomacy.js';
import { threat } from '../../core/campaign/fear.js';
import { LEGION, YOU, } from '../../core/campaign/types.js';
import { atWar, holds, liege, seatOf } from '../../core/campaign/wars.js';
import { s } from '../../i18n/sheets.js';
import { choose } from './officers.js';
import { errands } from './road.js';
import { note, num, plate, row, whyText, } from './kit.js';
export function relation(sh , p ) {
const c = sh.c;
if (c.gone[p]) return { text: s('rel.gone'), tone: 'plain' };
if (c.sworn[p]) return { text: s('rel.sworn'), tone: 'good' };
if (liege(c) === p) return { text: s('rel.lord'), tone: 'good' };
if (atWar(c, YOU, p)) return { text: s('rel.war'), tone: 'bad' };
const n = c.standing[p] ?? 0;
return hostile(c, p) ? { text: s('rel.foe'), tone: 'bad' } : n >= 50 ? { text: s('rel.friend'), tone: 'good' } : { text: s('rel.calm'), tone: 'plain' };
}
export function powerActions(sh , p ) {
const c = sh.c, name = sh.powerName(p), out = [], cannot = [], risky = [], lord = liege(c);
if (c.gone[p]) return [note(s('pw.goneText', { power: name }))];
if (c.sworn[p]) return [note(s('pw.swornText', { power: name }), 'good')];
const add = (title , sub , off , on , cls = '') => { (off ? cannot : cls === 'risk' ? risky : out).push(row({ icon: itemPic(cls === 'risk' ? 'swords' : 'letter'), title, sub: off ? `${sub} · ${off}` : sub, cls: off ? 'dim' : cls, on: () => (off ? sh.say(off, 'bad') : on()) })); };
const test = (f ) => { const d = sh.dry(f) ; return d.ok ? null : whyText(d.why); }, evs = (d , text ) => sh.did(d, text, 'men');
const ask = c.realm.ask; if (ask?.power === p) out.push(row({ title: s(`ev.ask.${ask.kind}`, { power: name }), sub: s(`ask.${ask.kind}.body`, { n: num(ask.pay), d: ask.kind === 'peace' ? DIPLO.truce : DIPLO.ally }), cls: 'lead', on: () => sh.ask(s(`ev.ask.${ask.kind}`, { power: name }), s(`ask.${ask.kind}.body`, { n: num(ask.pay), d: ask.kind === 'peace' ? DIPLO.truce : DIPLO.ally }), s('ask.yes'), () => evs(answer(c, true))) }));
out.push(...errands(sh, p).filter((q) => !!q));
{ const t = threat(c, p); if (t && t !== 'war') out.push(note(s(`thr.${t}`, { n: DIPLO.likes }), t === 'soon' || t === 'league' ? 'bad' : '')); }
const foe = atWar(c, YOU, p) || (c.standing[p] ?? 0) <= POLITICS.hostile;
if (p !== LEGION) { const can = canSwear(c, p); add(s('pw.oath'), s('pw.oathSub'), can.ok ? null : can.why === 'standing' ? s('pw.oathStanding') : whyText(can.why), () => evs(swear(c, p)), 'lead'); }
if (foe && p !== LEGION) {
const cost = peaceCost(c, p); add(s('pw.peace', { n: num(cost) }), s('pw.peaceSub'), test((d) => buyPeace(d, p)), () => sh.ask(s('pw.peaceQ', { power: name }), s('pw.peaceBody', { n: num(cost) }), s('pw.peaceOk'), () => evs(buyPeace(c, p))));
const t = sh.dry((d) => surrender(d, p));
add(s('pw.surrender'), t.ok ? s('pw.surrenderSub', { n: num(t.chits), site: t.site === null ? s('pw.noSite') : sh.name(SITES[t.site] .name) }) : s('pw.surrenderHow'), t.ok ? null : whyText(t.why), () => sh.ask(s('pw.surrenderQ', { power: name }), t.ok ? s('pw.surrenderSub', { n: num(t.chits), site: t.site === null ? s('pw.noSite') : sh.name(SITES[t.site] .name) }) : '', s('pw.surrenderOk'), () => evs(surrender(c, p))), 'risk');
}
if (!foe && lord !== p && p !== LEGION && !allied(c, YOU, p)) add(s('pw.ally'), s('pw.allySub', { n: DIPLO.ally }), c.standing[p] < DIPLO.allyStanding && lord === null ? s('pw.allyNeed', { n: DIPLO.allyStanding }) : test((d) => proposeAlliance(d, p)), () => evs(proposeAlliance(c, p)));
if (!foe && p !== LEGION) { const left = pactLeft(c, p), cost = pactPrice(c, p); if (left) out.push(note(s('pw.pactOn', { n: left }), 'good')); if (left <= PACT.again) add(s('pw.pact', { n: num(cost) }), s('pw.pactSub', { n: PACT.days }), (c.standing[p] ?? 0) < PACT.standing && !c.sworn[p] ? s('pw.need', { n: PACT.standing }) : test((d) => signPact(d, p)), () => sh.ask(s('pw.pactQ', { power: name }), s('pw.pactSub', { n: PACT.days }), s('pw.pact', { n: num(cost) }), () => sh.did(signPact(c, p), s('pw.pactDone', { power: name })), true)); }
if (p === LEGION && lord !== p) out.push(note(s('pw.legion')));
if (lord === null) { const off = c.standing[p] < POLITICS.enlist && !c.declared[p] ? s('pw.need', { n: POLITICS.enlist }) : test((d) => enlist(d, p)); add(s('pw.enlist'), s('pw.enlistSub', { n: POLITICS.pay }), off, () => sh.ask(s('pw.enlistQ', { power: name }), s('pw.enlistBody'), s('pw.enlist'), () => sh.did(enlist(c, p), s('pw.enlisted', { power: name }), 'men'))); }
if (c.pledged === null && (lord === null || lord === p)) {
const town = fiefOf(c, p), off = c.standing[p] < POLITICS.pledge && !c.declared[p] ? s('pw.need', { n: POLITICS.pledge }) : test((d) => pledge(d, p));
add(s('pw.pledge'), town === null ? s('pw.pledgeSub') : s('pw.pledgeTown', { site: sh.name(SITES[town] .name) }), off, () => sh.ask(s('pw.pledgeQ', { power: name }), s('pw.pledgeBody'), s('pw.pledge'), () => sh.did(pledge(c, p), (d) => s('pw.pledged', { site: sh.name(SITES[d.site] .name) }), 'men')));
}
if (c.enlisted?.power === p) { out.unshift(note(s('pw.pay', { n: servicePay(c), rank: c.enlisted.rank + 1, merit: c.enlisted.merit, next: c.enlisted.rank >= POLITICS.topRank ? '–' : (c.enlisted.rank + 1) * POLITICS.rankMerit }), 'good')); add(s('pw.leave'), s('pw.leaveSub', { n: -POLITICS.leave }), null, () => sh.ask(s('pw.leaveQ', { power: name }), s('pw.leaveSub', { n: -POLITICS.leave }), s('pw.leave'), () => evs(leaveService(c)))); }
if (c.pledged === p) {
add(s('pw.break'), s('pw.breakSub'), null, () => sh.ask(s('pw.breakQ', { power: name }), s('pw.breakSub'), s('pw.break'), () => evs(breakAway(c, false))));
add(s('pw.keep'), s('pw.keepSub'), null, () => sh.ask(s('pw.keepQ', { power: name }), s('pw.warBody', { power: name, foes: friends(sh, p) }), s('pw.keep'), () => evs(breakAway(c, true))), 'risk');
}
const spare = CAPTURABLE.filter((q) => c.sites[q] .owner === YOU && !c.sites[q] .fief);
if (spare.length && !atWar(c, YOU, p)) add(s('pw.gift'), s('pw.giftSub'), null, () => sh.push(choose(sh, s('pw.gift'), spare, (site) => sh.ask(s('site.giveQ', { site: sh.name(SITES[site] .name) }), s('site.giveBody', { power: name, n: POLITICS.gift[SITES[site] .kind] }), s('site.give'), () => { if (sh.did(giveSite(c, site, p), undefined, 'men')) { sh.pop(); sh.say(s('site.given', { power: name }), 'good'); } }), '')));
if (!c.declared[p] && lord !== p) add(s('pw.war'), atWar(c, YOU, p) ? s('pw.warOwn') : s('pw.warSub'), test((d) => declareWar(d, p)), () => sh.ask(s('pw.warQ', { power: name }), warText(sh, p), s('pw.war'), () => evs(declareWar(c, p))), 'risk');
return [...out, ...risky, ...cannot];
}
export const warText = (sh , p ) => { const c = sh.c; return [s('pw.warBody', { power: sh.powerName(p), foes: friends(sh, p) }), allied(c, YOU, p) || inTruce(c, YOU, p) ? s('pw.breaks', { n: DIPLO.breakRenown }) : '', pactLeft(c, p) ? s('pw.warPact') : ''].filter(Boolean).join('\n'); };
const friends = (sh , p ) => { const n = holds(sh.c, p), a = sh.c.armies.filter((q) => q.power === p).length; return s('pw.force', { n, a }); };
export const warsOf = (sh , p ) => [...Array(18).keys(), YOU].filter((q) => atWar(sh.c, p, q));
export const signs = (sh , ps , most = 9) => [...ps.slice(0, most).map((q) => plate(sh, q)), ...(ps.length > most ? [`+${ps.length - most}`] : [])];
export const seatText = (sh , p ) => { const at = SITES[seatOf(p)] , o = sh.c.sites[at.id] .owner; return o === p ? sh.name(at.name) : s('pw.seatLost', { site: sh.name(at.name), power: sh.powerName(o) }); };
export const nearestOf = (sh , p ) => closestSite(sh.c.x, sh.c.y, (q) => q.kind !== 'settlement' && sh.c.sites[q.id] .owner === p)?.id ?? null;
