/*! OpLord (c) 2026 littleapp.link */
import { sells, specialOf } from '../../core/campaign/trade.js';
import { CARAVAN, CARTS, SHIP, VAN_WORKS, bestLoad, caravanSlots, endCaravan, escortOf, loadOf, routes, seaRoutes, sendCaravan, setEscort, setGuards, setWay, WAYS, standAlone, riskNow, trips, tripPay, wayLength, workOn, workPrice } from '../../core/campaign/caravan.js';
import { pactEnds } from '../../core/campaign/pact.js';
import { SITES } from '../../core/campaign/places.js';
import { GOODS } from '../../data/tables.js';
import { h } from '../../dom.js';
import { s } from '../../i18n/sheets.js';
import { btn, facts, figure, head, itemName, mark, note, num, pct, pick, row, whyText, } from './kit.js';
import { itemPic, mountPic, shipPic } from './pics.js';
const pic = (sea ) => (sea ? shipPic('barge', '#ff9a2e') : mountPic('truck'));
const nameOf = (sh , site ) => sh.name(SITES[site] .name);
const loadName = (sh , load ) => (load === null ? s('van.mixed') : itemName(sh.lang, GOODS[load] .id));
const free = (sh ) => sh.c.officers.filter((o) => o.post.k === 'wing' || o.post.k === 'idle');
const officer = (sh , o , on , sel ) => row({ icon: figure({ from: o.from, cls: o.cls, rank: 3, variant: o.variant }, true), title: sh.name(o.name), sub: `${s('gift.valour')} ${o.valour} · ${s('off.nMen', { n: o.men.length })}`, cls: sel ? 'sel' : '', on, press: sel });
const one = (sh , id ) => () => {
const c = sh.c, v = c.realm.caravans.find((q) => q.id === id); if (!v) return null; const o = escortOf(c, id);
return { title: `${nameOf(sh, v.from)} → ${nameOf(sh, v.to)}`, body: [
v.raid !== null && note(s('van.raid'), 'bad'), v.raid !== null && sh.ctx.travel && (!v.sea || c.realm.ship) && btn(sh, s('van.rideThere'), () => sh.ctx.travel(v.x, v.y, nameOf(sh, v.to)), { kind: 'primary' }),
facts([s('van.load'), loadName(sh, v.load)], [s('van.guards'), v.guards], [s('van.risk'), pct(riskNow(c, v.from, v.to, v.guards, !!o, v))], [s('van.stand'), pct(standAlone(c, v))]),
head(s('van.plan')), pick(WAYS.map((w) => ({ label: s(`van.way.${w}`), sub: s(`van.way.${w}.do`), sel: v.way === w, on: () => sh.did(setWay(c, id, w)) }))), ...(v.way ? [head(s('van.next', { site: nameOf(sh, v.to) })), note(s('van.nextHow')), ...trips(c, v, v.to).slice(0, 3).map((q, i) => row({ icon: q.load === null ? itemPic('chest') : itemPic(GOODS[q.load] .id), title: `${i + 1}. ${nameOf(sh, q.to)} · ${loadName(sh, q.load)}`, sub: s('van.nextLine', { n: num(q.win), r: (q.risk * 100).toFixed(1), d: (q.long / (v.sea ? CARAVAN.sail : CARAVAN.pace) / 480).toFixed(1) }) }))] : []),
head(s('van.guards'), `${v.guards} / ${CARAVAN.guards}`), h('div', { class: 's-pair' }, ...[-1, 1, 4].map((k) => { const n = k < 0 ? v.guards - 1 : Math.min(CARAVAN.guards, v.guards + k), d = sh.dry((q) => setGuards(q, id, n)); return btn(sh, k < 0 ? s('van.guardLess', { c: Math.round(CARAVAN.guard / 2) }) : `+${k} · ${num(k * CARAVAN.guard)}`, () => sh.did(setGuards(c, id, n)), { kind: 'small', off: v.guards === n || !d.ok ? (d.ok ? whyText('max') : whyText(d.why)) : null, label: `${s('van.guards')} ${k > 0 ? '+' : '−'}${Math.abs(k)}` }); })), note(s('van.gives')),
head(s('van.works')), ...VAN_WORKS.map((w, i) => { const price = workPrice(v, i), d = sh.dry((q) => workOn(q, id, i)); return row({ icon: itemPic((['chest', 'tyre-vest', 'road-boots'] )[i] ), title: s(`van.${w}`), sub: `${s('works.level', { n: v.up[i] , max: CARAVAN.up.price.length })} · ${s(v.sea && w !== 'plates' ? `van.${w}.sea` : `van.${w}.do`)}`, end: price === null ? mark(s('van.top'), 'good') : btn(sh, num(price), () => sh.did(workOn(c, id, i), s('van.done')), { kind: 'small', off: d.ok ? null : whyText(d.why), label: `${s(`van.${w}`)} ${num(price)}` }) }); }),
head(s('van.escort')), o ? row({ icon: figure({ from: o.from, cls: o.cls, rank: 3, variant: o.variant }, true), title: sh.name(o.name), sub: `${s('gift.valour')} ${o.valour} · ${s('off.nMen', { n: o.men.length })}`, end: btn(sh, s('van.back'), () => sh.did(setEscort(c, v, null), undefined, 'men'), { kind: 'small' }) }) : note(s('van.noEscort')),
...(v.raid === null ? [head(s('van.free')), ...free(sh).map((q) => officer(sh, q, () => sh.did(setEscort(c, v, q.id), undefined, 'men'))), free(sh).length ? null : note(s('van.nobody'))] : []),
btn(sh, `${s('van.sell')} · ${num(Math.round(v.worth / 2) + v.paid)}`, () => sh.ask(s('van.sellQ'), s('van.sellBody', { n: num(Math.round(v.worth / 2) + v.paid) }), s('van.sell'), () => { sh.did(endCaravan(c, id), (d) => s('van.sold', { n: num(d.chits) })); }), { kind: 'danger', off: v.raid !== null ? s('van.raid') : null }),
] };
};
const line = (sh , v ) => row({ icon: pic(v.sea), title: `${nameOf(sh, v.from)} → ${nameOf(sh, v.to)}`, sub: s('van.line', { site: nameOf(sh, v.to), load: loadName(sh, v.load), e: num(v.earned) }), end: v.raid !== null ? mark(s('van.raid'), 'bad') : null, on: () => sh.push(one(sh, v.id)) });
export const caravans = (sh , site ) => {
let guards = 4, escort = null, sea = false, way = 1; const kit = () => (sea ? SHIP : CARTS), price = () => (sea ? CARAVAN.ship : CARAVAN.price);
const loads = (to ) => () => {
const c = sh.c, best = bestLoad(c, site, to, kit()), base = price() + guards * CARAVAN.guard, wages = guards * CARAVAN.wage;
const send = (load , cost ) => { const can = sh.dry((d) => sendCaravan(d, site, to, guards, load, escort, sea, way)); return btn(sh, s('van.go', { n: num(cost) }), () => { if (sh.did(sendCaravan(c, site, to, guards, load, escort, sea, way), s('van.sent', { site: nameOf(sh, to) }), 'men')) { escort = null; sh.pop(); } }, { kind: 'small', off: can.ok ? null : whyText(can.why), label: `${loadName(sh, load)}: ${s('van.go', { n: num(cost) })}` }); };
const gain = (n , top ) => h('span', {}, mark(`${n < 0 ? '−' : '+'}${num(Math.abs(n))}`, n < 0 ? 'bad' : top ? 'good' : ''));
return { title: s('van.pick', { s: nameOf(sh, to) }), body: [note(`${s('van.pickHow')}${sh.lang === 'en' ? ' ' : ''}${s('van.trip', { d: (wayLength(site, to, sea) / (sea ? CARAVAN.sail : CARAVAN.pace) / 480).toFixed(1) })}`), ...[...GOODS.map((q, i) => ({ q, i })).filter(({ q }) => sells(site, q.id)).map(({ q, i }) => { const l = loadOf(c, site, to, i, kit()), win = l.brings - l.cost - wages; return { win, el: row({ icon: itemPic(q.id), title: itemName(sh.lang, q.id), sub: s('van.loadLine', { n: l.n, c: num(l.cost), b: num(l.brings) }), more: gain(win, i === best), end: send(i, base + l.cost) }) }; }),
{ win: tripPay(c, site, to, guards, kit()), el: row({ icon: itemPic('chest'), title: s('van.mixed'), sub: s('van.mixedLine'), more: gain(tripPay(c, site, to, guards, kit()), best === null), end: send(null, base) }) }].sort((a, b) => b.win - a.win).map((q) => q.el)] };
};
return () => {
const c = sh.c, mine = c.realm.caravans, able = free(sh), byRoad = routes(c, site), bySea = seaRoutes(c, site); if (!bySea.length) sea = false; if (escort !== null && !able.some((o) => o.id === escort)) escort = null;
return { title: s('sv.caravan'), body: [note(s('van.how')), head(s('van.mine'), `${mine.length} / ${caravanSlots(c)}`), ...mine.map((v) => line(sh, v)),
...(mine.length >= caravanSlots(c) ? [note(whyText('caravans'))] : [...(bySea.length ? [head(s('van.way')), pick([false, true].map((w) => ({ label: s(w ? 'van.bySea' : 'van.byRoad'), sub: s(w ? 'van.bySea.do' : 'van.byRoad.do', { n: num(w ? CARAVAN.ship : CARAVAN.price) }), sel: sea === w, on: () => { sea = w; sh.render(); } })))] : []),
head(s('van.plan')), pick(WAYS.map((w) => ({ label: s(`van.way.${w}`), sub: s(`van.way.${w}.do`), sel: way === w, on: () => { way = w; sh.render(); } }))),
head(s('van.guards')), pick([0, 4, 8].map((n) => ({ label: String(n), sub: s('chits', { n: num(n * CARAVAN.guard) }), sel: guards === n, on: () => { guards = n; sh.render(); } }))),
...(able.length ? [head(s('van.escort'), escort === null ? s('van.noEscort') : sh.name(able.find((o) => o.id === escort) .name)), ...able.slice(0, 6).map((o) => officer(sh, o, () => { escort = escort === o.id ? null : o.id; sh.render(); }, escort === o.id))] : []),
head(s('van.new')), ...(sea ? bySea : byRoad).map((to) => { const pacts = pactEnds(c, site, to), b = bestLoad(c, site, to, kit()), l = b === null ? null : loadOf(c, site, to, b, kit()), win = l ? l.brings - l.cost - guards * CARAVAN.wage : tripPay(c, site, to, guards, kit()); return row({ icon: b === null ? pic(sea) : itemPic(GOODS[b] .id), title: `${nameOf(sh, to)} · ${loadName(sh, b)}`, sub: `${s('van.route', { n: num(win), r: (riskNow(c, site, to, guards, escort !== null, kit()) * 100).toFixed(1) })}${specialOf(to) ? ` · ${s('vil.makes', { good: itemName(sh.lang, specialOf(to) ) })}` : ''}`, end: pacts ? mark(s('van.pact'), 'good') : null, on: () => sh.push(loads(to)) }); })])] };
};
};
