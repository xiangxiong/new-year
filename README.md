# Midnight Orchard

An original New Year wish garden with private owner access, shareable invitations and wishes that open at the garden's chosen midnight.

Requires Node.js 22.13 or later. No package installation or external dependencies are needed.

```sh
npm run dev
```

Open http://127.0.0.1:4173. The development preview rebuilds when `public/` or `api.mjs` changes; refresh the browser to see changes. `npm start` runs the same preview without watching. Set `PORT` or `HOST` to override the listen address.

Local data persists in `.local/orchard.sqlite`. Set `ORCHARD_DB_PATH` to use another SQLite file, or `:memory:` for a temporary session. The preview applies `drizzle/0000_orchard.sql` once, tracked with SQLite `user_version`.

```sh
npm run build
```

This writes a single ESM Worker to `dist/server/index.js`. It combines the self-contained API with embedded public assets. The hero image is optional during development; the CSS background remains as its fallback. `/`, `/garden/<id>`, `/help` and `/privacy` serve the app shell; unknown routes return 404. API requests are routed only under `/api`.

The Worker expects a D1 binding named `DB`. The local preview runs that exact built Worker with a small SQLite adapter for D1's prepared statements and transactions. Security headers and static HEAD/ETag handling are implemented in the shared Worker. This repository contains build and local preview instructions; building does not deploy the app.
