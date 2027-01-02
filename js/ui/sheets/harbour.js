/*! OpLord (c) 2026 littleapp.link */
import { BASE, BASE_WORKS, abandon, atBase, basePrice, baseRoom, buildBase, canFound, found, leaveAtBase, takeFromBase } from '../../core/campaign/base.js';
import { offers, take } from '../../core/campaign/jobs.js';
import { bandLimit } from '../../core/campaign/band.js';
import { SHIPS, buyShip, harbourOpen, mendPrice, mendShip, sellShip, shipWorth, tradeIn, inPort } from '../../core/campaign/sea.js';
import { SITES } from '../../core/campaign/places.js';
import { h } from '../../dom.js';
import { s } from '../../i18n/sheets.js';
import { btn, colorOf, facts, head, mark, moveRows, note, num, row, whyText, } from './kit.js';
import { itemPic, propPic, shipPic } from './pics.js';
import { strongbox } from './trade.js';
const KINDS = ['skiff', 'barge', 'gunboat'];
const fights = (sh , site ) => {
const c = sh.c, foes = sh.play.trek.navies(), job = offers(c, site).find((j) => j.kind === 'pirates');
return [head(s('sea.fights')), job && !c.job ? row({ icon: itemPic('poster'), title: s('job.pirates'), sub: s('sea.fjob', { n: num(job.pay) }), cls: 'lead', on: () => { if (sh.did(take(c, job), s('job.taken', { name: s('job.pirates') }))) sh.ctx.setGoal(job.x, job.y); } }) : null,
row({ icon: shipPic('skiff', '#2a1d14'), title: s('sea.f1'), sub: s('sea.f1.do') }), row({ icon: shipPic('barge', '#c98f4a'), title: s('sea.f2'), sub: s('sea.f2.do') }),
row({ icon: shipPic('gunboat', foes.length ? colorOf(foes[0] ) : '#b83a34'), title: s('sea.f3'), sub: foes.length ? s('sea.f3.do', { list: foes.slice(0, 4).map((p) => sh.powerName(p)).join(s('gov.and')) }) : s('sea.f3.none') }), row({ icon: propPic(['spikes', -8], ['campfire', 14]), title: s('sea.f4'), sub: s('sea.f4.do') })];
};
export const harbour = (sh , site ) => () => {
const c = sh.c, own = c.realm.ship, title = s('sea.harbour', { site: sh.name(SITES[site] .name) }); if (!harbourOpen(c, site)) return { title, body: [note(s('site.hostile'), 'bad')] };
const mend = mendPrice(c), can = own ? sh.dry((d) => mendShip(d, site)) : null;
return { title, body: [note(s('sea.how')),
...(own ? [head(s('sea.yours')), sh.play.sea.near() ? btn(sh, s('sea.board'), () => { if (sh.play.sea.embark()) sh.ctx.close(); }, { kind: 'primary' }) : null, row({ icon: shipPic(own.kind, '#ff9a2e'), title: s(`ship.${own.kind}`), sub: s('sea.state', { hp: num(Math.max(0, own.hp)), max: SHIPS[own.kind].hp }) }),
h('div', { class: 's-pair' }, btn(sh, s('sea.mend', { n: num(mend) }), () => sh.did(mendShip(c, site), s('sea.mended')), { off: can?.ok ? null : whyText(can && !can.ok ? can.why : 'none') }), btn(sh, s('sea.sell', { n: num(shipWorth(c)) }), () => sh.ask(s('sea.sellQ'), s('sea.sellBody'), s('sea.sell', { n: num(shipWorth(c)) }), () => sh.did(sellShip(c, site), (d) => s('sea.sold', { n: num(d.chits) })))))] : []),
...(own ? fights(sh, site) : []), head(s('sea.buy')), ...KINDS.filter((k) => k !== own?.kind || !inPort(c, site)).map((k) => { const q = SHIPS[k], d = sh.dry((e) => buyShip(e, site, k)), price = q.price - tradeIn(c, site); return row({ icon: shipPic(k, '#ff9a2e'), title: s(`ship.${k}`), sub: s('sea.line', { hp: q.hp, crew: q.crew, hold: q.hold, v: q.speed }) + (q.gun ? ` · ${s('sea.gun')}` : ''), end: btn(sh, price < 0 ? s('sea.back', { n: num(-price) }) : num(price), () => { const go = () => { sh.did(buyShip(c, site, k), s('sea.bought', { name: s(`ship.${k}`) })); }; if (own) sh.ask(s('sea.swapQ', { old: s(`ship.${own.kind}`), new: s(`ship.${k}`) }), s(price < 0 ? 'sea.swapBack' : 'sea.swapBody', { n: num(tradeIn(c, site)), c: num(Math.abs(price)) }), s('sea.swap'), go); else sh.ask(s('sea.buyQ', { name: s(`ship.${k}`) }), s('sea.buyBody', { c: num(price), n: num(c.hero.chits) }), s('sea.buyOk', { n: num(price) }), go, true); }, { kind: 'small', off: d.ok ? null : whyText(d.why), label: s(`ship.${k}`) }) }); }),
...(own ? [] : fights(sh, site))] };
};
export const base = (sh ) => () => {
const c = sh.c, b = c.realm.base; if (!b) {
const can = canFound(c); return { title: s('base.title'), body: [note(s('base.what')), facts([s('base.cost'), s('chits', { n: BASE.price })], [s('good.scrap'), BASE.scrap]), btn(sh, s('base.found'), () => sh.did(found(c), s('base.done')), { kind: 'primary', off: can.ok ? null : whyText(can.why) }), !can.ok && note(whyText(can.why))] };
}
const here = atBase(c), room = baseRoom(c);
return { title: s('base.title'), body: [
here ? null : note(s('base.away')), here ? btn(sh, s('base.sleep'), () => { if (sh.play.sleepAtBase()) { sh.render(); sh.say(s('base.slept'), 'good'); } else sh.say(s('camp.noWait'), 'bad'); }, { kind: 'primary' }) : btn(sh, s('go'), () => sh.ctx.travel(b.x, b.y, s('base.title')), { kind: 'primary' }),
head(s('base.works')), ...BASE_WORKS.map((w, i) => { const p = basePrice(c, i), d = sh.dry((e) => buildBase(e, i)); return row({ icon: w === 'beds' ? itemPic('sleep') : w === 'yard' ? itemPic('swords') : w === 'store' ? itemPic('chest') : propPic(['wall-tower', 0]), title: h('span', { class: 's-line' }, `${s(`base.${w}`)} `, h('small', {}, s('works.level', { n: b.build[i] ?? 0, max: w === 'store' ? 1 : BASE.work.length }))), sub: s(`base.${w}.do`), end: p === null ? mark('✓', 'good') : btn(sh, num(p), () => sh.did(buildBase(c, i), s('base.built', { name: s(`base.${w}`) })), { kind: 'small', off: d.ok ? null : whyText(d.why), label: s(`base.${w}`) }) }); }),
...(here && b.build[2] ? [row({ title: s('sv.box'), sub: s('box.sub'), on: () => sh.push(strongbox(sh, -1)) })] : []),
head(s('base.men'), `${b.men.length} / ${room}`), ...(here ? [...moveRows(sh, b.men, bandLimit(c) - c.band.length, 'site.fetch', '−', (ids) => sh.did(takeFromBase(c, ids), undefined, 'men')), head(s('off.withYou'), `${c.band.length} / ${bandLimit(c)}`), ...moveRows(sh, c.band, room - b.men.length, 'site.leave', '+', (ids) => sh.did(leaveAtBase(c, ids), undefined, 'men'))] : []),
btn(sh, s('base.leave'), () => sh.ask(s('base.leaveQ'), s('base.leaveBody'), s('base.leave'), () => sh.did(abandon(c), s('base.left'), 'men')), { kind: 'danger' }),
] };
};
