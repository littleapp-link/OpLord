/*! OpLord (c) 2026 littleapp.link */
import { tune } from './tune.js';
export const TIERS = tune('TIERS', {
hit: { stop: 0, shake: 1.3, buzz: 0, chips: 3, dust: 0 },
kill: { stop: 0.07, shake: 2.8, buzz: 22, chips: 9, dust: 6 },
smash: { stop: 0.11, shake: 4.5, buzz: 45, chips: 12, dust: 9 },
});
export const STOP_REST = tune('STOP_REST', 0.3 );
export const PRESS_WAIT = tune('PRESS_WAIT', 2 );
export const EARS = tune('EARS', { near: 11, end: 60, side: 20, wide: 0.75, clear: 16000, dull: 15, least: 480 });
export const VOICES = tune('VOICES', 20 );
export const CROWD = tune('CROWD', { room: 2, most: 1.1, from: 10 } );
