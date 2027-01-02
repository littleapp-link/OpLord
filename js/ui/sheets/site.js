/*! OpLord (c) 2026 littleapp.link */
import { specialOf, specialLeft } from '../../core/campaign/trade.js';
import { bandLimit, dealUpgrades, everyone, hire, hireOptions, power, statsOf, upgrade, upgradeXp, wages } from '../../core/campaign/band.js';
import { BUILD, WORKS, garrisonCap, levelOf, priceOf, richADay, startWork, stopWork, topLevel, } from '../../core/campaign/build.js';
import { grantFief } from '../../core/campaign/lead.js';
import { ENGINE, ENGINES, buildEngine, canKeep, daysThere, engineSecs, foodLeft, inCamp, keeper, leaveKeeper, strike } from '../../core/campaign/camp.js';
import { drop, offers, take } from '../../core/campaign/jobs.js';
import { SITES, kindOf } from '../../core/campaign/places.js';
import { giveSite, hostile, landOf, payFine, stars, POLITICS } from '../../core/campaign/politics.js';
import { tavern, tavernCost } from '../../core/campaign/rest.js';
import { TAX, fetchMen, leaveMen, swapMen, loyaltyADay, servicesOf, setTax, taxOf } from '../../core/campaign/sites.js';
import { boxHere } from '../../core/campaign/trade.js';
import { RAIDERS, YOU, } from '../../core/campaign/types.js';
import { duties, dutyLine } from './govern.js';
import { garrisonOf, governorOf, holdersOf, liege } from '../../core/campaign/wars.js';
import { assign } from '../../core/campaign/officers.js';
import { COMPANIONS } from '../../data/tables.js';
import { h } from '../../dom.js';
import { s, sIf } from '../../i18n/sheets.js';
import { prop } from '../../art/index.js';
import { body, itemPic, jobPic, parade, peoplePic, propPic, scene } from './pics.js';
import { gauge, trader } from './shop.js';
import { banner, building, plot, roomy, tile } from './street.js';
import { bar, btn, className, dots, facts, figure, fromName, head, itemName, mark, moveRows, note, num, pick, plate, row, signed, whyText, } from './kit.js';
import { companionRow } from './officers.js';
import { armyDistance, standingIn, whereTo } from './places.js';
import { powerActions } from './powers.js';
import { portOf } from '../../core/campaign/sea.js';
import { PORTS, quay } from '../../core/world/sea.js';
import { besiegers } from '../../core/defence.js';
import { heldAt } from '../../core/campaign/jail.js';
import { officerPage } from './officers.js';
import { caravans } from './caravan.js';
import { arena, house, lordsHere, smith } from './town.js';
import { SACK } from '../../core/play.js';
import { isNight } from '../../core/campaign/clock.js';
import { cupHere, received } from '../../core/campaign/life.js';
import { GIFTS, VILLAGE, endow, has } from '../../core/campaign/village.js';
import { broker, foodRows, levyHere, slipping } from './road.js';
import { council } from './hall.js';
import { base, harbour } from './harbour.js';
import { stable, strongbox, tankRow } from './trade.js';
const nameOf = (sh , site ) => sh.name(SITES[site] .name);
const hiring = (sh , site ) => {
const c = sh.c, list = hireOptions(c, site), max = bandLimit(c), room = max - c.band.length, own = c.sites[site] .owner, like = own < 18 ? c.standing[own] ?? 0 : 100;
return [h('div', { class: 's-muster' }, c.band.length ? parade(c.band.slice(-18).map((m) => ({ ...m, variant: m.id })), 174) : note(s('army.none')), h('p', { class: 's-line' }, h('b', {}, s('hire.band', { n: c.band.length, max, w: num(wages(c)) })), bar(c.band.length / Math.max(1, max), 'xp'), h('small', {}, s(room > 0 ? 'hire.room' : 'hire.full', { n: room })))),
...(list.length ? [] : [note(s('hire.none'))]), ...list.map((o) => {
const most = Math.min(o.stock, room, Math.floor(c.hero.chits / Math.max(1, o.price))), need = o.why === 'standing' ? (o.id === 'guard' ? 40 : 15) : 0, off = o.why ? (need ? s('hire.standing', { n: need }) : whyText(o.why)) : null, strong = sIf(`cls.${o.cls}.strong`), weak = sIf(`cls.${o.cls}.weak`), st = statsOf(c, { id: 0, from: o.from, cls: o.cls, rank: o.rank, xp: 0, kills: 0, hp: 1, mount: true });
const go = (n , text , main = false) => btn(sh, text, () => sh.did(hire(c, site, o.id, n), (d) => s('hire.done', { n: d.ids.length, cost: num(d.cost) }), 'men'), { off, kind: main ? 'primary' : undefined, label: s('hire.n', { n }) }), few = Math.min(5, most);
return h('section', { class: `s-hire${off ? ' dim' : ''}` }, h('div', { class: 's-hiretop' }, peoplePic([{ from: o.from, cls: o.cls, rank: o.rank, variant: 1 }]), h('div', {}, h('h3', {}, o.id === 'militia' ? `${s('militia')} · ${className(sh.lang, o.cls)}` : className(sh.lang, o.cls)), h('p', {}, dots(o.rank), ` ${s('hire.left', { n: o.stock })}`), h('p', { class: 's-price' }, itemName(sh.lang, st.arms[0] )))),
h('div', { class: 's-measure' }, gauge(s('power'), power(st), 0, 260, num(power(st))), gauge(s('hp'), st.hp, 0, 180, num(st.hp))), strong && h('p', { class: 'good' }, s('strong', { what: strong })), weak && h('p', { class: 'bad' }, s('weak', { what: weak })),
need > 0 ? h('div', { class: 's-need' }, h('small', {}, s('hire.need', { a: num(like), n: need })), bar(Math.max(0, like) / need, 'xp')) : h('div', { class: 's-pair' }, go(1, `+1 · ${num(o.price)}`, most <= 1), few > 1 && go(few, `+${few} · ${num(o.price * few)}`, true), most > 5 && go(most, `+${most} · ${num(o.price * most)}`)));
})];
};
export const jobWhere = (sh , j ) => (['letter', 'convoy', 'scout', 'levy', 'order', 'march'].includes(j.kind) ? `${nameOf(sh, j.to)} · ${whereTo(sh.c, SITES[j.to] .x, SITES[j.to] .y)}` : whereTo(sh.c, j.x, j.y));
const jobPay = (j ) => (j.kind === 'rescue' ? s('job.each', { n: j.pay }) : s('chits', { n: num(j.pay) }));
export function currentJob(sh ) {
const j = sh.c.job; if (!j) return [];
return [head(s('job.now')), row({ icon: jobPic(j.kind), title: `${s(`job.${j.kind}`)} · ${jobPay(j)}`, sub: s(`job.${j.kind}.do`, { where: jobWhere(sh, j), n: j.count }), cls: 'lead', end: h('span', { class: 's-ends' }, sh.ctx.travel && btn(sh, s('go'), () => sh.ctx.travel(j.step === 1 && j.kind !== 'convoy' ? SITES[j.from] .x : j.x, j.step === 1 && j.kind !== 'convoy' ? SITES[j.from] .y : j.y, s(`job.${j.kind}`)), { kind: 'small' }), btn(sh, s('job.drop'), () => sh.ask(s('job.dropQ'), s('job.dropBody'), s('job.drop'), () => { drop(sh.c); sh.did({ ok: true }, s('job.dropped')); }), { kind: 'small' })) })];
}
const jobs = (sh , site ) => {
const c = sh.c, list = offers(c, site);
return [...currentJob(sh), head(s('sv.jobs')), ...(list.length ? [] : [note(s('job.none'))]), ...list.map((j) => row({ icon: jobPic(j.kind), title: `${s(`job.${j.kind}`)} · ${jobPay(j)}`, sub: s(`job.${j.kind}.do`, { where: jobWhere(sh, j) }), end: btn(sh, s('job.take'), () => { if (sh.did(take(c, j), s('job.taken', { name: s(`job.${j.kind}`) }))) sh.ctx.setGoal(j.x, j.y); }, { kind: 'small', off: c.job ? whyText('busy') : null, label: `${s('job.take')}: ${s(`job.${j.kind}`)}` }) }))];
};
const inn = (sh , site ) => () => {
const c = sh.c, cost = tavernCost(c), here = sh.play.companionsHere(site), away = c.companionsAt.flatMap((at, i) => (at !== null && at !== site ? [i] : []));
const me = sh.play.w.units[0] , hurt = c.band.filter((m) => m.hp < 0.99).length, well = me.hp >= me.maxHp - 1 && !hurt;
return { title: s('sv.tavern'), body: [
h('div', { class: 's-inn' }, scene([[prop('barrel'), -80], [prop('crates'), -62], [prop('tavern'), 0], [prop('lamp'), 44], [prop('campfire'), 72], ...here.map((i, n) => [who(i), 58 + n * 16 - (n ? 40 : 0), -2] )], 180, 68)),
h('div', { class: 's-rest' }, itemPic('sleep'), h('div', {}, h('b', {}, s('inn.night')), h('small', {}, well ? s('inn.well') : s('inn.heals', { hp: num(me.hp), max: num(me.maxHp), n: hurt }))), btn(sh, s('inn.rest', { n: cost }), () => sh.did(tavern(c, site), slept, 'gear'), { kind: 'primary', off: c.hero.chits < cost ? whyText('chits') : null })),
here.length > 0 && head(s('inn.here')), ...here.map((i) => companionRow(sh, i)),
...broker(sh, site),
head(s('inn.talk')), !away.length && note(s('inn.quiet')), ...away.map((i) => { const at = SITES[c.companionsAt[i] ] , k = COMPANIONS[i] ; return row({ icon: peoplePic([{ from: -1, cls: k.cls, rank: 3, variant: i }], true), title: `${sh.name(k.name)} · ${className(sh.lang, k.cls)}`, sub: `${s('inn.at', { site: sh.name(at.name) })} · ${whereTo(c, at.x, at.y)}`, end: btn(sh, s('go'), () => sh.ctx.travel(at.x, at.y, sh.name(at.name)), { kind: 'small', label: `${s('go')} ${sh.name(at.name)}` }) }); }),
] };
};
const who = (i ) => body({ from: -1, cls: COMPANIONS[i] .cls, rank: 3, variant: i }, true);
const withTax = (c , site , tax ) => ({ ...c, sites: c.sites.map((q, i) => (i === site ? { ...q, tax } : q)) });
export const manage = (sh , site , yard = true) => () => {
const c = sh.c, st = c.sites[site] , S = SITES[site] , g = governorOf(c, site); if (st.owner !== YOU || S.kind === 'settlement') return null;
const aid = holdersOf(c, site).filter((o) => o !== g), vassal = c.officers.find((o) => o.id === st.vassal), cap = garrisonCap(c, site), near = armyDistance(c, site) <= S.r + 40, lord = c.pledged;
return { title: sh.name(S.name), body: [
facts([s('site.tax'), s('perDay', { n: num(taxOf(c, site)) })], [s('site.wealth'), `${Math.round(st.wealth)} (${richADay(c, site) < 0 ? '−' : '+'}${Math.abs(richADay(c, site))})`], [s('calm'), `${Math.round(st.loyalty)} (${signed(loyaltyADay(c, site))})`], [s('site.garrison'), garrisonOf(c, site)], st.fief && [s('site.fief'), '60%']),
aid.length > 0 && note(s('site.helpers', { names: aid.map((o) => sh.name(o.name)).join(sh.lang === 'en' ? ', ' : '、') }), 'good'),
st.loyalty < 25 && note(s('site.revolt'), 'bad'),
yard && row({ title: s('works.title'), sub: st.works ? s('works.now', { work: s(`work.${WORKS[st.works.b] }`), n: Math.max(1, Math.ceil((st.works.until - c.t) / 480)) }) : s('works.row', { n: st.build.reduce((a, b) => a + b, 0) }), cls: 'lead', on: () => sh.push(works(sh, site)) }),
head(s('site.rate')), pick(TAX.map((_, i) => { const t = i , w = withTax(c, site, t); return { label: s(`tax.${t}`), sub: s('tax.line', { n: num(taxOf(w, site)), l: signed(loyaltyADay(w, site)) }), sel: st.tax === t, on: () => sh.did(setTax(c, site, t)) }; })),
head(s('site.governor')), g ? row({ icon: figure({ from: g.from, cls: g.cls, rank: 3, variant: g.variant }, true), title: sh.name(g.name), sub: s('site.govSub', { wits: g.wits, n: g.men.length }), end: btn(sh, s('site.recall'), () => sh.did(assign(c, g, { k: 'idle' }), undefined, 'men'), { kind: 'small' }) })
: row({ icon: itemPic('star'), title: s('site.noGov'), sub: s('post.governor.do'), on: () => sh.push(() => ({ title: s('site.governor'), body: [...c.officers.filter((o) => o.post.k !== 'hurt' && o.post.k !== 'held').map((o) => row({ icon: figure({ from: o.from, cls: o.cls, rank: 3, variant: o.variant }, true), title: sh.name(o.name), sub: `${s('gift.wits')} ${o.wits} · ${s(`trait.${o.trait}`)}`, on: () => { if (sh.did(assign(c, o, { k: 'governor', site }), undefined, 'men')) { sh.pop(); sh.push(duties(sh, o.id)); } } })), !c.officers.length && note(s('site.noOfficer'))] })) }),
g && row({ icon: itemPic('book'), title: s('gov.title'), sub: dutyLine(g), cls: 'lead', on: () => sh.push(duties(sh, g.id)) }),
!st.fief && row({ icon: itemPic('standard'), title: s('site.vassal'), sub: vassal ? s('site.vassalOf', { name: sh.name(vassal.name) }) : s('site.vassalNone'), on: () => (vassal ? sh.ask(s('site.vassalTake'), s('site.vassalTakeBody'), s('site.vassalTake'), () => sh.did(grantFief(c, site, null))) : sh.push(() => ({ title: s('site.vassal'), body: [note(s('site.vassalNone')), ...c.officers.map((o) => { const can = sh.dry((d) => grantFief(d, site, d.officers.find((q) => q.id === o.id) )); return row({ icon: figure({ from: o.from, cls: o.cls, rank: 3, variant: o.variant }, true), title: sh.name(o.name), sub: can.ok ? `${s('loyalty')} ${o.loyalty}` : whyText(can.why), cls: can.ok ? '' : 'dim', on: () => { if (sh.did(grantFief(c, site, o), s('site.vassalDone', { name: sh.name(o.name), site: sh.name(S.name) }), 'men')) sh.pop(); } }); }), !c.officers.length && note(s('site.noOfficer'))] }))) }),
row({ icon: propPic(['wall-h', 0]), title: s('site.leftRow'), sub: near ? s('site.leftSub', { n: st.left.length, max: cap }) : s('site.leftFar', { n: st.left.length, max: cap }), on: () => sh.push(left(sh, site)) }),
boxHere(c, site) && near && row({ icon: itemPic('chest'), title: s('sv.box'), sub: s('box.sub'), on: () => sh.push(strongbox(sh, site)) }),
!st.fief && lord !== null && btn(sh, s('site.giveLord', { power: sh.powerName(lord) }), () => sh.ask(s('site.giveQ', { site: sh.name(S.name) }), s('site.giveBody', { power: sh.powerName(lord), n: POLITICS.gift[S.kind] }), s('site.give'), () => sh.did(giveSite(c, site, lord), s('site.given', { power: sh.powerName(lord) }), 'men'))),
] };
};
const gain = (w ) => s(`plot.${w}`, { n: { walls: BUILD.wall * 100, barracks: BUILD.garrison, market: BUILD.tax * 100, farm: BUILD.farmRich, workshop: BUILD.workshop, granary: BUILD.food }[w] });
const plots = (sh , site ) => {
const c = sh.c, st = c.sites[site] , max = topLevel(site), big = roomy();
return h('div', { class: 's-plots' }, ...WORKS.map((w, i) => {
const n = levelOf(c, site, w), p = priceOf(c, site, w), now = st.works?.b === i, name = s(`work.${w}`), poor = c.hero.chits < p.chits, days = Math.max(1, Math.ceil(((st.works?.until ?? 0) - c.t) / 480));
const go = () => sh.ask(s('plot.askQ', { name, n: n + 1 }), `${s(`work.${w}.do`, { n: BUILD.workshop })}\n${s('works.how')}`, `${s(n ? 'plot.raise' : 'plot.build')} · ${num(p.chits)}`, () => sh.did(startWork(c, site, w), (d) => s('works.started', { n: Math.ceil(d.days) })), true);
return h('div', { class: `s-plot${n >= max ? ' done' : ''}${now ? ' now' : ''}${!n && !now ? ' bare' : ''}` },
h('div', { class: 's-yard' }, plot(w, now ? n + 1 : Math.max(1, n), now, big ? 2 : 1.4)), h('div', { class: 's-plotname' }, h('b', {}, name), h('span', { class: 's-pips', role: 'img', 'aria-label': s('works.level', { n, max }) }, ...Array.from({ length: max }, (_, k) => h('i', { class: k < n ? 'on' : '' })))), !now && h('small', {}, gain(w)),
now ? h('div', { class: 's-plotwork' }, bar(1 - (st.works .until - c.t) / (p.days * 480), 'xp'), h('small', {}, s('plot.left', { n: days })), btn(sh, s('works.stop'), () => sh.ask(s('plot.stopQ', { name }), s('plot.stopBody', { n: num(Math.round(p.chits / 2)) }), s('works.stop'), () => sh.did(stopWork(c, site), (d) => s('works.stopped', { n: num(d.chits) }))), { kind: 'small' }))
: n >= max ? h('div', { class: 's-full' }, s('plot.top')) : btn(sh, st.works ? s('plot.wait') : poor ? s('plot.short', { n: num(p.chits - c.hero.chits) }) : `${s(n ? 'plot.raise' : 'plot.build')} ${num(p.chits)} · ${s('plot.days', { n: Math.ceil(p.days) })}`, go, { off: st.works ? whyText('busyWorks') : poor ? whyText('chits') : null, label: `${s(n ? 'plot.raise' : 'plot.build')} ${name} ${num(p.chits)}` }));
}));
};
const works = (sh , site ) => () => (sh.c.sites[site] .owner !== YOU ? null : { title: s('works.title'), body: [plots(sh, site)] });
function trainHere(sh , men ) {
const c = sh.c, plan = dealUpgrades(c, men, c.hero.chits, [...everyone(c), ...men]), cost = plan.reduce((n, q) => n + q.cost, 0), ready = men.filter((m) => m.rank < 3 && m.xp >= upgradeXp(m)).length; if (!ready) return [];
return [btn(sh, s('left.up', { n: plan.length, m: ready, cost: num(cost) }), () => { for (const q of plan) upgrade(c, q.id, q.cls); sh.did({ ok: true }, s('army.upDone', { n: plan.length, cost: num(cost) }), 'men'); }, { kind: 'primary', off: plan.length ? null : whyText('chits') }), note(s('left.upHow'))];
}
const left = (sh , site ) => () => {
const c = sh.c, st = c.sites[site] , cap = garrisonCap(c, site), room = cap - st.left.length, back = bandLimit(c) - c.band.length;
return { title: s('site.leftRow'), body: [note(s('site.leftHow')), head(nameOf(sh, site), `${st.left.length} / ${cap}`), !st.left.length && note(s('off.noMen')), ...moveRows(sh, st.left, back, 'site.fetch', '−', (ids) => sh.did(fetchMen(c, site, ids), undefined, 'men'), { with: c.band, go: (a, b) => swapMen(c, site, [b], [a]) }), ...trainHere(sh, st.left),
head(s('off.withYou'), `${c.band.length} / ${bandLimit(c)}`), !c.band.length && note(s('army.none')), ...moveRows(sh, c.band, room, 'site.leave', '+', (ids) => sh.did(leaveMen(c, site, ids), undefined, 'men'), { with: st.left, go: (a, b) => swapMen(c, site, [a], [b]) })] };
};
const fine = (sh ) => { const n = stars(sh.c); return n ? [head(s('fine.head'), '★'.repeat(n)), note(s('fine.what')), btn(sh, s('fine.pay', { n: POLITICS.fine * n }), () => sh.did(payFine(sh.c), s('fine.done')), { kind: 'primary', off: sh.c.hero.chits < POLITICS.fine * n ? whyText('chits') : null })] : []; };
const watch = (sh , here ) => {
const c = sh.c, k = keeper(c), name = (o ) => sh.name(o.name);
if (k) return [head(s('keep.title')), row({ icon: itemPic('standard'), title: s('keep.now', { name: name(k), n: k.men.length }), sub: s('keep.now.do'), cls: 'lead', end: here && btn(sh, s('keep.back'), () => { const at = { x: c.x, y: c.y }; sh.did(assign(c, k, { k: 'field', order: 'join', site: null, ...at }), s('keep.recalled', { name: name(k) }), 'men'); }, { kind: 'small' }) })];
return here ? [head(s('keep.title')), row({ icon: itemPic('standard'), title: s('keep.leave'), sub: s('keep.leave.do', { n: ENGINE.keep }), on: () => sh.push(pickKeeper(sh)) })] : [];
};
const pickKeeper = (sh ) => () => {
const c = sh.c, list = c.officers.filter((o) => o.post.k !== 'held' && o.post.k !== 'hurt');
return { title: s('keep.pick'), body: [note(s('keep.how')), !list.length && note(s('keep.none')), ...list.map((o) => { const can = canKeep(c, o), off = can.ok ? null : whyText(can.why); return row({ icon: peoplePic([{ from: o.from, cls: o.cls, rank: 3, variant: o.variant }]), title: `${sh.name(o.name)} · ${s('keep.men', { n: o.men.length })}`, sub: off ?? s('keep.ready'), cls: off ? 'dim' : '', on: () => { if (off) { sh.say(off, 'bad'); return; } if (sh.did(leaveKeeper(c, o), undefined, 'men')) { sh.pop(); sh.say(s('keep.done', { name: sh.name(o.name) }), 'good'); } } }); })] };
};
export const campPage = (sh , site ) => () => {
const c = sh.c, k = c.realm.camp; if (!k || k.site !== site) return null;
const S = SITES[site] , here = inCamp(c), food = foodLeft(c, site), hours = (secs ) => Math.max(1, Math.round(secs / 20)), stay = (secs ) => { const t = c.t, w = sh.play.wait(secs); if (!w) { sh.say(s('camp.noWait'), 'bad'); return; } if (w.met || !c.realm.camp) { sh.ctx.close(); return; } sh.render(); sh.say(s(w.cut ? 'camp.waitCut' : 'camp.waited', { n: hours(c.t - t), m: garrisonOf(c, site) }), w.cut ? 'plain' : 'good'); };
return { title: `${s('camp.title')} · ${sh.name(S.name)}`, body: [
facts([s('site.garrison'), garrisonOf(c, site)], [s('camp.food'), food ? s('camp.days', { n: food }) : s('camp.starve')], [s('camp.here'), daysThere(c)]), note(s('camp.how')),
...watch(sh, here), here && head(s('camp.engines')), ...(here ? ENGINES : []).map((_, e) => { const i = e , can = sh.dry((d) => buildEngine(d, e)), now = k.work?.e === e; return row({ icon: propPic([(['barricade', 'ladder', 'siege-tower', 'catapult'] )[i], 0]), title: s(`engine.${i}`), sub: `${s(`engine.${i}.do`)}${k.made[e] || now ? '' : ` · ${s('camp.hours', { n: hours(engineSecs(c, e)) })}`}`, cls: k.made[e] ? 'sel' : '', end: k.made[e] ? mark(s('camp.ready'), 'good') : now ? s('camp.making', { n: hours(k.work .until - c.t) }) : btn(sh, s('camp.make', { n: ENGINE.chits[e] }), () => sh.did(buildEngine(c, e)), { kind: 'small', off: can.ok ? null : whyText(can.why), label: s(`engine.${i}`) }) }); }),
here && h('div', { class: 's-pair' }, btn(sh, s('camp.wait6'), () => stay(120)), btn(sh, s('camp.wait24'), () => stay(480))), btn(sh, s('camp.leave'), () => sh.ask(s('camp.leaveQ'), s('camp.leaveBody'), s('camp.leave'), () => { strike(c); sh.ctx.close(); })),
], foot: [here && btn(sh, s('camp.auto'), () => sh.ctx.storm(site, true)), here ? btn(sh, s('camp.storm'), () => sh.ctx.storm(site, false), { kind: 'primary' }) : btn(sh, s('go'), () => sh.ctx.travel(S.x, S.y, sh.name(S.name)), { kind: 'primary' })] };
};
const slept = (d ) => { const w = d.evs.reduce((n, e) => n + (e.k === 'day' ? e.wages : 0), 0); return w ? s('inn.donePaid', { n: num(w) }) : s('inn.done'); };
const page = (title , make ) => () => ({ title, body: make() });
const withTank = (sh , site , page ) => () => { const v = page(), t = tankRow(sh, site); return v ? { ...v, body: [...(t ? [t] : []), ...v.body, ...foodRows(sh, site)] } : v; };
function views(sh , site ) {
const c = sh.c, o = c.sites[site] .owner, free = o !== YOU && o !== RAIDERS;
return {
trader: { sub: s('sv.trader.do'), draw: withTank(sh, site, trader(sh, site)) }, tavern: { sub: s('inn.sub', { n: tavernCost(c) }), draw: inn(sh, site) }, stable: { sub: s('sv.stable.do'), draw: stable(sh, site) },
smith: { sub: s('sv.smith.do'), draw: smith(sh) }, caravan: { sub: s('sv.caravan.do'), draw: caravans(sh, site) }, arena: { sub: cupHere(c, site) ? s('ring.cup') : s('sv.arena.do'), draw: arena(sh, site) }, house: { sub: s('sv.house.do'), draw: house(sh, site) },
jobs: { sub: s('job.n', { n: offers(c, site).length }), draw: page(s('sv.jobs'), () => jobs(sh, site)) },
lord: { sub: s('sv.lord.do'), draw: page(s('sv.lord'), () => [...(free ? [row({ icon: plate(sh, o), title: sh.powerName(o), sub: s('standing.n', { n: num(c.standing[o] ?? 0) }) })] : []), ...(free ? lordsHere(sh, site) : []), ...hiring(sh, site), ...fine(sh), ...(free ? [head(s('pw.actions')), ...powerActions(sh, o)] : [])]) },
elder: { sub: s('sv.elder.do'), draw: page(s('sv.elder'), () => [...hiring(sh, site), ...jobs(sh, site)]) },
marshal: { sub: stars(c) ? s('fine.short', { n: stars(c) }) : s('fine.clean'), draw: page(s('sv.marshal'), () => { const f = fine(sh); return [row({ icon: peoplePic([{ from: 0, cls: 'fighter', rank: 1, variant: 1 }]), title: f.length ? s('fine.short', { n: stars(c) }) : s('fine.clean'), sub: f.length ? '' : s('fine.keep'), cls: f.length ? 'risk' : '' }), ...f]; }) },
hire: { sub: s('sv.hire.do'), draw: page(s('sv.hire'), () => hiring(sh, site)) }, box: { sub: s('box.sub'), draw: strongbox(sh, site) },
};
}
function deeds(sh , site ) {
const c = sh.c, o = c.sites[site] .owner, why = sh.play.sackWhy(site), night = isNight(c), done = c.flags[`theft:${site}`] === Math.floor(c.t / 480) + 1; if (o === YOU) return [];
const thief = SITES[site] .kind !== 'outpost' && o !== RAIDERS && !hostile(c, o), sack = why !== 'none' && why !== 'service'; if (!thief && !sack) return [];
return [
thief && night && btn(sh, s('deed.steal'), () => sh.ask(s('deed.steal'), s('deed.stealSub'), s('deed.steal'), () => { const r = sh.play.steal(site); sh.render(); if (!r) sh.say(whyText('today'), 'bad'); else sh.say(r.item ? s('deed.stole', { item: itemName(sh.lang, r.item) }) : s('deed.caught'), r.item ? 'good' : 'bad'); }), { kind: 'small', off: done ? whyText('today') : null }),
sack && btn(sh, s('deed.sack'), () => sh.ask(s('deed.sackQ', { site: sh.name(SITES[site] .name) }), `${s('deed.sackSub', { n: Math.min(24, 5 + Math.round(c.sites[site] .militia) + Math.floor(c.sites[site] .wealth / 20)), c: Math.round(SACK.base + c.sites[site] .wealth * SACK.chits) })}\n${s('deed.sackBody')}`, s('deed.sack'), () => { if (sh.play.sack(site)) sh.ctx.close(); else sh.say(s('ring.cannot'), 'bad'); }), { kind: 'small', off: why ? whyText(why) : null })];
}
export function siteSheet(sh , arg ) {
if (arg.spot === 'base') return base(sh); if (arg.spot === 'council') return council(sh); if (arg.spot === 'port') return harbour(sh, arg.site );
const site = arg.site ?? sh.play.spot()?.site ?? standingIn(sh.c) ?? -1, S = SITES[site];
if (!S) return () => ({ title: s('site.title'), body: [note(s('site.nowhere')), ...currentJob(sh)] });
if (arg.spot === 'camp') return campPage(sh, site);
if (arg.spot) { const v = views(sh, site)[arg.spot]; if (v) return v.draw; }
let at = null, shown = null;
return () => {
const c = sh.c, st = c.sites[site] , o = st.owner, mine = o === YOU, bad = !mine && hostile(c, o), here = standingIn(c) === site, own = mine && S.kind !== 'settlement', wide = roomy(), all = views(sh, site), list = servicesOf(S.kind).filter((k) => (k === 'house' ? received(c, site) !== null : k === 'hire' ? own : !(mine && (k === 'lord' || k === 'marshal'))));
const tab = own ? sh.tab || 'street' : 'street', shut = !here || bad, big = (k ) => (k === 'jobs' || (k === 'elder' && !(list ).includes('jobs')) ? String(offers(c, site).length || '') || null : k === 'marshal' ? '★'.repeat(stars(c)) || null : k === 'arena' && cupHere(c, site) ? '★' : null);
if (tab === 'manage' && !wide) { const v = manage(sh, site, false)() ; return { ...v, tabs: tabsOf(wide) }; }
const enter = (k ) => { if (shut) { sh.say(here ? s('site.hostile') : s('site.far', { where: whereTo(c, S.x, S.y) }), 'bad'); return; } if (!wide || k === 'trader') { sh.push(all[k] .draw); return; } at = k; shown = all[k] .draw; sh.render(); };
if (wide && !shut && tab === 'street' && (at === null || !list.includes(at ))) { at = (['elder', 'tavern', 'jobs', 'hire'] ).find((k) => (list ).includes(k)) ?? null; shown = at ? all[at] .draw : null; }
const pane = !wide ? null : tab === 'build' ? manage(sh, site, false)() : shut ? null : shown?.() ?? null, top = sh.root?.querySelector('.s-pane')?.scrollTop ?? 0;
const words = h('div', {}, h('h3', {}, sh.name(S.name)), h('p', {}, `${sh.name(kindOf(site).name)} · ${sh.powerName(o)}`)), rel = mark(mine ? s('site.yours') : liege(c) === o ? s('rel.lord') : bad ? s('rel.foe') : s('rel.calm'), mine ? 'good' : bad ? 'bad' : '');
const gifts = S.kind === 'settlement' ? GIFTS.map((g) => { const got = has(c, site, g), d = sh.dry((e) => endow(e, site, g)), name = s(`vil.${g}`); return tile({ name, hint: s(`vil.${g}.do`), art: building(sh, site, g), dim: shut, done: got, price: got ? '✓' : num(VILLAGE.price[g]), poor: !got && c.hero.chits < VILLAGE.price[g], on: () => { if (shut) enter(''); else if (got) sh.say(s(`vil.${g}.do`), 'good'); else if (!d.ok) sh.why(d.why); else sh.ask(name, s(`vil.${g}.do`), num(VILLAGE.price[g]), () => sh.did(endow(c, site, g), s('vil.done', { name })), true); } }); }) : [];
const street = tab === 'build' ? plots(sh, site) : h('div', { class: 's-street' }, ...list.map((k) => tile({ name: s(`sv.${k}`), hint: all[k] .sub, art: building(sh, site, k), badge: big(k), dim: shut, sel: wide && !shut && at === k, on: () => enter(k) })), ...gifts);
const main = h('div', { class: 's-main2' }, banner(sh, site, words, rel, !here && h('p', { class: 's-far' }, s('site.far', { where: whereTo(c, S.x, S.y) })), here && bad && h('p', { class: 's-far bad' }, s('site.hostile'))),
here && besiegers(c, site).length > 0 && btn(sh, s('site.defend'), () => sh.ctx.defend(site), { kind: 'danger' }),
...heldAt(c, site).map((q) => btn(sh, s('jail.here', { name: sh.name(q.name) }), () => sh.push(officerPage(sh, q.id)), { kind: 'danger' })),
S.kind === 'settlement' && mine && h('p', { class: 's-note good' }, s('vil.tax', { n: num(taxOf(c, site)) })), S.kind === 'settlement' && note(s('vil.special', { good: itemName(sh.lang, specialOf(site) ), n: specialLeft(c, site) }), 'good'), S.kind === 'settlement' && note(s('vil.grow')),
here && levyHere(sh, site), ...(here && bad ? slipping(sh, site) : []),
here && bad && ['yes', 'peace'].includes(sh.play.canAttack(site)) && btn(sh, s('site.raid'), () => sh.ctx.raid(), { kind: 'danger' }),
!here && btn(sh, s('go'), () => sh.ctx.travel(S.x, S.y, sh.name(S.name)), { kind: 'primary' }), here && !bad && tab === 'street' && portOf(site) && btn(sh, s('site.port'), () => { const q = quay(PORTS.find((k) => k.site === site) ); sh.ctx.travel(q.x, q.y, s('sea.harbour', { site: sh.name(S.name) })); }), !shut && tab === 'street' ? quick(sh, site, enter) : null, street,
here && tab === 'street' && h('div', { class: 's-dark' }, ...deeds(sh, site), landOf(c, S.x, S.y) === o && bad && btn(sh, s('pw.actions'), () => sh.push(page(sh.powerName(o), () => powerActions(sh, o))), { kind: 'small' })));
const side = pane && h('aside', { class: 's-pane' }, h('h3', { class: 's-panehead' }, tab === 'build' ? s('site.manage') : pane.title), ...pane.body, ...(pane.foot ?? [])); if (side && top) queueMicrotask(() => { side.scrollTop = top; });
return { title: sh.name(S.name), wide: true, body: [h('div', { class: `s-town${side ? ' two' : ''}${tab === 'build' ? ' yard' : ''}` }, main, side)], ...(own ? { tabs: tabsOf(wide) } : {}) };
};
}
const tabsOf = (wide ) => [['street', s('tab.street')], ['build', s('tab.build')], ...(wide ? [] : [['manage', s('tab.manage')] ])];
function quick(sh , site , enter ) {
const c = sh.c, list = servicesOf(SITES[site] .kind) , cost = tavernCost(c), n = offers(c, site).length, all = hireOptions(c, site), man = all.filter((o) => !o.why).sort((a, b) => a.price - b.price)[0], room = bandLimit(c) - c.band.length, many = man ? Math.min(5, man.stock, room, Math.floor(c.hero.chits / Math.max(1, man.price))) : 0;
return h('div', { class: 's-quick' },
list.includes('tavern') && btn(sh, `${s('quick.rest')} ${num(cost)}`, () => sh.did(tavern(c, site), slept, 'gear'), { off: c.hero.chits < cost ? whyText('chits') : null }),
all.length > 0 && btn(sh, man && many ? s('quick.hire', { n: many, cost: num(man.price * many) }) : s('sv.hire'), () => sh.did(hire(c, site, man .id, many), (d) => s('hire.done', { n: d.ids.length, cost: num(d.cost) }), 'men'), { off: man && many ? null : whyText(all[0] .why ?? 'full') }),
(list.includes('jobs') || list.includes('elder')) && btn(sh, `${s('sv.jobs')} ${n}`, () => enter(list.includes('jobs') ? 'jobs' : 'elder')));
}
