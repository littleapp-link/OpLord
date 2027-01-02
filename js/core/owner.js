/*! OpLord (c) 2026 littleapp.link */
export const OWNER = { name: 'littleapp.link', year: 2026, home: 'https://oplord.littleapp.link/' } ;
export const COPYRIGHT = `© ${OWNER.year} ${OWNER.name}`;
export function ourHost(host ) {
const h = host.toLowerCase();
return h === 'littleapp.link' || h.endsWith('.littleapp.link') || h === 'littleapp-link.github.io' || h === '' || h === '[::1]' || h.endsWith('.local') || !h.includes('.')
|| /^(127|10)\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h) || /^192\.168\.\d{1,3}\.\d{1,3}$/.test(h) || /^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(h);
}
export const isCopy = (host , framed ) => framed || !ourHost(host);
