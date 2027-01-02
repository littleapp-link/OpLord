/*! OpLord (c) 2026 littleapp.link */
import { equip, slotOf } from '../../core/campaign/hero.js';
import { deal, goodsCarried, goodsPrice, goodsRoom, sellPrice, stockOf, worth, sells as sold, specialOf } from '../../core/campaign/trade.js';
import { GEAR, GOODS, WEAPONS } from '../../data/tables.js';
import { h } from '../../dom.js';
import { s } from '../../i18n/sheets.js';
import { compare, itemLine } from './bag.js';
import { btn, itemName, note, num, pick, whyText, } from './kit.js';
import { itemPic, isWeapon } from './pics.js';
import { roomy } from './street.js';
const good = (id ) => GOODS.some((g) => g.id === id);
export const kindOfItem = (id ) => (isWeapon(id) && id !== 'pipe-bomb' ? 'arms' : GEAR.some((g) => g.id === id) ? 'gear' : 'goods');
export const owned = (c , id ) => (id === 'medkit' ? c.hero.medkits : good(id) ? c.hero.goods[id] ?? 0 : c.hero.bag.filter((q) => q === id).length);
export const wornIn = (c , slot ) => (slot < 0 ? null : (slot < 4 ? c.hero.arms[slot] : c.hero.gear[slot - 4]) ?? null);
const finer = (c , id ) => { const k = slotOf(id), w = wornIn(c, k); return k >= 0 && w !== id && worth(id) > (w ? worth(w) : 0); };
export const shelf = (sh , list , sel , on ) => h('div', { class: 's-shelf' }, ...list.map((w) => h('button', { type: 'button', class: `s-ware${w.id === sel ? ' sel' : ''}${w.poor ? ' poor' : ''}`, 'aria-pressed': String(w.id === sel), onclick: () => on(w.id) },
itemPic(w.id, isWeapon(w.id) ? 3 : 2), h('b', {}, itemName(sh.lang, w.id)), w.price !== undefined && h('small', {}, num(w.price)), w.count ? h('em', {}, `×${w.count}`) : null, finer(sh.c, w.id) && h('i', { class: 's-up', title: s('shop.finer') }, '▲'))));
export const gauge = (label , now , was , most , text ) => h('div', { class: 's-gauge' }, h('small', {}, label), h('span', { 'aria-hidden': 'true' }, h('i', { style: `width:${Math.min(100, (now / most) * 100)}%` }), was > 0 && h('u', { style: `left:${Math.min(100, (was / most) * 100)}%` })), h('b', { class: was && now > was ? 'good' : was && now < was ? 'bad' : '' }, text));
export function measure(sh , id ) {
const w = WEAPONS.find((q) => q.id === id), k = slotOf(id), old = WEAPONS.find((q) => q.id === wornIn(sh.c, k)); if (!w || w.every === null) return h('div', { class: 's-measure' }, h('p', {}, id === 'medkit' ? s('good.medkit.do') : itemLine(id)), k >= 4 && wornIn(sh.c, k) !== id && compare(sh.c, k, id));
const hit = (q ) => q.damage * q.pellets, sec = (q ) => hit(q) / (q.every ?? 1), gun = w.mag !== null;
return h('div', { class: 's-measure' }, gauge(s('damage'), hit(w), old ? hit(old) : 0, 110, num(hit(w))), gauge(s('perSecond'), sec(w), old ? sec(old) : 0, 175, num(sec(w))),
gun ? gauge(s('shop.sure'), w.range, old?.range ?? 0, 44, s('it.reach', { n: w.range })) : gauge(s('shop.reach'), w.range, old?.range ?? 0, 4, s('it.reach', { n: w.range })), gun && gauge(s('shop.far'), w.far, old?.far ?? 0, 44, s('it.reach', { n: w.far })), gun && gauge(s('mag'), w.mag ?? 0, old?.mag ?? 0, 60, num(w.mag ?? 0)));
}
export const counter = (sh , id , ...acts ) => { const w = wornIn(sh.c, slotOf(id)); return h('div', { class: 's-counter' }, h('div', { class: 's-countertop' }, itemPic(id, isWeapon(id) ? 4 : 3), h('div', {}, h('h3', {}, itemName(sh.lang, id)), h('small', {}, w ? s(w === id ? 'shop.worn' : 'shop.against', { item: itemName(sh.lang, w) }) : s('tr.have', { n: owned(sh.c, id) })))), measure(sh, id), h('div', { class: 's-pair' }, ...acts)); };
export const store = (title , top , shelves , desk ) => (roomy() ? { title, wide: true, body: [h('div', { class: 's-town two s-store' }, h('div', { class: 's-main2' }, ...top, shelves), h('aside', { class: 's-pane' }, desk ?? note(s('shop.pick'))))] } : { title, body: [...top, shelves], ...(desk ? { foot: [desk] } : {}) });
export function trader(sh , site ) {
let side = 'buy', cat = specialOf(site) ? 'goods' : 'arms', sel = null;
const trade = (give , take ) => sh.did(deal(sh.c, site, give, take), (q) => (q.chits < 0 ? s('tr.paid', { n: num(-q.chits) }) : s('tr.got', { n: num(q.chits) })), 'gear');
return () => {
const c = sh.c, sells = stockOf(c, site).map((q) => ({ id: q.item, price: q.price, count: owned(c, q.item), poor: q.price > c.hero.chits })), goods = GOODS.filter((g) => sold(site, g.id)).map((g) => { const n = goodsPrice(c, site, g.id, 'buy'); return { id: g.id , price: n, count: owned(c, g.id), poor: n > c.hero.chits }; });
const mine = [...GOODS.map((g) => g.id ), 'medkit', ...new Set(c.hero.bag)].filter((id) => owned(c, id) > 0).map((id) => ({ id, count: owned(c, id), price: good(id) ? goodsPrice(c, site, id, 'sell') : sellPrice(c, id) }));
const all = side === 'buy' ? [...sells, ...goods] : mine, of = (k ) => all.filter((q) => kindOfItem(q.id) === k).sort((a, b) => a.price - b.price); if (!of(cat).length) cat = (['arms', 'gear', 'goods'] ).find((k) => of(k).length) ?? cat;
const list = of(cat); if (!list.some((q) => q.id === sel)) sel = roomy() ? list[0]?.id ?? null : null;
const q = list.find((w) => w.id === sel), n = q ? owned(c, q.id) : 0, room = goodsRoom(c) - goodsCarried(c), k = q ? slotOf(q.id) : -1, bag = Object.fromEntries([...new Set(c.hero.bag.filter((id) => id !== 'pipe-bomb'))].map((id) => [id, owned(c, id)])), worthAll = Object.entries(bag).reduce((a, [id, m]) => a + sellPrice(c, id, m), 0);
const buy = (m , text ) => btn(sh, text, () => trade({}, { [q .id]: m }), { kind: m === 1 ? 'primary' : undefined, off: q .price * m > c.hero.chits ? whyText('chits') : good(q .id) && m > room ? whyText('room') : null });
const acts = !q ? [] : side === 'buy' ? [buy(1, s('shop.buy', { n: num(q.price) })), kindOfItem(q.id) === 'goods' && buy(5, s('shop.buyN', { m: 5, n: num(q.price * 5) })), n > 0 && k >= 0 && wornIn(c, k) !== q.id && btn(sh, s('bag.on'), () => sh.did(equip(c, c.hero.bag.indexOf(q.id)), s('bag.onDone', { item: itemName(sh.lang, q.id) }), 'gear'))]
: [btn(sh, s('shop.sell', { n: num(q.price) }), () => trade({ [q.id]: 1 }, {}), { kind: 'primary' }), n > 1 && btn(sh, s('shop.sellAll', { m: n, n: num(good(q.id) || q.id === 'medkit' ? q.price * n : sellPrice(c, q.id, n)) }), () => trade({ [q.id]: n }, {}))];
const tab = (id , m ) => ({ label: s(`tr.${id}`), sub: s('shop.kinds', { n: m }), sel: side === id, on: () => { side = id; sel = null; sh.render(); } });
return store(s('sv.trader'), [h('div', { class: 's-shoptabs' }, pick([tab('buy', sells.length + goods.length), tab('sell', mine.length)]), pick((['arms', 'gear', 'goods'] ).map((id) => ({ label: s(`shop.${id}`), sub: String(of(id).length), sel: cat === id, on: () => { cat = id; sel = null; sh.render(); } })))),
h('p', { class: 's-note' }, s('tr.room', { n: goodsCarried(c), max: goodsRoom(c) })), side === 'sell' && worthAll > 0 && btn(sh, s('shop.clear', { n: num(worthAll) }), () => sh.ask(s('shop.clearQ'), Object.entries(bag).map(([id, m]) => `${itemName(sh.lang, id)} ×${m}`).join(sh.lang === 'en' ? ', ' : '、'), s('tr.sell'), () => trade(bag, {}), true))],
list.length ? shelf(sh, list, sel, (id) => { sel = !roomy() && sel === id ? null : id; sh.render(); }) : note(s('tr.nothing')), q ? counter(sh, q.id, ...acts) : null) ;
};
}
