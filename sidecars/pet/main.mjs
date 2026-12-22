import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Response, SidecarApp } from 'sidecar_sdk';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ART_DIR = join(__dirname, 'art');
const STATES = ['idle', 'greeting', 'thinking', 'reading', 'coding', 'done', 'happy', 'shy'];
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

function stateFilePath() {
  const base =
    process.env.PLUGIN_DATA ||
    join(homedir(), '.gemini', 'antigravity', 'plugin_data', 'yueying-folio-theme');
  return join(base, 'pet-state.json');
}

function readHookState() {
  const file = stateFilePath();
  if (!existsSync(file)) {
    return { source: 'idle', mood: 'idle', label: '赏梅静候', updatedAt: 0 };
  }
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8'));
    const ageMs = Date.now() - Number(parsed.updatedAt || 0);
    // Automatically relax stale active states back to idle if no hook fired recently.
    const mood = String(parsed.mood || 'idle');
    if (mood === 'done' && ageMs > 6500) {
      return { ...parsed, source: 'hooks', mood: 'idle', label: '赏梅静候', ageMs };
    }
    if (mood !== 'idle' && ageMs > 90000) {
      return { ...parsed, source: 'hooks', mood: 'idle', label: '赏梅静候', ageMs };
    }
    return { ...parsed, source: 'hooks', ageMs };
  } catch {
    return { source: 'idle', mood: 'idle', label: '赏梅静候', updatedAt: 0 };
  }
}

/**
 * Discovers available art per state with automatic upgrade priority:
 * 1) transparent looping video:  <state>.webm
 * 2) two-frame sprite animation: <state>_01.png + <state>_02.png (or .webp)
 * 3) single high-res sprite:     <state>.png (or .webp)
 */
function discoverArtManifest() {
  const files = existsSync(ART_DIR)
    ? new Set(readdirSync(ART_DIR).filter((f) => SAFE_ART_NAME.test(f)))
    : new Set();

  const manifest = {};
  for (const state of STATES) {
    if (files.has(`${state}.webm`)) {
      manifest[state] = { kind: 'video', src: `/art/${state}.webm` };
      continue;
    }
    for (const ext of ['webp', 'png']) {
      if (files.has(`${state}_01.${ext}`) && files.has(`${state}_02.${ext}`)) {
        manifest[state] = {
          kind: 'frames',
          frames: [`/art/${state}_01.${ext}`, `/art/${state}_02.${ext}`],
        };
        break;
      }
      if (files.has(`${state}.${ext}`)) {
        manifest[state] = { kind: 'image', src: `/art/${state}.${ext}` };
        break;
      }
    }
  }
  return manifest;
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

// Register static routes for every supported state art filename (single, 2-frame, webm)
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

for (const filename of artCandidates) {
  app.page(`/art/${filename}`, () => {
    const file = join(ART_DIR, filename);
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

app.api('/api/status', async () => ({
  ...readHookState(),
  art: discoverArtManifest(),
}), 'GET');

await app.run();

async function shutdown() {
  try { await app.close(); } finally { process.exit(0); }
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
