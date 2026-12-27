/* TT Screens Menu Generator · MIT · TT-Media B.V.
 * The menu model is independent of the browser and the drawing code.
 * Prices are integer euro cents. A promotion ends at an exclusive timestamp.
 */
(function (scope, build) {
  'use strict';
  const api = build();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else scope.TTMenu = api;
})(globalThis, function () {
  'use strict';
  const languages = ['nl', 'tr', 'en'];
  const formats = {
    screen: [1920, 1080],
    flyer: [1748, 2480],
    post: [1080, 1350],
    story: [1080, 1920]
  };
  const labels = {
    nl: { deal: 'AANBIEDING', special: 'UITGELICHT', menu: 'MENUKAART',
      out: 'Uitverkocht', until: 'Actie tot', unavailable: 'Vandaag uitverkocht', offer: 'ACTIE' },
    tr: { deal: 'ÖZEL FIRSAT', special: 'ÖNE ÇIKANLAR', menu: 'MENÜ',
      out: 'Tükendi', until: 'Son tarih', unavailable: 'Bugün tükendi', offer: 'FIRSAT' },
    en: { deal: 'ON SPECIAL', special: 'OUR PICK', menu: 'MENU',
      out: 'Sold out', until: 'Offer ends', unavailable: 'Sold out today', offer: 'DEAL' }
  };
  function parsePrice(value) {
    const s = String(value).trim();
    if (!/^[0-9]{1,3}([.,][0-9]{1,2})?$/.test(s)) return null;
    const [whole, fraction = ''] = s.replace(',', '.').split('.');
    return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  }
  function money(cents, lang = 'nl') {
    if (!Number.isInteger(cents) || cents < 0 || cents > 99999) throw Error('Invalid price');
    return '€' + Math.floor(cents / 100) + (lang === 'en' ? '.' : ',') + String(cents % 100).padStart(2, '0');
  }
  function clean(s, length, optional = false) {
    if (typeof s !== 'string' || s.length > length || (!optional && !s.trim())) throw Error('Invalid text');
    return s.replace(/\s+/g, ' ').trim();
  }
  function i18n(values, length, optional = false) {
    const item = {};
    for (const lang of languages) item[lang] = clean(values?.[lang] ?? '', length, true);
    if (!optional && !languages.some(lang => item[lang])) throw Error('Missing translation');
    return item;
  }
  function validate(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.items) ||
        data.items.length < 1 || data.items.length > 6) throw Error('Expected 1–6 dishes');
    if (!['fire', 'forest', 'night'].includes(data.theme)) throw Error('Unknown palette');
    if (!Number.isInteger(data.focus) || data.focus < 0 || data.focus >= data.items.length) throw Error('Unknown featured item');
    const items = data.items.map(it => {
      money(it.cents);
      if (typeof it.soldOut !== 'boolean') throw Error('Expected an availability setting');
      if (!['burger', 'coffee', 'type'].includes(it.art)) throw Error('Invalid illustration');
      let deal = null;
      if (it.deal != null) {
        const { cents, end } = it.deal;
        money(cents);
        if (cents >= it.cents) throw Error('Discount must be below regular price');
        if (end !== null && (!Number.isSafeInteger(end) || end < 0 || end > Date.UTC(9999, 11, 30))) throw Error('Invalid end time');
        deal = { cents, end };
      }
      return { names: i18n(it.names, 36), details: i18n(it.details, 60, true),
        cents: it.cents, soldOut: it.soldOut, art: it.art, deal };
    });
    return { version: 1, brand: clean(data.brand, 30), location: clean(data.location, 42, true),
      theme: data.theme, focus: data.focus, items };
  }
  function translate(values, lang) {
    return values[lang] || values.nl || values.en || values.tr || '';
  }
  function project(data, lang = 'nl', now = Date.now()) {
    if (!languages.includes(lang) || !Number.isFinite(now)) throw Error('Invalid locale or time');
    const menu = validate(data);
    const copy = labels[lang];
    const rows = menu.items.map((it, index) => {
      const active = !!it.deal && !it.soldOut && (it.deal.end == null || now < it.deal.end);
      const cents = active ? it.deal.cents : it.cents;
      const end = active && it.deal.end != null ? it.deal.end : null;
      const until = end == null ? '' : copy.until + ' ' + new Date(end).toLocaleString(
        { nl: 'nl-NL', tr: 'tr-TR', en: 'en-GB' }[lang],
        { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }
      );
      return { index, art: it.art, name: translate(it.names, lang), detail: translate(it.details, lang),
        soldOut: it.soldOut, active, end, until, price: it.soldOut ? copy.out : money(cents, lang),
        before: active ? money(it.cents, lang) : '' };
    });
    const hero = rows[menu.focus].soldOut ? rows.find(r => !r.soldOut) || null : rows[menu.focus];
    return { brand: menu.brand, location: menu.location, theme: menu.theme, lang, rows, hero, copy };
  }
  return { languages, formats, parsePrice, money, validate, project };
});
