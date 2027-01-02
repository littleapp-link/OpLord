/*! OpLord (c) 2026 littleapp.link */
import { specialOf } from '../../core/campaign/trade.js';
import { SITES, kindOf } from '../../core/campaign/places.js';
import { hostile } from '../../core/campaign/politics.js';
import { servicesOf, taxOf } from '../../core/campaign/sites.js';
import { RAIDERS, YOU } from '../../core/campaign/types.js';
import { garrisonOf } from '../../core/campaign/wars.js';
import { regionAt } from '../../core/world/layout.js';
import { isSea } from '../../core/world/sea.js';
import { h } from '../../dom.js';
import { chart } from '../chart.js';
import { s } from '../../i18n/sheets.js';
import { btn, clockText, facts, mark, num, plate, row, itemName } from './kit.js';
import { itemPic, jobPic } from './pics.js';
import { standingIn, whereTo } from './places.js';
import { relation } from './powers.js';
import { manage } from './site.js';
import { banner, roomy } from './street.js';
export function map(sh ) {
const c = sh.c, strip = h('div', { class: 's-strip', 'aria-live': 'polite' }), aside = h('aside', { class: 's-side' });
let pickSite = null, spot = null, len = 0;
const ch = chart(sh, false, (t) => show(t.site, t.spot)), show = (id , at , move = false) => { pickSite = id; spot = at; len = ch.show(id, at, move); tell(); ch.fit(); };
function tell() {
const go = (gx , gy , name ) => [btn(sh, s('go'), () => sh.ctx.travel(gx, gy, name), { kind: 'primary', off: isSea(gx, gy) && !c.realm.ship ? s('map.sea') : sh.play.canSave() ? null : s('map.busy') }), btn(sh, s('map.mark'), () => { sh.ctx.setGoal(gx, gy); sh.ctx.toast(s('goalSet', { name })); sh.ctx.close(); })];
const trip = len ? s('map.trip', { m: num(len), h: Math.max(1, Math.round(len / (c.hero.mount ? 9 : 4.5) / 20)) }) : '';
if (pickSite !== null) {
const q = SITES[pickSite] , st = c.sites[q.id] , o = st.owner, at = sh.play.canAttack(q.id), name = sh.name(q.name), rel = o === YOU ? { text: s('site.yours'), tone: 'good' } : o === RAIDERS ? { text: s('rel.foe'), tone: 'bad' } : relation(sh, o), here = standingIn(c) === q.id;
strip.replaceChildren(roomy() ? banner(sh, q.id, h('div', {}, h('h3', {}, name), h('p', {}, `${sh.name(kindOf(q.id).name)} · ${sh.powerName(o)}`)), mark(rel.text, rel.tone)) : h('div', { class: 's-striptop' }, plate(sh, o), h('span', { class: 's-main' }, h('b', {}, name), h('span', { class: 's-sub' }, `${sh.name(kindOf(q.id).name)} · ${sh.powerName(o)}`)), mark(rel.text, rel.tone)),
facts(q.kind !== 'settlement' && [s('site.garrison'), garrisonOf(c, q.id)], q.kind !== 'settlement' && [s('site.tax'), s('perDay', { n: num(taxOf(c, q.id)) })], [s('map.where'), here ? s('here') : trip]),
...(q.kind === 'settlement' ? [h('p', { class: 's-sub' }, s('vil.makes', { good: itemName(sh.lang, specialOf(q.id) ) }))] : []),
h('p', { class: 's-has' }, ...servicesOf(q.kind).filter((k) => k !== 'house' && k !== 'hire').map((k) => mark(s(`sv.${k}`)))),
...(at === 'yes' || at === 'peace' ? [h('p', { class: 's-sub' }, s(at === 'yes' ? 'map.attack' : 'map.attackPeace'))] : []),
h('div', { class: 's-pair' }, ...(here ? [] : go(q.x, q.y, name)), o === YOU && q.kind !== 'settlement' && btn(sh, s('site.manage'), () => sh.push(manage(sh, q.id)))), btn(sh, s('map.back'), () => show(null, null), { kind: 'small' }));
} else if (spot) { const p = spot, name = isSea(p.x, p.y) ? s('map.open') : sh.name(regionAt(p.x, p.y).name); strip.replaceChildren(h('p', { class: 's-main' }, h('b', {}, name), h('span', { class: 's-sub' }, `${whereTo(c, p.x, p.y)} · ${trip}`)), h('div', { class: 's-pair' }, ...go(p.x, p.y, name)), btn(sh, s('map.back'), () => show(null, null), { kind: 'small' })); }
else {
const soon = c.storm && !sh.play.storm() ? c.storm.from - c.t : 0, safe = (id ) => { const o = c.sites[id] .owner; return o === YOU || (o !== RAIDERS && !hostile(c, o)); }, near = (f ) => SITES.filter((q) => f(q) && standingIn(c) !== q.id).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
const line = (icon , title , sub , on ) => row({ icon, title, sub, on }), site = (icon , title , q ) => q && line(icon, title, `${sh.name(q.name)} · ${whereTo(c, q.x, q.y)}`, () => show(q.id, null, true));
const mine = near((q) => c.sites[q.id] .owner === YOU), foe = near((q) => q.kind !== 'settlement' && c.sites[q.id] .owner < RAIDERS && hostile(c, c.sites[q.id] .owner));
strip.replaceChildren(...(sh.play.storm() ? [h('p', { class: 's-sub bad' }, s('map.storm'))] : soon > 0 && soon < 120 ? [h('p', { class: 's-sub bad' }, s('map.stormSoon', { t: clockText(soon) }))] : []), h('p', { class: 's-sub' }, s('map.tap')),
h('div', { class: 's-finds' }, ...[c.job && line(jobPic(c.job.kind), `${s('job.now')}：${s(`job.${c.job.kind}`)}`.replace('：', sh.lang === 'en' ? ': ' : '：'), whereTo(c, c.job.x, c.job.y), () => show(null, { x: c.job .x, y: c.job .y }, true)), c.battle && line(itemPic('swords'), sh.name(c.battle.name), whereTo(c, c.battle.x, c.battle.y), () => show(null, { x: c.battle .x, y: c.battle .y }, true)),
site(itemPic('coins'), s('map.town'), near((q) => q.kind === 'town' && safe(q.id))), site(itemPic('star'), s('map.city'), near((q) => (q.kind === 'city' || q.kind === 'citadel') && safe(q.id))), site(itemPic('letter'), s('map.village'), near((q) => q.kind === 'settlement' && safe(q.id))), site(itemPic('standard'), s('map.mine'), mine), site(itemPic('shield'), s('map.foe'), foe),
c.realm.base && line(itemPic('chest'), s('base.title'), whereTo(c, c.realm.base.x, c.realm.base.y), () => show(null, { x: c.realm.base .x, y: c.realm.base .y }, true))].filter((q) => !!q)));
}
}
const flag = btn(sh, '⚑', () => flag.setAttribute('aria-pressed', String(ch.realms())), { label: s('map.realms') }); flag.setAttribute('aria-pressed', String(ch.shown()));
ch.wrap.append(h('div', { class: 's-zoom' }, btn(sh, '+', () => ch.zoom(1.5), { label: s('map.in') }), btn(sh, '−', () => ch.zoom(1 / 1.5), { label: s('map.out') }), btn(sh, '◎', () => ch.home(), { label: s('map.me') }), flag));
return () => { const wide = roomy(); if (wide) aside.replaceChildren(strip); tell(); return { title: s('map.title'), full: true, wide: true, body: wide ? [ch.wrap, aside] : [ch.wrap], foot: wide ? undefined : [strip] }; };
}
