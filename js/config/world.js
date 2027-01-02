/*! OpLord (c) 2026 littleapp.link */
import { tune } from './tune.js';
export const DAY = 480;
export const SEASON = tune('SEASON', 10 );
export const WAR = tune('WAR', { prize: [100, 220, 420, 750],
pace: 4, kill: 0.012, keen: 0.6, full: 24, boost: 1.25, bold: 0.04, boldCard: 0.35, refill: 14, short: 0.7, levyReach: 1500, levy: 3, dare: 1, guard: 20, tired: 8, sally: 1.25, meet: 60, hunt: 260, rally: 240, rest: [240, 600], retake: 0.4, reach: 2000,
wall: { outpost: 1.5, town: 1.6, city: 2, citadel: 3, settlement: 1 },
battleEvery: [150, 330], muster: 90, battleMax: 420, storm: [3, 6], stormLen: 240, warn: 60, king: 60,
} );
export const SIZES = tune('SIZES', [{ men: [10, 20], p: 0.35 }, { men: [30, 50], p: 0.4 }, { men: [80, 120], p: 0.18 }, { men: [160, 240], p: 0.07 }] );
export const FALL_GAP = tune('FALL_GAP', 120 );
export const GROWTH = tune('GROWTH', 3 );
export const LIVE = tune('LIVE', 180 );
export const DIPLO = tune('DIPLO', {
truce: 4, ally: 12, warDay: 3, calmDay: 8, siteLost: 12, siteWon: -4, broken: 5, wars: 2, tiredWar: 30, plan: 0.14, ratio: 1.05, land: 0.25, peaceFrom: 60, peacePer: 110, peaceMost: 0.7,
allyChance: 0.06, likes: 20, onYou: 0.08, onYouRatio: 1.15, askFrom: 45, ask: 0.4, askDays: 1, payAgain: 20, allyStanding: 40, breakRenown: 20, breakStanding: -10,
} );
export const MARCH = tune('MARCH', { tank: 4,
rate: 16, wait: 40,
foot: 5.2, horse: 8.6, car: 12, perMan: 0.012, floor: 0.72, wild: 0.88, night: 0.85, storm: 0.6,
see: 260, meet: 16, give: 6, bands: 8, away: 170, raider: 5.3, trader: 3.4, patrol: 4.6, marshal: 5.9, calm: 45,
breath: 25, tiring: 60, spent: 0.6, scent: 90,
sail: 1.35, boat: 9.5, boats: 7, ferry: 11, fare: 10, perHead: 2,
} );
export const GANGS = tune('GANGS', { most: 5, every: 90, peace: 480, small: [3, 9], bigChance: 0.2, big: [10, 16], perLevel: 1.25, top: 26, leave: 0.003 } );
export const START = tune('START', { war: 0.4, men: [12, 24], stormFrom: 3, stormTo: 6 } );
export const MIX = tune('MIX', [20, 20, 30, 20, 10] );
export const END = tune('END', { friends: 8, standing: 40, realm: 15 } );
