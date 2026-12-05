const YEAR = 2027;
const DAY = 86_400_000;
const MAX_BODY = 8192;
const MAX_GRAPES = 12;
const ID = /^[a-z0-9]{10}$/;
const TOKEN = /^[a-f0-9]{64}$/;
const WORDS = new Set([
  'Iconic', 'Chaotic', 'Unbothered', 'Glowing', 'Hilarious', 'Loyal', 'Brave', 'Soft', 'Busy',
  'Lowkey', 'Legendary', 'Dramatic', 'Creative', 'Kind', 'Wild', 'Focused', 'Sunny', 'Mysterious',
]);
const BUNCH = {
  table: 'newyear_parity_bunches', linkTable: 'newyear_parity_owner_links',
  claimTable: 'newyear_parity_owner_claims', itemTable: 'newyear_parity_grapes', foreignKey: 'bunch_id',
};
const RECAP = {
  table: 'newyear_parity_recaps', linkTable: 'newyear_parity_recap_owner_links',
  claimTable: 'newyear_parity_recap_owner_claims', itemTable: 'newyear_parity_memos', foreignKey: 'recap_id',
};

function groupType(game) {
  if (game === 'bunch') return BUNCH;
  if (game === 'recap') return RECAP;
  unavailable();
}

function owns(group) {
  return `(
    b.creator_hash = ? OR EXISTS (
      SELECT 1 FROM ${group.claimTable} c WHERE c.${group.foreignKey} = b.id AND c.actor_hash = ?
    )
  )`;
}

class ParityError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function fail(status, code, message) {
  throw new ParityError(status, code, message);
}

function unavailable() {
  fail(501, 'not_implemented', 'This operation is unavailable in the parity preview.');
}

function missing() {
  fail(404, 'not_found', 'This record could not be found.');
}

function forbidden() {
  fail(403, 'forbidden', 'This actor does not have access to change the record.');
}

function json(data, status = 200, extraHeaders = {}) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extraHeaders },
  });
}

function idFrom(value) {
  if (typeof value !== 'string' || !ID.test(value)) missing();
  return value;
}

function newId() {
  const [upper, lower] = crypto.getRandomValues(new Uint32Array(2));
  // A nonzero leading digit preserves the original ID → score → ID round trip.
  return (36 ** 9 + (upper & 0xffff) * 2 ** 32 + lower).toString(36);
}

async function hash(value) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function checkedText(value, label, min, max) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length < min || text.length > max) {
    fail(400, 'invalid', `${label} must contain ${min} to ${max} characters.`);
  }
  return text;
}

function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(400, 'invalid', 'An object is required.');
  }
  return value;
}

async function readBody(request) {
  const mediaType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json' || !request.body) fail(415, 'invalid', 'Send a JSON object.');
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let count = 0;
  let body = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    count += value.byteLength;
    if (count > MAX_BODY) {
      await reader.cancel();
      fail(413, 'invalid', 'This submission is too long.');
    }
    body += decoder.decode(value, { stream: true });
  }
  try {
    return object(JSON.parse(body + decoder.decode()));
  } catch (error) {
    if (error instanceof ParityError) throw error;
    fail(400, 'invalid', 'Send valid JSON.');
  }
}

function midnight(zone) {
  if (typeof zone !== 'string' || !zone || zone.length > 90 || /^[+-]/.test(zone)) {
    fail(400, 'invalid', 'Provide the browser’s time zone when creating a bunch.');
  }
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat('en-US', { calendar: 'iso8601', year: 'numeric', timeZone: zone });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    fail(400, 'invalid', 'Provide a valid time zone.');
  }
  const pivot = Date.UTC(YEAR, 0, 1);
  let before = pivot - 2 * DAY;
  let after = pivot + 2 * DAY;
  while (after - before > 1) {
    const midpoint = Math.floor((before + after) / 2);
    if (Number(formatter.format(midpoint)) < YEAR) before = midpoint;
    else after = midpoint;
  }
  return { timezone: formatter.resolvedOptions().timeZone, opensAt: after };
}

async function groupGet({ db, actorHash }, group, id) {
  const row = await db.prepare(`
    SELECT b.*, ${owns(group)} AS mine FROM ${group.table} b WHERE id = ?
  `).bind(actorHash, actorHash, id).first();
  if (!row || (row.reported && !row.mine)) missing();
  const data = { name: row.name, v: row.variant };
  if (group === BUNCH) data.res = JSON.parse(row.resolutions_json);
  return {
    id, data, mine: Boolean(row.mine), created_at: row.created_at,
  };
}

async function bunchCreate(context, raw, zone) {
  const data = object(raw);
  const name = checkedText(data.name, 'Name', 1, 20);
  if (/\.\w/.test(name)) fail(400, 'invalid', 'Names can’t look like links.');
  const resolutions = data.res ?? [];
  if (!Array.isArray(resolutions) || resolutions.length > 3) {
    fail(400, 'invalid', 'Choose up to three resolutions.');
  }
  const checkedResolutions = resolutions.map((item) => checkedText(item, 'A resolution', 1, 40));
  const variant = data.v ?? 0;
  if (!Number.isInteger(variant) || variant < 0 || variant > 3) {
    fail(400, 'invalid', 'This bunch variant is unavailable.');
  }
  const { timezone, opensAt } = midnight(zone);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const id = newId();
    const result = await context.db.prepare(`
      INSERT INTO newyear_parity_bunches
        (id, creator_hash, name, resolutions_json, variant, timezone, opens_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING
    `).bind(id, context.actorHash, name, JSON.stringify(checkedResolutions), variant, timezone, opensAt, context.now).run();
    if (result.meta.changes) return { id };
  }
  fail(503, 'busy', 'Could not make a bunch. Try again.');
}

async function recapCreate(context, raw) {
  const data = object(raw);
  const name = checkedText(data.name, 'Name', 1, 20);
  if (/\.\w/.test(name)) fail(400, 'invalid', 'Names can’t look like links.');
  const variant = data.v ?? 0;
  if (variant !== 0 && variant !== 1) fail(400, 'invalid', 'This recap variant is unavailable.');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const id = newId();
    const result = await context.db.prepare(`
      INSERT INTO newyear_parity_recaps (id, creator_hash, name, variant, created_at)
      VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING
    `).bind(id, context.actorHash, name, variant, context.now).run();
    if (result.meta.changes) return { id };
  }
  fail(503, 'busy', 'Could not make a recap. Try again.');
}

async function groupOwnerKey(context, group, id, reset) {
  if (reset) unavailable();
  const board = await groupGet(context, group, id);
  if (!board.mine) forbidden();
  const label = group === BUNCH ? 'newyear parity owner link' : 'newyear parity recap owner link';
  const ownerKey = await hash(`${label}\n${context.actor}\n${id}`);
  await context.db.prepare(`
    INSERT INTO ${group.linkTable} (${group.foreignKey}, link_hash)
    SELECT id, ? FROM ${group.table} b WHERE b.id = ? AND ${owns(group)}
    ON CONFLICT (${group.foreignKey}, link_hash) DO NOTHING
  `).bind(await hash(ownerKey), id, context.actorHash, context.actorHash).run();
  return ownerKey;
}

async function groupClaim(context, group, id, key) {
  if (typeof key !== 'string' || !TOKEN.test(key)) forbidden();
  const claimed = await context.db.prepare(`
    INSERT INTO ${group.claimTable} (${group.foreignKey}, actor_hash)
    SELECT ${group.foreignKey}, ? FROM ${group.linkTable}
    WHERE ${group.foreignKey} = ? AND link_hash = ?
    ON CONFLICT (${group.foreignKey}, actor_hash) DO UPDATE SET actor_hash = excluded.actor_hash
  `).bind(context.actorHash, id, await hash(key)).run();
  if (!claimed.meta.changes) forbidden();
  return await groupGet(context, group, id);
}

async function grapeGet(context, id) {
  const row = await context.db.prepare(`
    SELECT g.bunch_id, g.month, g.kind, g.author, g.created_at, g.actor_hash = ? AS mine,
           CASE WHEN b.opens_at <= ? AND ${owns(BUNCH)} THEN g.wish ELSE '' END AS wish
    FROM newyear_parity_grapes g JOIN newyear_parity_bunches b ON b.id = g.bunch_id
    WHERE g.id = ? AND (g.linked = 1 OR g.actor_hash = ?) AND (b.reported = 0 OR ${owns(BUNCH)})
  `).bind(context.actorHash, context.now, context.actorHash, context.actorHash, id,
    context.actorHash, context.actorHash, context.actorHash).first();
  if (!row) missing();
  return {
    id, data: { to: row.bunch_id, m: row.month, k: row.kind, text: row.wish, from: row.author },
    mine: Boolean(row.mine), created_at: row.created_at,
  };
}

async function grapeCreate(context, raw) {
  const input = object(raw);
  const board = idFrom(input.to);
  const month = input.m;
  if (!Number.isInteger(month) || month < 0 || month >= MAX_GRAPES) {
    fail(400, 'invalid', 'Pick a month from January to December.');
  }
  if (input.k !== 'luck' && input.k !== 'love') fail(400, 'invalid', 'Choose Luck or Love.');
  const author = checkedText(input.from, 'Name', 1, 20);
  const wish = checkedText(input.text, 'Wish', 3, 140);
  if (/\S+\.[a-z]{2,}\S*/i.test(`${wish} ${author}`)) fail(400, 'invalid', 'Wishes can’t contain links.');
  await groupGet(context, BUNCH, board);
  const id = newId();
  const row = await context.db.prepare(`
    INSERT INTO newyear_parity_grapes (id, bunch_id, actor_hash, month, kind, author, wish, created_at)
    SELECT ?, id, ?, ?, ?, ?, ?, ? FROM newyear_parity_bunches WHERE id = ? AND reported = 0
    ON CONFLICT (bunch_id, actor_hash) DO UPDATE SET
      month = excluded.month, kind = excluded.kind, author = excluded.author, wish = excluded.wish
    WHERE linked = 0
    RETURNING id
  `).bind(id, context.actorHash, month, input.k, author, wish, context.now, board).first();
  if (!row) fail(409, 'conflict', 'You already sealed a wish for this bunch.');
  return { id: row.id };
}

async function memoCreate(context, raw) {
  const input = object(raw);
  const recap = idFrom(input.to);
  if (!WORDS.has(input.w)) fail(400, 'invalid', 'Choose one of the words shown.');
  const author = checkedText(input.from, 'Name', 1, 20);
  if (input.text != null && typeof input.text !== 'string') fail(400, 'invalid', 'Enter a moment as text.');
  const moment = input.text == null ? '' : checkedText(input.text, 'Moment', 0, 140);
  if (/\S+\.[a-z]{2,}\S*/i.test(`${moment} ${author}`)) fail(400, 'invalid', 'Recap entries can’t contain links.');
  await groupGet(context, RECAP, recap);
  const row = await context.db.prepare(`
    INSERT INTO newyear_parity_memos (id, recap_id, actor_hash, word, author, moment, created_at)
    SELECT ?, id, ?, ?, ?, ?, ? FROM newyear_parity_recaps WHERE id = ? AND reported = 0
    ON CONFLICT (recap_id, actor_hash) DO UPDATE SET
      word = excluded.word, author = excluded.author, moment = excluded.moment
    WHERE linked = 0
    RETURNING id
  `).bind(newId(), context.actorHash, input.w, author, moment, context.now, recap).first();
  if (!row) fail(409, 'conflict', 'You already sent a word for this recap.');
  return { id: row.id };
}

async function memoGet(context, id) {
  const row = await context.db.prepare(`
    WITH entry AS (
      SELECT m.*, m.actor_hash = ? AS mine, ${owns(RECAP)} AS owner, b.reported
      FROM newyear_parity_memos m JOIN newyear_parity_recaps b ON b.id = m.recap_id
      WHERE m.id = ?
    )
    SELECT recap_id, word, mine, created_at,
           CASE WHEN mine OR owner THEN author ELSE '' END AS author,
           CASE WHEN mine OR owner THEN moment ELSE '' END AS moment
    FROM entry WHERE (linked = 1 OR mine) AND (reported = 0 OR owner)
  `).bind(context.actorHash, context.actorHash, context.actorHash, id).first();
  if (!row) missing();
  return {
    id, data: { to: row.recap_id, w: row.word, text: row.moment, from: row.author },
    mine: Boolean(row.mine), created_at: row.created_at,
  };
}

function scopeId(scope, limit) {
  if (typeof scope !== 'string' || !scope.startsWith('rec:')) unavailable();
  if (limit !== undefined && limit !== 100) unavailable();
  return idFrom(scope.slice(4));
}

async function boardGet(context, game, scope, limit) {
  const group = groupType(game);
  const id = scopeId(scope, limit);
  await groupGet(context, group, id);
  const { results } = await context.db.prepare(`
    SELECT id, actor_hash = ? AS mine FROM ${group.itemTable}
    WHERE ${group.foreignKey} = ? AND linked = 1
    ORDER BY created_at ${group === RECAP ? 'DESC' : 'ASC'}, id LIMIT ?
  `).bind(context.actorHash, id, group === BUNCH ? MAX_GRAPES : 100).all();
  const entries = results.map((row) => ({ score: Number.parseInt(row.id, 36), entry: row.id }));
  const mine = results.findIndex((row) => row.mine);
  return { entries, me: mine < 0 ? null : entries[mine] };
}

async function boardScore(context, game, score, scope) {
  const group = groupType(game);
  const id = scopeId(scope);
  if (!Number.isSafeInteger(score) || score <= 0) fail(400, 'invalid', 'Invalid entry.');
  const entry = idFrom(score.toString(36));
  await groupGet(context, group, id);
  const capacity = group === BUNCH ? `AND (
    linked = 1 OR (SELECT count(*) FROM newyear_parity_grapes WHERE bunch_id = ? AND linked = 1) < ?
  )` : '';
  const limits = group === BUNCH ? [id, MAX_GRAPES] : [];
  const result = await context.db.prepare(`
    UPDATE ${group.itemTable} SET linked = 1
    WHERE id = ? AND ${group.foreignKey} = ? AND actor_hash = ?
      AND EXISTS (SELECT 1 FROM ${group.table} WHERE id = ? AND reported = 0)
      ${capacity}
  `).bind(entry, id, context.actorHash, id, ...limits).run();
  if (!result.meta.changes) {
    if (group === RECAP) missing();
    const row = await context.db.prepare(`
      SELECT g.id, b.reported FROM newyear_parity_grapes g
      JOIN newyear_parity_bunches b ON b.id = g.bunch_id
      WHERE g.id = ? AND g.bunch_id = ? AND g.actor_hash = ?
    `).bind(entry, id, context.actorHash).first();
    if (!row || row.reported) missing();
    fail(409, 'conflict', 'This bunch already has 12 wishes.');
  }
  return { ok: true };
}

async function remove(context, game, id) {
  let result;
  if (game === 'bunch' || game === 'recap') {
    const group = groupType(game);
    result = await context.db.prepare(`
      DELETE FROM ${group.table} AS b WHERE id = ? AND ${owns(group)}
    `).bind(id, context.actorHash, context.actorHash).run();
  } else if (game === 'grape' || game === 'memo') {
    const group = game === 'grape' ? BUNCH : RECAP;
    result = await context.db.prepare(`
      DELETE FROM ${group.itemTable} WHERE id = ? AND actor_hash = ?
    `).bind(id, context.actorHash).run();
  } else {
    unavailable();
  }
  if (!result.meta.changes) missing();
  return { ok: true };
}

async function removeEntry(context, game, board, entry) {
  const group = groupType(game);
  const result = await context.db.prepare(`
    DELETE FROM ${group.itemTable}
    WHERE id = ? AND ${group.foreignKey} = ? AND linked = 1 AND EXISTS (
      SELECT 1 FROM ${group.table} b WHERE b.id = ? AND ${owns(group)}
    )
  `).bind(entry, board, board, context.actorHash, context.actorHash).run();
  if (!result.meta.changes) missing();
  return { ok: true };
}

async function reportGroup(context, game, id, reason) {
  const group = groupType(game);
  if (reason !== undefined && reason !== '' && reason !== 'abuse') {
    fail(400, 'invalid', 'Choose the report option shown.');
  }
  const result = await context.db.prepare(`
    UPDATE ${group.table} SET reported = 1 WHERE id = ?
  `).bind(id).run();
  if (!result.meta.changes) missing();
  return { ok: true };
}

async function dispatch(context, { op, args, zone }) {
  if (typeof op !== 'string' || !Array.isArray(args)) fail(400, 'invalid', 'An operation and argument list are required.');
  const [game, first, second, third] = args;
  if (op === 'rec.create') {
    if (game === 'bunch' && second === undefined && third === undefined) return await bunchCreate(context, first, zone);
    if (game === 'grape' && second === undefined && third === undefined) return await grapeCreate(context, first);
    if (game === 'recap' && second === undefined && third === undefined) return await recapCreate(context, first);
    if (game === 'memo' && second === undefined && third === undefined) return await memoCreate(context, first);
    unavailable();
  }
  if (op === 'rec.get') {
    if (game === 'bunch' || game === 'recap') return await groupGet(context, groupType(game), idFrom(first));
    if (game === 'grape') return await grapeGet(context, idFrom(first));
    if (game === 'memo') return await memoGet(context, idFrom(first));
    unavailable();
  }
  if (op === 'rec.ownerKey') return await groupOwnerKey(context, groupType(game), idFrom(first), second);
  if (op === 'rec.claimOwner') return await groupClaim(context, groupType(game), idFrom(first), second);
  if (op === 'rec.remove') return await remove(context, game, idFrom(first));
  if (op === 'rec.removeEntry') return await removeEntry(context, game, idFrom(first), idFrom(second));
  if (op === 'rec.report') return await reportGroup(context, game, idFrom(first), second);
  if (op === 'board') return await boardGet(context, game, first, second);
  if (op === 'score') return await boardScore(context, game, first, second);
  unavailable();
}

export async function routeParityApi(request, env, { now = Date.now } = {}) {
  const url = new URL(request.url);
  if (url.pathname !== '/compat/state') return json({ error: 'not_found', message: 'This route could not be found.' }, 404);
  if (request.method !== 'POST') return json({ error: 'invalid', message: 'Use POST.' }, 405, { Allow: 'POST' });
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return json({ error: 'forbidden', message: 'Open this page directly.' }, 403);
  try {
    const actor = request.headers.get('x-parity-actor');
    if (!actor || !TOKEN.test(actor)) fail(400, 'invalid', 'A valid local actor token is required.');
    const payload = await readBody(request);
    const context = { db: env.DB, actor, actorHash: await hash(actor), now: now() };
    return json(await dispatch(context, payload));
  } catch (error) {
    if (error instanceof ParityError) return json({ error: error.code, message: error.message }, error.status);
    console.error('Parity data operation failed', error?.name);
    return json({ error: 'other', message: 'Could not load the bunch. Try again.' }, 500);
  }
}
