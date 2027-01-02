/*! OpLord (c) 2026 littleapp.link */
import { FX } from './effects.js';
import { badgePic, flagPic } from './flags.js';
import { foamPic, ground } from './ground.js';
import { specOf } from './looks.js';
import { SEAT, horseAlone, horseDown, riderFig } from './mounts.js';
import { moved, sprite } from './paint.js';
import { COATS, OUTFIT } from './palette.js';
import { figure } from './people.js';
import { PROPS } from './props.js';
import { ITEM } from './items.js';
import { armOf, weapon } from './weapons.js';
import { shipPic } from './ships.js';
import { title } from './title.js';
import { vehiclePic } from './vehicles.js';
const roomy = (l ) => (l.side in OUTFIT || l.cls === 'officer' || l.cls === 'lancer' || l.cls === 'marksman' ? 5 : 0);
const keyOf = (l , view , pose ) => `${l.side}|${l.cls}|${l.rank ?? 0}|${l.weapon}|${l.variant & 7}|${l.mine ? 1 : 0}${l.dress ? `|${l.dress.skin}${l.dress.hair}${l.dress.coat}${l.dress.hat}${l.dress.face ?? 0}` : ''}|${view}|${pose}`;
export const person = (look , view , pose ) => sprite('p|' + keyOf(look, view, pose), () => {
const s = specOf(look), down = pose === 'down', wide = down || (view === 'right' && !pose.startsWith('walk'));
const m = down ? 0 : roomy(look), g = pose === 'strike1' && m ? 3 : 0;
return { w: (wide ? 24 : 20) + m * 2 + g, h: 24 + m, ax: (down ? 12 : 10) + m, ay: (down ? 17 : 22) + m, paint: (p) => figure(moved(p, m, m), s, view, pose) };
});
export const rider = (look , view , pose ) => sprite('r|' + keyOf(look, view, pose), () => {
const s = specOf(look), side = view === 'right';
const m = roomy(look), up = side ? 0 : SEAT;
return { w: (side ? (pose === 'charge' ? 38 : 30) : 22) + m * 2, h: 29 + up + m, ax: (side ? 15 : 11) + m, ay: 27 + up + m, paint: (p) => riderFig(moved(p, m, m), s, view, pose) };
});
export const horse = (view, pose) => sprite(`h|${pose === 'down' ? '' : view}|${pose}`, () => {
const coat = COATS[0] ;
if (pose === 'down') return { w: 38, h: 20, ax: 19, ay: 14, paint: (p) => horseDown(p, coat) };
const side = view === 'right';
return { w: side ? 30 : 22, h: 29, ax: side ? 15 : 11, ay: 27, paint: (p) => horseAlone(p, coat, view) };
});
export const vehicle = (kind, dir, frame, driven, wreck, look) => sprite(wreck ? `v|${kind}|${dir}|wreck` : `v|${kind}|${dir}|${frame}|${driven ? (look ? keyOf({ ...look, weapon: null }, dir, '') : 1) : 0}`, () => vehiclePic(kind, dir, frame, driven, wreck, look));
export const ship = (kind, dir, frame, flagColour, wreck) => sprite(wreck ? `s|${kind}|${dir}|wreck` : `s|${kind}|${dir}|${frame}|${flagColour}`, () => shipPic(kind, dir, frame, flagColour, wreck));
export const prop = (name) => sprite('o|' + name, () => PROPS[name]);
export const fx = (name) => sprite('x|' + name, () => FX[name]);
export const foam = (frame) => sprite(`w|${frame}`, () => foamPic(frame));
export const badge = (char, col, latin) => sprite(`b|${latin || char}|${col}`, () => badgePic(latin || char, col));
export const flag = (a, b, shape, mark, frame) => sprite(`f|${a}|${b}|${shape & 3}|${mark}|${frame}`, () => flagPic(a, b, shape & 3, mark, frame));
export const weaponIcon = (id ) => sprite(`i|${id}`, () => ({ w: 28, h: 13, ax: 14, ay: 6, paint: (p) => weapon(p, armOf(id), 10, 6, 0, 1, id) }));
export { ground, title };
export { FACTION_COLOR } from './palette.js';
export const art = { person, rider, horse, vehicle, ship, prop, fx, ground, foam, badge, flag, title };
export const itemIcon = (id ) => (ITEM[id] ? sprite(`t|${id}`, () => ({ w: 22, h: 22, ax: 11, ay: 21, paint: ITEM[id] })) : weaponIcon(id));
export { daylight, dent, FIRES, flame, glow, lamps, litProp, mark, sandsheet, smoke, SMOKES, torch, tuft, windowsOf, wisp } from './mood.js';
export { mapMark, wild } from './mapmarks.js';
