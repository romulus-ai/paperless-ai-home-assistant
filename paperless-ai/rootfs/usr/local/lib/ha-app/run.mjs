/**
 * Start script of the Home Assistant app.
 *
 * The Supervisor writes the app options to /data/options.json. This script turns them into
 * environment variables of Paperless-AI, looks for a Paperless-ngx app on the same Home Assistant
 * and then starts Paperless-AI in this process, so signals and exit codes reach it unchanged.
 */
import dns from 'node:dns/promises';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const OPTIONS_FILE = '/data/options.json';
const APP_ROOT = '/app';
const PORT = 3000;
const PAPERLESS_PORT = 8000;
const OLLAMA_PORT = 11434;
const DATA_DIR = process.env.PAPERLESS_AI_DATA_DIR || '/data';

/** Set by the image: changing them would break the port mapping, the health check or the backups. */
const MANAGED = new Set(['PAPERLESS_AI_PORT', 'PORT', 'PAPERLESS_AI_HOST', 'PAPERLESS_AI_DATA_DIR']);

/** Paperless-ngx apps by their app ID, for when the Supervisor cannot list the installed apps. */
const KNOWN_PAPERLESS_APPS = [
  'ca5234a0_paperless-ngx', // BenoitAnastay/home-assistant-addons-repository
  '44849f5f_paperless-ngx', // BenoitAnastay/home-assistant-addons-repository (edge)
  'db21ed7f_paperless_ng', // alexbelgium/hassio-addons (archived)
  'local_paperless-ngx',
];

// ---------------------------------------------------------------- log (same layout as Paperless-AI)

const LEVELS = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };
let threshold = LEVELS.info;

const pad = (n) => String(n).padStart(2, '0');

function timestamp(d = new Date()) {
  const offset = -d.getTimezoneOffset();
  const abs = Math.abs(offset);
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  return `${date} ${time} ${offset < 0 ? '-' : '+'}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function log(level, msg) {
  if (LEVELS[level] < threshold) return;
  process.stdout.write(`${timestamp()} ${level.toUpperCase().padEnd(5)} [ha] ${msg}\n`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms).unref());

/** The promise, or `null` after `ms` milliseconds. */
const within = (ms, promise) => Promise.race([promise, sleep(ms).then(() => null)]);

// ---------------------------------------------------------------- options

function readOptions() {
  try {
    return JSON.parse(fs.readFileSync(OPTIONS_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') log('warn', `Cannot read ${OPTIONS_FILE} (${err.message}) - using the defaults`);
    return {};
  }
}

function applyOptions(options) {
  if (options.log_level in LEVELS) {
    process.env.LOG_LEVEL = options.log_level;
    threshold = LEVELS[options.log_level];
  }
  for (const entry of Array.isArray(options.env_vars) ? options.env_vars : []) {
    const name = String(entry?.name ?? '').trim();
    const value = entry?.value == null ? '' : String(entry.value);
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
      if (name) log('warn', `Ignoring the environment variable "${name}": not a valid name`);
      continue;
    }
    if (MANAGED.has(name)) {
      log('warn', `Ignoring the environment variable ${name}: the app sets it itself`);
      continue;
    }
    if (!value.trim()) {
      log('warn', `Ignoring the environment variable ${name}: it has no value`);
      continue;
    }
    process.env[name] = value;
    log('info', `Environment variable ${name} set from the app options`);
  }
}

// ---------------------------------------------------------------- Supervisor API

function getJson(options) {
  return new Promise((resolve, reject) => {
    const req = http.get(options, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        try {
          resolve(JSON.parse(body).data);
        } catch (err) {
          reject(err);
        }
      });
    });
    req.setTimeout(5000, () => req.destroy(new Error('timeout')));
    req.on('error', reject);
  });
}

/** GET on the Supervisor API: over its Unix socket when there is one, otherwise over TCP with the token. */
async function supervisor(apiPath) {
  const socketPath = process.env.SUPERVISOR_SOCKET;
  const token = process.env.SUPERVISOR_TOKEN;
  if (socketPath && fs.existsSync(socketPath)) {
    try {
      return await getJson({ socketPath, path: apiPath });
    } catch (err) {
      if (!token) throw err;
      log('debug', `Supervisor socket: ${err.message} - trying TCP`);
    }
  }
  if (!token) throw new Error('no access to the Supervisor API');
  return getJson({ host: 'supervisor', path: apiPath, headers: { Authorization: `Bearer ${token}` } });
}

/** Installed apps (slug, name, state), or null when the Supervisor cannot be asked. */
async function installedApps() {
  try {
    const info = await supervisor('/supervisor/info');
    const apps = info?.addons ?? info?.apps;
    if (Array.isArray(apps)) return apps;
    log('debug', 'The Supervisor did not list the installed apps');
  } catch (err) {
    log('debug', `Cannot list the installed apps: ${err.message}`);
  }
  return null;
}

/** "ca5234a0_paperless-ngx" → "paperless-ngx" */
const nameOf = (slug) => slug.slice(slug.indexOf('_') + 1);
/** The Supervisor registers every app in its DNS as the app ID with "_" replaced by "-". */
const hostOf = (slug) => slug.replace(/_/g, '-');

async function findPaperless(apps) {
  if (apps) {
    const found = apps
      .filter((app) => typeof app?.slug === 'string' && /^paperless[-_]?ngx?$/i.test(nameOf(app.slug)))
      .sort((a, b) => Number(b.state === 'started') - Number(a.state === 'started'));
    if (!found.length) return null;
    const app = found[0];
    let hostname = hostOf(app.slug);
    try {
      hostname = (await supervisor(`/addons/${app.slug}/info`))?.hostname || hostname;
    } catch (err) {
      log('debug', `No details of ${app.slug}: ${err.message}`);
    }
    return { slug: app.slug, name: app.name || 'Paperless-ngx', state: app.state, hostname };
  }
  for (const slug of KNOWN_PAPERLESS_APPS) {
    const hostname = hostOf(slug);
    if (await within(3000, dns.lookup(hostname).catch(() => null))) return { slug, name: 'Paperless-ngx', hostname };
  }
  return null;
}

function findOllama(apps) {
  const app = apps?.find((a) => typeof a?.slug === 'string' && /ollama/i.test(nameOf(a.slug)));
  return app ? { slug: app.slug, name: app.name || 'Ollama', hostname: hostOf(app.slug) } : null;
}

// ---------------------------------------------------------------- Paperless-AI configuration

function storedConfig() {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'config.json'), 'utf8'));
  } catch {
    return null;
  }
}

/** First start: an unlocked default for the URL field of the setup wizard (unlike an environment variable). */
function prefillPaperlessUrl(url) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, 'config.json'), `${JSON.stringify({ paperless: { url } }, null, 2)}\n`, {
      mode: 0o600,
      flag: 'wx',
    });
    return true;
  } catch (err) {
    log('warn', `Cannot prefill the Paperless-ngx URL: ${err.message}`);
    return false;
  }
}

/** Tells in the log when Paperless-ngx cannot be reached or refuses the host name (only a check, no changes). */
async function checkPaperless(url, app) {
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    return;
  }
  for (let attempt = 1; attempt <= 18; attempt++) {
    try {
      const res = await fetch(`${url}/api/`, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
      if (res.status !== 400) {
        log('info', `Paperless-ngx answers at ${url}`);
        return;
      }
      log('warn', `Paperless-ngx at ${url} refuses the host name "${host}" (HTTP 400 - Paperless-ngx 3.5 and newer only accept the host of its PAPERLESS_URL).`);
      if (app && host === app.hostname) {
        log('warn', `Fix: add the line PAPERLESS_ALLOWED_HOSTS=${host} to /addon_configs/${app.slug}/paperless.conf (Samba or File editor app; extend an existing PAPERLESS_ALLOWED_HOSTS line with ",${host}") and restart ${app.name}.`);
      } else {
        log('warn', `Fix: add "${host}" to PAPERLESS_ALLOWED_HOSTS of Paperless-ngx, or connect Paperless-AI with the URL from PAPERLESS_URL.`);
      }
      return;
    } catch {
      await sleep(10_000);
    }
  }
  log('warn', `Paperless-ngx is not reachable at ${url} - is it running?`);
}

// ---------------------------------------------------------------- start

const options = readOptions();
applyOptions(options);
const self = os.hostname();
log('info', `Web interface: port ${PORT} of Home Assistant (button "Open Web UI"); for other apps: http://${self}:${PORT}`);

let paperlessCheck = null;
try {
  const stored = storedConfig();
  const builtin = /^(builtin|built-in|standalone)$/i.test(process.env.PAPERLESS_AI_ARCHIVE ?? stored?.archive?.mode ?? '');
  if (!builtin) {
    const apps = await installedApps();
    const paperless = await findPaperless(apps);
    const ollama = findOllama(apps);
    const fromEnv = process.env.PAPERLESS_API_URL || process.env.PAPERLESS_URL;
    let url = fromEnv || stored?.paperless?.url || '';

    if (paperless) {
      const suggested = `http://${paperless.hostname}:${PAPERLESS_PORT}`;
      log('info', `Found the ${paperless.name} app (${paperless.slug}${paperless.state ? `, ${paperless.state}` : ''}) - its URL for Paperless-AI: ${suggested}`);
      if (!url && !stored && prefillPaperlessUrl(suggested)) {
        url = suggested;
        log('info', `The setup wizard suggests ${suggested} as the Paperless-ngx URL`);
      }
    } else if (!url) {
      log('info', 'No Paperless-ngx app found on this Home Assistant - enter the URL of your Paperless-ngx in the setup wizard');
    }
    if (ollama) log('info', `Found the ${ollama.name} app - its URL for Paperless-AI: http://${ollama.hostname}:${OLLAMA_PORT}`);
    log('info', `Instant processing: a Paperless-ngx workflow (trigger "Document Added") with a webhook to http://${self}:${PORT}/api/webhook/document - see the Documentation tab`);

    if (url) paperlessCheck = () => checkPaperless(url.replace(/\/+$/, '').replace(/\/api$/i, ''), paperless);
  }
} catch (err) {
  log('warn', `Looking for other apps failed: ${err.message}`);
}

process.chdir(APP_ROOT);
await import(pathToFileURL(path.join(APP_ROOT, 'dist', 'server', 'index.js')).href);
if (paperlessCheck) void paperlessCheck().catch((err) => log('debug', `Paperless-ngx check failed: ${err.message}`));
