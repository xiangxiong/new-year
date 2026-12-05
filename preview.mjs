import { createServer } from 'node:http';
import { watch } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { build } from './build.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be between 1 and 65535.');
const selectedPath = process.env.ORCHARD_DB_PATH || '.local/orchard.sqlite';
const databasePath = selectedPath === ':memory:' ? selectedPath : resolve(root, selectedPath);
if (databasePath !== ':memory:') await mkdir(dirname(databasePath), { recursive: true });
const sqlite = new DatabaseSync(databasePath);
sqlite.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');

const migrations = ['0000_orchard.sql', '0001_newyear_parity.sql', '0002_newyear_extras.sql'];
const schemaVersion = sqlite.prepare('PRAGMA user_version').get().user_version;
for (let index = schemaVersion; index < migrations.length; index++) {
  const migration = await readFile(join(root, 'drizzle', migrations[index]), 'utf8');
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    sqlite.exec(migration);
    sqlite.exec(`PRAGMA user_version = ${index + 1}; COMMIT;`);
  } catch (error) {
    sqlite.exec('ROLLBACK');
    throw error;
  }
}

class D1Statement {
  constructor(sql, values = []) { this.sql = sql; this.values = values; }
  bind(...values) { return new D1Statement(this.sql, values); }
  _statement() { return sqlite.prepare(this.sql); }
  _all() {
    const started = performance.now();
    const results = this._statement().all(...this.values);
    return { success: true, results, meta: { duration: performance.now() - started, rows_read: results.length } };
  }
  _run() {
    const started = performance.now();
    const result = this._statement().run(...this.values);
    return {
      success: true, results: [],
      meta: {
        duration: performance.now() - started,
        changes: Number(result.changes),
        last_row_id: Number(result.lastInsertRowid),
      },
    };
  }
  async first(column) {
    const row = this._statement().get(...this.values);
    return row ? (column === undefined ? row : row[column] ?? null) : null;
  }
  async all() { return this._all(); }
  async run() { return this._run(); }
}

const env = {
  ORCHARD_SUPPORT_KEY: process.env.ORCHARD_SUPPORT_KEY,
  DB: {
    prepare(sql) { return new D1Statement(sql); },
    async batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map(statement => statement._statement().columns().length ? statement._all() : statement._run());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  },
};
const fixedTime = process.env.PARITY_TEST_NOW ? Date.parse(process.env.PARITY_TEST_NOW) : null;
if (fixedTime !== null && !Number.isFinite(fixedTime)) throw new Error('PARITY_TEST_NOW must be an ISO date.');
const context = fixedTime === null ? undefined : { parityNow: () => fixedTime };

let worker;
const watchers = [];
async function rebuild() {
  const output = await build();
  worker = (await import(pathToFileURL(output).href + '?build=' + Date.now())).default;
}
await rebuild();

const server = createServer(async (incoming, outgoing) => {
  try {
    const chunks = [];
    let length = 0;
    for await (const chunk of incoming) {
      length += chunk.length;
      if (length > 65536) {
        outgoing.writeHead(413, { 'content-type': 'text/plain; charset=utf-8' });
        outgoing.end('Request body too large');
        return;
      }
      chunks.push(chunk);
    }
    const headers = new Headers();
    for (let index = 0; index < incoming.rawHeaders.length; index += 2) {
      headers.append(incoming.rawHeaders[index], incoming.rawHeaders[index + 1]);
    }
    const request = new Request(new URL(incoming.url, `http://${incoming.headers.host || `${host}:${port}`}`), {
      method: incoming.method,
      headers,
      body: incoming.method === 'GET' || incoming.method === 'HEAD' ? undefined : Buffer.concat(chunks),
    });
    const response = await worker.fetch(request, env, context);
    response.headers.forEach((value, name) => {
      if (name !== 'set-cookie') outgoing.setHeader(name, value);
    });
    const cookies = response.headers.getSetCookie();
    if (cookies.length) outgoing.setHeader('set-cookie', cookies);
    outgoing.statusCode = response.status;
    if (incoming.method === 'HEAD') outgoing.end();
    else outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error('Preview request failed:', error);
    if (!outgoing.headersSent) outgoing.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    outgoing.end('Preview request failed');
  }
});

server.listen(port, host, () => {
  console.log(`Midnight Orchard preview: http://${host}:${port}`);
  console.log(`SQLite: ${databasePath}`);
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} is in use. Set PORT to another port.` : error);
  for (const watcher of watchers) watcher.close();
  sqlite.close();
  process.exitCode = 1;
});

if (process.argv.includes('--watch')) {
  let timer;
  let building = false;
  let pending = false;
  const refresh = async () => {
    if (building) { pending = true; return; }
    building = true;
    try { await rebuild(); }
    catch (error) { console.error('Build failed; keeping the previous preview:', error.message); }
    finally {
      building = false;
      if (pending) { pending = false; await refresh(); }
    }
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(refresh, 120);
  };
  watchers.push(watch(join(root, 'public'), { recursive: true }, schedule));
  watchers.push(watch(join(root, 'api.mjs'), schedule));
  watchers.push(watch(join(root, 'parity-api.mjs'), schedule));
  console.log('Watching public/ and api.mjs; refresh the browser after a rebuild.');
}

function stop() {
  for (const watcher of watchers) watcher.close();
  server.close(() => { sqlite.close(); process.exit(0); });
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
