/*! OpLord (c) 2026 littleapp.link */
import { sheetsEn, } from './sheets.en.js';
let words = sheetsEn, loaded = 'en';
export async function loadSheetText(lang ) {
words = lang === 'zh-HK' ? (await import('./sheets.zh-HK.js')).sheetsZhHK : sheetsEn;
loaded = lang;
}
export const sheetTextReady = (lang ) => loaded === lang;
export const s = (key , params = {}) =>
words[key].replace(/\{(\w+)\}/g, (m, name ) => (name in params ? String(params[name]) : m));
export const sIf = (key , params = {}) => (key in words ? s(key , params) : null);
