/*! OpLord (c) 2026 littleapp.link */
import { overlordFilm } from '../finale.js';
import { END, ENDINGS, reached } from '../../core/campaign/endings.js';
import { wages } from '../../core/campaign/band.js';
import { LAWS, LAW, law, lawSlots, setLaw } from '../../core/campaign/build.js';
import { allied, alliesOf, allyLeft, inTruce, might, mood, truceLeft } from '../../core/campaign/diplomacy.js';
import { stage } from '../../core/campaign/hero.js';
import { SITES, kindOf } from '../../core/campaign/places.js';
import { servicePay } from '../../core/campaign/politics.js';
import { loyaltyADay, taxOf } from '../../core/campaign/sites.js';
import { LEGION, YOU, } from '../../core/campaign/types.js';
import { POWERS, garrisonOf, governorOf, holds, seatOf } from '../../core/campaign/wars.js';
import { h } from '../../dom.js';
import { itemPic, propPic, shipPic } from './pics.js';
import { s, } from '../../i18n/sheets.js';
import { flag, person } from '../../art/index.js';
import { family } from './town.js';
import { renownBlock, titleName } from './bag.js';
import { BANNER_COLORS, BANNER_SHAPES } from './banner.js';
import { colorOf, bar, btn, facts, head, mark, note, num, pic, plate, row, signed, whyText, } from './kit.js';
import { armyDistance, whereTo } from './places.js';
import { nearestOf, powerActions, relation, seatText, signs, warsOf } from './powers.js';
import { campPage, manage } from './site.js';
import { daysThere, keeper } from '../../core/campaign/camp.js';
import { stands } from '../../core/campaign/motion.js';
import { SHIPS } from '../../core/campaign/sea.js';
import { council, motionText } from './hall.js';
import { base } from './harbour.js';
function standing(n ) {
const at = (v ) => `left:${(v + 100) / 2}%`;
return h('span', { class: 's-stand', role: 'img', 'aria-label': s('standing.n', { n: num(n) }) }, h('i', { class: n <= -30 ? 'bad' : n >= 50 ? 'good' : '', style: `left:${Math.min(50, (n + 100) / 2)}%;width:${Math.abs(n) / 2}%` }), h('u', { style: at(-30) }), h('u', { class: 'mid', style: at(0) }), h('u', { style: at(50) }), h('em', { style: at(n) }));
}
const power = (sh , p ) => () => {
const c = sh.c, foes = warsOf(sh, p), n = Math.round(c.standing[p] ?? 0), r = relation(sh, p), at = nearestOf(sh, p);
return { title: sh.powerName(p), body: [
row({ icon: plate(sh, p), title: h('span', {}, mark(r.text, r.tone), ` ${s('standing.n', { n: num(n) })}`), sub: s('pw.sitesSeat', { n: holds(c, p), seat: seatText(sh, p) }) }), standing(n), h('p', { class: 's-scale', 'aria-hidden': 'true' }, h('span', { style: 'left:35%' }, s('pw.scale30')), h('span', { style: 'left:75%' }, s('pw.scale50'))),
!c.gone[p] && facts([s('pw.might'), num(might(c, p))], [s('pw.mood'), s(`mood.${mood(c, p)}`)]),
allied(c, YOU, p) && note(s('pw.allied', { n: allyLeft(c, YOU, p) }), 'good'), inTruce(c, YOU, p) && note(s('pw.truce', { n: truceLeft(c, YOU, p) }), 'good'),
...(alliesOf(c, p).length ? [head(s('pw.allies')), h('p', { class: 's-signs' }, ...alliesOf(c, p).map((q) => h('span', {}, plate(sh, q), ` ${sh.powerName(q)}`)))] : []),
!c.gone[p] && note(s('pw.good', { list: s(n >= 50 ? 'pw.g50' : n >= 40 ? 'pw.g40' : n >= 15 ? 'pw.g15' : n >= 10 ? 'pw.g10' : n > -30 ? 'pw.g0' : 'pw.gm') })),
head(s('pw.fights')), foes.length ? h('p', { class: 's-signs' }, ...foes.map((q) => h('span', {}, plate(sh, q), ` ${sh.powerName(q)}`))) : note(s('pw.noWar')),
head(s('pw.actions')), ...powerActions(sh, p),
at !== null && btn(sh, s('pw.goto', { site: sh.name(SITES[at] .name), where: whereTo(c, SITES[at] .x, SITES[at] .y) }), () => sh.ctx.travel(SITES[at] .x, SITES[at] .y, sh.name(SITES[at] .name))),
] };
};
const powers = (sh ) => {
const c = sh.c, rank = (p ) => (c.gone[p] ? 1 : 0);
return { title: s('realm.title'), body: [note(s('pw.how')), ...[...POWERS].sort((a, b) => rank(a) - rank(b) || a - b).map((p) => {
const r = relation(sh, p), foes = warsOf(sh, p);
return row({ icon: plate(sh, p), title: h('span', { class: 's-line' }, sh.powerName(p), mark(r.text, r.tone)), sub: h('span', { class: 's-line' }, s('pw.sites', { n: holds(c, p) }), foes.length > 0 && h('span', { class: 's-minis', role: 'img', 'aria-label': `${s('pw.fights')}: ${foes.map(sh.powerName).join(', ')}` }, '⚔', ...signs(sh, foes, 6))), more: !c.gone[p] && standing(c.standing[p] ?? 0), cls: c.gone[p] ? 'dim' : '', on: () => sh.push(power(sh, p)) });
})] };
};
const holdings = (sh ) => {
const c = sh.c, mine = SITES.filter((q) => q.kind !== 'settlement' && c.sites[q.id] .owner === YOU), tax = SITES.reduce((n, q) => n + (c.sites[q.id] .owner === YOU ? taxOf(c, q.id) : 0), 0), pay = servicePay(c), out = wages(c), net = tax + pay - out, days = net < 0 ? Math.floor(c.hero.chits / -net) : 99;
return { title: s('realm.title'), body: [
c.realm.motion && stands(c, c.realm.motion) && row({ icon: itemPic('poster'), title: s('hall.title'), sub: motionText(sh, c.realm.motion), cls: 'lead', on: () => sh.push(council(sh)) }),
...(c.realm.camp ? [c.realm.camp.site].map((q) => { const o = keeper(c), v = { d: daysThere(c), n: garrisonOf(c, q) }; return row({ icon: sitePic(SITES[q] .kind), title: s('hold.siege', { site: sh.name(SITES[q] .name) }), sub: o ? s('hold.siege.sub', { ...v, name: sh.name(o.name) }) : s('hold.siege.you', v), cls: 'lead', on: () => sh.push(campPage(sh, q)) }); }) : []),
row({ icon: propPic(['tent', 0]), title: s('base.title'), sub: c.realm.base ? s('base.row', { n: c.realm.base.men.length, where: whereTo(c, c.realm.base.x, c.realm.base.y) }) : s('base.rowNone'), on: () => sh.push(base(sh)) }),
c.realm.ship && row({ icon: shipPic(c.realm.ship.kind, colorOf(YOU)), title: `${s('sea.yours')} · ${s(`ship.${c.realm.ship.kind}`)}`, sub: `${s('sea.state', { hp: num(Math.max(0, c.realm.ship.hp)), max: SHIPS[c.realm.ship.kind].hp })} · ${whereTo(c, c.realm.ship.x, c.realm.ship.y)}` }),
facts([s('hold.tax'), num(tax)], pay > 0 && [s('hold.pay'), num(pay)], [s('hold.wages'), `−${num(out)}`], [s('hold.net'), h('b', { class: net < 0 ? 'bad' : 'good' }, signed(net))]),
days < 5 && note(s('hold.short', { n: days }), 'bad'), !mine.length && note(s('hold.none')),
...mine.sort((a, b) => taxOf(c, b.id) - taxOf(c, a.id)).map((q) => { const st = c.sites[q.id] , g = governorOf(c, q.id), l = Math.round(st.loyalty); return row({ icon: sitePic(q.kind), title: `${sh.name(q.name)} · ${sh.name(kindOf(q.id).name)}`, sub: s('hold.line', { tax: num(taxOf(c, q.id)), men: garrisonOf(c, q.id), gov: g ? sh.name(g.name) : s('hold.noGov') }), more: h('span', { class: 's-line' }, h('small', {}, `${s('calm')} ${l} (${signed(loyaltyADay(c, q.id))})`), bar(l / 100, l < 25 ? 'bad' : 'good')), end: st.fief ? mark(s('site.fief')) : s('metres', { n: num(armyDistance(c, q.id)) }), on: () => sh.push(manage(sh, q.id)) }); }),
...(mine.length > 1 ? [head(s('law.head'), `${c.realm.laws.length} / ${lawSlots(c)}`), note(s('law.how', { n: LAW.cost })), ...LAWS.map((l) => { const on = law(c, l), can = on ? { ok: true } : sh.dry((d) => setLaw(d, l, true)); return row({ icon: lawPic(l), title: s(`law.${l}`), sub: s(`law.${l}.do`), cls: on ? 'sel' : '', end: btn(sh, s(on ? 'law.off' : 'law.on'), () => sh.did(setLaw(c, l, !on)), { kind: 'small', off: can.ok ? null : whyText(can.why) }) }); })] : []),
] };
};
function looks(sh ) {
const l = sh.c.hero.look, next = (k , n ) => () => { l[k] = (l[k] + 1) % n; sh.render(); };
return [head(s('look.head')), h('div', { class: 's-banner' }, pic(person({ side: 'you', cls: 'none', weapon: 'machete', variant: 0, mine: false, dress: l }, 'front', 'walk0'), 4), h('div', { class: 's-looks' }, ...([['skin', 5], ['hair', 5], ['face', 5], ['coat', 10], ['hat', 10]] ).map(([k, n]) => btn(sh, `${s(`look.${k}`)} ${l[k] + 1} / ${n}`, next(k, n)))))];
}
const you = (sh ) => {
const c = sh.c, n = stage(c), lord = n >= 3 || holds(c, YOU) > 0, b = c.hero.banner, col = (i ) => BANNER_COLORS[i % BANNER_COLORS.length] ;
const colours = (k ) => h('div', { class: 's-colours', role: 'group', 'aria-label': s(`ban.${k}`) }, ...BANNER_COLORS.map((q, i) => h('button', { type: 'button', style: `background:${q}`, 'aria-label': s('ban.colour', { n: i + 1 }), 'aria-pressed': b[k] === i ? 'true' : 'false', onclick: () => { b[k] = i; sh.render(); } }, b[k] === i ? '✓' : '')));
const field = (label , value , max , set ) => { const el = h('input', { type: 'text', value, maxlength: max, autocomplete: 'off', onchange: () => { set([...el.value.trim()].slice(0, max).join('')); sh.render(); } }); return h('label', { class: 's-field' }, s(label), el); };
return { title: s('realm.title'), body: [
head(s('you.title')), h('ol', { class: 's-ladder' }, ...[0, 1, 2, 3, 4, 5].map((i) => h('li', { class: i === n ? 'now' : i < n ? 'done' : '' }, h('b', {}, titleName(c, i)), h('span', {}, i === n ? s('you.now') : i < n ? '✓' : s((['title.0.how', 'title.1.how', 'title.2.how', 'title.3.how', 'title.4.how', 'title.5.how'] )[i] ))))),
...renownBlock(sh), ...family(sh), ...looks(sh), head(s('ban.head')), ...(lord ? [
h('div', { class: 's-banner' }, pic(flag(col(b.a), col(b.b), b.shape, b.mark, 0), 4), h('div', {}, field('ban.name', c.hero.power, 16, (v) => { c.hero.power = v; }), field('ban.mark', b.mark, 1, (v) => { b.mark = v; }))),
h('div', { class: 's-shapes', role: 'group', 'aria-label': s('ban.shape') }, ...Array.from({ length: BANNER_SHAPES }, (_, i) => h('button', { type: 'button', 'aria-label': `${s('ban.shape')} ${i + 1}`, 'aria-pressed': b.shape === i ? 'true' : 'false', onclick: () => { b.shape = i; sh.render(); } }, pic(flag(col(b.a), col(b.b), i, b.mark, 0), 2)))),
note(s('ban.a')), colours('a'), note(s('ban.b')), colours('b'),
] : [note(s('ban.later'))]),
] };
};
const win = (sh ) => {
const c = sh.c, others = POWERS.filter((p) => p !== LEGION), done = others.filter((p) => c.gone[p] || c.sworn[p]), seat = seatOf(LEGION), anvil = c.sites[seat] .owner === YOU, last = others.filter((p) => !done.includes(p)).sort((a, b) => holds(c, a) - holds(c, b));
return { title: s('realm.title'), body: [
c.won && note(s('win.done'), 'good'), c.won && btn(sh, s('film.again'), () => sh.ctx.film(overlordFilm(c))), note(s('win.how')), head(s('win.powers'), `${done.length} / ${others.length}`), bar(done.length / others.length, 'xp wide'),
row({ icon: plate(sh, LEGION), title: s('win.anvil', { site: sh.name(SITES[seat] .name) }), sub: anvil ? s('win.held') : s('win.heldBy', { power: sh.powerName(c.sites[seat] .owner) }), end: mark(anvil ? '✓' : '✕', anvil ? 'good' : '') }),
head(s('end.head')), ...ENDINGS.map((e) => row({ icon: itemPic(reached(c, e) ? 'star' : 'book'), title: s(`end.${e}`), sub: s(`end.${e}.how`, { n: END.friends, k: END.standing, m: END.realm }), end: reached(c, e) ? btn(sh, s('film.again'), () => sh.ctx.film(e), { kind: 'small', label: `${s('film.again')} ${s(`end.${e}`)}` }) : mark('✕', '') })),
head(s('win.left')), ...last.map((p) => row({ icon: plate(sh, p), title: sh.powerName(p), sub: holds(c, p) === 1 ? s('win.one') : s('pw.sites', { n: holds(c, p) }), on: () => sh.push(power(sh, p)) })),
...(done.length ? [head(s('win.donehead')), h('p', { class: 's-signs' }, ...done.map((p) => h('span', {}, plate(sh, p), ` ${sh.powerName(p)} · ${s(c.gone[p] ? 'rel.gone' : 'rel.sworn')}`)))] : []),
] };
};
const LAWP = { conscription: 'swords', 'free-trade': 'coins', 'land-grants': 'standard', curfew: 'sleep', 'public-works': 'hard-hat', 'open-gates': 'heart' };
const lawPic = (l ) => itemPic(LAWP[l] ?? 'book'), sitePic = (k ) => propPic(k === 'citadel' ? ['hall', 0] : k === 'city' ? ['house1', 0] : k === 'town' ? ['house0', 0] : ['wall-tower', 0]);
export const realm = (sh ) => () => ({ ...(sh.tab === 'holdings' ? holdings(sh) : sh.tab === 'you' ? you(sh) : sh.tab === 'win' ? win(sh) : powers(sh)), tabs: [['powers', s('tab.powers')], ['holdings', s('tab.holdings')], ['you', s('tab.you')], ['win', s('tab.win')]] });
