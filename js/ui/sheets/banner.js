/*! OpLord (c) 2026 littleapp.link */
import { FACTION_COLOR, SCARF, WATER, WHITE } from '../../art/palette.js';
const f = (id ) => FACTION_COLOR[id] ;
export const BANNER_COLORS = [SCARF, WHITE, f('free-harbour'), f('pit-miners'), f('green-dome'), f('dam-wardens'), WATER, f('rail-union'), f('night-market'), f('iron-legion')];
export const BANNER_SHAPES = 4;
