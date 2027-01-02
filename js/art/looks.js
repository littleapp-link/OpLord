/*! OpLord (c) 2026 littleapp.link */
import { armOf } from './weapons.js';
import { shade } from './paint.js';
import { COATS, ELDERCOAT, FELT, HAIRS, LEATHER, PANTS, PLAIN, RAID, SACK, SKINS, TOWN, OUTFIT, WHITE, WHITEHAIR, WORK, YOUR_COATS } from './palette.js';
const at = (a , i ) => a[((i % a.length) + a.length) % a.length] ;
const hash = (s ) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const SIDES = {
'dam-wardens': { hat: 'hardhat', extra: 'panel' }, 'refinery-crew': { hat: 'goggles', extra: 'can' }, 'sand-riders': { hat: 'wrap', extra: 'roll' }, 'rail-union': { hat: 'peak', extra: 'lantern' },
'bunker-guard': { hat: 'helmet', extra: 'aerial' }, 'salt-clan': { hat: 'hood', long: 'coat' }, 'scrap-kings': { hat: 'bucket', extra: 'plate' }, 'green-dome': { hat: 'straw', extra: 'leaf' },
'night-market': { hat: 'lantern', extra: 'pouches' }, 'storm-watch': { hat: 'storm', extra: 'vane' }, 'pit-miners': { hat: 'headlamp', extra: 'pick' }, 'canal-folk': { hat: 'cone', extra: 'barge' },
'dust-walkers': { hat: 'beads', extra: 'necklace', long: 'coat' }, 'glass-city': { hat: 'visor', extra: 'cape' }, 'highway-kin': { hat: 'moto', extra: 'chevron' }, 'bone-hunters': { hat: 'fur', extra: 'quiver' },
'free-harbour': { hat: 'sailor', extra: 'rope' }, 'iron-legion': { hat: 'flattop', extra: 'backplate' },
};
function drawOf(l ) {
if (l.cls === 'marksman' && armOf(l.weapon) === 'rifle') return l.side === 'salt-clan' ? 'wrapped' : 'long';
if (l.side === 'salt-clan' && l.weapon === 'scrap-rifle') return 'wrapped';
return l.cls === 'lancer' && armOf(l.weapon) === 'pole' ? 'lance' : l.weapon ?? '';
}
export const YOUR_HATS = ['brim', 'cap', 'wrap', 'hood', 'goggles', 'bucket', 'fur', 'kerchief', 'bun', 'hair'];
export function specOf(l ) {
const v = l.variant & 7;
const s = {
skin: at(SKINS, v * 3 + (v >> 2)), hair: at(HAIRS, v * 2 + (v >> 1)), hat: 'cap', hatC: at(PANTS, v),
cloth: at(WORK, v), pants: at(PANTS, v + (v >> 1)), arm: armOf(l.weapon), draw: drawOf(l), trim: WHITE, cls: l.cls, rank: l.rank ?? 0, scarf: l.mine, beard: v % 3 === 1, horse: at(COATS, v),
};
if (l.side === 'you') return { ...s, skin: at(SKINS, l.dress?.skin ?? 0), hair: at(HAIRS, l.dress?.hair ?? 0), hat: YOUR_HATS[(l.dress?.hat ?? 0) % YOUR_HATS.length] , hatC: FELT, cloth: YOUR_COATS[(l.dress?.coat ?? 0) % YOUR_COATS.length] , pants: at(PANTS, 1), long: 'coat', scarf: true, beard: false, face: l.dress?.face ?? 0, horse: COATS[0] };
if (l.side === 'militia') { s.hatC = at(WORK, v * 3 + 2); if (v & 1) s.apron = LEATHER; return s; }
if (l.side === 'raiders') return { ...s, cloth: at(RAID, v), hat: v & 1 ? 'sack' : 'spikes', hatC: SACK, hair: at(HAIRS, (v >> 1) + 3), torn: true, beard: v === 2 || v === 4 };
if (l.side === 'townsfolk') {
const woman = (v & 1) === 1;
s.cloth = at(TOWN, v); s.beard = !woman && (v & 2) > 0;
s.hat = woman ? (v & 2 ? 'bun' : 'kerchief') : v & 4 ? 'cap' : 'hair';
s.hatC = at(TOWN, v + 3);
if (woman) { s.long = 'skirt'; s.pants = shade(at(TOWN, v + 5), 0.8); if (v & 4) s.apron = WHITE; }
return s;
}
if (l.side === 'elder') return { ...s, cloth: ELDERCOAT, hair: WHITEHAIR, hat: 'old', beard: true, long: 'coat', arm: l.weapon ? s.arm : 'cane' };
const o = OUTFIT[l.side], k = SIDES[l.side];
if (o && k) return { ...s, cloth: v % 3 === 2 ? shade(o[0], 0.88) : o[0], trim: o[1], hatC: o[2], beard: v % 4 === 1 && k.hat !== 'goggles', ...k };
const c = at(PLAIN, hash(l.side));
return { ...s, cloth: c, hat: 'helmet', hatC: shade(c, 0.75), beard: false };
}
