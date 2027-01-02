/*! OpLord (c) 2026 littleapp.link */
import { WORKS, garrisonCap, priceOf } from '../../core/campaign/build.js';
import { wages } from '../../core/campaign/band.js';
import { GOVERN, nextWork, recruitPrice, wanted } from '../../core/campaign/govern.js';
import { menMost } from '../../core/campaign/officers.js';
import { SITES } from '../../core/campaign/places.js';
import { taxOf } from '../../core/campaign/sites.js';
import { s } from '../../i18n/sheets.js';
import { facts, head, mark, note, num, pick, row, } from './kit.js';
import { itemPic, propPic } from './pics.js';
const DOES = ['build', 'hire', 'train'] ;
export const dutyLine = (o ) => { const on = DOES.filter((k) => o.duty[k]); return on.length ? s('gov.line', { what: on.map((k) => s(`gov.${k}`)).join(s('gov.and')), n: o.duty.budget }) : s('gov.off'); };
export function report(o ) {
const [, work = 0, level = 0, hired = 0, raised = 0, spent = 0, poor = 0] = o.duty.last; if (!o.duty.last.length) return s('gov.none');
const did = [work ? s('gov.didBuild', { work: s(`work.${WORKS[work - 1] }`), n: level }) : '', hired ? s('gov.didHire', { n: hired }) : '', raised ? s('gov.didRaise', { n: raised }) : ''].filter(Boolean);
return `${did.length ? s('gov.did', { what: did.join(s('gov.and')), n: num(spent) }) : s('gov.idle')}${poor ? ` ${s('gov.poor')}` : ''}`;
}
export const duties = (sh , id ) => () => {
const c = sh.c, o = c.officers.find((q) => q.id === id); if (!o || o.post.k !== 'governor') return null;
const site = o.post.site, st = c.sites[site] , d = o.duty, w = nextWork(c, site, d.aim), held = o.men.length + st.left.length, turn = (k ) => () => { d[k] = !d[k]; sh.render(); };
const sub = { build: st.works ? s('gov.building', { work: s(`work.${WORKS[st.works.b] }`) }) : w ? s('gov.next', { work: s(`work.${w}`), n: num(priceOf(c, site, w).chits) }) : s('gov.allBuilt'), hire: s('gov.hireSub', { n: held, most: Math.min(wanted(c, site, o), menMost(c, o) + garrisonCap(c, site)), p: recruitPrice(c, site, o) }), train: s('gov.trainSub', { n: d.aim === 2 ? GOVERN.drill : GOVERN.xp }) };
return { title: s('gov.title'), body: [
row({ icon: itemPic('letter'), title: s('gov.report', { name: sh.name(o.name), site: sh.name(SITES[site] .name) }), sub: report(o) }),
facts([s('gov.pot'), num(d.pot)], [s('site.tax'), num(taxOf(c, site))], [s('gift.wits'), o.wits]),
head(s('gov.does')), ...DOES.map((k) => row({ icon: k === 'build' ? propPic(['wall-h', 0]) : k === 'hire' ? itemPic('standard') : itemPic('swords'), title: s(`gov.${k}`), sub: sub[k], cls: d[k] ? 'sel' : '', end: mark(s(d[k] ? 'gov.on' : 'gov.no'), d[k] ? 'good' : 'plain'), on: turn(k), press: d[k] })),
head(s('gov.aim')), pick([0, 1, 2].map((i) => ({ label: s(`gov.aim${i }`), sub: s(`gov.aim${i }.do`), sel: d.aim === i, on: () => { d.aim = i; sh.render(); } }))),
head(s('gov.sum')), pick(GOVERN.sums.map((n) => ({ label: num(n), sel: d.budget === n, on: () => { d.budget = n; sh.render(); } }))),
note(s('gov.floor', { n: num(Math.max(GOVERN.floor, wages(c) * 2)) })),
] };
};
