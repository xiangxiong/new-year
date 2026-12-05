import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const tagManagerOrigin = 'https://www.googletagmanager.com';
const analyticsOrigin = 'https://*.google-analytics.com';
const tagManagerInit = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
`;
const tagManagerMarkup = `<script async src="${tagManagerOrigin}/gtm.js?id=GTM-5844TVSP"></script>
<script>${tagManagerInit}</script>`;
const tagManagerHash = createHash('sha256').update(tagManagerInit).digest('base64');
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' ${tagManagerOrigin} 'sha256-${tagManagerHash}'`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  `img-src 'self' data: ${tagManagerOrigin} ${analyticsOrigin}`,
  "font-src 'self' https://fonts.gstatic.com",
  `connect-src 'self' ${tagManagerOrigin} ${analyticsOrigin} https://*.google.com`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

async function collect(directory, assets) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'reference-manifest.json') continue;
    const filename = join(directory, item.name);
    if (item.isDirectory()) {
      await collect(filename, assets);
      continue;
    }
    const extension = extname(item.name).toLowerCase();
    if (!item.isFile() || !types[extension]) continue;
    let bytes = await readFile(filename);
    if (extension === '.html') {
      const html = bytes.toString('utf8').replace(/<head\b[^>]*>/i, head => head + '\n' + tagManagerMarkup);
      bytes = Buffer.from(html);
    }
    const path = '/' + relative(join(root, 'public'), filename).split(sep).join('/');
    assets[path] = {
      data: bytes.toString('base64'),
      type: types[extension],
      length: bytes.length,
      etag: '"' + createHash('sha256').update(bytes).digest('hex').slice(0, 32) + '"',
    };
  }
}

export async function build() {
  const api = await readFile(join(root, 'api.mjs'), 'utf8');
  const parity = await readFile(join(root, 'parity-api.mjs'), 'utf8');
  const assets = {};
  await collect(join(root, 'public'), assets);
  if (!assets['/index.html'] || !assets['/app.js'] || !assets['/styles.css']) {
    throw new Error('Build requires public/index.html, public/app.js and public/styles.css.');
  }
  for (const route of ['home', 'bunch', 'recap', 'support', 'privacy']) {
    if (!assets['/reference/' + route + '.html']) throw new Error('Missing reference template: ' + route);
  }
  const parityRoute = parity.replace(/^export (?=async function routeParityApi\()/m, '');
  const worker = `${api}\n\nconst __parityRoute = (() => {\n${parityRoute}\nreturn routeParityApi;\n})();\n` +
    `const __orchardAssets = ${JSON.stringify(assets)};\n` +
    `const __orchardCsp = ${JSON.stringify(contentSecurityPolicy)};\n` + String.raw`
const __orchardSecurity = {
  'content-security-policy': __orchardCsp,
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

function __orchardResponse(body, init = {}, head = false) {
  const headers = new Headers(init.headers);
  for (const [key, value] of Object.entries(__orchardSecurity)) headers.set(key, value);
  return new Response(head ? null : body, {
    status: init.status ?? 200,
    statusText: init.statusText,
    headers,
  });
}

export default {
  async fetch(request, env, ctx) {
    const pathname = new URL(request.url).pathname;
    const head = request.method === 'HEAD';
    try {
      if (pathname === '/compat/state') {
        const testClock = typeof ctx?.parityNow === 'function' ? { now: ctx.parityNow } : undefined;
        const response = await __parityRoute(request, env, testClock);
        return __orchardResponse(response.body, response, head);
      }
      if (pathname === '/api' || pathname.startsWith('/api/')) {
        const response = await routeApi(request, env);
        return __orchardResponse(response.body, response, head);
      }
      if (request.method !== 'GET' && !head) {
        return __orchardResponse('Method not allowed', {
          status: 405,
          headers: { 'content-type': 'text/plain; charset=utf-8', allow: 'GET, HEAD' },
        });
      }
      const reference = {
        '/': 'home',
        '/g': 'bunch',
        '/r': 'recap',
        '/support': 'support',
        '/privacy-policy': 'privacy',
      }[pathname];
      const shell = ['/help', '/help/manage', '/privacy'].includes(pathname) ||
        new RegExp('^/garden/[A-Za-z0-9_-]+/?$').test(pathname);
      const asset = __orchardAssets[reference ? '/reference/' + reference + '.html' : shell ? '/index.html' : pathname];
      if (!asset) {
        return __orchardResponse('Page not found', {
          status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' },
        }, head);
      }
      const headers = {
        'content-type': asset.type,
        'cache-control': 'public, max-age=0, must-revalidate',
        etag: asset.etag,
      };
      const matches = request.headers.get('if-none-match')?.split(',').map(value => value.trim());
      if (matches?.some(value => value === '*' || value.replace(/^W[/]/, '') === asset.etag)) {
        return __orchardResponse(null, { status: 304, headers }, head);
      }
      headers['content-length'] = String(asset.length);
      const bytes = head ? null : Uint8Array.from(atob(asset.data), value => value.charCodeAt(0));
      return __orchardResponse(bytes, { headers }, head);
    } catch (error) {
      console.error('Midnight Orchard request failed:', error);
      return __orchardResponse('Something went wrong. Please try again.', {
        status: 500,
        headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
      }, head);
    }
  },
};
`;
  const output = join(root, 'dist', 'server', 'index.js');
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, worker);
  console.log(`Built dist/server/index.js with ${Object.keys(assets).length} embedded assets.`);
  if (!Object.keys(assets).some(path => /\.(webp|jpe?g)$/i.test(path))) {
    console.log('Hero image is optional; the page keeps its CSS background fallback.');
  }
  return output;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await build();
}
