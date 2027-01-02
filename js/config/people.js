/*! OpLord (c) 2026 littleapp.link */
import { tune } from './tune.js';
export const HERO = tune('HERO', {
hp: 120, vitality: 12, strength: 0.05, toughness: 0.015, march: 0.02, max: { vitality: 20, strength: 15, toughness: 15, command: 25, march: 10 } , dear: 10,
levelBase: 60, levelStep: 15, kill: [10, 16, 24, 36, 80], share: 0.25, win: [60, 130, 240, 400],
} );
export const FAME = tune('FAME', { per: 25, most: 100, officerMost: 20 } );
export const BAND = tune('BAND', {
base: 8, commandLow: 3, commandHigh: 4, commandTurn: 10,
militia: 15, soldier: 40, rider: 75, guard: 200, prisoner: 10, riderStanding: 15, guardStanding: 40,
daily: { outpost: { soldier: 5, rider: 0, guard: 0 }, town: { soldier: 8, rider: 0, guard: 0 }, city: { soldier: 12, rider: 4, guard: 0 }, citadel: { soldier: 16, rider: 6, guard: 3 } } ,
toRider: 40, mount: 15, wage: 2, mountedWage: 2, leave: 0.25, ledger: 0.85, unpaid: -10, paid: 1, paidCap: 80, drillXp: 8, drillmaster: 1.25, wits: 0.003, valour: 0.005,
signature: 1.1, wren: 1.06, hawkeye: 1.08,
} );
export const OFFICER = tune('OFFICER', { moreFrom: 5000, moreEach: 500,
fame: 10, fameMerit: 6, fameLoss: 0.08, fameLeast: 3,
kills: 8, loyalty: 60, giftsLow: 20, giftsHigh: 65, wings: 3, menBase: 4, menPer: 5, points: 3, hurtDays: 2,
promoted: 15, win: 2, defeat: -5, present: 5, passed: -10, warn: 30, leave: 15, companionLow: 50, greedy: 1.5, presentPrice: 50,
offerBase: 0.2, offerPer: 0.05, offerWar: -0.2, strong: 3, ransomLow: 150, ransomHigh: 400, letGo: 10, buyBack: 100, reach: 100,
} );
export const AFTER = tune('AFTER', {
medicSaves: 2, winSaves: 0.35, freshSaves: 0.3, docSaves: 0.3, savedHp: 0.25, soldierWin: 10, chits: [2, 8], mine: 0.8, greedy: 0.1, weapon: 0.25, gear: 0.05, medkit: 0.05, prisoners: 0.2, caught: 0.35,
renownBattle: [10, 20, 40, 70], renownCommander: 12, renownFamed: 0.05, lost: 3, lostBig: 10, outnumbered: { low: 5, high: 20, per: 2 }, capturedRenown: 0.1, wakeHp: 0.5, siteMerit: 3,
siteSize: { settlement: null, outpost: 0, town: 1, city: 2, citadel: 3 },
} );
export const ROUT = tune('ROUT', { days: 3, leaderless: 6, sore: 1 } );
export const JAIL = tune('JAIL', { escape: 0.06, wits: 0.0008, flee: 0.05, fleeSafe: 0.015, few: 8, guards: { outpost: 7, town: 8, city: 11, citadel: 15, settlement: 6 } , night: 0.6, standing: -20, you: 0.35, youMarch: 0.02, youNight: 0.15, half: 0.5 } );
export const LORD = tune('LORD', { talk: 3, gift: 10, giftPrice: 80, win: 35, tired: 50, few: 3, released: 25, beside: 6, men: 10 } );
export const LOVE = tune('LOVE', { talk: 5, gift: 7, giftPrice: 60, likes: 4, cup: 12, wed: 60, standing: 20, renown: 2, price: 400, wedStanding: 30, wedRenown: 25, tax: 1.1, birth: 10, most: 3, grow: 25 } );
export const CUP = tune('CUP', { day: 0.3, days: 3, teams: [4, 3, 1], prize: 300, renown: 15, bets: [0, 50, 100], odds: [1.4, 2, 3], practice: 3, pay: 12, xp: 8 } );
export const REST = tune('REST', { roof: 0.5, field: 0.25, half: 0.5, perSecond: 1, camp: 120, campHeals: 0.5, ambush: 0.15, friendly: 10, bed: 10, head: 1, clear: 60, calm: 10 } );
export const LEAD = tune('LEAD', { every: 15, weak: 0.5, slip: 0.2, ready: 0.8, sure: 0.5, dare: 0.8, giveUp: 1.7, reach: 1800, refill: 30, recruit: 20, purse: 150, fiefMen: 8, fiefShare: 0.5, grantShare: 0.35, fiefLoyalty: 20 } );
export const POLITICS = tune('POLITICS', {
hostile: -30, war: -60, peace: 250, peaceSite: 50, calm: -20, enlist: 10, pledge: 50, pay: 25, payRank: 10, rankMerit: 5, topRank: 4,
leave: -5, fine: 40, oathSites: 3, oathRenown: 150, gift: { outpost: 10, town: 20, city: 30, citadel: 40, settlement: 0 }, unseen: 6, fade: 0.1,
} );
export const WITNESS = tune('WITNESS', 25 );
export const COUNCIL = tune('COUNCIL', { sites: 3, officers: 2, day: 0.22, days: 2, agree: 2, against: -4, like: 4, own: 0.3, ownPer: 0.08 } );
export const PATROL = tune('PATROL', { most: 8, least: 3, near: 1600, pass: 25, hunt: 260, fears: 1.25, sees: 300, hears: 1800, help: 2, hire: 4, visit: 6, purse: 150, short: 0.8 } );
