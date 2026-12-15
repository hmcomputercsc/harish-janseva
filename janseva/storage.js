// ============================================================
//  Storage layer — local fs (dev) OR Vercel Blob (live deploy)
//  Vercel par fs read-only hota hai, isliye db.json + uploads
//  sab Vercel Blob par jaate hain (AES-256-GCM encrypt karke,
//  taaki URL pata ho to bhi content padha na ja sake).
// ============================================================
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');

// Blob mode tabhi jab BLOB_READ_WRITE_TOKEN env me ho (Vercel par auto set)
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
// NOTE: blob par addRandomSuffix:false wali SAME key overwrite karne par CDN
// purana cached content deta hai (read-your-writes nahi hota). Isliye db ke
// liye versioned writes (unique key) + list se latest version read karte hain.
async function readText(key) {
  const doc = await readLatestDoc(key);
  return doc ? doc.text : null;
}

async function writeText(key, text) {
  await writeNewDoc(key, text);
}

// sabse nayi db version dhoondo aur uska content lao
async function readLatestDoc(key) {
  if (!isBlob()) {
    const p = localDbPath(key);
    return fs.existsSync(p) ? { text: fs.readFileSync(p, 'utf8'), key } : null;
  }
  const { list } = blob();
  const res = await list({ prefix: key + '.', limit: 100 });
  const blobs = (res.blobs || [])
    .slice()
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  if (!blobs.length) return null;
  const res2 = await fetch(blobs[0].url);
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
async function putFile(baseName, buffer, contentType) {
  const safe = path.basename(String(baseName));
  if (isBlob()) {
    const { put } = blob();
    await put('uploads/' + safe, encrypt(buffer), {
      access: 'public',
      addRandomSuffix: false,
      contentType: contentType || 'application/octet-stream',
    });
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
      h = await head('uploads/' + safe);
    } catch (e) {
      if (isNotFoundErr(e)) return null;
      throw e;
    }
    const res = await fetch(h.url);
    if (!res.ok) throw new Error('blob download failed: ' + res.status);
    return decrypt(Buffer.from(await res.arrayBuffer()));
  }
  const p = path.join(config.UPLOAD_DIR, safe);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p);
}

module.exports = { isBlob, readText, writeText, readLatestDoc, writeNewDoc, putFile, getFile };
