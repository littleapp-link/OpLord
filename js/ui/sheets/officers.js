/*! OpLord (c) 2026 littleapp.link */
import { appoint, headOf, headsFree } from '../../core/campaign/heads.js';
import { hostile } from '../../core/campaign/politics.js';
import { JAIL, escapeChance, exchange, jailers, swapFor } from '../../core/campaign/jail.js';
import { isNight } from '../../core/campaign/clock.js';
import { duties, dutyLine } from './govern.js';
import { armyDistance } from './places.js';
import { bandLimit, officerStats, power } from '../../core/campaign/band.js';
import { HIRES, OFFICER, assign, buyBack, buyBackPrice, canRaise, companionFee, dismissOfficer, gift, giveMen, hireCompanion, menMost, askIn, offerChance, offerCommander, officerOf, officerPay, place, promotable, promote, raise, ransom, ransomOf, release, chiefs, leaders, roomFor, slots, squads, swapWith, takeMen } from '../../core/campaign/officers.js';
import { LEGION, YOU, } from '../../core/campaign/types.js';
import { zones } from '../../core/campaign/patrol.js';
import { setAuto, stanceOf, } from '../../core/campaign/lead.js';
import { atWar } from '../../core/campaign/wars.js';
import { SITES } from '../../core/campaign/places.js';
import { xpNeeded, FAME, fameMen } from '../../core/campaign/hero.js';
import { COMPANIONS, OFFICER_RANKS, RENOWN } from '../../data/tables.js';
import { h } from '../../dom.js';
import { s, } from '../../i18n/sheets.js';
import { topLine } from './army.js';
import { itemPic, mountPic, propPic } from './pics.js';
import { bar, btn, className, facts, figure, head, manName, mark, moveRows, note, num, pct, pick, row, signed, whyText, } from './kit.js';
const face = (o ) => figure({ from: o.from, cls: o.cls, rank: 3, variant: o.variant }, true);
const siteName = (sh , id ) => sh.name(SITES[id] .name);
export function postText(sh , o ) {
const p = o.post, auto = o.auto && p.k === 'field';
if (auto) return s('post.autoOn', { post: postText(sh, { ...o, auto: false }) });
if (o.post.k === 'field' && o.post.order === 'patrol' && o.post.site === null) { const m = sh.c.armies.find((q) => q.officer === o.id), l = zones(sh.c).get(o.id) ?? []; if (m && m.target >= 0 && l.length) return s('post.patrolTo', { site: siteName(sh, m.target), n: l.length }); }
switch (p.k) {
case 'governor': case 'drill': return s(`post.${p.k}At`, { site: siteName(sh, p.site) });
case 'field': return s(`post.${p.order}`, { site: p.site === null ? '' : siteName(sh, p.site) }).trim();
case 'hurt': return s('post.hurt', { n: Math.max(1, Math.ceil((p.until - sh.c.t) / 480)) });
case 'held': return s('post.held', { power: sh.powerName(p.by), site: sh.name(SITES[p.site] .name) });
default: return s(`post.${p.k}`);
}
}
export function choose(sh , title , ids , on , empty ) {
return () => ({ title, body: ids.length ? [...ids].sort((a, b) => armyDistance(sh.c, a) - armyDistance(sh.c, b)).slice(0, 40).map((id) => row({ title: siteName(sh, id), sub: `${sh.powerName(sh.c.sites[id] .owner)} · ${s('metres', { n: num(armyDistance(sh.c, id)) })}`, on: () => on(id) })) : [note(empty)] });
}
const POST = { 'post.wing': () => itemPic('standard'), 'post.governor': () => itemPic('star'), 'post.drill': () => itemPic('swords'), 'post.join': () => itemPic('road-boots'), 'post.go.attack': () => propPic(['catapult', 0]), 'post.go.defend': () => itemPic('shield'), 'post.patrol': () => mountPic('horse'), 'post.idle': () => itemPic('sleep') };
const postPic = (k ) => (POST[k] ?? (() => itemPic('book')))();
const posting = (sh , id ) => () => {
const o = officerOf(sh.c, id); if (!o) return null;
const mine = SITES.filter((q) => q.kind !== 'settlement' && sh.c.sites[q.id] .owner === YOU).map((q) => q.id), foes = SITES.filter((q) => q.kind !== 'settlement' && atWar(sh.c, YOU, sh.c.sites[q.id] .owner)).map((q) => q.id);
const set = (post , deep = 1) => { if (sh.did(assign(sh.c, o, post), undefined, 'men')) { for (let i = 0; i < deep; i++) sh.pop(); sh.say(`${s('off.posted', { name: sh.name(o.name), post: postText(sh, o) })}${o.post.k === 'governor' && (o.duty.build || o.duty.hire || o.duty.train) ? ` ${s('gov.posted', { n: o.duty.budget })}` : ''}`, 'good'); } };
const now = o.post.k !== 'field' ? `post.${o.post.k}` : o.post.order === 'attack' || o.post.order === 'defend' ? `post.go.${o.post.order}` : `post.${o.post.order}`;
const here = { x: sh.c.x, y: sh.c.y }, field = o.rank < 1 ? whyText('rank') : null, needSite = mine.length ? null : whyText('site');
const line = (k , sub , on , off ) => row({ icon: postPic(k), title: s(k), sub: off ?? s(sub), cls: off ? 'dim' : k === now ? 'sel' : '', on: () => (off ? sh.say(off, 'bad') : on()) });
const at = (title , ids , make ) => sh.push(choose(sh, s(title), ids, (q) => set(make(q), 2), s('off.noSite')));
return { title: s('off.post'), body: [
row({ icon: itemPic('book'), title: s('post.auto'), sub: field ?? s('post.auto.do'), cls: field ? 'dim' : o.auto ? 'sel' : 'lead', on: () => { if (sh.did(setAuto(sh.c, o, !o.auto), undefined, 'men')) { sh.pop(); sh.say(s('off.posted', { name: sh.name(o.name), post: postText(sh, o) }), 'good'); } } }),
line('post.wing', 'post.wing.do', () => set({ k: 'wing' }), null), line('post.governor', 'post.governor.do', () => at('off.where', mine, (site) => ({ k: 'governor', site })), needSite), line('post.drill', 'post.drill.do', () => at('off.where', mine, (site) => ({ k: 'drill', site })), needSite),
head(s('post.field')), line('post.join', 'post.join.do', () => set({ k: 'field', order: 'join', site: null, ...here }), field), line('post.go.attack', 'post.attack.do', () => at('off.target', foes, (site) => ({ k: 'field', order: 'attack', site, ...here })), field),
line('post.go.defend', 'post.defend.do', () => at('off.where', mine, (site) => ({ k: 'field', order: 'defend', site, ...here })), field ?? needSite), line('post.patrol', 'post.patrol.do', () => set({ k: 'field', order: 'patrol', site: null, ...here }), field),
line('post.idle', 'post.idle.do', () => set({ k: 'idle' }), null),
] };
};
const menOf = (sh , id ) => () => {
const o = officerOf(sh.c, id); if (!o) return null;
const room = menMost(sh.c, o) - o.men.length, back = bandLimit(sh.c) - sh.c.band.length;
return { title: s('off.menOf', { name: sh.name(o.name) }), body: [
head(s('off.his'), `${o.men.length} / ${menMost(sh.c, o)}`), !o.men.length && note(s('off.noMen')), ...moveRows(sh, o.men, back, 'off.take', '−', (ids) => sh.did(takeMen(sh.c, o, ids), undefined, 'men'), { with: sh.c.band, go: (a, b) => swapWith(sh.c, o, b, a) }),
head(s('off.withYou'), `${sh.c.band.length} / ${bandLimit(sh.c)}`), !sh.c.band.length && note(s('army.none')), ...moveRows(sh, sh.c.band, room, 'off.give', '+', (ids) => sh.did(giveMen(sh.c, o, ids), undefined, 'men'), { with: o.men, go: (a, b) => swapWith(sh.c, o, a, b) }),
] };
};
function prison(sh , o ) {
const c = sh.c, p = o.post; if (p.k !== 'held') return []; const S = SITES[p.site] , k = swapFor(c, o), near = Math.hypot(S.x - c.x, S.y - c.y) <= S.r + 90, n = jailers(c, p.site, isNight(c));
return [k && btn(sh, s('jail.swap', { name: sh.name(k.name) }), () => sh.did(exchange(c, o), s('off.backAgain', { name: sh.name(o.name) }), 'men')), note(s('jail.where', { site: sh.name(S.name), p: pct(escapeChance(o)) })),
near ? btn(sh, s('jail.break', { n }), () => sh.ask(s('jail.breakQ', { site: sh.name(S.name) }), s(hostile(c, p.by) ? 'jail.breakBody' : 'jail.breakPeace', { n, m: JAIL.few, night: jailers(c, p.site, true) }), s('jail.go'), () => { if (sh.ctx.breakIn(o.id)) return; sh.say(s('ring.cannot'), 'bad'); }), { kind: 'primary' }) : btn(sh, s('jail.ride', { site: sh.name(S.name) }), () => sh.ctx.travel(S.x, S.y, sh.name(S.name)), { kind: 'primary' })];
}
export const officerPage = (sh , id ) => () => {
const o = officerOf(sh.c, id); if (!o) return null;
const c = sh.c, name = sh.name(o.name), up = canRaise(c, o), next = OFFICER_RANKS[o.rank + 1], held = o.post.k === 'held';
const giftRow = (g ) => h('div', { class: 's-gift' }, h('span', { class: 's-main' }, h('b', {}, `${s(`gift.${g}`)} ${o[g]}`), bar(o[g] / 100), h('span', { class: 's-sub' }, s(`gift.${g}.do`))), o.points > 0 && btn(sh, '+1', () => sh.did(place(c, o, g), undefined, 'men'), { kind: 'small', label: `${s(`gift.${g}`)} +1` }));
return {
title: name, body: [
row({ icon: face(o), title: `${sh.name(OFFICER_RANKS[o.rank] .name)} · ${manName(sh.lang, { from: o.from, cls: o.cls, rank: 3 })}`, sub: postText(sh, o) }),
facts([s('level'), o.level], [s('power'), num(power(officerStats(c, o)))], [s('renown'), num(o.fame)], [s('off.merits'), o.merits], [s('off.pay'), officerPay(o)]), note(s('off.fame', { n: fameMen(o.fame, FAME.officerMost), max: FAME.officerMost })),
h('p', { class: 's-note' }, h('b', {}, s(`trait.${o.trait}`)), ` ${s(`trait.${o.trait}.do`)}`), o.companion !== null && note(s(`comp.${o.companion}` ), 'good'),
h('div', { class: 's-gift' }, h('span', { class: 's-main' }, h('b', {}, `${s('loyalty')} ${o.loyalty}`), bar(o.loyalty / 100, o.loyalty < OFFICER.warn ? 'bad' : 'good'), o.loyalty < OFFICER.warn && h('span', { class: 's-sub bad' }, s('off.low'))), !held && btn(sh, s('off.present', { n: OFFICER.presentPrice }), () => sh.did(gift(c, o), s('off.thanks', { name, n: OFFICER.present })), { kind: 'small' })),
held ? btn(sh, s('off.buyBack', { n: num(buyBackPrice(o)) }), () => sh.did(buyBack(c, o), s('off.backAgain', { name }), 'men'), { kind: 'primary', off: o.post.k === 'held' && o.post.by === LEGION ? whyText('legion') : null }) : null, ...prison(sh, o),
!held && row({ title: s('off.post'), sub: postText(sh, o), cls: o.post.k === 'hurt' ? 'dim' : '', on: () => (o.post.k === 'hurt' ? sh.why('hurt') : sh.push(posting(sh, id))) }),
o.post.k === 'governor' && row({ title: s('gov.title'), sub: dutyLine(o), cls: 'lead', on: () => sh.push(duties(sh, id)) }),
!held && row({ title: s('off.menRow'), sub: `${o.men.length} / ${menMost(c, o)}`, on: () => sh.push(menOf(sh, id)) }),
head(s('off.gifts'), o.points > 0 ? s('off.points', { n: o.points }) : s('off.nextLevel', { n: xpNeeded(o.level) - o.xp })), giftRow('command'), giftRow('valour'), giftRow('wits'),
next && head(s('off.nextRank', { rank: sh.name(next.name), n: next.men })), next && note(s('off.needs', { level: next.level, merits: next.merits, renown: sh.name(RENOWN.find((q) => q.name.en === next.renown) .name) })),
next && btn(sh, s('off.raise', { rank: sh.name(next.name), n: next.fee }), () => sh.did(raise(c, o), s('off.raised', { name, rank: sh.name(next.name) }), 'men'), { off: up.ok ? null : whyText(up.why), kind: up.ok ? 'primary' : undefined }),
!held && btn(sh, s('off.dismiss'), () => sh.ask(s('off.dismissQ', { name }), o.companion !== null ? s('off.dismissComp', { n: o.men.length }) : s('off.dismissBody', { n: o.men.length }), s('off.dismiss'), () => sh.did(dismissOfficer(c, o), s('off.gone', { name }), 'men')), { kind: 'danger' }),
],
};
};
const captive = (sh , id ) => () => {
const c = sh.c, k = c.commanders.find((q) => q.id === id && q.state === 'caught'); if (!k) return null;
const name = sh.name(k.name), no = sh.dry((d) => (askIn(d, id) ? 'wait' : d.hero.renownLevel < 4 ? 'renown4' : !roomFor(d) ? 'slots' : null));
return { title: name, body: [
row({ icon: figure({ from: k.power, cls: k.cls, rank: 3, variant: k.id }, true), title: className(sh.lang, k.cls), sub: s('off.commander', { power: sh.powerName(k.power) }) }),
facts([s('gift.command'), k.command], [s('gift.valour'), k.valour], [s('gift.wits'), k.wits], [s('renown'), num(k.fame)], [s('off.trait'), s(`trait.${k.trait}`)]), note(s(`trait.${k.trait}.do`)),
btn(sh, s('off.offer', { n: pct(offerChance(c, k)) }), () => { const d = offerCommander(c, id); if (sh.did(d, s('off.joined', { name }), 'men') && d.ok) sh.pop(); }, { kind: 'primary', off: no === 'wait' ? s('off.offerWait', { n: askIn(c, id) }) : no ? whyText(no) : null }), note(s('off.offerOnce', { n: signed(k.like) })),
btn(sh, s('off.ransom', { n: num(ransomOf(k)) }), () => sh.did(ransom(c, id), (d) => s('off.ransomed', { n: num(d.chits) }))), btn(sh, k.power === LEGION ? s('off.releaseLegion') : s('off.release', { n: OFFICER.letGo }), () => sh.did(release(c, id), s('off.released', { name }))),
] };
};
export const companionRow = (sh , i ) => {
const k = COMPANIONS[i] , g = HIRES[i] , fee = companionFee(sh.c, i), off = sh.dry((c) => hireCompanion(c, i));
return h('div', { class: 's-block' }, row({ icon: figure({ from: -1, cls: k.cls, rank: 3, variant: i }, true), title: `${sh.name(k.name)} · ${className(sh.lang, k.cls)}`, sub: `${s('gift.command')} ${g.command} · ${s('gift.valour')} ${g.valour} · ${s('gift.wits')} ${g.wits}` }),
note(s(`comp.${i}` ), 'good'), btn(sh, fee ? s('off.hire', { n: fee }) : s('off.hireFree'), () => sh.did(hireCompanion(sh.c, i), s('off.joined', { name: sh.name(k.name) }), 'men'), { off: off.ok ? null : whyText(off.why) }));
};
const headPage = (sh , g ) => () => {
const c = sh.c, now = headOf(c, g), list = headsFree(c), take = (id , text ) => { if (sh.did(appoint(sh.c, g, id), undefined, 'men')) { sh.pop(); sh.say(text, 'good'); } };
return { title: s(`head.${g}` ), body: [note(s('head.pick')), now && row({ icon: face(now), title: sh.name(now.name), sub: s('head.takeOff'), cls: 'sel', on: () => take(null, s('head.off')) }),
...list.map((o) => row({ icon: face(o), title: `${sh.name(o.name)} · ${sh.name(OFFICER_RANKS[o.rank] .name)}`, sub: `${s(`trait.${o.trait}`)} · ${s('off.nMen', { n: o.men.length })}`, on: () => take(o.id, s('head.on', { name: sh.name(o.name), g: s(`head.${g}` ) })) })), !list.length && note(s('head.nobody'))] };
};
export function officers(sh ) {
const c = sh.c, free = squads(c) - leaders(c), next = RENOWN[c.hero.renownLevel + 1], able = promotable(c), caught = c.commanders.filter((k) => k.state === 'caught');
return { title: s('army.title'), body: [
topLine(sh), facts([s('off.squads'), `${leaders(c)} / ${squads(c)}`], [s('off.chiefs'), `${chiefs(c)} / ${slots(c)}`]), note(s('off.twoKinds')),
...c.officers.map((o) => row({ icon: face(o), title: `${sh.name(o.name)} · ${sh.name(OFFICER_RANKS[o.rank] .name)}`, sub: `${postText(sh, o)} · ${s('off.nMen', { n: o.men.length })}`, more: h('span', { class: 's-line' }, h('small', {}, `${s('loyalty')} ${o.loyalty}`), bar(o.loyalty / 100, o.loyalty < OFFICER.warn ? 'bad' : 'good')),
end: canRaise(c, o).ok ? mark(s('off.canRaise'), 'good') : o.points > 0 ? mark(`+${o.points}`, 'good') : o.loyalty < OFFICER.warn ? mark('!', 'bad') : null, on: () => sh.push(officerPage(sh, o.id)) })),
...(c.officers.some((o) => o.rank > 0) ? [head(s('stance.head'), `${c.officers.filter((o) => o.auto).length} / ${c.officers.filter((o) => o.rank > 0).length}`), note(s('stance.how')), pick([0, 1, 2].map((i) => ({ label: s(`stance.${i }`), sub: s(`stance.${i }.do`), sel: stanceOf(c) === i, on: () => { c.flags['stance'] = i; sh.render(); } }))), h('div', { class: 's-pair' }, btn(sh, s('stance.all'), () => { for (const o of c.officers) if (o.rank > 0) setAuto(c, o, true); sh.did({ ok: true }, undefined, 'men'); }), btn(sh, s('stance.none'), () => { for (const o of c.officers) o.auto = false; sh.render(); })), head(s('hire.head')), note(s('hire.how')), pick([0, 1].map((i) => ({ label: s(i ? 'hire.off' : 'hire.on'), sel: (c.flags['nohire'] ?? 0) === i, on: () => { if (i) c.flags['nohire'] = 1; else delete c.flags['nohire']; sh.render(); } })))] : []),
c.officers.length > 0 && head(s('head.title')), c.officers.length > 0 && note(s('head.how')), ...(c.officers.length ? [1, 2, 3, 4].map((g) => { const o = headOf(c, g); return row({ icon: o ? face(o) : itemPic('standard'), title: s(`head.${g}` ), sub: o ? s('head.led', { name: sh.name(o.name), n: o.men.length }) : s('head.none'), cls: o ? '' : 'dim', on: () => sh.push(headPage(sh, g)) }); }) : []),
free > 0 && row({ icon: itemPic('star'), title: `${s('off.place')} ×${free}`, sub: s('off.placeSub'), cls: 'empty' }), next && note(s('off.nextPlace', { name: sh.name(next.name), a: next.squads - squads(c), b: next.officers - slots(c) })), !next && note(s('off.moreAt', { n: num((Math.max(0, Math.floor((c.hero.renown - OFFICER.moreFrom) / OFFICER.moreEach)) + 1) * OFFICER.moreEach + OFFICER.moreFrom) })),
caught.length > 0 && head(s('off.caught')), ...caught.map((k) => row({ icon: figure({ from: k.power, cls: k.cls, rank: 3, variant: k.id }, true), title: sh.name(k.name), sub: s('off.commander', { power: sh.powerName(k.power) }), on: () => sh.push(captive(sh, k.id)) })),
head(s('off.promoteHead')), note(able.length ? s('off.promoteDo') : s('off.promoteHow', { n: OFFICER.kills })),
...able.map((m) => row({ icon: figure({ ...m, variant: m.id }), title: manName(sh.lang, m), sub: s('off.killsPower', { n: m.kills, p: num(power(officerStats(c, { ...blank, cls: m.cls, from: m.from }))) }), end: btn(sh, s('off.promote'), () => { const d = promote(c, m.id); if (sh.did(d, undefined, 'men') && d.ok) { const o = officerOf(c, d.id) ; sh.push(officerPage(sh, o.id)); sh.say(s('off.newName', { name: sh.name(o.name), trait: s(`trait.${o.trait}`) }), 'good'); } }, { kind: 'small', off: free > 0 ? null : whyText('slots') }) })),
] };
}
const blank = { id: -1, name: { en: '', zh: '' }, cls: '', from: -1, companion: null, variant: 0, level: 1, xp: 0, points: 0, command: 40, valour: 40, wits: 40, loyalty: 60, trait: 'wall', rank: 0, merits: 0, fame: 0, men: [], post: { k: 'idle' }, warned: false, auto: false, duty: { build: false, hire: false, train: false, aim: 0, budget: 100, pot: 0, last: [] } };
