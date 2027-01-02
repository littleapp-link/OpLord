/*! OpLord (c) 2026 littleapp.link */
import { BAND } from '../../core/campaign/band.js';
import { BROKER, brokerHere, captiveOf, ransomFor, ropes, sellAll, setFree, takeIn } from '../../core/campaign/broker.js';
import { ERRAND, answerErrand, askErrand, handLevy } from '../../core/campaign/errand.js';
import { FOOD, FOODS, MORALE, buyFood, foodDays, foodPrice, foodsAt, moods, mouths } from '../../core/campaign/food.js';
import { CRAFTS, MASTERY, craftLevel } from '../../core/campaign/mastery.js';
import { SITES } from '../../core/campaign/places.js';
import { SNEAK, bribeGate, gateBought, insideNow, slipIn, sneakChance, sneakable, triedToday } from '../../core/campaign/sneak.js';
import { garrisonOf, liege } from '../../core/campaign/wars.js';
import { DRILL } from '../../config/road.js';
import { h } from '../../dom.js';
import { s } from '../../i18n/sheets.js';
import { itemPic, jobPic, peoplePic } from './pics.js';
import { bar, btn, facts, head, note, num, pct, pick, rankName, row, signed, whyText, } from './kit.js';
import { lordsHere } from './town.js';
export const moodWord = (c ) => s(c.morale < MORALE.low ? 'mood.0' : c.morale < 45 ? 'mood.1' : c.morale < MORALE.high ? 'mood.2' : 'mood.3');
const cook = (sh ) => pick([0, 1].map((i) => ({ label: s(i ? 'food.self' : 'food.cook', { n: FOOD.days }), sel: (sh.c.flags['nocook'] === 1 ? 1 : 0) === i, on: () => { if (i) sh.c.flags['nocook'] = 1; else delete sh.c.flags['nocook']; sh.render(); } })));
export function foodRows(sh , site ) {
const c = sh.c, kinds = foodsAt(c, site); if (!kinds.length) return [];
return [head(s('food.head'), s('food.left', { n: foodDays(c) })), ...kinds.map((k) => { const id = FOODS[k] , name = s(`food.${id}`), days = 3, q = foodPrice(c, site, k, days), can = sh.dry((d) => buyFood(d, site, k, days)); return row({ icon: itemPic(id), title: name, sub: s('food.has', { n: num(c.food[k] ) }), end: btn(sh, s('food.buy', { d: days, n: num(q.chits) }), () => sh.did(buyFood(sh.c, site, k, days), s('food.done'), 'gear'), { kind: 'small', off: can.ok ? null : whyText(can.why), label: `${name}: ${s('food.buy', { d: days, n: num(q.chits) })}` }) }); }), cook(sh)];
}
export const life = (sh ) => () => {
const c = sh.c, m = moods(c), why = (n , text ) => n !== 0 && row({ title: text, end: signed(n) });
return { title: s('life.title'), body: [
facts([s('food.head'), s('food.left', { n: foodDays(c) })], [s('food.mouths'), mouths(c)], [s('mood.head'), `${c.morale} · ${moodWord(c)}`]), bar(c.morale / 100, c.morale < MORALE.low ? 'bad' : 'good'), note(s('life.how')),
head(s('mood.why'), s('mood.aim', { n: m.aim })), row({ title: s('mood.base'), end: num(MORALE.base) }), why(m.kinds, s('mood.kinds')), why(m.renown, s('mood.renown')), why(m.tired, s('mood.tired')), why(m.hungry, s('mood.hungry')), note(s('mood.more')),
head(s('food.packs')), ...FOODS.map((id, k) => row({ icon: itemPic(id), title: s(`food.${id }`), end: s('food.has', { n: num(c.food[k] ) }) })), cook(sh),
head(s('drill.head')), note(s('drill.how', { x: DRILL.xp })), h('div', { class: 's-pair' }, ...[1, 2, 3].filter((n) => n <= DRILL.most).map((n) => { const w = sh.play.drillWhy(n); return btn(sh, s('drill.go', { n }), () => { if (sh.play.drill(n)) sh.ctx.close(); else sh.say(s('ring.cannot'), 'bad'); }, { off: w ? whyText(w) : null }); })),
...captives(sh),
] };
};
export const lifeRow = (sh ) => row({ icon: itemPic('bread'), title: s('life.title'), sub: s('life.sub', { d: foodDays(sh.c), m: sh.c.morale, w: moodWord(sh.c) }), cls: foodDays(sh.c) < FOOD.low || sh.c.morale < MORALE.low ? 'risk' : 'lead', on: () => sh.push(life(sh)) });
function captives(sh ) {
const c = sh.c, kinds = [...new Set(c.captives)].sort((a, b) => (b % 4) - (a % 4) || a - b);
return [head(s('cap.head'), `${c.captives.length} / ${ropes(c)}`), note(s(c.captives.length ? 'cap.how' : 'cap.none')), ...kinds.map((k) => { const m = captiveOf(k), n = c.captives.filter((q) => q === k).length, can = sh.dry((d) => takeIn(d, k)); return row({ icon: peoplePic([{ from: m.from, cls: 'rookie', rank: m.rank, variant: k }]), title: `${sh.powerName(m.from)} · ${rankName(m.rank)} ×${n}`, sub: s('cap.worth', { n: BROKER.price[m.rank] }), end: btn(sh, s('cap.join', { n: BAND.prisoner }), () => sh.did(takeIn(sh.c, k), s('cap.joined'), 'men'), { kind: 'small', off: can.ok ? null : whyText(can.why), label: `${rankName(m.rank)}: ${s('cap.join', { n: BAND.prisoner })}` }) }); }),
c.captives.length > 0 && btn(sh, s('cap.free'), () => sh.ask(s('cap.free'), s('cap.freeBody'), s('cap.free'), () => sh.did(setFree(sh.c), (d) => s('cap.freed', { n: d.n })), true))];
}
export function broker(sh , site ) {
const c = sh.c; if (!brokerHere(c, site)) return []; const n = c.captives.length;
return [head(s('brk.head')), row({ icon: itemPic('coins'), title: s('brk.title'), sub: s(n ? 'brk.sub' : 'brk.none', { n }), end: n > 0 && btn(sh, s('brk.sell', { n: num(ransomFor(c.captives)) }), () => sh.did(sellAll(sh.c, site), (d) => s('brk.sold', { n: d.n, c: num(d.chits) }), 'gear'), { kind: 'small' }) })];
}
export const crafts = (sh ) => [head(s('craft.head')), note(s('craft.how')), ...CRAFTS.map((k, i) => { const q = craftLevel(sh.c, i); return h('div', { class: 's-gift' }, itemPic((['machete', 'sledgehammer', 'rebar-spear', 'pipe-pistol', 'scrap-rifle'] )[i] ), h('span', { class: 's-main' }, h('b', {}, `${s(`craft.${k}`)} ${q.level} / ${MASTERY.top}`), bar(q.part, 'xp'), h('span', { class: 's-sub' }, i < 3 ? s('craft.hit', { n: Math.round(q.level * MASTERY.hit * 100) }) : s('craft.aim', { n: Math.round(q.level * MASTERY.aim * 100), r: Math.round(q.level * MASTERY.reload * 100) })))); })];
export const errandText = (sh , j ) => s(`job.${j.kind }.do`, { where: sh.name(SITES[j.to] .name), n: j.count });
export function errands(sh , p ) {
const c = sh.c, o = c.offer; if (liege(c) !== p) return [];
if (o) return [head(s('err.head')), row({ icon: jobPic(o.kind), title: `${s(`job.${o.kind}`)} · ${s('chits', { n: num(o.pay) })}`, sub: `${errandText(sh, o)} · ${s('err.days', { n: ERRAND.days })}`, cls: 'lead', end: h('span', { class: 's-ends' }, btn(sh, s('err.yes'), () => { if (sh.did(answerErrand(sh.c, true), s('job.taken', { name: s(`job.${o.kind}`) }))) sh.ctx.setGoal(o.x, o.y); }, { kind: 'small', off: c.job ? whyText('busy') : null }), btn(sh, s('err.no'), () => sh.did(answerErrand(sh.c, false)), { kind: 'small' })) })];
const off = c.job ? whyText('busy') : (c.flags['errand'] ?? -1e9) > c.t - 480 ? whyText('today') : null;
return [head(s('err.head')), row({ icon: itemPic('letter'), title: s('err.ask'), sub: off ?? s('err.askSub'), cls: off ? 'dim' : '', on: () => { if (off) sh.say(off, 'bad'); else sh.did(askErrand(sh.c)); } })];
}
export function levyHere(sh , site ) {
const j = sh.c.job; if (!j || j.kind !== 'levy' || j.to !== site || sh.c.sites[site] .owner !== liege(sh.c)) return false;
return btn(sh, s('err.hand', { n: j.count }), () => sh.ask(s('err.hand', { n: j.count }), s('err.handBody'), s('err.hand', { n: j.count }), () => { const r = handLevy(sh.c, site); if (sh.did(r, s('err.handed', { n: j.count, c: num(j.pay) }), 'men') && r.ok) sh.play.tell(r.evs.filter((e) => e.k !== 'job')); }, true), { kind: 'primary', off: sh.c.band.length < j.count ? whyText('fewBand') : null });
}
export function slipping(sh , site ) {
const c = sh.c; if (!sneakable(c, site)) return []; const S = SITES[site] , cost = SNEAK.bribe[S.kind] , lost = (n ) => { sh.play.refit(); sh.render(); sh.say(s('slip.caught', { n: num(n) }), 'bad'); };
if (!insideNow(c, site)) return [btn(sh, s('slip.go', { p: pct(sneakChance(c, site)) }), () => sh.ask(s('slip.title'), s('slip.body', { h: pct(SNEAK.hurt), c: pct(SNEAK.purse) }), s('slip.go', { p: pct(sneakChance(c, site)) }), () => { if (!sh.play.canSave()) { sh.say(s('ring.cannot'), 'bad'); return; } const r = slipIn(sh.c, site); if (!r.ok) { sh.why(r.why); return; } if (r.caught) lost(r.lost); else { sh.render(); sh.say(s('slip.in'), 'good'); } }, true), { off: triedToday(c, site) ? whyText('today') : null }), gateBought(c, site) && note(s('slip.gateOpen'), 'good')];
return [head(s('slip.inside')), note(s('slip.see', { n: garrisonOf(c, site) })), ...lordsHere(sh, site),
S.kind === 'outpost' ? false : gateBought(c, site) ? note(s('slip.gateOpen'), 'good') : row({ icon: itemPic('coins'), title: s('slip.bribe', { n: num(cost) }), sub: s('slip.bribeSub', { p: pct(SNEAK.gate) }), cls: c.hero.chits < cost ? 'dim' : 'lead', on: () => { const r = bribeGate(sh.c, site); if (!r.ok) { sh.why(r.why); return; } if (r.open) { sh.render(); sh.say(s('slip.bribed'), 'good'); } else lost(r.lost); } })];
}
