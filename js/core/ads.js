/*! OpLord (c) 2026 littleapp.link */
export const ADSENSE = { client: 'ca-pub-7110819276961376', slot: '2924979874' } ;
export const ADSENSE_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE.client}`;
export const AD_PLACES = ['home', 'help'] ;
export const OPEN_WITHOUT_CONSENT = ['privacy'];
export const needsConsent = (consent , page ) => consent !== 'yes' && !OPEN_WITHOUT_CONSENT.includes(page);
export const showsAd = (page ) => (AD_PLACES ).includes(page);
export const isTestHost = (host ) =>
host === '' || host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local') || !host.includes('.');
