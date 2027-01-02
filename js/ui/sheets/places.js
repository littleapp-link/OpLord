/*! OpLord (c) 2026 littleapp.link */
import { across } from '../../core/world/sea.js';
import { SITES } from '../../core/campaign/places.js';
import { siteAt } from '../../core/world/layout.js';
import { s } from '../../i18n/sheets.js';
const metres = (c , x , y ) => Math.round(Math.hypot(x - c.x, y - c.y) / 10) * 10;
export const armyDistance = (c , site ) => metres(c, SITES[site] .x, SITES[site] .y);
export function whereTo(c , x , y ) {
const d = metres(c, x, y); if (d < 30) return s('here');
return s((['dir.0', 'dir.1', 'dir.2', 'dir.3', 'dir.4', 'dir.5', 'dir.6', 'dir.7'] )[(Math.round(Math.atan2(y - c.y, across(c.x, x)) / (Math.PI / 4)) + 8) % 8] , { n: d.toLocaleString('en') });
}
export const standingIn = (c ) => siteAt(c.x, c.y)?.id ?? null;
