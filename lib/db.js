// Tiny JSON-file database. Everything the website shows lives in data/db.json
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const os = require('os');

const FILE = path.join(__dirname, '..', 'data', 'db.json');
const TMP_FILE = path.join(os.tmpdir(), 'growth-it-solution-db.json');
let data = null;

function saveNow() {
  const serialized = JSON.stringify(data, null, 2);
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, serialized);
    fs.renameSync(tmp, FILE);
    return;
  } catch (err) {
    // Fallback to OS temp directory when deployment bundle is read-only (e.g. Vercel)
    try {
      fs.writeFileSync(TMP_FILE, serialized);
    } catch (tmpErr) {
      console.warn('Database write skipped (read-only environment):', tmpErr.message);
    }
  }
}

function init() {
  const seed = require('./seed')();
  const sourceFile = (process.env.VERCEL && fs.existsSync(TMP_FILE)) ? TMP_FILE : (fs.existsSync(FILE) ? FILE : (fs.existsSync(TMP_FILE) ? TMP_FILE : null));
  if (sourceFile) {
    data = JSON.parse(fs.readFileSync(sourceFile, 'utf8'));
    // add anything new from the seed that an older db.json does not have yet
    let changed = false;
    for (const k of Object.keys(seed)) {
      if (data[k] === undefined) { data[k] = seed[k]; changed = true; }
      else if (!Array.isArray(seed[k]) && typeof seed[k] === 'object') {
        for (const kk of Object.keys(seed[k])) {
          if (data[k][kk] === undefined) { data[k][kk] = seed[k][kk]; changed = true; }
        }
      }
    }
    if (changed) saveNow();
    return data;
  }
  data = seed;
  const pw = process.env.ADMIN_PASSWORD || 'ChangeMe@12345';
  data.admin = {
    username: process.env.ADMIN_USERNAME || 'admin',
    hash: bcrypt.hashSync(pw, 10),
    secret: crypto.randomBytes(32).toString('hex'),
    mustChange: true
  };
  saveNow();
  return data;
}

module.exports = {
  init,
  get: () => data,
  save: saveNow,
  id: () => crypto.randomBytes(5).toString('hex')
};
