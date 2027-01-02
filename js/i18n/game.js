/*! OpLord (c) 2026 littleapp.link */
import { gameEn, } from './game.en.js';
let words = gameEn;
export async function loadGameText(lang ) {
words = lang === 'zh-HK' ? (await import('./game.zh-HK.js')).gameZhHK : gameEn;
}
export const hasKey = (key ) => key in words;
export const g = (key , params = {}) =>
words[key].replace(/\{(\w+)\}/g, (m, name ) => (name in params ? String(params[name]) : m));
export const nameIn = (lang , n ) => (lang === 'zh-HK' ? n.zh : n.en);
export const lettersOf = (f ) => (f.id === 'dust-walkers' ? 'DU' : f.name.en.split(' ').map((q) => q[0]).join('').slice(0, 2));
