/*! OpLord (c) 2026 littleapp.link */
import { itemPic, mountPic } from './pics.js';
import { DRIVE } from '../../core/fight/step.js';
import { compare, itemLine } from './bag.js';
import { slotOf } from '../../core/campaign/hero.js';
import { FUEL } from '../../config/money.js';
import { MARCH } from '../../config/world.js';
import { BIKES, TRADE, fillPrice, fillUp, rangeLeft, tankLeft, tankMost, boxHere, buyBikes, sellsBikes, boxMove, buyMount, deal, goodsCarried, goodsPrice, goodsRoom, quote, rentBox, sellPrice, stockOf, } from '../../core/campaign/trade.js';
import { GOODS } from '../../data/tables.js';
import { h } from '../../dom.js';
import { s } from '../../i18n/sheets.js';
import { btn, facts, head, itemName, note, num, row, whyText, } from './kit.js';
export function tankRow(sh , site ) {
const c = sh.c, most = tankMost(c); if (!most) return null; const q = fillPrice(c, site), can = sh.dry((d) => fillUp(d, site));
return row({ icon: itemPic('fuel'), title: s('tank.title', { p: Math.round((tankLeft(c) / most) * 100) }), sub: s('tank.how', { m: num(Math.round(rangeLeft(c) / 100) * 100) }), end: q.units ? btn(sh, s('tank.fill', { n: num(q.chits) }), () => sh.did(fillUp(sh.c, site), s('tank.done'), 'gear'), { kind: 'small', off: can.ok ? null : whyText(can.why) }) : s('tank.full') });
}
export const stable = (sh , site ) => () => {
const m = sh.c.hero.mount, kinds = (Object.keys(TRADE.mounts) ).filter((k) => { const d = sh.dry((c) => buyMount(c, site, k)); return d.ok || d.why !== 'none'; });
return { title: s('sv.stable'), body: [
m ? note(s('mount.now', { hp: num(m.hp), max: m.max, v: m.gallop })) : note(s('mount.no')), tankRow(sh, site),
...kinds.map((k) => { const q = TRADE.mounts[k], d = sh.dry((c) => buyMount(c, site, k)), go = () => { sh.did(buyMount(sh.c, site, k), s('mount.done', { name: s(`mount.${k}`) }), 'gear'); };
return row({ icon: mountPic(k), title: s(`mount.${k}`), sub: k === 'buggy' || k === 'truck' || k === 'bike' ? s('mount.car', { hp: q.hp, v: q.gallop, o: DRIVE[k].off, km: num(FUEL.tank[k] * FUEL.metres * MARCH.tank) }) : s('mount.line', { hp: q.hp, v: q.gallop }), end: btn(sh, q.price ? num(q.price) : s('mount.lend'), () => (m ? sh.ask(s('mount.swapQ'), s('mount.swap', { hp: num(m.hp), v: m.gallop, n: q.price }), s('mount.buy'), go) : go()), { kind: 'small', off: d.ok ? null : whyText(d.why), label: `${s('mount.buy')} ${s(`mount.${k}`)}` }) }); }),
!kinds.length && note(s('mount.none')),
...(sellsBikes(site) ? [head(s('bikes.head'), s('bikes.have', { n: sh.c.realm.bikes, max: BIKES.most })), note(s('bikes.how')), sh.c.flags['bikesDry'] ? note(s('bikes.dry'), 'bad') : null, h('div', { class: 's-pair' }, ...[1, 4].map((n) => { const d = sh.dry((c) => buyBikes(c, site, n)); return btn(sh, s('bikes.buy', { n, c: num(BIKES.price * n) }), () => sh.did(buyBikes(sh.c, site, n), s('bikes.done', { n }), 'men'), { off: d.ok ? null : whyText(d.why) }); }))] : []),
] };
};
export const strongbox = (sh , site ) => () => {
const c = sh.c, box = c.hero.box; if (!boxHere(c, site)) return null;
if (!box.rented) return { title: s('sv.box'), body: [note(s('box.what', { n: TRADE.boxItems })), btn(sh, s('box.rent', { n: TRADE.box }), () => sh.did(rentBox(c, site), s('box.rented')), { kind: 'primary', off: c.hero.chits < TRADE.box ? whyText('chits') : null })] };
const money = (n , key ) => btn(sh, s(key, { n: num(n) }), () => sh.did(boxMove(c, site, { chits: key === 'box.in' ? n : -n })), { off: n > 0 ? null : s('box.noChits') }), half = Math.floor(c.hero.chits / 2);
return { title: s('sv.box'), body: [
facts([s('box.chits'), num(box.chits)], [s('box.purse'), num(c.hero.chits)]), h('div', { class: 's-pair' }, money(half, 'box.in'), money(c.hero.chits, 'box.in')), h('div', { class: 's-pair' }, money(Math.min(100, box.chits), 'box.out'), money(box.chits, 'box.out')),
head(s('box.items'), `${box.items.length} / ${TRADE.boxItems}`), !box.items.length && note(s('box.empty')), ...box.items.map((id, i) => row({ icon: itemPic(id), title: itemName(sh.lang, id), sub: itemLine(id), end: btn(sh, s('box.take'), () => sh.did(boxMove(c, site, { take: i })), { kind: 'small', label: `${s('box.take')} ${itemName(sh.lang, id)}` }) })),
head(s('bag.bag')), !c.hero.bag.length && note(s('bag.nothing')), ...c.hero.bag.map((id, i) => row({ icon: itemPic(id), title: itemName(sh.lang, id), sub: itemLine(id), end: btn(sh, s('box.put'), () => sh.did(boxMove(c, site, { put: i })), { kind: 'small', label: `${s('box.put')} ${itemName(sh.lang, id)}` }) })),
] };
};
