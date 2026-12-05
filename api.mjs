const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const KEY = /^[0-9a-f]{64}$/;
const DAY = 86_400_000;
const MAX_BODY = 16_384;
const REPORTED_MESSAGE = 'This orchard is temporarily hidden after being reported.';

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(value, status = 200, headers = {}) {
  return Response.json(value, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  });
}

function methodNotAllowed(allowed) {
  return json({ error: 'Method not allowed.' }, 405, { Allow: allowed });
}

async function readBody(request) {
  const mediaType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (mediaType !== 'application/json') throw new RequestError(415, 'Send a JSON object.');
  if (!request.body) throw new RequestError(400, 'A JSON object is required.');

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let text = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > MAX_BODY) {
      await reader.cancel();
      throw new RequestError(413, 'This submission is too long.');
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();

  let result;
  try {
    result = JSON.parse(text);
  } catch {
    throw new RequestError(400, 'Send valid JSON.');
  }
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new RequestError(400, 'A JSON object is required.');
  }
  return result;
}

function checkedText(value, label, limit) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) {
    throw new RequestError(400, `${label} must be between 1 and ${limit} characters.`);
  }
  return value.trim();
}

function checkedResolutions(value = []) {
  if (!Array.isArray(value) || value.length > 3) {
    throw new RequestError(400, 'Choose up to three resolutions.');
  }
  const resolutions = value.map((item) => checkedText(item, 'Each resolution', 72));
  if (new Set(resolutions.map((item) => item.toLowerCase())).size !== resolutions.length) {
    throw new RequestError(400, 'Choose a different resolution for each entry.');
  }
  return resolutions;
}

function checkMonth(month) {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RequestError(400, 'Choose a month between January and December.');
  }
}

function getNewYear(year, timeZone) {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new RequestError(400, 'Choose a year between 2000 and 2100.');
  }
  if (typeof timeZone !== 'string' || !timeZone || timeZone.length > 90 || /^[+-]/.test(timeZone)) {
    throw new RequestError(400, 'Choose a valid time zone.');
  }
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat('en-US', {
      calendar: 'iso8601', numberingSystem: 'latn', year: 'numeric', timeZone,
    });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    throw new RequestError(400, 'Choose a valid time zone.');
  }

  // Find the first UTC instant in January 1 for this time zone. The bounds
  // cover both sides of the date line and leave room for offset transitions.
  const utc = Date.UTC(year, 0, 1);
  let before = utc - 2 * DAY;
  let after = utc + 2 * DAY;
  while (after - before > 1) {
    const midpoint = Math.floor((before + after) / 2);
    if (Number(formatter.format(midpoint)) < year) before = midpoint;
    else after = midpoint;
  }
  return { opensAt: after, timezone: formatter.resolvedOptions().timeZone };
}

function hex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function newKey() {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}

async function digest(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return new Uint8Array(bytes);
}

async function hashKey(key) {
  return key && KEY.test(key) ? hex(await digest(key)) : null;
}

function iso(time) {
  return new Date(time).toISOString();
}

async function createBoard(request, db, now) {
  const body = await readBody(request);
  const name = checkedText(body.name, 'Name', 48);
  const resolutions = checkedResolutions(body.resolutions);
  const { opensAt, timezone } = getNewYear(body.year, body.timezone);
  if (now >= opensAt) throw new RequestError(409, 'Choose a New Year that is still ahead.');
  const id = crypto.randomUUID();
  const ownerKey = newKey();
  const ownerHash = await hashKey(ownerKey);
  await db.prepare(`
    INSERT INTO boards (id, name, year, timezone, opens_at, owner_hash, resolutions_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(id, name, body.year, timezone, opensAt, ownerHash, JSON.stringify(resolutions)).run();
  return json({ id, ownerKey, opensAt: iso(opensAt) }, 201);
}

async function readBoard(request, db, id, now) {
  const [ownerHash, wishHash] = await Promise.all([
    hashKey(request.headers.get('x-owner-key')),
    hashKey(request.headers.get('x-wish-key')),
  ]);
  const { results } = await db.prepare(`
    SELECT b.id, b.name, b.year, b.timezone, b.opens_at, b.resolutions_json, b.reported,
           b.owner_hash = ? AS is_owner, w.month, w.kind, w.author,
           CASE WHEN b.opens_at <= ? THEN w.message END AS message,
           w.delete_hash = ? AS can_delete
    FROM boards b LEFT JOIN wishes w ON w.board_id = b.id
    WHERE b.id = ? ORDER BY w.month
  `).bind(ownerHash, now, wishHash, id).all();
  const board = results[0];
  if (!board) throw new RequestError(404, 'This orchard could not be found.');
  if (board.reported && !board.is_owner) throw new RequestError(410, REPORTED_MESSAGE);
  const slots = results.filter((row) => row.month !== null).map((row) => ({
    month: row.month,
    kind: row.kind,
    author: row.author,
    ...(row.message === null ? {} : { message: row.message }),
    ...(row.can_delete ? { canDelete: true } : {}),
  }));
  return json({
    id: board.id,
    name: board.name,
    year: board.year,
    timezone: board.timezone,
    opensAt: iso(board.opens_at),
    serverNow: iso(now),
    opened: board.opens_at <= now,
    isOwner: Boolean(board.is_owner),
    reported: Boolean(board.reported),
    resolutions: JSON.parse(board.resolutions_json),
    slots,
  });
}

async function addWish(request, db, id, now) {
  const body = await readBody(request);
  checkMonth(body.month);
  if (body.kind !== 'luck' && body.kind !== 'love') {
    throw new RequestError(400, 'Choose either luck or love.');
  }
  const author = checkedText(body.author, 'Name', 48);
  const message = checkedText(body.message, 'Wish', 500);
  const deleteKey = newKey();
  const deleteHash = await hashKey(deleteKey);

  // The same statement checks that the orchard is open and claims the month.
  const write = await db.prepare(`
    INSERT INTO wishes (board_id, month, kind, author, message, delete_hash)
    SELECT id, ?, ?, ?, ?, ? FROM boards WHERE id = ? AND opens_at > ? AND reported = 0
    ON CONFLICT (board_id, month) DO NOTHING
  `).bind(body.month, body.kind, author, message, deleteHash, id, now).run();
  if (!write.meta.changes) {
    const board = await db.prepare('SELECT opens_at, reported FROM boards WHERE id = ?').bind(id).first();
    if (!board) throw new RequestError(404, 'This orchard could not be found.');
    if (board.reported) throw new RequestError(410, REPORTED_MESSAGE);
    if (now >= board.opens_at) throw new RequestError(409, 'This orchard has reached midnight.');
    throw new RequestError(409, 'Someone has already sealed a wish for that month.');
  }

  const luckyMonth = crypto.getRandomValues(new Uint32Array(1))[0] % 12 + 1;
  return json({ deleteKey, luckyMonth }, 201);
}

async function removeWish(request, db, id, month) {
  checkMonth(month);
  const [wishHash, ownerHash] = await Promise.all([
    hashKey(request.headers.get('x-wish-key')),
    hashKey(request.headers.get('x-owner-key')),
  ]);
  if (!wishHash && !ownerHash) throw new RequestError(403, 'Use the private wish key or owner link.');
  const result = await db.prepare(`
    DELETE FROM wishes WHERE board_id = ? AND month = ? AND (
      delete_hash = ? OR EXISTS (SELECT 1 FROM boards WHERE id = ? AND owner_hash = ?)
    )
  `).bind(id, month, wishHash, id, ownerHash).run();
  if (!result.meta.changes) throw new RequestError(404, 'No wish matches these details.');
  return json({ deleted: true });
}

async function removeBoard(request, db, id) {
  const hash = await hashKey(request.headers.get('x-owner-key'));
  if (!hash) throw new RequestError(403, 'Open the private owner link to remove this orchard.');
  const result = await db.prepare('DELETE FROM boards WHERE id = ? AND owner_hash = ?').bind(id, hash).run();
  if (!result.meta.changes) throw new RequestError(404, 'No orchard matches this owner link.');
  return json({ deleted: true });
}

async function reportBoard(request, db, id) {
  if (request.method === 'POST') {
    const result = await db.prepare('UPDATE boards SET reported = 1 WHERE id = ?').bind(id).run();
    if (!result.meta.changes) throw new RequestError(404, 'This orchard could not be found.');
    return json({ reported: true });
  }
  if (request.method === 'DELETE') {
    const hash = await hashKey(request.headers.get('x-owner-key'));
    if (!hash) throw new RequestError(403, 'Open the private owner link to restore this orchard.');
    const result = await db.prepare(`
      UPDATE boards SET reported = 0 WHERE id = ? AND owner_hash = ?
    `).bind(id, hash).run();
    if (!result.meta.changes) throw new RequestError(404, 'No orchard matches this owner link.');
    return json({ reported: false });
  }
  return methodNotAllowed('POST, DELETE');
}

function commentFromRow(row) {
  return {
    id: row.id, author: row.author, message: row.message,
    createdAt: iso(row.created_at), parentId: row.parent_id,
  };
}

async function readComments(db) {
  const { results } = await db.prepare(`
    WITH latest_threads AS (
      SELECT id FROM comments WHERE parent_id IS NULL ORDER BY created_at DESC, id LIMIT 60
    ), replies AS (
      SELECT c.*, ROW_NUMBER() OVER (PARTITION BY parent_id ORDER BY created_at DESC, c.id) AS rank
      FROM comments c JOIN latest_threads t ON c.parent_id = t.id
    )
    SELECT id, author, message, created_at, parent_id FROM comments WHERE id IN (SELECT id FROM latest_threads)
    UNION ALL
    SELECT id, author, message, created_at, parent_id FROM replies WHERE rank <= 12
    ORDER BY created_at DESC, id
  `).all();
  return json({ comments: results.map(commentFromRow) });
}

async function addComment(request, db, now) {
  const body = await readBody(request);
  const author = checkedText(body.author, 'Name', 48);
  const message = checkedText(body.message, 'Comment', 500);
  const parentId = body.parentId ?? null;
  if (parentId !== null && (typeof parentId !== 'string' || !ID.test(parentId))) {
    throw new RequestError(400, 'Choose a valid comment to reply to.');
  }
  const id = crypto.randomUUID();
  const result = await db.prepare(`
    INSERT INTO comments (id, author, message, created_at, parent_id)
    SELECT ?, ?, ?, ?, ? WHERE ? IS NULL OR EXISTS (
      SELECT 1 FROM comments WHERE id = ? AND parent_id IS NULL
    )
  `).bind(id, author, message, now, parentId, parentId, parentId).run();
  if (!result.meta.changes) throw new RequestError(404, 'The original comment could not be found.');
  return json(commentFromRow({ id, author, message, created_at: now, parent_id: parentId }), 201);
}

function supportTicket(row) {
  return {
    id: row.id, subject: row.subject, message: row.message,
    createdAt: iso(row.created_at), reply: row.reply,
  };
}

async function createSupportTicket(request, db, now) {
  const body = await readBody(request);
  const subject = body.subject == null || body.subject === ''
    ? 'Orchard question'
    : checkedText(body.subject, 'Subject', 100);
  const message = checkedText(body.message, 'Question', 4000);
  let email = null;
  if (body.email != null && body.email !== '') {
    email = checkedText(body.email, 'Email address', 254);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new RequestError(400, 'Enter a valid email address or leave it empty.');
    }
  }
  const id = crypto.randomUUID();
  const key = newKey();
  await db.prepare(`
    INSERT INTO support_tickets (id, subject, message, email, created_at, receipt_hash)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(id, subject, message, email, now, await hashKey(key)).run();
  return json({ id, key }, 201);
}

async function readSupportTicket(request, db, id) {
  const hash = await hashKey(request.headers.get('x-support-key'));
  if (!hash) throw new RequestError(404, 'This support receipt could not be found.');
  const row = await db.prepare(`
    SELECT id, subject, message, created_at, reply FROM support_tickets WHERE id = ? AND receipt_hash = ?
  `).bind(id, hash).first();
  if (!row) throw new RequestError(404, 'This support receipt could not be found.');
  return json(supportTicket(row));
}

async function supportOperator(request, db, configuredKey, id) {
  const suppliedKey = /^Bearer (\S{1,256})$/i.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!configuredKey || !suppliedKey) throw new RequestError(404, 'This route could not be found.');
  const [expectedHash, suppliedHash] = await Promise.all([digest(configuredKey), digest(suppliedKey)]);
  let mismatch = 0;
  for (let offset = 0; offset < expectedHash.length; offset += 1) {
    mismatch |= expectedHash[offset] ^ suppliedHash[offset];
  }
  if (mismatch) throw new RequestError(404, 'This route could not be found.');

  if (id === undefined) {
    if (request.method !== 'GET') return methodNotAllowed('GET');
    const { results } = await db.prepare(`
      SELECT id, subject, message, email, created_at, reply FROM support_tickets
      ORDER BY created_at DESC, id LIMIT 100
    `).all();
    return json({ tickets: results.map((row) => ({ ...supportTicket(row), email: row.email })) });
  }
  if (!ID.test(id)) throw new RequestError(404, 'This support receipt could not be found.');
  if (request.method !== 'PATCH') return methodNotAllowed('PATCH');
  const body = await readBody(request);
  const reply = checkedText(body.reply, 'Reply', 2000);
  const row = await db.prepare(`
    UPDATE support_tickets SET reply = ? WHERE id = ?
    RETURNING id, subject, message, email, created_at, reply
  `).bind(reply, id).first();
  if (!row) throw new RequestError(404, 'This support receipt could not be found.');
  return json({ ...supportTicket(row), email: row.email });
}

export async function routeApi(request, env, { now = Date.now } = {}) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const origin = request.headers.get('origin');
  if (method !== 'GET' && origin && origin !== url.origin) {
    return json({ error: 'Open the orchard directly to make changes.' }, 403);
  }

  try {
    const db = env.DB;
    const time = now();
    if (path === '/api/boards') {
      return method === 'POST' ? await createBoard(request, db, time) : methodNotAllowed('POST');
    }
    if (path === '/api/comments') {
      if (method === 'GET') return await readComments(db);
      if (method === 'POST') return await addComment(request, db, time);
      return methodNotAllowed('GET, POST');
    }
    if (path === '/api/support') {
      return method === 'POST' ? await createSupportTicket(request, db, time) : methodNotAllowed('POST');
    }
    if (path.startsWith('/api/support/')) {
      const [, , , ticketId, adminId, ...extra] = path.split('/');
      if (ticketId === 'admin' && !extra.length) {
        return await supportOperator(request, db, env.ORCHARD_SUPPORT_KEY, adminId);
      }
      if (ticketId && ID.test(ticketId) && adminId === undefined) {
        return method === 'GET' ? await readSupportTicket(request, db, ticketId) : methodNotAllowed('GET');
      }
      return json({ error: 'This route could not be found.' }, 404);
    }

    const [, , , id, resource, month, ...extra] = path.split('/');
    if (!path.startsWith('/api/boards/') || !id || !ID.test(id) || extra.length) {
      return json({ error: 'This route could not be found.' }, 404);
    }
    if (resource === undefined) {
      if (method === 'GET') return await readBoard(request, db, id, time);
      if (method === 'DELETE') return await removeBoard(request, db, id);
      return methodNotAllowed('GET, DELETE');
    }
    if (resource === 'wishes' && month === undefined) {
      return method === 'POST' ? await addWish(request, db, id, time) : methodNotAllowed('POST');
    }
    if (resource === 'wishes' && /^(?:[1-9]|1[0-2])$/.test(month)) {
      return method === 'DELETE' ? await removeWish(request, db, id, Number(month)) : methodNotAllowed('DELETE');
    }
    if (resource === 'report' && month === undefined) {
      return await reportBoard(request, db, id);
    }
    return json({ error: 'This route could not be found.' }, 404);
  } catch (error) {
    if (error instanceof RequestError) return json({ error: error.message }, error.status);
    console.error('Orchard API request failed', error);
    return json({ error: 'The orchard could not respond. Try again shortly.' }, 500);
  }
}
