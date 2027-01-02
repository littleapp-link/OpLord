/*! OpLord (c) 2026 littleapp.link */
import { COMMANDERS } from '../../data/commanders.js';
import { COMPANIONS, FACTIONS, GOODS } from '../../data/tables.js';
import { chance, int } from '../rng.js';
import { CAPTURABLE, LASTWELL, SITES, firstOwner, kindOf } from './places.js';
import { POWERS, neighbours, seatOf, settleWars } from './wars.js';
import { LEGION, RAIDERS } from './types.js';
import { FOOD, MORALE } from '../../config/road.js';
import { START, MIX } from '../../config/world.js';
export { START, MIX };
export const LEGION_PACTS = ['refinery-crew', 'bunker-guard'].map((id) => FACTIONS.findIndex((f) => f.id === id));
export const firstBuild = (site ) => (['citadel', 'city'].includes(SITES[site] .kind) ? [1, 1, 1, 0, 0, 1] : [0, 0, 0, 0, 0, 0]);
export const NO_DUTY = { build: false, hire: false, train: false, aim: 0, budget: 100, pot: 0 } ;
export const newRealm = () => ({ tired: Array.from({ length: 20 }, () => 0), truce: {}, allies: {}, pacts: {}, ask: null, laws: [], camp: null, caravans: [], cup: null, love: Array.from({ length: 18 }, () => 0), spouse: null, children: [], bikes: 0, ship: null, base: null, motion: null });
export function newCampaign(seed , name ) {
const home = SITES[LASTWELL] , falses = (n ) => Array.from({ length: n }, () => false);
const c = {
v: 9, mix: [...MIX], plan: { pick: 0, own: [] }, realm: newRealm(), rng: seed | 0, t: 0, nextId: 1000,
hero: {
name, power: '', banner: { shape: 0, a: 0, b: 1, mark: '' }, chits: 100, xp: 0, level: 1, points: 0, skill: { vitality: 0, strength: 0, toughness: 0, command: 0, march: 0 },
renown: 0, renownLevel: 0, hp: 1, medkits: 2, arms: ['machete', null, 'pipe-pistol', null], gear: [null, null, null, null],
bag: [], goods: Object.fromEntries(GOODS.map((g) => [g.id, 0])), mount: { hp: 120, max: 120, gallop: 12 }, box: { rented: false, items: [], chits: 0 }, forge: {}, mastery: [0, 0, 0, 0, 0], look: { skin: 0, hair: 0, coat: 0, hat: 0, face: 0 },
},
x: home.x, y: home.y + home.r + 12, band: [], officers: [],
commanders: COMMANDERS.map((k, id) => ({ id, power: k.power, name: { ...k.name }, cls: k.cls, command: k.command, valour: k.valour, wits: k.wits, trait: k.trait, state: 'free', like: 0, fame: k.command + k.valour + k.wits })),
companionsAt: [],
sites: SITES.map((s) => ({ owner: firstOwner(s.id), troops: kindOf(s.id).garrison, loyalty: 70, tax: 1, militia: s.kind === 'settlement' ? 8 : 0, left: [], governor: null, retake: 0, fief: false, seen: s.id === LASTWELL, build: firstBuild(s.id), works: null, wealth: 50, vassal: null })),
armies: [], standing: Array.from({ length: 19 }, (_, p) => (p === LEGION ? -60 : p === RAIDERS ? -50 : 0)),
war: Array.from({ length: 20 }, () => falses(20)), declared: falses(20), gone: falses(20), sworn: falses(20), enlisted: null, pledged: null,
heat: Array.from({ length: 19 }, () => 0), fallCooldown: 0, event: null, season: 0, storm: null,
battle: null, battleIn: 0, job: null, roadIn: 0, prices: GOODS.map(() => 1), food: [FOOD.start * 9, 0, 0], hunger: 0, morale: MORALE.start, captives: [], offer: null, won: false, flags: {}, stats: { felled: 0, battles: 0, taken: 0, days: 0 },
};
for (const p of POWERS) if (p !== LEGION && !LEGION_PACTS.includes(p)) c.war[LEGION] [p] = c.war[p] [LEGION] = true;
const near = POWERS.map((p) => neighbours(c, p));
for (const a of POWERS) for (const b of POWERS) if (a < b && a !== LEGION && b !== LEGION && (near[a] .includes(b) || near[b] .includes(a)) && chance(c, START.war)) c.war[a] [b] = c.war[b] [a] = true;
settleWars(c);
for (const k of c.commanders) {
const own = CAPTURABLE.filter((s) => firstOwner(s) === k.power), nth = c.armies.filter((a) => a.power === k.power).length, site = SITES[nth === 0 ? seatOf(k.power) : own[nth % own.length] ] ;
const army = { id: c.nextId++, power: k.power, commander: k.id, men: int(c, START.men[0], START.men[1]), x: site.x, y: site.y, target: site.id, wait: int(c, 20, 240), state: 'rest', officer: null };
c.armies.push(army);
}
const inns = SITES.filter((s) => s.kind !== 'outpost' && s.id !== LASTWELL).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).map((s) => s.id), part = Math.floor(inns.length / COMPANIONS.length);
const order = COMPANIONS.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = int(c, 0, i); [order[i], order[j]] = [order[j] , order[i] ]; }
c.companionsAt = COMPANIONS.map((_, i) => inns[order[i] * part + int(c, 0, part - 1)] );
c.prices = c.prices.map(() => int(c, 90, 120) / 100);
const day = int(c, START.stormFrom * 480, START.stormTo * 480); c.storm = { from: day, until: day + 240 };
c.battleIn = int(c, 180, 300); c.roadIn = int(c, 90, 180);
return c;
}
