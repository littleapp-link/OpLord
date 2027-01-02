/*! OpLord (c) 2026 littleapp.link */
import { flag, ground, person, prop, vehicle } from '../../art/index.js';
import { SITES } from '../../core/campaign/places.js';
import { regionAt } from '../../core/world/layout.js';
import { RAIDERS, YOU } from '../../core/campaign/types.js';
import { FACTIONS } from '../../data/tables.js';
import { h } from '../../dom.js';
import { scene, } from './pics.js';
import { inkOn, colorOf, signOf, } from './kit.js';
export const roomy = () => typeof matchMedia === 'function' && matchMedia('(min-width: 900px) and (min-height: 560px)').matches;
const p = (n , dx = 0, up = 0) => [prop(n), dx, up];
const who = (side , cls , variant , dx ) => [person({ side, cls, weapon: null, variant, mine: false, rank: 1 }, 'front', 'walk0'), dx];
export function building(sh , site , k ) {
const o = sh.c.sites[site] .owner, side = o < RAIDERS ? FACTIONS[o] .id : 'militia';
switch (k) {
case 'trader': return [p('shop'), p('barrel', 26)]; case 'smith': return [p('hut0'), p('campfire', 22)]; case 'tavern': return [p('tavern')]; case 'stable': return [p('stable')];
case 'jobs': return [p('sign', -8), who('townsfolk', 'rookie', site & 7, 12)]; case 'lord': return [p('hall', 0)]; case 'house': return [p('house3')]; case 'arena': return [p('barricade', -10), p('barricade', 14), who(side, 'fighter', 2, 2)];
case 'caravan': return [[vehicle('truck', 'right', 0, false, false), 0]]; case 'marshal': return [p('house5'), who('marshals', 'fighter', 1, 24)]; case 'hire': return [p('tent', -8), who(side, 'rookie', 3, 18)];
case 'box': return [p('crates', -8), p('crates', 12)]; case 'elder': return [p('hut1'), who('townsfolk', 'elder', 1, 24)]; case 'well': return [p('well')]; case 'school': return [p('tent', -6), p('spikes', 18)]; case 'tower': return [p('wall-tower')];
default: return [p('hut2')];
}
}
const PLOT = {
walls: [[['sandbags', -14], ['sandbags', 14]], [['wall-h', -16], ['wall-h', 16]], [['wall-h', -20], ['wall-tower', 0], ['wall-h', 20]]], barracks: [[['tent', 0]], [['hut0', 0]], [['house5', 0]]],
market: [[['stall', 0]], [['shop', 0]], [['shop', -8], ['stall', 26]]], farm: [[['crop', -14], ['crop', 14]], [['crop', -20], ['crop', 0], ['crop', 20]], [['water-tower', 0], ['crop', -20], ['crop', 20]]],
workshop: [[['crates', 0]], [['hut2', 0]], [['hut2', -8], ['solar', 26]]], granary: [[['barrel', -8], ['barrel', 6]], [['tank', 0]], [['tank', -10], ['crates', 24]]],
};
export const plot = (work , level , busy , scale ) => scene([...(PLOT[work] [Math.max(0, Math.min(2, level - 1))] ).map(([n, dx]) => p(n, dx)), ...(busy ? [p('fence-h', -22), p('fence-h', 6), p('fence-h', 28)] : [])], 84, 70, scale);
const SKYLINE = {
settlement: [['dead-tree', -170], ['hut0', -110], ['water-tower', -52], ['well', 0], ['hut1', 58], ['crates', 104], ['hut2', 150]],
outpost: [['spikes', -150], ['tent', -100], ['sandbags', -50], ['wall-tower', 0], ['sandbags', 50], ['tent', 100], ['spikes', 150]],
town: [['house0', -190], ['stall', -130], ['wall-h', -80], ['wall-h', -48], ['gate-open-h', 0], ['wall-h', 48], ['wall-h', 80], ['house2', 140], ['lamp', 190]],
city: [['house1', -210], ['house4', -146], ['wall-tower', -92], ['wall-h', -58], ['gate-open-h', -8], ['wall-h', 42], ['wall-tower', 76], ['hall', 146], ['house3', 226]],
citadel: [['wall-tower', -230], ['wall-h', -196], ['wall-h', -164], ['wall-tower', -130], ['hall', -66], ['gate-open-h', 12], ['wall-tower', 64], ['house5', 118], ['wall-h', 168], ['wall-tower', 202], ['solar', 240]],
};
export function banner(sh , site , ...words ) {
const S = SITES[site] , W = 640, H = 72, cv = h('canvas', { width: W, height: H, 'aria-hidden': 'true' }), g = cv.getContext('2d') , kind = regionAt(S.x, S.y).ground, o = sh.c.sites[site] .owner;
for (let i = 0; i < 3; i++) { const t = document.createElement('canvas'); t.width = t.height = 256; ground(t.getContext('2d') , i * 32, 0, [{ pts: [[-10, 7], [80, 7]], w: 4 }], [], kind); g.drawImage(t, i * 256, 0); }
for (const [n, x] of SKYLINE[S.kind] ?? []) { const s = prop(n); g.drawImage(s.cv, W / 2 + x - s.ax, H - 8 - s.ay); }
const pole = prop('flagpole'), col = colorOf(o), b = sh.c.hero.banner; g.drawImage(pole.cv, W / 2 - 34 - pole.ax, H - 4 - pole.ay); const f = flag(col, inkOn(col), o === YOU ? b.shape : 0, o === YOU ? b.mark : signOf(sh.lang, o).slice(0, 1), 0); g.drawImage(f.cv, W / 2 - 32 - f.ax, H - 4 - 58 - f.ay);
return h('div', { class: 's-place' }, cv, h('div', { class: 's-placetext' }, ...words));
}
export function tile(o ) {
return h('button', { class: `s-tile${o.sel ? ' sel' : ''}${o.dim ? ' dim' : ''}${o.poor ? ' poor' : ''}${o.done ? ' done' : ''}`, type: 'button', title: o.hint, 'aria-label': `${o.name}. ${o.hint}`, 'aria-pressed': o.sel === undefined ? undefined : String(o.sel), onclick: o.on },
h('span', { class: 's-ground' }, scene(o.art, 72, 62)), h('b', {}, o.name), o.price && h('small', {}, o.price), o.badge && h('em', {}, o.badge));
}
