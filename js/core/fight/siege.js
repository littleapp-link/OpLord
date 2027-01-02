/*! OpLord (c) 2026 littleapp.link */
import { alive } from './combat.js';
import { DT, } from './types.js';
import { SIEGE } from '../../config/fight.js';
export { SIEGE };
export const gatesUp = (w ) => !!w.siege && w.siege.gates.length > 0 && w.siege.gates.every((g) => g.hp > 0);
const near = (w , side , x , y , r ) => w.units.reduce((n, u) => n + (u.side === side && alive(u) && !u.wall && u.mind !== 'flee' && Math.hypot(u.x - x, u.y - y) <= r ? 1 : 0), 0);
export function countSiege(w ) {
const s = w.siege , foe = s.attacker === 0 ? 1 : 0, us = near(w, s.attacker, s.core.x, s.core.y, SIEGE.core), them = near(w, foe, s.core.x, s.core.y, SIEGE.core);
return { us, them, on: us > 0 && us >= them, left: near(w, foe, s.core.x, s.core.y, s.r), flag: near(w, s.attacker, s.flag.x, s.flag.y, SIEGE.flag) };
}
const up = (n ) => Math.max(1, Math.ceil(n - 0.01));
export function siegeStage(w ) {
const s = w.siege , q = countSiege(w), secs = up(SIEGE.hold - s.hold), k = s.hold / SIEGE.hold;
if (!s.cut) return gatesUp(w) && !q.us ? { step: 0, say: 'gate', k: 1 - Math.min(...s.gates.map((g) => g.hp / g.max)), secs: 0, n: 0, m: 0 } : { step: 1, say: !q.us ? 'goCore' : q.on ? 'holdCore' : 'fewCore', k, secs, n: q.us, m: q.them };
if (!q.on) return { step: 2, say: 'lose', k, secs: up(s.hold), n: q.us, m: q.them };
return { step: 2, say: q.left ? 'clear' : q.flag ? 'raise' : 'goFlag', k: s.raise / SIEGE.raise, secs: up(SIEGE.raise - s.raise), n: q.left, m: 0 };
}
export function guardStage(w ) {
const s = w.siege , q = countSiege(w), v = { n: q.them, m: q.us };
if (gatesUp(w) && !q.us) return { step: 0, say: 'keepGate', k: Math.min(...s.gates.map((g) => g.hp / g.max)), secs: 0, ...v };
if (s.raise > 0) return { step: 2, say: 'flagGoes', k: 1 - s.raise / SIEGE.raise, secs: up(SIEGE.raise - s.raise), ...v };
if (s.cut) return { step: 2, say: 'cutOff', k: 1 - s.hold / SIEGE.hold, secs: up(s.hold), ...v };
return { step: 1, say: q.on ? 'losing' : 'keepCore', k: 1 - s.hold / SIEGE.hold, secs: up(SIEGE.hold - s.hold), ...v };
}
export function tickSiege(w , ev ) {
const s = w.siege ; if (s.taken) return;
const q = countSiege(w);
s.hold = Math.min(SIEGE.hold, Math.max(0, s.hold + (q.on ? DT : -DT)));
if (!s.cut && s.hold >= SIEGE.hold) { s.cut = true; ev.push({ k: 'cut' }); }
if (s.cut && s.hold <= 0) s.cut = false;
s.raise = s.cut && q.left === 0 && q.flag > 0 ? s.raise + DT : Math.max(0, s.raise - DT);
if (s.raise >= SIEGE.raise) { s.taken = true; ev.push({ k: 'taken' }); }
}
