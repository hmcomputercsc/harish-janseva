// ============================================================
//  Storage layer — local fs (dev) OR Vercel Blob (files) OR GitHub (db.json)
//  - db.json (chhota JSON document): GitHub Contents API par — strongly
//    consistent hai (sha optimistic concurrency) — Vercel Blob list()
//    eventually-consistent hai isliye submissions kho jaate the!
//  - uploads (photos/PDF): Vercel Blob (immutable files, path-based read)
//  - dev mode (na env ho): local fs
//  Blob mode me db AES-256-GCM encrypt hota hai taaki URL pata ho to bhi
//  content padha na ja sake. GitHub par bhi encrypted hi jaata hai.
// ============================================================
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');

// GitHub DB mode (db.json ke liye) — env: GITHUB_DB_TOKEN + GITHUB_DB_REPO
const isGit = () => Boolean(process.env.GITHUB_DB_TOKEN && process.env.GITHUB_DB_REPO);
// Blob mode (uploads ke liye) — Vercel par auto set
const isBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

let blobMod = null;
function blob() {
  if (!blobMod) blobMod = require('@vercel/blob');
  return blobMod;
}

// SDK ke different versions me name/message alag hote hain — robust check
function isNotFoundErr(e) {
  const n = ((e && (e.name || (e.constructor && e.constructor.name))) || '').toString();
  const m = ((e && e.message) || '').toString();
  const code = ((e && e.code) || '').toString();
  return (
    n.includes('BlobNotFound') ||
    code.includes('blob_not_found') ||
    /does not exist|not found/i.test(m)
  );
}

// ---------- AES-256-GCM encryption (sirf blob mode) ----------
const KEY = crypto.createHash('sha256').update(String(config.ADMIN_SECRET) + '::hjs-storage-v1').digest();
const MAGIC = Buffer.from('HJS1');

function encrypt(buf) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const data = Buffer.concat([c.update(buf), c.final()]);
  return Buffer.concat([MAGIC, iv, c.getAuthTag(), data]);
}

function decrypt(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 36 || !buf.subarray(0, 4).equals(MAGIC)) return buf; // plaintext fallback
  const iv = buf.subarray(4, 16);
  const tag = buf.subarray(16, 32);
  const data = buf.subarray(32);
  const d = crypto.createDecipheriv('aes-256-gcm', KEY, iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]);
}

// ---------- local paths ----------
function localDbPath(key) {
  return path.join(config.DATA_DIR, key.replace(/^data\//, ''));
}

// ---------- db.json (text) ----------
// GitHub mode: readDoc() -> { text, sha } | null  (sha = optimistic-concurrency ref)
// writeDoc(text, sha) — sha purani wala ho to GitHub 409 deta hai (conflict) =>
//                       db.js retry karta hai. Strong consistency — data kabhi nahi khota.
// Blob mode: versioned keys + list() (PURANA tarika — ab sirf import/fallback ke liye)
// fs mode: local file
function gitApiBase() {
  return 'https://api.github.com/repos/' + process.env.GITHUB_DB_REPO + '/contents/';
}

// GitHub API timeouts + secondary-rate-limit handling
const GIT_TIMEOUT = 15000;
function fetchTO(url, opts) {
  return fetch(url, Object.assign({}, opts, { signal: AbortSignal.timeout(GIT_TIMEOUT) }));
}
function gitHeaders() {
  return {
    Authorization: 'Bearer ' + process.env.GITHUB_DB_TOKEN,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'harshish-jan-seva',
  };
}
function retryableGitErr(status, msg) {
  // 403 (abuse/secondary limit), 429 (rate limit), 5xx — thodi der me dobara try karo
  if (status === 403 || status === 429 || status >= 500) {
    const e = new Error('git retryable: ' + status + ' ' + String(msg || '').slice(0, 120));
    e.code = 'GIT_RETRY';
    return e;
  }
  return null;
}

async function gitGet(key) {
  const url = gitApiBase() + encodeURIComponent(key) + '?ref=' + encodeURIComponent(process.env.GITHUB_DB_BRANCH || 'main');
  const res = await fetchTO(url, { headers: gitHeaders() });
  if (res.status === 404) return null;
  if (!res.ok) {
    const r = retryableGitErr(res.status, await res.text().catch(() => ''));
    if (r) throw r;
    throw new Error('github get failed: ' + res.status);
  }
  const j = await res.json();
  const buf = Buffer.from(String(j.content || '').replace(/\n/g, ''), 'base64');
  return { text: decrypt(buf).toString('utf8'), sha: j.sha };
}

async function gitPut(key, text, sha) {
  const body = {
    message: 'hjs db update ' + new Date().toISOString(),
    content: encrypt(Buffer.from(text, 'utf8')).toString('base64'),
    branch: process.env.GITHUB_DB_BRANCH || 'main',
  };
  if (sha) body.sha = sha;
  const res = await fetchTO(gitApiBase() + encodeURIComponent(key), {
    method: 'PUT',
    headers: Object.assign({}, gitHeaders(), { 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });
  if (res.status === 409 || res.status === 422) {
    const e = new Error('conflict');
    e.code = 'GIT_CONFLICT';
    throw e;
  }
  if (!res.ok) {
    const r = retryableGitErr(res.status, await res.text().catch(() => ''));
    if (r) throw r;
    throw new Error('github put failed: ' + res.status);
  }
}

async function readDoc(key) {
  if (isGit()) {
    const doc = await gitGet(key);
    if (doc) return doc;
    // naya data-repo khali hai -> purana blob db ek baar import karo (migration)
    if (isBlob()) {
      const imp = await readLatestDocBlob(key);
      if (imp) {
        // do instances ek sath import kar sakte hain -> conflict par doosre ka
        // likha hua data wapas padh lo (500 mat do)
        try {
          await gitPut(key, imp.text, null);
        } catch (e) {
          if (e && e.code === 'GIT_CONFLICT') {
            const again = await gitGet(key);
            if (again) return again;
            return { text: imp.text, sha: null };
          }
          throw e;
        }
        return { text: imp.text, sha: null };
      }
    }
    return null;
  }
  if (isBlob()) {
    const doc = await readLatestDocBlob(key);
    return doc ? { text: doc.text, sha: null } : null;
  }
  const p = localDbPath(key);
  return fs.existsSync(p) ? { text: fs.readFileSync(p, 'utf8'), sha: null } : null;
}

// atomically ke liye — conflict retry db.js me
async function writeDoc(key, text, sha) {
  if (isGit()) return gitPut(key, text, sha);
  return writeNewDoc(key, text);
}

// sabse nayi db version dhoondo aur uska content lao (blob — sirf import/fallback)
async function readLatestDocBlob(key) {
  const { list } = blob();
  const res = await list({ prefix: key + '.', limit: 100 });
  const blobs = (res.blobs || [])
    .slice()
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  if (!blobs.length) return null;
  const res2 = await fetch(blobs[0].url, { signal: AbortSignal.timeout(15000) });
  if (!res2.ok) throw new Error('blob download failed: ' + res2.status);
  return { text: decrypt(Buffer.from(await res2.arrayBuffer())).toString('utf8'), key: blobs[0].pathname };
}

// naya version likho (unique key => CDN cache kabhi stale nahi)
async function writeNewDoc(key, text) {
  if (!isBlob()) {
    const p = localDbPath(key);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    const tmp = p + '.tmp';
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, p);
    return key;
  }
  const { put, del, list } = blob();
  const version = key + '.v' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  await put(version, encrypt(Buffer.from(text, 'utf8')), {
    access: 'public',
    addRandomSuffix: false,
    contentType: 'application/octet-stream',
  });
  // purani versions me se sirf latest 2 rakho (quota safety) — best effort
  try {
    const res = await list({ prefix: key + '.', limit: 100 });
    const old = (res.blobs || [])
      .filter((b) => b.pathname !== version)
      .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
      .slice(2)
      .map((b) => b.url);
    if (old.length) await del(old);
  } catch (e) { /* cleanup fail hua to bhi data likh gaya — theek */ }
  return version;
}

// ---------- uploads (binary) ----------
// HARDCORE GUARANTEE: koi bhi blob operation 30+ second hang nahi kar sakta —
// deadline lagta hai (kal ke 'Task timed out after 300 seconds' wali problem).
function withDeadline(promise, ms, label) {
  let t;
  const timer = new Promise((_, rej) => {
    t = setTimeout(() => {
      const e = new Error(label + ' (timeout ' + ms + 'ms)');
      e.code = 'STORAGE_TIMEOUT';
      rej(e);
    }, ms);
  });
  return Promise.race([promise, timer]).finally(() => clearTimeout(t));
}

const PUT_DEADLINE = 15000;   // ek file ka upload: max 15s
const GET_DEADLINE = 15000;   // file download/head: max 15s

async function putFile(baseName, buffer, contentType) {
  const safe = path.basename(String(baseName));
  if (isBlob()) {
    const { put } = blob();
    await withDeadline(
      put('uploads/' + safe, encrypt(buffer), {
        access: 'public',
        addRandomSuffix: false,
        contentType: contentType || 'application/octet-stream',
      }),
      PUT_DEADLINE,
      'blob put failed'
    );
  } else {
    fs.mkdirSync(config.UPLOAD_DIR, { recursive: true });
    fs.writeFileSync(path.join(config.UPLOAD_DIR, safe), buffer);
  }
  return 'uploads/' + safe;
}

async function getFile(baseName) {
  const safe = path.basename(String(baseName));
  if (isBlob()) {
    const { head } = blob();
    let h;
    try {
      h = await withDeadline(head('uploads/' + safe), GET_DEADLINE, 'blob head failed');
    } catch (e) {
      if (isNotFoundErr(e)) return null;
      throw e;
    }
    const res = await fetch(h.url, { signal: AbortSignal.timeout(GET_DEADLINE) });
    if (!res.ok) throw new Error('blob download failed: ' + res.status);
    return decrypt(Buffer.from(await res.arrayBuffer()));
  }
  const p = path.join(config.UPLOAD_DIR, safe);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p);
}

module.exports = { isGit, isBlob, readDoc, writeDoc, readLatestDocBlob, writeNewDoc, putFile, getFile };
