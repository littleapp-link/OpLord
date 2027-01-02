/*! OpLord (c) 2026 littleapp.link */
import { HERO, equip, heroStats, skillCost, slotOf, spend, stage, unequip, xpNeeded, FAME, fameMen } from '../../core/campaign/hero.js';
import { goodsCarried, goodsRoom, BASIC_GOODS } from '../../core/campaign/trade.js';
import { GEAR, GOODS, RENOWN, WEAPONS } from '../../data/tables.js';
import { h } from '../../dom.js';
import { crafts } from './road.js';
import { s, sIf, } from '../../i18n/sheets.js';
import { person } from '../../art/index.js';
import { isWeapon, itemPic } from './pics.js';
import { counter, owned, shelf, store, wornIn } from './shop.js';
import { roomy } from './street.js';
import { bar, btn, change, facts, head, itemName, note, num, pct, pic, whyText, } from './kit.js';
const weapon = (id ) => WEAPONS.find((w) => w.id === id), piece = (id ) => GEAR.find((g) => g.id === id);
const one = (n ) => String(Math.round(n * 100) / 100);
export function itemLine(id ) {
const w = weapon(id), g = piece(id);
if (w) return [s('it.damage', { n: w.pellets > 1 ? `${w.pellets}×${w.damage}` : w.damage }), w.every !== null && s('it.every', { n: w.every }), w.mag !== null ? s('it.gun', { n: w.range, m: w.far }) : s('it.reach', { n: w.range }), w.mag !== null && s('it.mag', { n: w.mag })].filter(Boolean).join(' · ');
if (g) return [g.guard && s('it.guard', { n: pct(g.guard) }), g.hp && s('it.hp', { n: g.hp }), g.aim && s('it.aim', { n: pct(g.aim) }), g.speed && s('it.speed', { n: `${g.speed < 0 ? '−' : '+'}${pct(Math.abs(g.speed))}` }), g.reload && s('it.reload', { n: pct(-g.reload) }), g.range && s('it.range', { n: pct(g.range) }), g.stormproof && s('it.storm')].filter(Boolean).join(' · ');
return sIf(`good.${id}.do`) ?? '';
}
export function compare(c , slot , id ) {
const h1 = c.hero, kids = [];
if (slot < 4) {
const a = weapon(h1.arms[slot] ?? null), b = weapon(id), hit = (w ) => (w ? w.damage * w.pellets : 0), sec = (w ) => (w && w.every ? hit(w) / w.every : 0);
kids.push(change(s('damage'), hit(a), hit(b)), change(s('perSecond'), sec(a), sec(b)), change(s('reach'), a?.range ?? 0, b?.range ?? 0, one), (a?.mag ?? b?.mag) != null && change(s('shop.far'), a?.far ?? 0, b?.far ?? 0, one), change(s('mag'), a?.mag ?? 0, b?.mag ?? 0));
} else {
const gear = [...h1.gear] ; gear[slot - 4] = id;
const a = heroStats(c), b = heroStats({ ...c, hero: { ...h1, gear } });
kids.push(change(s('hp'), a.hp, b.hp), change(s('taken'), a.taken, b.taken, pct, true), change(s('aim'), a.aim, b.aim, pct), change(s('speed'), a.pace, b.pace, pct), change(s('reload'), a.reload, b.reload, pct, true), change(s('range'), a.range, b.range, pct));
if (a.stormproof !== b.stormproof) kids.push(h('span', { class: `s-chg ${b.stormproof ? 'good' : 'bad'}` }, s('it.storm'), b.stormproof ? ' ▲' : ' ▼'));
}
const real = kids.filter((k) => !!k);
return h('span', { class: 's-chgs' }, ...(real.length ? real : [s('same')]));
}
const SLOTS = ['slot.0', 'slot.1', 'slot.2', 'slot.3', 'slot.4', 'slot.5', 'slot.6', 'slot.7'];
const chosen = new WeakMap ();
export function gear(sh ) {
const c = sh.c, hero = c.hero, st = heroStats(c), kinds = [...new Set(hero.bag)], set = (k ) => { if (!roomy() && chosen.get(sh) === k) chosen.delete(sh); else chosen.set(sh, k); sh.render(); };
let at = chosen.get(sh); if (typeof at === 'string' && !kinds.includes(at)) at = undefined; if (at === undefined && roomy()) at = kinds[0] ?? 3;
const slot = (i ) => { const id = wornIn(c, i); return h('button', { type: 'button', class: `s-ware${id ? '' : ' none'}${at === i ? ' sel' : ''}`, onclick: () => set(i) }, id ? itemPic(id, isWeapon(id) ? 3 : 2) : h('span', { class: 's-thumb' }), h('b', {}, id ? itemName(sh.lang, id) : s('bag.none')), h('small', {}, s(SLOTS[i] ))); };
const off = (i , id ) => btn(sh, s('bag.off'), () => sh.did(unequip(c, i), s('bag.offDone', { item: itemName(sh.lang, id) }), 'gear')), on = (id ) => { const k = slotOf(id), nth = hero.bag.indexOf(id); return k >= 0 && btn(sh, s('bag.on'), () => sh.did(equip(c, nth), s('bag.onDone', { item: itemName(sh.lang, id) }), 'gear'), { kind: 'primary' }); };
let desk = null;
if (typeof at === 'string') desk = counter(sh, at, on(at));
else if (at !== undefined) { const i = at, id = wornIn(c, i), fits = kinds.filter((q) => slotOf(q) === i); desk = id ? counter(sh, id, off(i, id)) : h('div', { class: 's-counter' }, h('h3', {}, s(SLOTS[i] )), note(s(fits.length ? 'bag.fits' : 'bag.noFits'))); if (fits.length) desk.append(shelf(sh, fits.map((q) => ({ id: q })), null, (q) => { chosen.set(sh, q); sh.render(); })); }
return store(s('bag.title'), [
facts([s('hp'), `${num(hero.hp > 1 ? hero.hp : st.hp * hero.hp)} / ${num(st.hp)}`], [s('taken'), pct(st.taken)], [s('aim'), pct(st.aim)], [s('speed'), pct(st.pace)], [s('medkits'), hero.medkits], [s('horse'), hero.mount ? `${num(hero.mount.hp)} / ${hero.mount.max}` : s('bag.none')]),
h('div', { class: 's-doll' }, h('div', { class: 's-self' }, pic(person({ side: 'you', cls: 'none', weapon: hero.arms[0] ?? null, variant: 0, mine: false, dress: hero.look }, 'front', 'walk0'), 4)), h('div', { class: 's-shelf' }, ...[0, 1, 2, 3, 4, 5, 6, 7].map(slot))),
head(s('bag.bag')), !kinds.length && note(s('bag.nothing'))],
h('div', { class: 's-main2' }, shelf(sh, kinds.map((id) => ({ id, count: owned(c, id) > 1 ? owned(c, id) : 0 })), typeof at === 'string' ? at : null, set), head(s('bag.goods'), `${goodsCarried(c)} / ${goodsRoom(c)}`),
h('div', { class: 's-shelf' }, ...GOODS.filter((g, i) => i < BASIC_GOODS || hero.goods[g.id]).map((g) => h('div', { class: 's-ware flat' }, itemPic(g.id), h('b', {}, itemName(sh.lang, g.id)), h('em', {}, `×${hero.goods[g.id] ?? 0}`))))), desk) ;
}
export function renownBlock(sh ) {
const hero = sh.c.hero, now = RENOWN[hero.renownLevel] , next = RENOWN[hero.renownLevel + 1], open = sIf(`renown.${hero.renownLevel + 1}`);
return [head(`${s('renown')} · ${sh.name(now.name)}`, next ? `${num(hero.renown)} / ${num(next.points)}` : num(hero.renown)), bar(next ? (hero.renown - now.points) / (next.points - now.points) : 1, 'xp wide'),
...(next ? [note([s('renown.men', { n: fameMen(hero.renown), per: FAME.per, max: FAME.most }), s('renown.next', { name: sh.name(next.name) }), open].filter(Boolean).join(' · '))] : [])];
}
export function skills(sh ) {
const c = sh.c, hero = c.hero, line = (k ) => {
const n = hero.skill[k], cost = skillCost(c, k), top = n >= HERO.max[k], off = top ? whyText('top') : hero.points < cost ? s('bag.noPoints', { n: cost }) : null;
return h('div', { class: 's-gift' }, itemPic(({ vitality: 'heart', strength: 'swords', toughness: 'shield', command: 'standard', march: 'road-boots' } )[k]), h('span', { class: 's-main' }, h('b', {}, `${s(`skill.${k}`)} ${n} / ${HERO.max[k]}`), bar(n / HERO.max[k]), h('span', { class: 's-sub' }, s(`skill.${k}.do`))), btn(sh, top ? '✓' : cost > 1 ? s('bag.plus2') : '+1', () => sh.did(spend(c, k), undefined, 'gear'), { kind: 'small', off, label: `${s(`skill.${k}`)} +1` }));
};
return { title: s('bag.title'), body: [
head(s('bag.level', { n: hero.level }), `${num(hero.xp)} / ${num(xpNeeded(hero.level))}`), bar(hero.xp / xpNeeded(hero.level), 'xp wide'), note(hero.points ? s('bag.points', { n: hero.points }) : s('bag.pointsNone'), hero.points ? 'good' : ''),
line('vitality'), line('strength'), line('toughness'), line('command'), line('march'), ...crafts(sh), ...renownBlock(sh), note(s('bag.titleNow', { title: titleName(c, stage(c)) })),
] };
}
export const titleName = (c , n ) => s(n === 2 && c.enlisted ? 'title.2s' : (['title.0', 'title.1', 'title.2', 'title.3', 'title.4', 'title.5'] )[n] ?? 'title.0');
