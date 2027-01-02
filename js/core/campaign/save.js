/*! OpLord (c) 2026 littleapp.link */
import { prisonOf } from './jail.js';
import { PORTS, berth } from '../world/sea.js';
import { CLASSES, GEAR, GOODS, WEAPONS } from '../../data/tables.js';
import { LASTWELL, SITES } from './places.js';
import { MIX, NO_DUTY, firstBuild, newRealm } from './start.js';
import { FOOD, MORALE } from '../../config/road.js';
import { YOU } from './types.js';
const num = (v) => typeof v === 'number' && Number.isFinite(v), int = (v) => Number.isSafeInteger(v), nat = (v) => int(v) && (v ) >= 0;
const str = (v) => typeof v === 'string' && v.length <= 200, bool = (v) => typeof v === 'boolean';
const upTo = (n ) => (v) => nat(v) && (v ) <= n, from = (lo , hi ) => (v) => num(v) && (v ) >= lo && (v ) <= hi;
const one = (...l ) => { const s = new Set (l); return (v) => s.has(v); };
const maybe = (k ) => (v) => v === null || k(v);
const list = (k , n ) => (v) => Array.isArray(v) && (n === undefined || v.length === n) && v.every(k);
const plain = (v ) => typeof v === 'object' && v !== null && !Array.isArray(v);
const map = (k ) => (v) => plain(v) && Object.values(v).every(k);
const obj = (f ) => { const keys = Object.keys(f); return (v) => plain(v) && Object.keys(v).length === keys.length && keys.every((q) => Object.hasOwn(v, q) && f[q] (v[q])); };
const kinds = (f ) => (v) => plain(v) && typeof v['k'] === 'string' && Object.hasOwn(f, v['k']) && f[v['k']] (v);
const POWER = upTo(19), SITE = upTo(SITES.length - 1), ORIGIN = from(-1, 19), CLS = one('rookie', ...CLASSES.map((k) => k.id)), WORDS = obj({ en: str, zh: str }), PCT = from(0, 100);
const ITEM = one(...WEAPONS.map((w) => w.id), ...GEAR.map((g) => g.id)), PIECE = maybe(ITEM);
const TRAIT = one('vanguard', 'wall', 'drillmaster', 'steward', 'raider', 'hawkeye', 'greedy', 'proud');
const soldier = obj({ id: nat, from: ORIGIN, cls: CLS, rank: upTo(3), xp: nat, kills: nat, hp: from(0, 1), mount: bool });
const post = kinds({
wing: obj({ k: str }), idle: obj({ k: str }), governor: obj({ k: str, site: SITE }), drill: obj({ k: str, site: SITE }), escort: obj({ k: str, van: nat }), hurt: obj({ k: str, until: num }), held: obj({ k: str, by: POWER, site: SITE }),
field: obj({ k: str, order: one('attack', 'defend', 'patrol', 'join', 'siege'), site: maybe(SITE), x: num, y: num }),
});
const officer = obj({
id: nat, name: WORDS, cls: CLS, from: ORIGIN, companion: maybe(upTo(5)), variant: nat, level: nat, xp: nat, points: nat, command: PCT, valour: PCT, wits: PCT, loyalty: PCT, trait: TRAIT,
rank: upTo(2), merits: nat, fame: nat, men: list(soldier), post, warned: bool, auto: bool, duty: obj({ build: bool, hire: bool, train: bool, aim: upTo(2), budget: upTo(1000), pot: upTo(5000), last: list(nat) }),
});
const skill = obj({ vitality: upTo(20), strength: upTo(15), toughness: upTo(15), command: upTo(25), march: upTo(10) });
const hero = obj({
name: str, power: str, banner: obj({ shape: nat, a: nat, b: nat, mark: str }), chits: nat, xp: nat, level: nat, points: nat, skill, renown: nat, renownLevel: upTo(8), hp: from(0, 1), medkits: nat,
arms: list(PIECE, 4), gear: list(PIECE, 4), bag: list(ITEM), goods: (v) => map(nat)(v) && Object.keys(v ).every((g) => GOODS.some((q) => q.id === g)),
mount: maybe(obj({ hp: num, max: num, gallop: num })), box: obj({ rented: bool, items: list(ITEM), chits: nat }),
forge: (v) => map(upTo(3))(v) && Object.keys(v ).every(ITEM), mastery: list(from(0, 1e5), 5), look: obj({ skin: upTo(9), hair: upTo(9), coat: upTo(9), hat: upTo(9), face: upTo(9) }),
});
const realm = obj({
tired: list(PCT, 20), truce: map(num), allies: map(num), pacts: map(num), ask: maybe(obj({ power: POWER, kind: one('peace', 'ally'), pay: nat, until: num })), laws: list(str),
camp: maybe(obj({ site: SITE, since: num, made: list(bool, 4), work: maybe(obj({ e: upTo(3), until: num })) })),
caravans: list(obj({ id: nat, from: SITE, to: SITE, x: num, y: num, guards: nat, worth: nat, earned: int, load: maybe(upTo(GOODS.length - 1)), paid: nat, qty: nat, raid: maybe(num), sea: bool, gone: num, way: upTo(2), up: list(upTo(2), 3) })), cup: maybe(obj({ site: SITE, from: num, until: num, round: nat })),
love: list(PCT, 18), spouse: maybe(upTo(17)), children: list(obj({ name: WORDS, born: num, grown: bool })),
bikes: upTo(24), ship: maybe(obj({ kind: one('skiff', 'barge', 'gunboat'), hp: num, x: num, y: num, aboard: bool })), base: maybe(obj({ x: num, y: num, build: list(upTo(2), 4), men: list(soldier) })),
motion: maybe(obj({ k: one('war', 'peace', 'law', 'fief'), power: upTo(19), site: SITE, law: str, officer: nat, until: num })),
});
const JOB = obj({ kind: one('letter', 'nest', 'convoy', 'scout', 'pump', 'rescue', 'bounty', 'storm', 'pirates', 'levy', 'order', 'desert', 'march'), from: SITE, to: SITE, pay: nat, x: num, y: num, until: maybe(num), step: nat, count: nat });
const campaign = obj({
v: one(9), mix: list(PCT, 5), plan: obj({ pick: upTo(4), own: list(obj({ g: from(1, 7), x: num, y: num, form: one('line', 'wall', 'wedge', 'loose'), order: one('follow', 'hold', 'charge', 'left', 'right') })) }), realm, rng: int, t: nat, nextId: nat, hero, x: num, y: num, band: list(soldier), officers: list(officer),
commanders: list(obj({ id: nat, power: POWER, name: WORDS, cls: CLS, command: num, valour: num, wits: num, trait: TRAIT, state: one('free', 'caught', 'yours', 'dead'), like: from(-100, 100), fame: nat })), companionsAt: list(maybe(SITE), 6),
sites: list(obj({ owner: POWER, troops: num, loyalty: PCT, tax: upTo(2), militia: num, left: list(soldier), governor: maybe(nat), retake: num, fief: bool, seen: bool, build: list(upTo(3), 6), works: maybe(obj({ b: upTo(5), until: num })), wealth: PCT, vassal: maybe(nat) }), SITES.length),
armies: list(obj({ id: nat, power: POWER, commander: maybe(nat), men: num, x: num, y: num, target: int, wait: num, state: one('march', 'rest', 'siege', 'gone'), officer: maybe(nat) })),
standing: list(from(-100, 100), 19), war: list(list(bool, 20), 20), declared: list(bool), gone: list(bool), sworn: list(bool), enlisted: maybe(obj({ power: POWER, rank: nat, merit: num })), pledged: maybe(POWER),
heat: list(num), fallCooldown: num, event: maybe(obj({ card: str, powers: list(POWER), until: num })), season: nat, storm: maybe(obj({ from: num, until: num })),
battle: maybe(obj({ id: nat, a: POWER, b: POWER, size: upTo(3), menA: num, menB: num, x: num, y: num, site: maybe(SITE), startsIn: num, joined: maybe(upTo(1)), name: WORDS })), battleIn: num,
job: maybe(JOB), offer: maybe(JOB), food: list(nat, 3), hunger: nat, morale: PCT, captives: list(upTo(79)), roadIn: num,
prices: list(num, GOODS.length), won: bool, flags: map(num), stats: obj({ felled: nat, battles: nat, taken: nat, days: nat }),
});
const UPGRADES = {
1: (old) => {
const o = old ;
return { ...o, v: 2, realm: newRealm(), officers: o.officers.map((q) => ({ ...q, auto: false })), commanders: o.commanders.map((q) => ({ ...q, like: 0 })),
sites: o.sites.map((q, i) => ({ ...q, build: firstBuild(i), works: null, wealth: 50, vassal: null })), hero: { ...o.hero, forge: {}, look: { skin: 0, hair: 0, coat: 0, hat: 0 } } } ;
},
2: (old) => {
const o = old ;
return { ...o, v: 3, realm: { ...o.realm, bikes: 0, ship: null, base: null, motion: null }, hero: { ...o.hero, look: { ...o.hero.look, face: 0 } } };
},
3: (old) => {
const o = old , mine = o.sites.findIndex((q) => q.owner === YOU), at = SITES[mine >= 0 ? mine : LASTWELL] , you = { x: at.x, y: at.y + at.r * 0.5 }, home = (a ) => (a.power === YOU ? you : SITES[a.target >= 0 && a.target < SITES.length ? a.target : a.power < 18 ? a.power : LASTWELL] ), quay = PORTS[0] ;
return { ...o, v: 4, ...you, job: null, battle: null, storm: null, armies: o.armies.map((a) => { const h = home(a); return { ...a, x: h.x, y: h.y }; }), officers: o.officers.map((q) => (q.post.k === 'field' ? { ...q, post: { ...q.post, x: you.x, y: you.y } } : q)),
realm: { ...o.realm, camp: null, caravans: o.realm.caravans.map((v) => ({ ...v, x: SITES[v.from] .x, y: SITES[v.from] .y })), ship: o.realm.ship && { ...o.realm.ship, aboard: false, ...berth(quay) }, base: o.realm.base && { ...o.realm.base, x: SITES[LASTWELL] .x + BASE_MOVED[0], y: SITES[LASTWELL] .y + BASE_MOVED[1] } } } ;
},
4: (old) => {
const o = old ;
return { ...o, v: 5, mix: [...MIX], plan: { pick: 0, own: [] }, hero: { ...o.hero, skill: { ...o.hero.skill, march: 0 } }, officers: o.officers.map((q) => ({ ...q, duty: { ...NO_DUTY, last: [] } })), realm: { ...o.realm, caravans: o.realm.caravans.map((v) => ({ ...v, load: null, paid: 0, qty: 0, raid: null })) } } ;
},
5: (old) => {
const o = old ;
return { ...o, v: 6, realm: { ...o.realm, pacts: {}, caravans: o.realm.caravans.map((v) => ({ ...v, sea: false, gone: 0, up: [0, 0, 0] })) } } ;
},
6: (old) => {
const o = old ;
return { ...o, v: 7, officers: o.officers.map((q) => (q.post.k === 'held' ? { ...q, post: { ...q.post, site: prisonOf(o, q.post.by, o.x, o.y) ?? 0 } } : q)), realm: { ...o.realm, caravans: o.realm.caravans.map((v) => ({ ...v, way: 0 })) } } ;
},
7: (old) => {
const o = old ;
return { ...o, v: 8, officers: o.officers.map((q) => ({ ...q, fame: 10 + q.merits * 6 })), commanders: o.commanders.map((q) => ({ ...q, fame: Math.round(q.command + q.valour + q.wits) })), prices: GOODS.map((_, i) => o.prices[i] ?? 1) } ;
},
8: (old) => {
const o = old ;
return { ...o, v: 9, hero: { ...o.hero, mastery: [0, 0, 0, 0, 0] }, food: [(o.band.length + 1 + o.officers.reduce((n, q) => n + q.men.length, 0)) * FOOD.days, 0, 0], hunger: 0, morale: MORALE.start, captives: [], offer: null, flags: { ...o.flags, slept: o.t } } ;
},
};
const BASE_MOVED = [70, -110] ;
const NOW = 9;
export const pack = (c ) => JSON.stringify(c);
export function unpack(s ) {
try {
let v = JSON.parse(s);
while (plain(v) && typeof v['v'] === 'number' && v['v'] < NOW && UPGRADES[v['v']]) v = UPGRADES[v['v']] (v);
return campaign(v) ? (v ) : null;
} catch { return null; }
}
