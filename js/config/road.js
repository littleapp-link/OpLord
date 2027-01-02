/*! OpLord (c) 2026 littleapp.link */
import { tune } from './tune.js';
export const FOOD = tune('FOOD', { price: [0.3, 0.5, 0.8], own: 0.5, most: 10, days: 5, start: 4, low: 2, purse: 30, captive: 0.5 } );
export const MORALE = tune('MORALE', { start: 55, base: 50, kind: 9, renown: 1.5, march: 4, tired: -3, tiredMost: -15, pull: 0.3, hungry: -15, unpaid: -10, win: 4, winBig: 8, lost: -8, rest: 6, drill: 2,
low: 25, leave: 0.08, slow: 0.9, high: 75, quick: 1.05, fight: 0.5 } );
export const MASTERY = tune('MASTERY', { top: 10, first: 6, more: 3, kill: [1, 1.5, 2, 3, 6], blunt: 0.5, hit: 0.03, aim: 0.025, reload: 0.02 } );
export const ROUNDS = tune('ROUNDS', { mags: 5, least: 24, support: 1, supportMost: 3, bandolier: 2 } );
export const ERRAND = tune('ERRAND', { chance: 0.35, days: 4, wait: 2, levy: [3, 6], levyPay: 45, order: 70, desert: 120, march: 160, renown: 4, standing: 8, merit: 2, failed: -5, near: 2600 } );
export const BROKER = tune('BROKER', { price: [15, 30, 55, 90], base: 5, perMan: 0.5, flee: 0.05, standing: 1 } );
export const SNEAK = tune('SNEAK', { base: 0.45, night: 0.2, march: 0.02, fame: -0.03, place: { outpost: 0, town: 0, city: -0.05, citadel: -0.15, settlement: 0 } , least: 0.1, most: 0.9, hurt: 0.3, purse: 0.25, stay: 120, bribe: { outpost: 0, town: 150, city: 300, citadel: 600, settlement: 0 } , gate: 0.6 } );
export const DRILL = tune('DRILL', { most: 3, xp: 30, lost: 10 } );
export const FEAR = tune('FEAR', { envyFrom: 3, envyPer: 4, envyMost: 4, envyFloor: -25, pile: 0.5, sites: 8, chance: 0.1, perSite: 0.03, talk: 2, days: 12, again: 12, least: 3, most: 6, friend: 40, bold: 0.08, pull: 0.4, thinFrom: 2, thin: 0.15, thinLeast: 0.45 } );
export const COURT = tune('COURT', { chance: 0.3, fiefRenown: 3, fiefStanding: 15, again: 8, ask: 3, kept: 2, keptMost: 40 } );
