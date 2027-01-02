/*! OpLord (c) 2026 littleapp.link */
import { GEAR, RENOWN, WEAPONS } from '../../data/tables.js';
import { SITES } from './places.js';
import { BAND } from './band.js';
import { onWing } from './officers.js';
import { YOU } from './types.js';
import { HERO, FAME } from '../../config/people.js';
export { HERO, FAME };
const gearOf = (id ) => (id === null ? undefined : GEAR.find((g) => g.id === id));
const worn = (c ) => c.hero.gear.map(gearOf).filter((g) => g !== undefined);
const sum = (c , k ) => worn(c).reduce((n, g) => n + g[k], 0);
export const maxHp = (c ) => HERO.hp + c.hero.skill.vitality * HERO.vitality + sum(c, 'hp');
export function heroStats(c ) {
const k = c.hero.skill, arms = c.hero.arms.filter((a) => a !== null);
return {
hp: maxHp(c), damage: 1 + k.strength * HERO.strength, taken: worn(c).reduce((n, g) => n * (1 - g.guard), 1 - k.toughness * HERO.toughness), melee: 1,
aim: (1 + sum(c, 'aim')) * (onWing(c, 1) ? BAND.wren : 1), pace: 1 + sum(c, 'speed'), arms: arms.some((a) => !['sidearm', 'long-gun'].includes(WEAPONS.find((q) => q.id === a)?.type ?? '')) ? arms : ['machete', ...arms], mounted: c.hero.mount !== null,
reload: 1 + sum(c, 'reload'), range: 1 + sum(c, 'range'), stormproof: worn(c).some((g) => g.stormproof),
};
}
export const xpFor = (rank ) => HERO.kill[rank] ?? HERO.kill[0];
export const xpNeeded = (level ) => HERO.levelBase + HERO.levelStep * (level - 1);
export function addXp(c , n ) {
const h = c.hero, evs = [];
h.xp += Math.max(0, Math.round(n));
while (h.xp >= xpNeeded(h.level)) { h.xp -= xpNeeded(h.level); h.level++; h.points++; evs.push({ k: 'level', level: h.level }); }
return evs;
}
export const skillCost = (c , skill ) => (c.hero.skill[skill] < HERO.dear ? 1 : 2);
export function spend(c , skill ) {
const h = c.hero;
if (h.skill[skill] >= HERO.max[skill]) return { ok: false, why: 'top' };
if (h.points < skillCost(c, skill)) return { ok: false, why: 'points' };
h.points -= skillCost(c, skill); h.skill[skill]++;
return { ok: true };
}
export const fameMen = (renown , most = FAME.most) => Math.min(most, Math.floor(Math.max(0, renown) / FAME.per));
export function addRenown(c , n ) {
const h = c.hero, evs = [];
h.renown += Math.max(0, Math.round(n));
while (h.renownLevel < RENOWN.length - 1 && h.renown >= RENOWN[h.renownLevel + 1] .points) evs.push({ k: 'renown', level: ++h.renownLevel });
return [...evs, ...titleUp(c)];
}
export function loseRenown(c , n ) {
const h = c.hero, was = h.renown;
h.renown = Math.max(Math.min(was, RENOWN[h.renownLevel] .points), was - Math.max(0, Math.round(n)));
return was - h.renown;
}
const held = (c ) => SITES.filter((s) => s.kind !== 'settlement' && (c.sites[s.id] .owner === YOU || c.sites[s.id] .fief)).length;
export function stage(c ) {
const sites = held(c), lv = c.hero.renownLevel, men = c.band.length;
const now = c.won ? 5 : sites >= 5 || c.gone.some((g, i) => g && i < 18) ? 4 : sites >= 1 && lv >= 2 ? 3 : c.enlisted || men >= 25 ? 2 : men >= 8 && lv >= 1 ? 1 : 0;
return Math.max(now, c.flags.title ?? 0);
}
export function titleUp(c ) {
const s = stage(c);
if (s <= (c.flags.title ?? 0)) return [];
c.flags.title = s;
return [{ k: 'title', stage: s }];
}
export function slotOf(id ) {
const w = WEAPONS.find((q) => q.id === id), g = gearOf(id);
return w ? ['blade', 'pole', 'sidearm', 'long-gun'].indexOf(w.type) : g ? 4 + ['head', 'body', 'feet', 'extra'].indexOf(g.slot) : -1;
}
const put = (h , slot , id ) => { const row = slot < 4 ? h.arms : h.gear, i = slot % 4, old = row[i] ?? null; row[i] = id; return old; };
export function equip(c , bagIndex ) {
const h = c.hero, id = h.bag[bagIndex];
if (id === undefined) return { ok: false, why: 'none' };
const slot = slotOf(id);
if (slot < 0) return { ok: false, why: 'slot' };
const old = put(h, slot, id);
if (old === null) h.bag.splice(bagIndex, 1); else h.bag[bagIndex] = old;
return { ok: true, slot };
}
export function unequip(c , slot ) {
if (!(slot >= 0 && slot < 8 && Number.isInteger(slot))) return { ok: false, why: 'slot' };
const old = put(c.hero, slot, null);
if (old === null) return { ok: false, why: 'none' };
c.hero.bag.push(old);
return { ok: true };
}
export function wearNew(c , id ) { const slot = slotOf(id), h = c.hero; if (slot >= 0 && (slot < 4 ? h.arms : h.gear)[slot % 4] == null) equip(c, h.bag.lastIndexOf(id)); }
export function gain(c , item ) { if (item === 'medkit') c.hero.medkits++; else c.hero.bag.push(item); }
