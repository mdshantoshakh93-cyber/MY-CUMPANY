// JSON database with local disk persistence and serverless cloud sync (Upstash Redis / Vercel KV / GitHub API).
const fs = require('fs');
const os = require('os');
const path = require('path');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const FILE = path.join(__dirname, '..', 'data', 'db.json');
const TMP_FILE = path.join(os.tmpdir(), 'growth-it-solution-db.json');
const REDIS_KEY = 'growth_it_solution_db';

let data = null;
let loadedMtime = 0;
let githubSha = null;

function redisCreds() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return (url && token) ? { url: url.replace(/\/$/, ''), token } : null;
}

function githubCreds() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  const repo = process.env.GITHUB_REPO || 'mdshantoshakh93-cyber/MY-CUMPANY';
  const branch = process.env.GITHUB_BRANCH || 'main';
  return { token, repo, branch };
}

function isWritableDisk() {
  if (process.env.VERCEL) return false;
  try {
    fs.accessSync(path.dirname(FILE), fs.constants.W_OK);
    return true;
  } catch (e) {
    return false;
  }
}

function mode() {
  if (redisCreds()) return 'redis';
  if (githubCreds()) return 'github';
  return isWritableDisk() ? 'disk' : 'ephemeral';
}

function mergeSeed(target) {
  const seed = require('./seed')();
  let changed = false;
  for (const k of Object.keys(seed)) {
    if (target[k] === undefined) { target[k] = seed[k]; changed = true; }
    else if (!Array.isArray(seed[k]) && typeof seed[k] === 'object') {
      for (const kk of Object.keys(seed[k])) {
        if (target[k][kk] === undefined) { target[k][kk] = seed[k][kk]; changed = true; }
      }
    }
  }
  return changed;
}

function saveLocalSync() {
  const serialized = JSON.stringify(data, null, 2);
  if (!process.env.VERCEL) {
    try {
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      const tmp = FILE + '.tmp';
      fs.writeFileSync(tmp, serialized);
      fs.renameSync(tmp, FILE);
      loadedMtime = fs.statSync(FILE).mtimeMs;
      return;
    } catch (err) {
      // Fallback to temp directory if bundle is read-only
    }
  }
  try {
    fs.writeFileSync(TMP_FILE, serialized);
    loadedMtime = fs.statSync(TMP_FILE).mtimeMs;
  } catch (tmpErr) {
    console.warn('Temp database write skipped:', tmpErr.message);
  }
}

async function saveRemote() {
  const redis = redisCreds();
  const serialized = JSON.stringify(data);
  if (redis) {
    const res = await fetch(`${redis.url}/set/${REDIS_KEY}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${redis.token}`, 'Content-Type': 'text/plain' },
      body: serialized
    });
    if (!res.ok) throw new Error('Redis save failed: ' + res.status);
    return;
  }
  const gh = githubCreds();
  if (gh) {
    const apiUrl = `https://api.github.com/repos/${gh.repo}/contents/data/db.json`;
    const headers = {
      Authorization: `Bearer ${gh.token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'growth-it-solution-cms'
    };
    if (!githubSha) {
      const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(gh.branch)}`, { headers });
      if (getRes.ok) {
        const meta = await getRes.json();
        githubSha = meta.sha;
      }
    }
    const contentB64 = Buffer.from(JSON.stringify(data, null, 2), 'utf8').toString('base64');
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'chore(cms): update website content via admin panel',
        content: contentB64,
        sha: githubSha || undefined,
        branch: gh.branch
      })
    });
    if (putRes.ok) {
      const savedMeta = await putRes.json();
      githubSha = savedMeta.content && savedMeta.content.sha ? savedMeta.content.sha : githubSha;
    } else {
      githubSha = null;
      throw new Error('GitHub save failed: ' + putRes.status);
    }
  }
}

async function saveNow() {
  saveLocalSync();
  try {
    await saveRemote();
  } catch (err) {
    console.warn('[DB Remote Save]', err.message);
  }
}

async function sync() {
  if (!data) init();

  const redis = redisCreds();
  if (redis) {
    try {
      const res = await fetch(`${redis.url}/get/${REDIS_KEY}`, {
        headers: { Authorization: `Bearer ${redis.token}` }
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.result) {
          const parsed = JSON.parse(json.result);
          if (parsed && typeof parsed === 'object') {
            mergeSeed(parsed);
            data = parsed;
            return data;
          }
        } else {
          // Initialize Redis on first read
          await saveRemote();
        }
      }
    } catch (err) {
      console.warn('[DB Redis Sync]', err.message);
    }
    return data;
  }

  const gh = githubCreds();
  if (gh) {
    try {
      const apiUrl = `https://api.github.com/repos/${gh.repo}/contents/data/db.json?ref=${encodeURIComponent(gh.branch)}`;
      const res = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${gh.token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'growth-it-solution-cms'
        }
      });
      if (res.ok) {
        const meta = await res.json();
        if (meta.sha && meta.sha !== githubSha && meta.content) {
          const parsed = JSON.parse(Buffer.from(meta.content, 'base64').toString('utf8'));
          mergeSeed(parsed);
          data = parsed;
          githubSha = meta.sha;
        }
      }
    } catch (err) {
      console.warn('[DB GitHub Sync]', err.message);
    }
    return data;
  }

  // Reload from local file or /tmp if modified externally
  const target = (process.env.VERCEL && fs.existsSync(TMP_FILE)) ? TMP_FILE : (fs.existsSync(FILE) ? FILE : (fs.existsSync(TMP_FILE) ? TMP_FILE : null));
  if (target) {
    try {
      const mtime = fs.statSync(target).mtimeMs;
      if (mtime > loadedMtime) {
        const parsed = JSON.parse(fs.readFileSync(target, 'utf8'));
        mergeSeed(parsed);
        data = parsed;
        loadedMtime = mtime;
      }
    } catch (e) {}
  }
  return data;
}

function init() {
  const sourceFile = (process.env.VERCEL && fs.existsSync(TMP_FILE)) ? TMP_FILE : (fs.existsSync(FILE) ? FILE : (fs.existsSync(TMP_FILE) ? TMP_FILE : null));
  if (sourceFile) {
    data = JSON.parse(fs.readFileSync(sourceFile, 'utf8'));
    loadedMtime = fs.statSync(sourceFile).mtimeMs;
    if (mergeSeed(data)) saveLocalSync();
    return data;
  }
  data = require('./seed')();
  const pw = process.env.ADMIN_PASSWORD || 'ChangeMe@12345';
  data.admin = {
    username: process.env.ADMIN_USERNAME || 'admin',
    hash: bcrypt.hashSync(pw, 10),
    secret: crypto.randomBytes(32).toString('hex'),
    mustChange: true
  };
  saveLocalSync();
  return data;
}

module.exports = {
  init,
  sync,
  mode,
  get: () => data,
  save: saveNow,
  id: () => crypto.randomBytes(5).toString('hex')
};
