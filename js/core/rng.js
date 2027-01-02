/*! OpLord (c) 2026 littleapp.link */
export function rand(w ) {
w.rng = (w.rng + 0x6d2b79f5) | 0;
let t = Math.imul(w.rng ^ (w.rng >>> 15), 1 | w.rng);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const range = (w , a , b ) => a + rand(w) * (b - a);
export const chance = (w , p ) => rand(w) < p;
export const int = (w , a , b ) => a + Math.floor(rand(w) * (b - a + 1));
