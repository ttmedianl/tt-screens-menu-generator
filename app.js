/* Browser editor. No account, storage service or network requests. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { validate, parsePrice, money, formats } = TTMenu;
  const localeNames = { nl: 'Nederlands', en: 'Engels', tr: 'Turks' };
  const editor = ['brand', 'location', 'theme', 'name', 'detail', 'price', 'deal', 'out', 'end', 'art'];
  let model = validate(TTExamples.grill);
  let format = 'screen', lang = 'nl', photos = [], nextUpdate, problem, dirty = false;
  const current = () => model.items[model.focus];
  const decimal = cents => money(cents, lang).slice(1);
  const say = message => { $('status').textContent = message; };

  function localTime(ms) {
    if (ms == null) return '';
    const d = new Date(ms);
    return new Date(ms - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  function resetFields() {
    const item = current();
    $('brand').value = model.brand;
    $('location').value = model.location;
    $('theme').value = model.theme;
    $('name').value = item.names[lang];
    $('detail').value = item.details[lang];
    $('locale').textContent = localeNames[lang];
    $('price').value = decimal(item.cents);
    $('deal').value = item.deal ? decimal(item.deal.cents) : '';
    $('end').value = localTime(item.deal?.end);
    $('out').checked = item.soldOut;
    $('art').value = item.art;
    applyFields(false);
  }

  function issue(id, text) {
    $(id).setAttribute('aria-invalid', 'true');
    $(id).setCustomValidity(text);
    const hint = document.createElement('span');
    hint.className = 'hint';
    hint.textContent = text;
    $(id).after(hint);
    if (!problem) problem = { id, text };
  }

  // Commit a valid edit as a unit. While typing, keep the last valid preview.
  function applyFields(edited = true) {
    if (edited) { dirty = true; say(''); }
    problem = null;
    for (const hint of document.querySelectorAll('.hint')) hint.remove();
    for (const id of editor) {
      $(id).removeAttribute('aria-invalid');
      $(id).setCustomValidity('');
    }
    const names = { ...current().names, [lang]: $('name').value.trim() };
    const details = { ...current().details, [lang]: $('detail').value.trim() };
    const cents = parsePrice($('price').value);
    const onSale = !!$('deal').value.trim();
    const sale = parsePrice($('deal').value);
    $('end').disabled = !onSale;
    if (!onSale) $('end').value = '';
    const end = $('end').value ? new Date($('end').value).getTime() : null;
    if (!$('brand').value.trim()) issue('brand', 'Vul de naam van je zaak in.');
    if (!Object.values(names).some(Boolean)) issue('name', 'Geef het product een naam.');
    if (cents === null) issue('price', 'Vul een prijs van 0,00 tot 999,99 in, bijvoorbeeld 8,95.');
    if (onSale && (sale === null || sale >= cents))
      issue('deal', 'Vul een actieprijs onder de normale prijs in of maak dit veld leeg.');
    if (onSale && (!$('end').validity.valid || (end !== null && (!Number.isFinite(end) || end < 0))))
      issue('end', 'Kies een geldige einddatum met tijd of laat dit veld leeg.');
    $('error').hidden = !problem;
    $('error').textContent = problem ? problem.text + ' Je ziet het laatste geldige ontwerp.' : '';
    for (const id of ['download', 'save', 'add']) $(id).disabled = !!problem;
    if (problem) return;

    model.brand = $('brand').value.trim();
    model.location = $('location').value.trim();
    model.theme = $('theme').value;
    Object.assign(current(), {
      names, details, cents, soldOut: $('out').checked, art: $('art').value,
      deal: onSale ? { cents: sale, end } : null
    });
    draw();
  }

  function ready() {
    if (!problem) return true;
    $(problem.id).reportValidity();
    return false;
  }

  function updateRows(page) {
    const list = $('rows');
    while (list.children.length > page.rows.length) list.lastElementChild.remove();
    page.rows.forEach((row, i) => {
      let button = list.children[i];
      if (!button) {
        button = document.createElement('button');
        button.className = 'row';
        button.append(document.createElement('span'), document.createElement('span'));
        button.addEventListener('click', () => {
          if (!ready()) return;
          if (model.focus !== i) dirty = true;
          model.focus = i;
          say('');
          resetFields();
        });
        list.append(button);
      }
      button.children[0].textContent = row.name;
      button.children[1].textContent = row.price;
      button.setAttribute('aria-pressed', String(i === model.focus));
    });
    $('count').textContent = page.rows.length + ' / 6';
    $('add').disabled = page.rows.length === 6 || !!problem;
    $('delete').disabled = page.rows.length === 1;
  }

  function draw() {
    const now = Date.now();
    const page = TTDraw.render($('preview'), model, { lang, format, photos, now });
    const row = page.rows[model.focus];
    $('name').placeholder = row.name;
    $('detail').placeholder = row.detail || 'Optioneel';
    $('photo').textContent = photos[model.focus] ? 'Foto vervangen' : 'Eigen foto kiezen';
    $('art').disabled = !!photos[model.focus];
    $('clear').hidden = !photos[model.focus];
    $('dimensions').textContent = formats[format].join(' × ') + ' px';
    $('summary').textContent = page.hero ? 'Uitgelicht · ' + page.hero.name : 'Alles is uitverkocht';
    const visible = ['screen', 'flyer'].includes(format) ? page.rows : [page.hero].filter(Boolean);
    $('preview').setAttribute('aria-label', page.brand + ' — ' +
      (visible.map(r => r.name + ' ' + r.price).join(', ') || page.copy.unavailable));
    const deadline = current().deal?.end;
    $('timing').textContent = row.soldOut ? (page.hero ? 'Uitverkocht. Een ander product komt in beeld.' : 'Alles is uitverkocht.') :
      deadline != null && deadline <= now ? 'Actie afgelopen. De normale prijs is weer zichtbaar.' :
      row.active ? (row.until || 'Actie zonder einddatum.') : '';
    updateRows(page);

    clearTimeout(nextUpdate);
    const deadlines = page.rows.flatMap(r => r.end == null ? [] : [r.end]);
    if (deadlines.length) nextUpdate = setTimeout(draw, Math.min(2147483647, Math.max(25, Math.min(...deadlines) - now + 5)));
  }

  function tabs(id, change) {
    const buttons = $(id).querySelectorAll('button');
    for (const button of buttons) button.addEventListener('click', () => {
      if (!ready()) return;
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
      say('');
      change(button.dataset.key);
    });
  }
  tabs('formats', key => { format = key; draw(); });
  tabs('languages', key => { lang = key; resetFields(); });
  for (const id of editor) $(id).addEventListener('input', () => applyFields());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });

  $('add').onclick = () => {
    if (!ready() || model.items.length >= 6) return;
    model.focus = model.items.length;
    const names = { nl: '', tr: '', en: '' };
    names[lang] = { nl: 'Nieuw product', tr: 'Yeni ürün', en: 'New item' }[lang];
    model.items.push({ names, details: { nl: '', en: '', tr: '' }, art: 'type', cents: 0, soldOut: false, deal: null });
    dirty = true;
    say('');
    resetFields();
    $('name').focus();
    $('name').select();
  };
  $('delete').onclick = () => {
    if (model.items.length <= 1 || !confirm('Dit product met alle vertalingen en de foto verwijderen?')) return;
    model.items.splice(model.focus, 1);
    photos.splice(model.focus, 1);
    model.focus = Math.min(model.focus, model.items.length - 1);
    dirty = true;
    say('');
    resetFields();
  };

  function replaceMenu(data) {
    const clean = validate(data);
    if ((dirty || photos.some(Boolean)) && !confirm('Huidig menu met alle aanpassingen en foto’s vervangen?')) return;
    model = clean;
    photos = [];
    dirty = false;
    resetFields();
    say('Menu geopend. Ontbrekende vertalingen gebruiken de eerste beschikbare tekst.');
  }
  $('demo').onchange = () => {
    const example = $('demo').value;
    $('demo').value = '';
    if (example) replaceMenu(TTExamples[example]);
  };
  $('open').onclick = () => $('import').click();
  $('import').onchange = async () => {
    const file = $('import').files[0];
    $('import').value = '';
    if (!file) return;
    if (file.size > 65536) return say('Kies een menu tot 64 kB.');
    try { replaceMenu(JSON.parse(await file.text())); }
    catch { say('Dit bestand is geen geldig menu. Kies een JSON-bestand uit de menugenerator.'); }
  };

  $('photo').onclick = () => $('file').click();
  $('file').onchange = async () => {
    const file = $('file').files[0];
    $('file').value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8000000)
      return say('Kies een JPG, PNG of WebP tot 8 MB.');
    const item = current(), url = URL.createObjectURL(file);
    $('photo').disabled = true;
    try {
      const photo = new Image();
      photo.src = url;
      await photo.decode();
      const index = model.items.indexOf(item);
      if (index < 0) return;
      if (photo.naturalWidth * photo.naturalHeight > 24000000) return say('Kies een foto van maximaal 24 megapixels.');
      photos[index] = photo;
      draw();
      say('Foto toegevoegd. Bewaar het origineel om de foto bij een volgende sessie opnieuw te gebruiken.');
    } catch { say('De foto kon niet worden geopend. Kies een andere afbeelding.'); }
    finally { URL.revokeObjectURL(url); $('photo').disabled = false; }
  };
  $('clear').onclick = () => { photos[model.focus] = null; say(''); draw(); };

  function download(blob, name) {
    if (!blob) return say('Export mislukt. Probeer het opnieuw met een kleinere foto.');
    const link = document.createElement('a');
    link.download = name;
    link.href = URL.createObjectURL(blob);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  }
  $('save').onclick = () => {
    if (!ready()) return;
    const json = JSON.stringify(validate(model), null, 2);
    download(new Blob([json], { type: 'application/json' }), 'tt-menu.json');
    dirty = false;
    say('Menu geëxporteerd als JSON. Je foto’s blijven buiten dit bestand.');
  };
  $('download').onclick = () => {
    if (!ready()) return;
    draw();
    const name = 'tt-menu-' + format + '-' + lang + '.png';
    $('preview').toBlob(blob => download(blob, name), 'image/png');
  };
  window.addEventListener('beforeunload', event => {
    if (!dirty && !photos.some(Boolean)) return;
    event.preventDefault();
    event.returnValue = true;
  });
  resetFields();
})();
