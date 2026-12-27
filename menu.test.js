/* Run with node --test menu.test.js. No browser or packages required. */
const test = require('node:test');
const assert = require('node:assert/strict');
const menu = require('./menu.js');
const examples = require('./examples.js');
const { render } = require('./render.js');
const grill = () => menu.validate(examples.grill);

test('prices round-trip as integer euro cents', () => {
  for (const [input, cents] of [['8,95',895], ['1.5',150], [' 0 ',0], ['999.99',99999], ['0,01',1]]) {
    assert.equal(menu.parsePrice(input), cents);
    for (const lang of menu.languages)
      assert.equal(menu.parsePrice(menu.money(cents,lang).slice(1)), cents);
  }
  for (const bad of ['', '1,', '1e2', '8.444', '-1', '+3', '1000', 'NaN', '€8,15'])
    assert.equal(menu.parsePrice(bad), null);
});

test('one price edit updates three languages without changing names', () => {
  const data = grill();
  data.items[data.focus].deal.cents = 495;
  assert.equal(menu.project(data, 'nl').hero.price, '€4,95');
  assert.equal(menu.project(data, 'tr').hero.price, '€4,95');
  assert.equal(menu.project(data, 'en').hero.price, '€4.95');
  assert.equal(menu.project(data, 'tr').hero.name, 'Çift köfteli burger');
  assert.equal(examples.grill.items[1].deal.cents, 895);
});

test('a deal ends at the exact deadline, with no change to the saved price', () => {
  const data = grill();
  const end = Date.UTC(2026, 11, 25, 16, 0);
  data.items[data.focus].deal.end = end;
  const before = menu.project(data, 'nl', end - 1).hero;
  assert.equal(before.before, '€11,95');
  assert.equal(before.price, '€8,95');
  assert.match(before.until, /^Actie tot /);
  for (const at of [end, end + 1]) {
    const after = menu.project(data, 'nl', at).hero;
    assert.equal(after.active, false);
    assert.equal(after.price, '€11,95');
    assert.equal(after.before + after.until, '');
  }
  assert.equal(data.items[data.focus].deal.cents, 895);
});

test('a sold-out special is replaced, and can be restored', () => {
  const data = grill();
  data.items[data.focus].soldOut = true;
  const page = menu.project(data, 'tr');
  assert.equal(page.hero.index, 0);
  assert.equal(page.rows[1].price, 'Tükendi');
  assert.equal(page.rows[1].active, false);
  for (const item of data.items) item.soldOut = true;
  assert.equal(menu.project(data).hero, null);
  data.items[data.focus].soldOut = false;
  assert.equal(menu.project(data).hero.price, '€8,95');
});

test('missing translations fall back per field', () => {
  const data = grill();
  const item = data.items[data.focus];
  item.names.tr = '';
  item.details.tr = 'Özel';
  assert.equal(menu.project(data, 'tr').hero.name, item.names.nl);
  assert.equal(menu.project(data, 'tr').hero.detail, 'Özel');
  item.names.nl = '';
  assert.equal(menu.project(data, 'nl').hero.name, item.names.en);
});

test('invalid data is rejected and extra properties never enter the exported model', () => {
  const original = grill();
  assert.deepEqual(menu.validate({ ...original, extraneous: true }), original);
  for (const patch of [{focus:-1}, {focus:4}, {theme:'bad'}, {items:[]},
    {version:2}, {items:Array(7).fill(original.items[0])}, {brand:' '}])
    assert.throws(() => menu.validate({ ...original, ...patch }));
  for (const patch of [{cents:100000}, {cents:5.1}, {deal:{cents:1195,end:null}},
    {deal:{cents:0,end:'bad'}}, {names:{}}, {art:'url'}, {soldOut:1}]) {
    const data = grill();
    Object.assign(data.items[data.focus], patch);
    assert.throws(() => menu.validate(data));
  }
  assert.throws(() => menu.project(original, 'zz'));
});

// The trace records text and dimensions. Pixel-level checks need a real canvas.
function traceCanvas() {
  const words = [];
  const ctx = {
    fillText(text) { words.push(text); },
    measureText(text) { return { width: text.length * 38 }; }
  };
  for (const method of ['beginPath', 'closePath', 'roundRect', 'fillRect', 'fill', 'stroke',
    'moveTo', 'lineTo', 'arc', 'ellipse', 'save', 'restore', 'scale', 'translate', 'rotate',
    'bezierCurveTo', 'quadraticCurveTo', 'clip', 'drawImage']) ctx[method] = () => {};
  return { words, getContext: () => ctx };
}

test('every layout and locale renders the same current special', () => {
  for (const data of Object.values(examples)) for (const lang of menu.languages) {
    for (const [format, dimensions] of Object.entries(menu.formats)) {
      const c = traceCanvas();
      const page = render(c, data, { format, lang });
      assert.deepEqual([c.width, c.height], dimensions);
      assert.ok(c.words.includes(page.hero.name.toLocaleUpperCase(lang)));
      assert.ok(c.words.includes(page.hero.price) && c.words.includes(page.hero.before));
      assert.equal(c.words.includes(page.copy.menu), ['screen', 'flyer'].includes(format));
    }
  }
});

test('exports recalculate discounts, and omit unavailable prices', () => {
  const data = grill();
  data.items[data.focus].deal.end = 100;
  for (const format of Object.keys(menu.formats)) {
    const c = traceCanvas();
    render(c, data, { format, now: 100 });
    assert.ok(c.words.includes('€11,95'));
    assert.ok(!c.words.includes('AANBIEDING'));
    const empty = grill();
    for (const item of empty.items) item.soldOut = true;
    const sold = traceCanvas();
    render(sold, empty, { format });
    assert.ok(sold.words.includes('Vandaag uitverkocht'));
    assert.ok(!sold.words.some(s => s.includes('€')));
  }
});
