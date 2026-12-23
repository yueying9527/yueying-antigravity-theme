import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Response, SidecarApp } from 'sidecar_sdk';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ART_DIR = join(__dirname, 'art');
const STATES = ['idle', 'greeting', 'thinking', 'reading', 'coding', 'done', 'happy', 'shy'];
const SCOPES = ['shared', 'day', 'night'];
const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate' };
const SAFE_ART_NAME = /^[a-z0-9_-]+\.(png|webp|webm)$/i;
const MIME = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webm': 'video/webm',
};

function readText(name) {
  return readFileSync(join(__dirname, name), 'utf8');
}

function pluginDataDir() {
  return (
    process.env.PLUGIN_DATA ||
    join(homedir(), '.gemini', 'antigravity', 'plugin_data', 'yueying-folio-theme')
  );
}

function stateFilePath() {
  return join(pluginDataDir(), 'pet-state.json');
}

function disabledFlagPath() {
  return join(pluginDataDir(), 'pet-disabled');
}

function isPetDisabled() {
  return existsSync(disabledFlagPath());
}

function setPetDisabled(disabled) {
  const dir = pluginDataDir();
  const flag = disabledFlagPath();
  if (disabled) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(flag, '1\n', 'utf8');
  } else if (existsSync(flag)) {
    unlinkSync(flag);
  }
}

let cachedHookMtime = -1;
let cachedHookRaw = null;

function readHookState() {
  if (isPetDisabled()) {
    return { enabled: false, source: 'disabled', mood: 'idle', label: '已关闭', updatedAt: 0 };
  }
  const file = stateFilePath();
  if (!existsSync(file)) {
    cachedHookMtime = -1;
    cachedHookRaw = null;
    return { enabled: true, source: 'idle', mood: 'idle', label: '赏梅静候', updatedAt: 0 };
  }
  try {
    const mtime = statSync(file).mtimeMs;
    if (mtime !== cachedHookMtime || !cachedHookRaw) {
      cachedHookRaw = JSON.parse(readFileSync(file, 'utf8'));
      cachedHookMtime = mtime;
    }
    const parsed = cachedHookRaw;
    const ageMs = Date.now() - Number(parsed.updatedAt || 0);
    const mood = String(parsed.mood || 'idle');
    if (mood === 'done' && ageMs > 6500) {
      return { ...parsed, enabled: true, source: 'hooks', mood: 'idle', label: '赏梅静候', ageMs };
    }
    if (mood !== 'idle' && ageMs > 90000) {
      return { ...parsed, enabled: true, source: 'hooks', mood: 'idle', label: '赏梅静候', ageMs };
    }
    return { ...parsed, enabled: true, source: 'hooks', ageMs };
  } catch {
    return { enabled: true, source: 'idle', mood: 'idle', label: '赏梅静候', updatedAt: 0 };
  }
}

function scanScope(dir, urlPrefix) {
  const files = existsSync(dir)
    ? new Set(readdirSync(dir).filter((f) => SAFE_ART_NAME.test(f)))
    : new Set();
  const out = {};
  for (const state of STATES) {
    if (files.has(`${state}.webm`)) {
      out[state] = { kind: 'video', src: `${urlPrefix}/${state}.webm` };
      continue;
    }
    for (const ext of ['webp', 'png']) {
      if (files.has(`${state}_01.${ext}`) && files.has(`${state}_02.${ext}`)) {
        out[state] = {
          kind: 'frames',
          frames: [`${urlPrefix}/${state}_01.${ext}`, `${urlPrefix}/${state}_02.${ext}`],
        };
        break;
      }
      if (files.has(`${state}.${ext}`)) {
        out[state] = { kind: 'image', src: `${urlPrefix}/${state}.${ext}` };
        break;
      }
    }
  }
  return out;
}

let cachedArtManifest = null;
let cachedArtAt = 0;

/**
 * Discovers dual-persona art (`art/day/`, `art/night/`) plus fallback `art/`.
 * Priority per state: .webm -> _01/_02 two-frame -> single .webp/.png.
 * Cached for 30s to avoid repeated disk scans on status polling.
 */
function discoverArtManifest() {
  const now = Date.now();
  if (cachedArtManifest && now - cachedArtAt < 30000) {
    return cachedArtManifest;
  }
  cachedArtManifest = {
    day: scanScope(join(ART_DIR, 'day'), '/art/day'),
    night: scanScope(join(ART_DIR, 'night'), '/art/night'),
    shared: scanScope(ART_DIR, '/art'),
  };
  cachedArtAt = now;
  return cachedArtManifest;
}

const app = new SidecarApp();

app.page('/', () => new Response(readText('index.html'), {
  contentType: 'text/html; charset=utf-8',
  headers: NO_STORE,
}));

app.page('/pet.js', () => new Response(readText('pet.js'), {
  contentType: 'application/javascript; charset=utf-8',
  headers: NO_STORE,
}));

const artCandidates = new Set();
for (const state of STATES) {
  for (const ext of ['png', 'webp', 'webm']) {
    artCandidates.add(`${state}.${ext}`);
  }
  for (const ext of ['png', 'webp']) {
    artCandidates.add(`${state}_01.${ext}`);
    artCandidates.add(`${state}_02.${ext}`);
  }
}

for (const scope of SCOPES) {
  const dir = scope === 'shared' ? ART_DIR : join(ART_DIR, scope);
  const urlPrefix = scope === 'shared' ? '/art' : `/art/${scope}`;
  for (const filename of artCandidates) {
    app.page(`${urlPrefix}/${filename}`, () => {
      const file = join(dir, filename);
      if (!existsSync(file)) {
        return new Response('Not found', { status: 404, contentType: 'text/plain' });
      }
      const mime = MIME[extname(filename).toLowerCase()] || 'application/octet-stream';
      return new Response(readFileSync(file), {
        contentType: mime,
        headers: { 'Cache-Control': 'no-cache' },
      });
    });
  }
}

app.api('/api/art', async () => discoverArtManifest(), 'GET');

app.api('/api/status', async () => readHookState(), 'GET');

app.api('/api/toggle', async (req) => {
  const body = req && typeof req.body === 'object' && req.body !== null ? req.body : req;
  const queryVal = req?.query?.enabled;
  let nextEnabled;
  if (typeof body?.enabled === 'boolean') {
    nextEnabled = body.enabled;
  } else if (queryVal === '0' || queryVal === 'false') {
    nextEnabled = false;
  } else if (queryVal === '1' || queryVal === 'true') {
    nextEnabled = true;
  } else {
    nextEnabled = isPetDisabled();
  }
  setPetDisabled(!nextEnabled);
  return { enabled: !isPetDisabled() };
}, 'POST');

await app.run();

async function shutdown() {
  try { await app.close(); } finally { process.exit(0); }
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
