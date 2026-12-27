# TT Screens Menu Generator

Edit a restaurant menu once, then export a screen, flyer, post or story in Dutch, Turkish or English. The editor runs offline and works with a single list of euro prices. The interface is in Dutch.

![Screen export for the fictional Grill 51 menu with a Double smash offer](preview.png)

## Try it in a minute

1. Download this repository with **Code → Download ZIP** and extract the entire folder.
2. Open **index.html** in a recent desktop browser. Keep the JavaScript and CSS files beside it. There is no build step.
3. Choose **Voorbeelden → Kop & Boon** for the coffee menu. The initial example is **Grill 51**. Both businesses are fictional.
4. Click a product, edit **Prijs** and optionally set a lower **Actieprijs**. Try changing the selected coffee to €3.95. All layouts use that price.
5. Switch between **NL**, **TR** and **EN** to edit each translation. Choose a format and click **PNG downloaden**.
6. Use **Menu bewaren** to save an editable JSON file. Use **Menu openen** to reopen it. The editor does not autosave.

**Snel starten in het Nederlands** — Pak de hele ZIP uit, open **index.html** en kies een product. Pas de prijs aan en kies een formaat. Met **PNG downloaden** maak je de afbeelding. Bewaar ook het menu als JSON om later verder te werken.

## Export formats

| Control | PNG dimensions | Contents |
| --- | --- | --- |
| Scherm | 1920 × 1080 | Menu and featured product for a landscape display |
| A5-flyer | 1748 × 2480 | Portrait menu at roughly 300 pixels per inch when placed at A5 size, without bleed |
| Post | 1080 × 1350 | One featured product for a 4∶5 feed post |
| Story | 1080 × 1920 | One featured product with space above and below for story controls |

## How editing works

- Each menu has one to six products. Clicking a row selects it for editing and features it in the design. **Uitverkocht** marks an item as sold out. The first available product takes its place. If everything sells out, the design shows an availability notice.
- Product names and descriptions are separate for each language. An empty field falls back to the first available value in Dutch, English, then Turkish. Enter your own translations. Labels such as “Sold out” change automatically.
- Enter prices from 0 to 999.99 using a comma or a decimal point. A promotion takes effect immediately and ends at the selected local date and time. Clear the promotion price to cancel it. A promotion with no end stays active until you remove it.
- The editor rechecks prices before each export. A downloaded PNG is static. After a price or stock change, export again and replace the old image on your display.
- Choose one of three palettes and a burger, coffee or initials illustration. You can also select your own JPEG, PNG or WebP photo up to 8 MB and 24 megapixels. The crop is centred. Review it in each format.

## Privacy and scope

The editor has no network calls, analytics, login or remote storage. Menu data stays in memory until you save or close the page. A JSON backup includes the menu and promotion times. Photos remain in the current session and are only included in rendered PNGs. Keep your original images to reattach later.

This is a standalone editor. It has no connection to a hosted TT Screens dashboard or any live display. No client content, accounts or credentials are required.

## For developers

Use Node.js 20 or newer to run the tests. There are no package dependencies.

```sh
node --test menu.test.js
```

The price and translation logic works independently of the editor.

```js
const { validate, project } = require('./menu.js');
const { coffee } = require('./examples.js');
const data = validate(coffee);
data.items[data.focus].deal = { cents: 395, end: null };
const output = project(data, 'tr');
console.log(output.hero.name, output.hero.price); // Tarçınlı latte €3,95
```

- **menu.js** validates version 1 JSON and projects it for one locale and timestamp. Amounts are integer euro cents. A non-null end is an exclusive Unix timestamp in milliseconds.
- **examples.js** contains two complete example objects. **app.js** connects the editor, local image selection and downloads.
- **render.js** uses the Canvas 2D API for all four formats. **art.js** draws the original illustrations.
- **menu.test.js** checks prices, translations, sold-out handling, invalid inputs, time boundaries and text sent to each layout. Fonts and exact spacing can differ by platform.

## Contributing

Issues and pull requests are welcome. For a layout issue include the browser, language, format and steps to reproduce it with a fictional example. For a pricing change, add a test covering the boundary case. Keep the editor usable offline.

## License

[MIT](LICENSE) © 2026 TT-Media B.V.
