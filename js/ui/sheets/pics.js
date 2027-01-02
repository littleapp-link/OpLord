/*! OpLord (c) 2026 littleapp.link */
import { horse, itemIcon, person, prop, ship, vehicle } from '../../art/index.js';
import { armsOf } from '../../core/fight/muster.js';
import { FACTIONS, WEAPONS } from '../../data/tables.js';
import { h } from '../../dom.js';
export function scene(bits , w , hh , scale = 2) {
const cv = h('canvas', { width: w, height: hh, 'aria-hidden': 'true', style: `width:${w * scale}px;height:${hh * scale}px` }), g = cv.getContext('2d') ;
for (const [s, dx, up] of bits) g.drawImage(s.cv, Math.round(w / 2 + dx - s.ax), Math.round(hh - 5 - (up ?? 0) - s.ay)); return cv;
}
const box = (cv , cls = '', wide = false) => { if (wide) cv.dataset['wide'] = '1'; return h('span', { class: `s-thumb ${cls}` }, cv); };
export function itemPic(id , scale = 2) {
const s = itemIcon(id).cv, cv = h('canvas', { width: s.width, height: s.height, 'aria-hidden': 'true', style: `width:${s.width * scale}px;height:${s.height * scale}px` }); cv.getContext('2d') .drawImage(s, 0, 0); return box(cv, 'thing');
}
const p = (n , dx = 0, up = 0) => [prop(n), dx, up];
export const mountPic = (k ) => box(scene([[k === 'buggy' || k === 'truck' || k === 'bike' ? vehicle(k, 'right', 0, false, false) : horse('right', 'stand'), 0]], k === 'horse' || k === 'nag' || k === 'fast' || k === 'tough' ? 46 : 66, 34, k === 'horse' || k === 'nag' || k === 'fast' || k === 'tough' ? 2 : 1.5), '', k === 'buggy' || k === 'truck' || k === 'bike');
export const shipPic = (k , col ) => { const s = ship(k, 'right', 0, col, false); return box(scene([[s, 0]], 100, 54, 1), '', true); };
export const propPic = (...bits ) => box(scene(bits.map(([n, dx]) => p(n, dx)), 48, 34));
const JOB = {
levy: () => itemPic('standard'), order: () => itemPic('letter'), desert: () => itemPic('poster'), march: () => itemPic('swords'),
letter: () => itemPic('letter'), bounty: () => itemPic('poster'), pirates: () => shipPic('skiff', '#2a1d14'), nest: () => propPic(['spikes', -8], ['campfire', 14]), convoy: () => mountPic('truck'), scout: () => itemPic('scope'), pump: () => propPic(['pump', 0]), rescue: () => peoplePic([{ from: -1, cls: 'rookie', rank: 0, variant: 3 }, { from: -1, cls: 'rookie', rank: 0, variant: 5 }]), storm: () => propPic(['wreck', 0]),
};
export const jobPic = (k ) => (JOB[k] ?? (() => itemPic('letter')))();
export const body = (m , officer = false) => person({ side: m.from >= 0 ? FACTIONS[m.from] .id : 'militia', cls: officer ? 'officer' : m.cls, weapon: armsOf(m.cls, m.rank)[0] ?? null, variant: (m.variant ?? 0) & 7, mine: true, rank: Math.min(3, m.rank) }, 'front', 'walk0');
export const peoplePic = (list , officer = false) => box(scene(list.map((m, i) => [body(m, officer), (i - (list.length - 1) / 2) * 15] ), list.length > 1 ? 46 : 32, 34));
export function parade(men , w , scale = 2) {
const step = Math.min(17, (w - 24) / Math.max(1, men.length - 1)); return h('div', { class: 's-parade' }, scene(men.map((m, i) => [body(m), (i - (men.length - 1) / 2) * step, i % 2 ? 3 : 0] ), w, 40, scale));
}
export const isWeapon = (id ) => WEAPONS.some((w) => w.id === id);
