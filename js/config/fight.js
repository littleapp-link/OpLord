/*! OpLord (c) 2026 littleapp.link */
import { tune } from './tune.js';
export const FIGHT = tune('FIGHT', {
arc: { slash: (110 * Math.PI) / 180, thrust: (50 * Math.PI) / 180, heavy: (80 * Math.PI) / 180 } ,
mult: { slash: 1, thrust: 1.2, heavy: 1.7 } ,
closing: 0.06, closingMax: 0.9, blockArc: (75 * Math.PI) / 180, parry: 0.2, parryStun: 0.8,
aim: 0.8, cone: (30 * Math.PI) / 180, moving: 0.6, fast: 0.5, fastSpeed: 8, steady: 1, crit: 0.15, critMult: 2, mountHit: 0.4, carHit: 0.7, car: { buggy: 0.65, truck: 0.45, bike: 1 } ,
wallHold: 0.3, locked: 0.42, wallHit: 1.35, chargeSpeed: 9, chargeTime: 0.8, chargeKeep: 0.7, chargeMax: 3, wedge: 2, loose: 0.9, floor: 1.2,
hear: 40, oneBlow: 0.34, wrong: 0.6, guess: 0.4, ranks: 0.5, ranksGun: 0.85, brace: 3.5, wavers: 25, runs: 10, morale: 60,
} );
export const YOURS = tune('YOURS', { aim: 0.92, near: 0.3, moving: 0.85, fast: 0.7 } );
export const DRIVE = tune('DRIVE', { buggy: { road: 22, off: 14 }, truck: { road: 17, off: 9 }, bike: { road: 20, off: 13.5 }, skiff: { road: 11, off: 11 }, barge: { road: 8.5, off: 8.5 }, gunboat: { road: 10.5, off: 10.5 }, storm: 0.6, empty: 3 } );
export const SPEED = tune('SPEED', { walk: 4, run: 6, slow: 2, horse: 7, gallop: 12, drain: 12, gain: 18, horseDrain: 6, horseGain: 12 } );
export const HEAL = tune('HEAL', { after: 10, rate: 1, upTo: 0.5, medkit: 60, over: 3 } );
export const BOMB = tune('BOMB', 12 );
export const MOUNT_REACH = tune('MOUNT_REACH', 4 );
export const SENSE = tune('SENSE', { sight: 30, cone: (120 * Math.PI) / 180, near: 12, alert: 15, forget: 8, leash: 60, keep: 0.6, draw: 3, blockChance: 0.3, aimTime: 0.6, hurt: 0.25, runChance: 0.3 } );
export const SIEGE = tune('SIEGE', { core: 15, hold: 10, flag: 6, raise: 12 } );
export const HORN = tune('HORN', { every: 60, lasts: 8, reach: 25, morale: 10 } );
export const PLAN = tune('PLAN', { from: 20, front: 14, back: -24, wide: 34, round: 30, behind: 20, steady: 0.55 } );
export const DEFENCE = tune('DEFENCE', { ours: 0.55, renown: 10, stay: 0.5, inside: 9, home: 0.72, blow: 1.15 } );
export const LEVEL = tune('LEVEL', { harm: { easy: 0.75, normal: 1, hard: 1.15 }, near: 60, most: { outpost: 12, town: 20, city: 35, citadel: 50, settlement: 0 } , broken: 0.7, bled: 0.4 } );
export const CAP = tune('CAP', { phone: 60, desktop: 120 } );
export const AUTO = tune('AUTO', { bad: 420, good: 900 } );
export const ENGINE = tune('ENGINE', { chits: [80, 60, 200, 240], secs: [120, 80, 360, 360], sappers: 3, quick: 0.6, men: 10, reach: 140, leave: 350, hunger: 0.15, hungerMin: 2, least: 3, leastCitadel: 20, relief: 0.3, sally: 0.2, sallyMen: 0.35, keep: 8, keepLeast: 5, works: 1.2, enough: 0.35, ram: 0.65, stones: 0.75, stoneMen: 0.1 } );
export const WALLS = tune('WALLS', { crew: 2, harm: 0.08, stoneEvery: 3, throwers: 2, stone: 12, stoneAt: 3.8, stoneFrom: 9.5 } );
export const BREACH = tune('BREACH', { foot: 5.5, rest: 10, guns: 14, lost: 3, stand: 20, townStand: 6, atGate: 12, wait: 15 } );
export const CHIEF = tune('CHIEF', { per: 12, from: 8, hp: 1.4, damage: 1.15, falls: -15 } );
export const JUDGE = tune('JUDGE', { charge: 60, tooNear: 5, odds: 2.5, stand: 12, tired: 12, spread: 24, takeOver: 14 } );
