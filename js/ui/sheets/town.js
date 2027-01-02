/*! OpLord (c) 2026 littleapp.link */
import { CUP, LORD, LOVE, asked, court, cupHere, giftTo, houseOf, landOfLord, lordsAt, marry, practiceLeft, practiceWon, received, talkTo, winChance, winOver } from '../../core/campaign/life.js';
import { SITES } from '../../core/campaign/places.js';
import { FORGE, SMITH, better, forgeNew, forgePrice, smithPrice } from '../../core/campaign/trade.js';
import { h } from '../../dom.js';
import { s } from '../../i18n/sheets.js';
import { HOUSES } from '../../data/houses.js';
import { standingIn } from './places.js';
import { itemLine } from './bag.js';
import { itemPic, mountPic, propPic } from './pics.js';
import { masters } from './hall.js';
import { bar, btn, className, facts, figure, head, itemName, mark, note, num, pick, row, signed, whyText, } from './kit.js';
const nameOf = (sh , site ) => sh.name(SITES[site] .name);
export const smith = (sh ) => () => {
const c = sh.c, arms = c.hero.arms.filter((a) => a !== null);
return { title: s('sv.smith'), body: [note(s('smith.how', { n: Math.round(SMITH.gain * 100) })), ...arms.map((id) => { const n = c.hero.forge[id] ?? 0, p = smithPrice(c, id), can = sh.dry((d) => better(d, id)), name = itemName(sh.lang, id); return row({ icon: itemPic(id), title: name, sub: s('smith.line', { n, c: n < SMITH.most ? p.scrap : 0 }), end: n >= SMITH.most ? mark('✓', 'good') : btn(sh, num(p.chits), () => sh.did(better(c, id), s('smith.done', { name, n: n + 1 }), 'gear'), { kind: 'small', off: can.ok ? null : whyText(can.why), label: name }) }); }),
row({ icon: propPic(['campfire', 0]), title: s('forge.title'), sub: s('forge.sub'), on: () => sh.push(forge(sh)) })] };
};
const forge = (sh ) => () => ({ title: s('forge.title'), body: [note(s('forge.how', { n: sh.c.hero.goods['scrap'] ?? 0 })), ...FORGE.stock.map((id) => { const p = forgePrice(id), d = sh.dry((e) => forgeNew(e, id)), name = itemName(sh.lang, id); return row({ icon: itemPic(id), title: name, sub: `${itemLine(id)} · ${s('forge.line', { c: p.scrap })}`, end: btn(sh, num(p.chits), () => sh.did(forgeNew(sh.c, id), (r) => s(r.n ? 'forge.fine' : 'forge.done', { name, n: r.n }), 'gear'), { kind: 'small', off: d.ok ? null : whyText(d.why), label: name }) }); })] });
export const arena = (sh , site ) => {
let bet = 0;
return () => {
const c = sh.c, left = practiceLeft(c), cup = cupHere(c, site), r = c.realm.cup?.round ?? 0, own = c.sites[site] .owner, foes = practiceWon(c) + 1, go = (isCup ) => { if (sh.play.arena(site, isCup, isCup ? bet : 0)) sh.ctx.close(); else sh.say(s('ring.cannot'), 'bad'); }, hope = HOUSES.filter((q) => c.realm.spouse === null && (c.realm.love[q.power] > 0 || q.power === own)).slice(0, 3);
return { title: s('sv.arena'), body: [note(s('ring.how')), row({ icon: itemPic('swords'), title: s('ring.practice'), sub: s('ring.practiceSub', { n: left, f: Math.min(3, foes), c: CUP.pay * Math.min(3, foes) }), cls: left ? '' : 'dim', end: btn(sh, s('ring.enter'), () => go(false), { kind: 'small', off: left ? null : whyText('today') }) }),
head(s('ring.cup')), ...(cup ? [row({ icon: itemPic('star'), title: s('ring.cupSub', { n: r + 1, t: CUP.teams[r] }), sub: s('ring.prize', { n: CUP.prize, r: CUP.renown }), cls: 'lead' }),
head(s('ring.bet'), s('ring.odds', { n: CUP.odds[r] })), pick(CUP.bets.map((n) => ({ label: n ? num(n) : s('ring.noBet'), sel: bet === n, on: () => { if (n <= c.hero.chits) { bet = n; sh.render(); } else sh.why('chits'); } }))),
...(hope.length ? [head(s('ring.for')), pick([{ power: -1, name: null }, ...hope].map((q) => ({ label: q.name ? sh.name(q.name) : s('ring.nobody'), sel: (c.flags['cupFor'] ?? -1) === q.power, on: () => { c.flags['cupFor'] = q.power; sh.render(); } })))] : []),
btn(sh, s('ring.enter'), () => go(true), { kind: 'primary' })] : [note(c.realm.cup ? s('ring.next', { site: nameOf(sh, c.realm.cup.site) }) : s('ring.none'))]), ...masters(sh, site)] };
};
};
export const house = (sh , site ) => () => {
const c = sh.c, q = received(c, site); if (!q) return { title: s('sv.house'), body: [note(s('house.none'))] };
const p = q.power, name = sh.name(q.name), love = c.realm.love[p] , wife = c.realm.spouse === p, can = sh.dry((d) => marry(d, p)), said = (how ) => () => sh.did(court(c, p, how), (d) => s('house.warmer', { n: d.n }));
return { title: name, body: [row({ icon: figure({ from: p, cls: 'fighter', rank: 3, variant: p }, true), title: wife ? s('house.yours') : sh.powerName(p), sub: s('house.likesIs', { what: s(`likes.${q.likes}`) }), more: h('span', { class: 's-line' }, h('small', {}, `${s('house.love')} ${love}`), bar(love / 100, 'good')) }),
...(wife || c.realm.spouse !== null ? [] : [row({ icon: itemPic('letter'), title: s('house.talk'), sub: asked(c, `court:talk:${p}`) ? whyText('today') : s('house.talkSub'), on: said('talk') }), row({ icon: itemPic('heart'), title: s('house.gift', { n: LOVE.giftPrice }), sub: asked(c, `court:gift:${p}`) ? whyText('today') : s('house.talkSub'), on: said('gift') }),
btn(sh, s('house.wed', { n: LOVE.price }), () => sh.ask(s('house.wedQ', { name }), s('house.wedBody'), s('house.wed', { n: LOVE.price }), () => sh.did(marry(c, p), s('house.wedDone', { name })), true), { kind: can.ok ? 'primary' : undefined, off: can.ok ? null : whyText(can.why) }), note(s('house.wedSub', { l: LOVE.wed, s: LOVE.standing }))])] };
};
export function family(sh ) {
const c = sh.c, q = c.realm.spouse === null ? null : houseOf(c.realm.spouse); if (!q) return [head(s('fam.head')), note(s('fam.none'))];
return [head(s('fam.head')), row({ title: sh.name(q.name), sub: `${s('house.yours')} · ${sh.powerName(q.power)}` }), ...c.realm.children.map((k) => row({ title: sh.name(k.name), sub: k.grown ? s('fam.grown') : s('fam.child', { n: Math.max(1, Math.ceil(LOVE.grow - (c.t - k.born) / 480)) }) }))];
}
const lord = (sh , id ) => () => {
const c = sh.c, k = c.commanders.find((q) => q.id === id && q.state === 'free'); if (!k) return null;
const name = sh.name(k.name), land = landOfLord(c, k), can = sh.dry((d) => { const r = winOver(d, id); return !r.ok && r.why === 'refused' && (c.flags[`ask:${id}`] ?? -1e9) <= c.t - 4800 ? { ok: true } : r; });
return { title: name, body: [row({ icon: figure({ from: k.power, cls: k.cls, rank: 3, variant: k.id }, true), title: `${sh.powerName(k.power)} · ${className(sh.lang, k.cls)}`, sub: s('lords.sub', { n: signed(k.like) }) }), facts([s('gift.command'), k.command], [s('gift.valour'), k.valour], [s('gift.wits'), k.wits], [s('renown'), num(k.fame)]),
h('div', { class: 's-pair' }, btn(sh, s('lords.talk'), () => sh.did(talkTo(c, id), (d) => s('lords.talked', { name, n: d.n })), { off: asked(c, `talk:${id}`) ? whyText('today') : null }), btn(sh, s('lords.gift', { n: LORD.giftPrice }), () => sh.did(giftTo(c, id), s('lords.talked', { name, n: LORD.gift })), { off: asked(c, `gift:${id}`) ? whyText('today') : null })),
btn(sh, s('lords.duel'), () => { const at = standingIn(c); if (at !== null && sh.play.duel(at, null, id)) sh.ctx.close(); else sh.say(s('ring.cannot'), 'bad'); }, { off: sh.play.duelWhy(null, id) ? s('lords.duelWait') : null }), note(s('lords.duelSub')),
land !== null && note(s('lords.winSub', { site: nameOf(sh, land), n: LORD.men, p: Math.round(winChance(c, k) * 100) })), btn(sh, s('lords.win'), () => { const r = winOver(c, id); if (sh.did(r, undefined, 'men') && r.ok) { sh.pop(); sh.say(s('lords.won', { name, site: nameOf(sh, r.site) }), 'good'); } }, { off: can.ok ? null : (c.flags[`ask:${id}`] ?? -1e9) > c.t - 4800 ? s('lords.winWait', { n: Math.ceil((c.flags[`ask:${id}`] + 4800 - c.t) / 480) }) : whyText(can.why) })] };
};
export function lordsHere(sh , site ) { const l = lordsAt(sh.c, site); return [head(s('lords.here')), ...(l.length ? l.map((k) => row({ icon: figure({ from: k.power, cls: k.cls, rank: 3, variant: k.id }, true), title: sh.name(k.name), sub: s('lords.sub', { n: signed(k.like) }), on: () => sh.push(lord(sh, k.id)) })) : [note(s('lords.where'))])]; }
