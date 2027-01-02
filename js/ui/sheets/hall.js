/*! OpLord (c) 2026 littleapp.link */
import { COUNCIL, decide, seated, stands, tally, votes } from '../../core/campaign/motion.js';
import { SITES } from '../../core/campaign/places.js';
import { holds } from '../../core/campaign/wars.js';
import { YOU, } from '../../core/campaign/types.js';
import { DUEL, MASTERS } from '../../data/legends.js';
import { s, } from '../../i18n/sheets.js';
import { warText } from './powers.js';
import { btn, facts, figure, head, itemName, mark, note, num, row, whyText, } from './kit.js';
import { itemLine } from './bag.js';
export const motionText = (sh , m ) => (m.k === 'war' || m.k === 'peace' ? s(`hall.${m.k}`, { power: sh.powerName(m.power) }) : m.k === 'law' ? s('hall.law', { law: s(`law.${m.law}` ) }) : s('hall.fief', { name: sh.name(sh.c.officers.find((o) => o.id === m.officer)?.name ?? { en: '', zh: '' }), site: sh.name(SITES[m.site] .name) }));
export const council = (sh ) => () => {
const c = sh.c, m = c.realm.motion; if (!m || !stands(c, m)) {
const l = seated(c), mine0 = c.pledged === null; return { title: s('hall.title'), body: [note(s('hall.none')), mine0 && facts([s('hall.sites'), `${holds(c, YOU)} / ${COUNCIL.sites}`], [s('hall.seats'), `${l.length} / ${COUNCIL.officers}`]), head(s('hall.table'), String(l.length)),
...l.map((o) => row({ icon: figure({ from: o.from, cls: o.cls, rank: 3, variant: o.variant }, true), title: sh.name(o.name), sub: `${s(`trait.${o.trait}`)} · ${s('loyalty')} ${Math.round(o.loyalty)}` })), l.length ? null : row({ icon: figure({ from: 0, cls: 'fighter', rank: 0, variant: 1 }, true), title: s('hall.empty'), sub: s('hall.emptyDo'), cls: 'dim' })] };
}
const mine = c.pledged === null, [y, n] = tally(c, m), say = (yes ) => { const r = decide(c, yes); if (sh.did(r, undefined, 'men') && r.ok && !r.evs.length) sh.say(s(r.done ? 'hall.passed' : 'hall.refused'), r.done ? 'good' : 'plain'); };
return { title: s('hall.title'), body: [row({ title: motionText(sh, m), sub: s('hall.until', { n: Math.max(1, Math.ceil((m.until - c.t) / 480)) }), cls: 'lead' }),
...(mine ? [head(s('hall.voices'), s('hall.count', { y, n })), ...seated(c).map((o) => { const v = votes(c, m, o); return row({ icon: figure({ from: o.from, cls: o.cls, rank: 3, variant: o.variant }, true), title: sh.name(o.name), sub: `${s(`trait.${o.trait}`)} · ${s('loyalty')} ${Math.round(o.loyalty)}`, end: mark(s(v ? 'hall.yes' : 'hall.no'), v ? 'good' : 'bad') }); }), note(s('hall.how'))] : [note(s('hall.lord', { power: sh.powerName(c.pledged ) }))])],
foot: [btn(sh, s('hall.for'), () => (mine && m.k === 'war' ? sh.ask(s('pw.warQ', { power: sh.powerName(m.power) }), warText(sh, m.power), s('pw.war'), () => say(true)) : say(true)), { kind: 'primary' }), btn(sh, s('hall.against'), () => say(false))] };
};
export function masters(sh , site ) {
const c = sh.c, here = MASTERS.flatMap((m, i) => (m.site === site ? [{ m, i }] : []));
return [head(s('duel.head')), ...(here.length ? here.map(({ m, i }) => { const why = sh.play.duelWhy(i, null), beaten = c.flags[`master:${i}`] === 1; return row({ icon: figure({ from: site, cls: m.cls, rank: 3, variant: i }, true), title: sh.name(m.name), sub: `${itemName(sh.lang, m.weapon)} · ${itemLine(m.weapon)}${beaten ? '' : ` · ${s('duel.stake', { n: num(DUEL.stake) })}`}`, end: beaten ? mark(s('duel.beaten'), 'good') : btn(sh, s('duel.go'), () => { if (sh.play.duel(site, i, null)) sh.ctx.close(); else sh.say(s('ring.cannot'), 'bad'); }, { kind: 'small', off: why ? (why === 'renown2' ? s('duel.renown', { n: m.renown }) : whyText(why)) : null }) }); }) : [note(s('duel.where', { list: MASTERS.filter((_, i) => !c.flags[`master:${i}`]).map((m) => `${sh.name(m.name)} (${sh.name(SITES[m.site] .name)})`).join(sh.lang === 'en' ? ', ' : '、') || '—' }))])];
}
