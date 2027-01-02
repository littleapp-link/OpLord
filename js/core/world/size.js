/*! OpLord (c) 2026 littleapp.link */
export const RADIUS = { citadel: 75, city: 58, town: 42, outpost: 24, settlement: 24 };
export const WALL = { citadel: 62, city: 50, town: 38, outpost: 0, settlement: 0 };
export const clearOf = (s ) => (WALL[s.kind] ? WALL[s.kind] * Math.SQRT2 + 8 : s.r + 8);
export const DIRS = { e: [1, 0], s: [0, 1], w: [-1, 0], n: [0, -1] } ;
