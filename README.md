# NewYear.app reference build

The root site uses the licensed NewYear.app HTML, CSS, artwork and site-specific interface code. The original reference assets are served from this Worker. Google Fonts are loaded from the same provider as the original. Original analytics, CAPTCHA and Gameframe network scripts are not sent app data. The original Service Worker and offline outbox are not part of this build.

The `/g?t=` grape board and `/r?t=` recap use the local D1-backed interface under `/compat/state`. A local owner credential unlocks the owner view and can be shared through the private owner link. The server withholds wishes until midnight in the board's creation timezone. Sharing uses the current site origin. Browser records, comments and support tickets from the original service are not imported.

## Local preview

Requires Node.js 22.13 or later. No package installation is required.

```sh
npm run dev
```

Open http://127.0.0.1:4173. `PORT` and `HOST` set the address. Preview data persists in `.local/orchard.sqlite`. Use `ORCHARD_DB_PATH=:memory:` for an isolated test. SQLite applies the SQL files in `drizzle/` in order. The same migration SQL is packaged for hosted D1.

In a local, isolated midnight test, set `PARITY_TEST_NOW` to an ISO date with an offset and put the same date in the page's `at` URL parameter. The first controls the Node preview's server clock and the second controls the original visual countdown. The hosted service uses the actual server clock and does not accept a browser-supplied reveal time.

## Support and deployment

`/support` accepts a question and issues a private browser receipt to read its operator reply. Configure the site's `ORCHARD_SUPPORT_KEY` secret to enable the existing operator inbox at `/help/manage`. Comments, receipts and operator replies are served from the local site. The operator reply does not send email.

```sh
npm run build
```

The build produces a single ESM Worker at `dist/server/index.js` with embedded assets and requires a D1 binding named `DB`. The previously released experimental `/garden/<id>` routes remain available for existing boards.
