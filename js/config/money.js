/*! OpLord (c) 2026 littleapp.link */
import { tune } from './tune.js';
export const TRADE = tune('TRADE', {
gearBack: 0.5, wornBack: 0.25, goodsBack: 0.8, made: 0.65, elsewhere: 1.1, specialMade: 0.6, specialOwn: 0.5, specialAway: 1.25, special: 6, medkit: 30, carry: 20, horse: 20, truck: 60, support: 5, beltStanding: 40, box: 100, boxItems: 30,
mounts: { nag: { price: 0, hp: 90, gallop: 10 }, horse: { price: 80, hp: 120, gallop: 12 }, fast: { price: 220, hp: 120, gallop: 13.5 }, tough: { price: 240, hp: 200, gallop: 12 }, bike: { price: 260, hp: 160, gallop: 20 }, buggy: { price: 650, hp: 260, gallop: 22 }, truck: { price: 900, hp: 450, gallop: 17 } },
} );
export const SMITH = tune('SMITH', { most: 3, share: 0.5, scrap: 3, gain: 0.06 } );
export const FUEL = tune('FUEL', { tank: { bike: 6, buggy: 8, truck: 10 }, metres: 300, low: 0.25, wrench: 0.5 });
export const BIKES = tune('BIKES', { price: 90, most: 24 } );
export const MARKET = tune('MARKET', { dear: 0.02, cheap: 0.025, floor: 0.4, special: 6, made: 16, other: 8, makes: 7, makesMade: 12, uses: 8, rich: 20, mixed: 7 } );
export const JOBS = tune('JOBS', {
letterLow: 50, letterHigh: 250, near: 150, far: 2200, renown: 3, standing: 10, failed: -3, days: 2,
pay: { nest: 90, convoy: 130, scout: 120, pump: 190, rescue: 50, bounty: 170, storm: 160, pirates: 260 },
count: { letter: 0, nest: 6, convoy: 1, scout: 10, pump: 3, rescue: 3, bounty: 1, storm: 1, pirates: 2 } ,
spot: { nest: [180, 380], pump: [60, 120], rescue: [220, 420], bounty: [280, 560], storm: [150, 260] },
} );
export const CARAVAN = tune('CARAVAN', { price: 300, guard: 25, guards: 10, pace: 3, most: 4, base: 12, perMetre: 0.062, law: 1.25, risk: 0.15, riskPer: 1500, guardCut: 0.09, wage: 2, wealth: 0.6, leaves: 0.5, land: { yours: 0.85, patrol: 0.75, war: 1.15, robbed: 1.5, days: 3 }, then: 0.6, careful: 1.5, village: 2.5, villageMan: 1, villageLike: 1, fear: 1,
load: 110, most1: 14, far: 1.1, knows: 1.3, farAt: 3000,
escort: 0.6, stand: 0.25, perGuard: 0.05, chief: 0.15, valour: 0.002, perMan: 0.015, best: 0.92, wait: 260,
up: { price: [180, 360], cargo: 0.25, danger: 0.8, stand: 0.08, pace: 0.25, ship: 0.5 },
ship: 700, hold: 1.8, sail: 4, reach: 3400,
pact: { more: 0.12, danger: 0.85 } } );
export const TAX = tune('TAX', [{ rate: 0.6, loyalty: 6 }, { rate: 1, loyalty: 1 }, { rate: 1.5, loyalty: -8 }] );
export const HOLD = tune('HOLD', { yard: 4, base: 0.35, fief: 0.6, wits: 0.003, steward: 0.15, calmWits: 25, revoltUnder: 25, revolt: 0.4, militia: 8, militiaDay: 2, governorMerit: 5 } );
export const VILLAGE_TAX = tune('VILLAGE_TAX', { base: 4, rich: 10, militia: 0.2 } );
export const COST = tune('COST', { walls: { chits: 200, days: 2 }, barracks: { chits: 150, days: 2 }, market: { chits: 180, days: 2 }, farm: { chits: 100, days: 1 }, workshop: { chits: 220, days: 2 }, granary: { chits: 90, days: 1 } });
export const BUILD = tune('BUILD', { gate: 0.25, wall: 0.15, garrison: 6, drill: 0.25, stock: 2, tax: 0.12, farmCalm: 1, farmRich: 0.6, workshop: 14, food: 2, foodBase: 2, richStart: 50, richDay: 0.4, richWar: -20, heavy: -0.8, light: 0.4, aiDay: 0.05, top: { outpost: 1, town: 2, city: 3, citadel: 3, settlement: 0 } } );
export const LAW = tune('LAW', { most: 3, need: 2, cost: 120 } );
export const VILLAGE = tune('VILLAGE', { price: { well: 120, school: 180, tower: 150 }, standing: 4, rich: 0.6, militia: 5, raid: 0.05, raidTower: 0.012, loss: 15 } );
export const BASE = tune('BASE', { price: 250, scrap: 8, gap: 60, work: [120, 260], room: 12, watch: 10, reach: 16, yardXp: 9, raid: 0.05, worn: 0.35 } );
export const PACT = tune('PACT', { standing: 10, days: 12, base: 120, site: 25, thanks: 3, again: 3 } );
export const GOVERN = tune('GOVERN', { floor: 150, men: 3, barracks: 2, wits: 0.002, xp: 5, drill: 9, wise: 0.004, save: 0.6, more: 6, sums: [50, 100, 200, 400], pot: 3000 } );
export const SHIPS = tune('SHIPS', {
skiff: { price: 300, hp: 160, crew: 8, speed: 11, volley: 14, gun: 0, hold: 10 }, barge: { price: 850, hp: 340, crew: 18, speed: 8.5, volley: 24, gun: 0, hold: 60 }, gunboat: { price: 2200, hp: 480, crew: 26, speed: 10.5, volley: 30, gun: 60, hold: 20 },
});
export const SEA = tune('SEA', { back: 0.5, mend: 0.6, wreckDays: 5, isleDays: 12, sail: [45, 95], prize: 0.2, reload: 2.6, range: 48, board: 9 } );
export const ROAD = tune('ROAD', { medkit: 25, bomb: 55, fuel: 50, rob: 0, thanks: 25, welcome: 60 } );
export const THEFT = tune('THEFT', { caught: 0.35 } );
export const SACK = tune('SACK', { days: 10, standing: -30, renown: 15, base: 80, chits: 4 } );
