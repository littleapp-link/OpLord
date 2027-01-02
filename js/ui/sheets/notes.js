/*! OpLord (c) 2026 littleapp.link */
import { ROUT } from '../../core/campaign/rout.js';
import { DIPLO } from '../../core/campaign/diplomacy.js';
import { WORKS } from '../../core/campaign/build.js';
import { bandLimit, everyone, findSoldier, upgradeXp, wages } from '../../core/campaign/band.js';
import { dayOf } from '../../core/campaign/clock.js';
import { SITES } from '../../core/campaign/places.js';
import { taxOf } from '../../core/campaign/sites.js';
import { YOU, } from '../../core/campaign/types.js';
import { FACTIONS, GOODS, RENOWN } from '../../data/tables.js';
import { nameIn } from '../../i18n/game.js';
import { s, sIf, } from '../../i18n/sheets.js';
import { MASTERS } from '../../data/legends.js';
import { ISLES } from '../../core/world/sea.js';
import { report } from './govern.js';
import { titleName } from './bag.js';
import { itemName, manName, num, signed, } from './kit.js';
const plain = (text ) => ({ text, tone: 'plain' }), good = (text ) => ({ text, tone: 'good' }), bad = (text ) => ({ text, tone: 'bad' });
const lines = (...l ) => l.filter(Boolean).join('\n');
export function eventText(e , play , lang ) {
const c = play.c, site = (id ) => nameIn(lang, SITES[id] .name), power = (p ) => (p === YOU ? c.hero.power || s('you') : nameIn(lang, FACTIONS[p] .name));
switch (e.k) {
case 'fell': return e.by === YOU ? good(s('ev.youTook', { site: site(e.site) })) : e.from === YOU ? bad(s('ev.youLost', { site: site(e.site), by: power(e.by) })) : plain(s('ev.fell', { site: site(e.site), by: power(e.by), from: power(e.from) }));
case 'retaken': return { text: s('ev.retaken', { site: site(e.site), by: power(e.by) }), tone: 'plain' };
case 'war': { const o = e.a === YOU ? e.b : e.b === YOU ? e.a : null; return o === null ? plain(s('ev.war', { a: power(e.a), b: power(e.b) })) : bad(s('ev.youWar', { power: power(o) })); }
case 'peace': { const o = e.a === YOU ? e.b : e.b === YOU ? e.a : null; return o === null ? plain(s('ev.peace', { a: power(e.a), b: power(e.b) })) : good(s('ev.youPeace', { power: power(o) })); }
case 'ally': { const o = e.a === YOU ? e.b : e.b === YOU ? e.a : null; return o === null ? plain(s('ev.ally', { a: power(e.a), b: power(e.b) })) : good(s('ev.youAlly', { power: power(o) })); }
case 'ask': { const text = s(`ev.ask.${e.kind}`, { power: power(e.power) }), a = c.realm.ask; return { ...good(text), card: { title: text, body: s(`ask.${e.kind}.body`, { n: num(a?.pay ?? 0), d: e.kind === 'peace' ? DIPLO.truce : DIPLO.ally }) } }; }
case 'caravan': return { text: s(e.what === 'paid' && e.n < 0 ? 'ev.caravan.short' : `ev.caravan.${e.what}`, { site: site(e.site), n: num(Math.abs(e.n)) }), tone: (e.what === 'paid' && e.n >= 0) || e.what === 'held' ? 'good' : 'bad' };
case 'cup': return good(s('ev.cup', { site: site(e.site) }));
case 'born': case 'grown': { const text = s(`ev.${e.k}`, { name: nameIn(lang, e.name) }); return { ...good(text), card: { title: s('fam.head'), body: text } }; }
case 'siege': return { text: s(`ev.siege.${e.what}`, { site: site(e.site), n: e.n, engine: e.what === 'built' ? s(`engine.${e.n }`) : '' }), tone: e.what === 'relief' || e.what === 'sally' ? 'bad' : e.what === 'left' ? 'plain' : 'good' };
case 'base': return { text: s(`ev.base.${e.what}`, { n: num(e.n) }), tone: e.what === 'held' ? 'good' : 'bad' };
case 'motion': return { ...plain(s('ev.motion')), card: { title: s('hall.title'), body: s('ev.motion') } };
case 'plundered': return bad(s('ev.plundered', { site: site(e.site), by: power(e.by) }));
case 'govern': { const o = c.officers.find((q) => q.id === e.id); return o ? { text: s('ev.govern', { name: nameIn(lang, o.name), site: site(e.site), what: report(o) }), tone: 'plain' } : null; }
case 'food': return { text: s(`ev.food.${e.what}`, { n: e.n, c: num(e.cost) }), tone: e.what === 'bought' ? 'plain' : 'bad' };
case 'mastery': return good(s('ev.mastery', { what: s((['craft.blade', 'craft.heavy', 'craft.pole', 'craft.sidearm', 'craft.long-gun'] )[e.craft] ), n: e.level }));
case 'errand': return good(s('err.head'));
case 'league': { const list = e.powers.map(power).join(lang === 'zh-HK' ? '、' : ', '), text = s(`ev.league.${e.what}`, { list }); return { text, tone: e.what === 'talk' || e.what === 'war' ? 'bad' : 'good', ...(e.what === 'none' ? {} : { card: { title: c.hero.power ? s('ev.league', { you: c.hero.power }) : s('ev.league.you'), body: lines(text, e.what === 'talk' && s('ev.league.how')) } }) }; }
case 'built': return good(s('ev.built', { site: site(e.site), work: s(`work.${WORKS[e.work] }`), n: e.level }));
case 'gone': return { ...plain(s('ev.gone', { power: power(e.power) })), card: { title: s('ev.goneTitle'), body: s('ev.gone', { power: power(e.power) }) } };
case 'sworn': { const text = s('ev.sworn', { power: power(e.power) }); return { ...good(text), card: { title: s('ev.swornTitle'), body: text } }; }
case 'card': { const text = sIf(`card.${e.card}`); return text === null ? null : plain(s('ev.card', { text })); }
case 'storm': return bad(s('ev.storm', { n: e.inSecs }));
case 'battle': { const b = c.battle; return b ? plain(s('ev.battle', { name: nameIn(lang, b.name), a: power(b.a), b: power(b.b), n: Math.max(0, b.startsIn) })) : null; }
case 'battleOver': return plain(s('ev.battleOver', { power: power(e.winner) }));
case 'day': return dayCard(e, play);
case 'level': return good(s('ev.level', { n: e.level }));
case 'renown': { const r = RENOWN[e.level] ; return { ...good(s('ev.renown', { name: nameIn(lang, r.name) })), card: { title: nameIn(lang, r.name), body: lines(s('ev.renownBody', { a: r.squads, n: r.officers }), sIf(`renown.${e.level}`)) } }; }
case 'title': { const name = titleName(c, e.stage); return { ...good(s('ev.title', { name })), card: { title: name, body: s((['open.0', 'open.1', 'open.2', 'open.3', 'open.4', 'open.5'] )[e.stage] ?? 'open.0') } }; }
case 'officer': { const o = c.officers.find((q) => q.id === e.id), name = o ? nameIn(lang, o.name) : s('ev.anOfficer'); return { text: s(`ev.off.${e.what}` , { name }), tone: e.what === 'warned' || e.what === 'left' || e.what === 'beaten' || e.what === 'withdrew' ? 'bad' : 'good' }; }
case 'job': return e.what === 'done' ? good(s('ev.jobDone', { n: num(e.pay) })) : bad(s('ev.jobFailed'));
case 'jail': return { text: s(`ev.jail.${e.what}`, { name: nameIn(lang, e.name) }), tone: e.what === 'fled' ? 'bad' : 'good' };
case 'revolt': return bad(s('ev.revolt', { site: site(e.site) }));
case 'yourSiteAttacked': return bad(s('ev.attacked', { site: site(e.site), by: power(e.by) }));
case 'won': return { ...good(s('win.done')), card: { title: titleName(c, 5), body: lines(s('ev.wonBody'), career(c)) } };
case 'ending': return { ...good(s(`end.${e.id}`)), card: { title: s(`end.${e.id}`), body: lines(s(`end.${e.id}.body`), career(c), s('end.on')) } };
default: return null;
}
}
export function gotText(got , play , lang ) {
const l = [got.chits && s('got.chits', { n: signed(got.chits) }), got.medkits && s('got.medkits', { n: signed(got.medkits) }), ...got.goods.map(([id, n]) => `${itemName(lang, id)} ${signed(n)}`), got.item && itemName(lang, got.item), got.men && s('got.men', { n: got.men }), got.hp && s('got.hp', { n: signed(got.hp) }), got.renown && s('got.renown', { n: signed(got.renown) }), got.standing && s('got.standing', { p: got.land === YOU ? play.c.hero.power || s('you') : nameIn(lang, FACTIONS[got.land] .name), n: signed(got.standing) }), got.morale && s('got.morale', { n: signed(got.morale) }), got.stars && s('got.stars', { n: got.stars })].filter((q) => !!q);
return l.length ? l.join(' · ') : s('got.nothing');
}
const career = (c ) => s('end.stats', { d: dayOf(c), f: num(c.stats.felled), b: c.stats.battles, t: c.stats.taken, r: num(c.hero.renown) });
function dayCard(e , play ) {
const c = play.c, net = e.tax + e.pay - e.wages, due = wages(c), poor = e.left > 0 || c.hero.chits < due - c.sites.reduce((n, q, i) => n + (q.owner === YOU ? taxOf(c, i) : 0), 0);
const fixes = [c.hero.bag.length > 0 && s('fix.sell'), !c.job && s('fix.job'), c.sites.some((q) => q.owner === YOU && q.tax < 1) && s('fix.tax'), s('fix.dismiss')].filter((q) => !!q).slice(0, 2);
const body = lines(s('day.in', { tax: num(e.tax), pay: num(e.pay) }), s('day.out', { n: num(e.wages) }), s('day.net', { n: signed(net), now: num(c.hero.chits) }), e.left > 0 && s('day.left', { n: e.left }), ...(poor ? [s('day.poor'), ...fixes.map((q) => `· ${q}`)] : []));
return { text: s('day.line', { n: signed(net) }), tone: poor ? 'bad' : 'plain', ...(poor || e.left > 0 ? { card: { title: s('day.title', { n: dayOf(c) }), body } } : {}) };
}
export function noteText(n , play , lang ) {
const c = play.c, site = (id ) => nameIn(lang, SITES[id] .name);
switch (n.k) {
case 'camp': return eventText(n.ev, play, lang);
case 'spoils': {
const q = n.s, men = (ids ) => ids.length, items = new Map (); for (const id of q.items) items.set(id, (items.get(id) ?? 0) + 1);
const loot = [...items].map(([id, k]) => (k > 1 ? `${itemName(lang, id)} ×${k}` : itemName(lang, id))).join(lang === 'zh-HK' ? '、' : ', '), up = n.won ? everyone(c).filter((m) => m.rank < 3 && m.xp >= upgradeXp(m)) : [], saved = q.saved.map((id) => findSoldier(c, id)).filter((m) => m !== undefined);
const text = n.won ? s('sp.won', { n: num(q.chits), xp: num(q.xp) }) : s('sp.lost');
const body = lines(n.won && s('sp.chits', { n: num(q.chits), xp: num(q.xp) }), q.renown !== 0 && s('sp.renown', { n: signed(q.renown) }), loot && s('sp.items', { list: loot }), q.medkits > 0 && s('sp.medkits', { n: q.medkits }), men(q.dead) > 0 && s('sp.dead', { n: men(q.dead) }), saved.length > 0 && s('sp.saved', { n: saved.length }),
q.prisoners.length > 0 && s('sp.prisoners', { n: q.prisoners.length }), ...(q.hurt ?? []).map((id) => s('sp.wounded', { name: nameIn(lang, c.commanders.find((k) => k.id === id) .name), n: ROUT.days })), q.caught !== null && s('sp.caught', { name: nameIn(lang, c.commanders.find((k) => k.id === q.caught) .name) }), up.length > 0 && s('sp.up', { n: up.length, name: manName(lang, up[0] ) }), n.won && c.band.length >= bandLimit(c) && s('sp.full'));
const big = n.what !== 'fight' || q.caught !== null || !!q.hurt?.length || q.dead.length > 0 || q.prisoners.length > 0 || q.items.length > 1;
return { text, tone: n.won ? 'good' : 'bad', ...(big && body ? { card: { title: s(n.won ? (`sp.title.${n.what}` ) : 'sp.titleLost'), body } } : {}) };
}
case 'drill': { const text = s(n.won ? 'drill.won' : 'drill.lost', { n: n.n, of: n.of }); return { text, tone: n.won ? 'good' : 'plain', card: { title: s('drill.head'), body: text } }; }
case 'arena': { const title = s(!n.won ? 'ring.lost' : n.cup && n.round === 3 ? 'ring.champion' : 'ring.won'), body = !n.won ? s('ring.lostBody') : n.cup && n.round < 3 ? `${s('ring.through', { r: n.round + 1 })}${n.pay ? `\n${s('ring.wonBody', { n: num(n.pay) })}` : ''}` : s('ring.wonBody', { n: num(n.pay) }); return { text: title, tone: n.won ? 'good' : 'plain', card: { title, body } }; }
case 'captured': return { text: s('cap.line', { place: site(n.place) }), tone: 'bad', card: { title: s('cap.title'), body: lines(s('cap.lost', { chits: num(n.chits), men: n.men }), s('cap.kept'), s('cap.wake', { place: site(n.place) })) } };
case 'carried': { const text = n.by ? s('carried', { name: nameIn(lang, n.by), place: site(n.place) }) : s('carriedMan', { place: site(n.place) }); return { text, tone: 'bad', card: { title: s('carry.title'), body: `${text}\n${s('carry.kept', { n: n.renown })}` } }; }
case 'arrive': { const o = c.sites[n.site] .owner; return plain(s('ev.arrive', { site: site(n.site), power: o === YOU ? c.hero.power || s('you') : nameIn(lang, FACTIONS[o] .name) })); }
case 'askBattle': { const b = c.battle; return b ? plain(s('ev.ask', { name: nameIn(lang, b.name), a: nameIn(lang, FACTIONS[b.a] .name), b: nameIn(lang, FACTIONS[b.b] .name) })) : null; }
case 'taken': { const own = c.sites[n.site] .owner === YOU, text = own ? s('ev.youTook', { site: site(n.site) }) : s('ev.tookFor', { site: site(n.site) }); return { ...good(text), card: { title: site(n.site), body: lines(text, s(own ? 'ev.tookNext' : 'ev.tookLord')) } }; }
case 'sea': { const isle = n.isle === undefined ? '' : nameIn(lang, ISLES[n.isle] .name), text = s(`sea.ev.${n.what}`, { n: num(n.n ?? 0), isle }), t = n.what === 'chest' && n.item ? `${text}\n${s('sp.items', { list: itemName(lang, n.item) })}` : text; return { text: t, tone: ['pirates', 'patrol', 'lost', 'held'].includes(n.what) ? 'bad' : n.what === 'trader' || n.what === 'noLand' ? 'plain' : 'good', ...(n.what === 'chest' || n.what === 'lost' ? { card: { title: n.what === 'lost' ? s('sea.lostTitle') : isle, body: t } } : {}) }; }
case 'duel': { const m = n.master === null ? null : MASTERS[n.master] , k = c.commanders.find((q) => q.id === n.lord), name = nameIn(lang, m?.name ?? k?.name ?? { en: '', zh: '' }), body = n.won ? (m ? s('duel.won', { name, item: itemName(lang, m.weapon) }) : s('duel.lordWon', { name })) : s('duel.lost', { name }); return { text: body, tone: n.won ? 'good' : 'bad', card: { title: s(n.won ? 'ring.won' : 'ring.lost'), body } }; }
case 'lostConvoy': return good(s('ev.lostConvoy', { n: n.got, good: itemName(lang, GOODS[n.good] .id), c: num(n.chits) }));
case 'freight': return good(s('ev.freight', { site: site(n.site), n: n.got, good: itemName(lang, GOODS[n.good] .id), c: num(n.chits) }));
case 'ambush': return bad(s('ev.ambush', { n: n.n }));
default: return null;
}
}
