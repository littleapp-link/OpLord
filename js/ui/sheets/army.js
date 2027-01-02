/*! OpLord (c) 2026 littleapp.link */
import { FAME, fameMen } from '../../core/campaign/hero.js';
import { BAND, bandLimit, dealUpgrades, dismiss, everyone, findSoldier, nextClasses, power, statsOf, upgrade, upgradeCost, upgradeXp, wages, guardPay, guards } from '../../core/campaign/band.js';
import { RENOWN } from '../../data/tables.js';
import { h } from '../../dom.js';
import { lifeRow } from './road.js';
import { s, sIf } from '../../i18n/sheets.js';
import { bar, btn, change, className, dots, facts, figure, fromName, groups, head, itemName, manName, mark, note, num, pct, rankName, row, whyText, } from './kit.js';
const ready = (m ) => m.rank < 3 && m.xp >= upgradeXp(m);
function train(sh , men , cls , count ) {
let n = 0, cost = 0, why = '';
for (const m of [...men].sort((a, b) => b.xp - a.xp).slice(0, count)) { const d = upgrade(sh.c, m.id, cls); if (d.ok) { n++; cost += d.cost; } else why ||= d.why; }
if (!n) { sh.did({ ok: false, why: why || 'none' }); return; }
sh.did({ ok: true }, why === 'chits' ? s('army.upSome', { n, cost: num(cost) }) : s('army.upDone', { n, cost: num(cost) }), 'men');
}
const deal = (sh ) => () => {
const c = sh.c, all = everyone(c), plan = dealUpgrades(c), sum = c.mix.reduce((a, b) => a + b, 0) || 1, have = (l ) => all.filter((m) => l.includes(m.cls)).length;
const now = [have(['shieldman']), have(['spearman']), have(['shooter', 'marksman', 'gunner']), have(['rider', 'lancer', 'mounted-gunner']), have(['support', 'sapper', 'medic'])];
const turn = (i , by ) => { c.mix[i] = Math.max(0, Math.min(100, c.mix[i] + by)); sh.render(); }, name = (i ) => s((['mix.0', 'mix.1', 'mix.2', 'mix.3', 'mix.4'] )[i] );
const lines = new Map (); for (const q of plan) { const m = findSoldier(c, q.id) , k = `${m.cls}>${q.cls}|${m.rank}`, l = lines.get(k); if (l) l.n++; else lines.set(k, { a: m, cls: q.cls, n: 1 }); }
return {
title: s('army.dealTitle'), body: [head(s('army.mix')), note(s('army.mixDo')),
...c.mix.map((v, i) => h('div', { class: 's-gift' }, figure({ from: -1, cls: ['shieldman', 'spearman', 'marksman', 'rider', 'medic'][i] , rank: 2, variant: i }), h('span', { class: 's-main' }, h('b', {}, `${name(i)} ${Math.round((v / sum) * 100)}%`), bar(v / sum), h('span', { class: 's-sub' }, s('mix.now', { n: now[i] }))), btn(sh, '−', () => turn(i, -10), { kind: 'small', off: v <= 0 ? whyText('none') : null, label: `${name(i)} ${s('mix.less')}` }), btn(sh, '+', () => turn(i, 10), { kind: 'small', off: v >= 100 ? whyText('top') : null, label: `${name(i)} ${s('mix.more')}` }))),
head(s('army.dealWill')), !plan.length && note(s('army.dealNone')), ...[...lines.values()].map((l) => row({ icon: figure({ ...l.a, cls: l.cls, rank: l.a.rank + 1, variant: l.a.id }), title: s('army.dealLine', { a: className(sh.lang, l.a.cls), b: className(sh.lang, l.cls), n: l.n }), sub: dots(l.a.rank + 1) }))],
foot: plan.length ? [btn(sh, s('army.dealGo', { n: plan.length, cost: num(plan.reduce((n, q) => n + q.cost, 0)) }), () => { for (const q of plan) upgrade(c, q.id, q.cls); sh.did({ ok: true }, s('army.upDone', { n: plan.length, cost: num(plan.reduce((n, q) => n + q.cost, 0)) }), 'men'); }, { kind: 'primary' })] : undefined,
};
};
function paths(sh , m , men , many ) {
const now = statsOf(sh.c, m), can = men.filter(ready), off = can.length ? null : m.rank >= 3 ? whyText('top') : s('army.xpShort', { n: Math.max(0, upgradeXp(m) - m.xp) });
return h('div', { class: 's-paths' }, ...nextClasses(m).map((k) => {
const next = { ...m, cls: k, rank: Math.min(3, m.rank + 1) , mount: true }, st = statsOf(sh.c, next), fee = upgradeCost(sh.c, m, k), special = sIf(`cls.${k}.do`), strong = sIf(`cls.${k}.strong`), weak = sIf(`cls.${k}.weak`);
const kind = nextClasses(m).length === 1 && can.length ? 'primary' : undefined, name = manName(sh.lang, next), one = (n , text ) => btn(sh, text, () => train(sh, can, k, n), { off, label: `${name}: ${text}`, kind });
const go = !many || can.length < 2 ? one(1, s('army.up1', { cost: num(fee) })) : h('div', { class: 's-times' }, ...[1, 10].filter((n) => n < can.length).map((n) => one(n, s('army.upTimes', { n, cost: num(fee * n) }))), one(can.length, s('army.upWhole', { n: can.length, cost: num(fee * can.length) })));
return h('section', { class: 's-path' }, h('div', { class: 's-pathtop' }, figure({ ...next, variant: m.id }), h('div', {}, h('b', {}, manName(sh.lang, next)), dots(next.rank))),
h('div', { class: 's-chgs' }, change(s('power'), power(now), power(st)), change(s('hp'), now.hp, st.hp), change(s('speed'), now.pace, st.pace, pct), st.arms[0] !== now.arms[0] && h('span', {}, s('army.gets', { item: itemName(sh.lang, st.arms[0] ) }))),
special && h('p', {}, special), strong && h('p', { class: 'good' }, s('strong', { what: strong })), weak && h('p', { class: 'bad' }, s('weak', { what: weak })), go);
}));
}
function man(sh , id ) {
return () => {
const m = findSoldier(sh.c, id); if (!m) return null;
const o = sh.c.officers.find((q) => q.men.includes(m)), st = statsOf(sh.c, m), name = manName(sh.lang, m);
return {
title: name, body: [
row({ icon: figure({ ...m, variant: m.id }), title: `${fromName(sh.lang, m.from)} · ${rankName(m.rank)}`, sub: o ? s('army.with', { name: sh.name(o.name) }) : s('army.yours'), more: m.rank < 3 && bar(m.xp / upgradeXp(m), 'xp') }),
facts([s('power'), num(power(st))], [s('hp'), `${num(st.hp * m.hp)} / ${num(st.hp)}`], [s('kills'), m.kills], [s('xp'), m.rank < 3 ? `${m.xp} / ${upgradeXp(m)}` : '–'], [s('weapon'), itemName(sh.lang, st.arms[0] )]),
m.rank < 3 && head(s('army.next')), m.rank < 3 && paths(sh, m, [m], false), m.rank === 3 && note(m.kills >= 8 ? s('army.eliteReady') : s('army.eliteKills', { n: 8 - m.kills })),
!o && btn(sh, s('army.dismiss'), () => sh.ask(s('army.dismissQ', { name }), s('army.dismissBody'), s('army.dismiss'), () => sh.did(dismiss(sh.c, id), s('army.dismissed', { name }), 'men')), { kind: 'danger' }),
],
};
};
}
function group(sh , cls , rank ) {
return () => {
const g = groups(everyone(sh.c)).find((q) => q.cls === cls && q.rank === rank); if (!g) return null;
const men = [...g.men].sort((a, b) => b.xp - a.xp || a.id - b.id), first = men[0] , strong = sIf(`cls.${cls}.strong`), weak = sIf(`cls.${cls}.weak`), n = men.filter(ready).length;
return {
title: `${className(sh.lang, cls)} ×${men.length}`, body: [
h('p', { class: 's-note' }, dots(rank), ` ${rankName(rank)}`), strong && note(s('strong', { what: strong }), 'good'), weak && note(s('weak', { what: weak }), 'bad'),
rank < 3 && head(n ? s('army.canUp', { n }) : s('army.next')), rank < 3 && paths(sh, first, men, true),
head(s('army.men')), ...men.map((m) => row({ icon: figure({ ...m, variant: m.id }), title: manLine(sh, m), sub: `${s('army.manSub', { hp: pct(m.hp), kills: m.kills })}${m.rank < 3 ? ` · ${s('xp')} ${Math.min(m.xp, upgradeXp(m))}/${upgradeXp(m)}` : ''}`, more: m.rank < 3 && bar(m.xp / upgradeXp(m), 'xp'), end: ready(m) && mark('▲', 'good'), on: () => sh.push(man(sh, m.id)) })),
],
};
};
}
const manLine = (sh , m ) => { const o = sh.c.officers.find((q) => q.men.includes(m)); return o ? `${fromName(sh.lang, m.from)} · ${sh.name(o.name)}` : fromName(sh.lang, m.from); };
export function topLine(sh ) {
const c = sh.c, now = RENOWN[c.hero.renownLevel] ;
return h('div', { class: 's-top' }, facts([s('army.band'), `${c.band.length} / ${bandLimit(c)}`], [s('army.wages'), num(wages(c))], [s('army.officers'), `${c.officers.length} / ${now.officers + now.squads}`]),
note(s('army.formula', { b: BAND.base, c: bandLimit(c) - BAND.base - fameMen(c.hero.renown), r: fameMen(c.hero.renown), n: bandLimit(c) })),
guards(c).length > 0 && note(s('army.guards', { n: guards(c).length, w: num(guardPay(c)) })),
note([fameMen(c.hero.renown) < FAME.most ? s('army.more', { n: FAME.per - (c.hero.renown % FAME.per) }) : '', s('army.moreCmd')].filter(Boolean).join(' · ')));
}
export function troops(sh ) {
const all = everyone(sh.c), can = all.filter(ready);
const line = (g ) => { const n = g.men.filter(ready).length, st = statsOf(sh.c, g.men[0] ), hurt = g.men.filter((m) => m.hp < 0.5).length; return row({ icon: figure(g), title: `${className(sh.lang, g.cls)} ×${g.men.length}`, sub: h('span', {}, dots(g.rank), ` ${s('army.rating', { n: num(power(st)) })}${hurt ? ` · ${s('army.hurt', { n: hurt })}` : ''}`), end: n > 0 && mark(s('army.nUp', { n }), 'good'), on: () => sh.push(group(sh, g.cls, g.rank)) }); };
return {
title: s('army.title'), body: [topLine(sh), lifeRow(sh), ...groups(all).map(line), !all.length && note(s('army.none')), can.length > 0 && note(s('army.choose', { n: can.length }))],
foot: can.length ? [btn(sh, s('army.deal', { n: can.length }), () => sh.push(deal(sh)), { kind: 'primary' })] : undefined,
};
}
