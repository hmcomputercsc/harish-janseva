// Vercel deployment via REST API (inline files, base64)
// Usage: node deploy_vercel.js <TOKEN> [PROJECT]
'use strict';
const fs = require('fs');
const path = require('path');

const TOKEN = process.argv[2] || process.env.VERCEL_TOKEN;
const PROJECT = process.argv[3] || 'harshish-jan-seva';
const ROOT = '/home/z/my-project/janseva';
const API = 'https://api.vercel.com';

if (!TOKEN) { console.error('NO TOKEN'); process.exit(1); }

const TEXT_FILES = [
  'package.json', 'package-lock.json', 'vercel.json',
  'server.js', 'config.js', 'services.js', 'db.js', 'storage.js',
  'views.js', 'adminViews.js',
  'forms/selfdeclaration-hindi.pdf.b64',
  // PWA (app install) files
  'public/manifest.webmanifest', 'public/sw.js', 'public/offline.html',
  'public/icons/icon-96.png', 'public/icons/icon-192.png', 'public/icons/icon-512.png',
  'public/icons/icon-maskable-512.png', 'public/icons/apple-touch-icon.png', 'public/icons/favicon-32.png',
];

const files = TEXT_FILES.map((f) => ({
  file: f,
  data: fs.readFileSync(path.join(ROOT, f)).toString('base64'),
  encoding: 'base64',
}));

const body = {
  name: PROJECT,
  target: 'production',
  files,
  projectSettings: { framework: null, installCommand: 'npm install', buildCommand: null, outputDirectory: null },
};

async function main() {
  console.log('files:', files.length, '| total bytes:', files.reduce((a, f) => a + Buffer.byteLength(f.data, 'base64'), 0));
  const res = await fetch(API + '/v13/deployments', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await res.json();
  if (!res.ok) {
    console.error('CREATE FAILED', res.status, JSON.stringify(j).slice(0, 1500));
    process.exit(1);
  }
  console.log('deployment created:', j.id, '| url:', j.url);
  const id = j.id;
  for (let i = 0; i < 80; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    let d;
    try {
      const r2 = await fetch(API + '/v13/deployments/' + id, { headers: { Authorization: 'Bearer ' + TOKEN } });
      d = await r2.json();
    } catch (e) { console.log(i + ': poll error, retry'); continue; }
    const st = d.readyState;
    console.log((i + 1) + ': ' + st);
    if (st === 'READY') {
      console.log('LIVE: https://' + d.url);
      console.log('ALIASES: ' + JSON.stringify(d.alias || []));
      process.exit(0);
    }
    if (st === 'ERROR' || st === 'CANCELED') {
      try {
        const r3 = await fetch(API + '/v3/deployments/' + id + '/events?limit=30', { headers: { Authorization: 'Bearer ' + TOKEN } });
        const ev = await r3.json();
        if (Array.isArray(ev)) {
          for (const e of ev) {
            const t = (e.payload && (e.payload.text || e.payload.outputText)) || '';
            if (t && /error|warn|fail|ECONN|Cannot|not found/i.test(t)) console.log('LOG:', t.slice(0, 500));
          }
        }
      } catch (e) {}
      process.exit(1);
    }
  }
  console.error('TIMEOUT waiting for build');
  process.exit(1);
}
main().catch((e) => { console.error('FATAL', e && e.message); process.exit(1); });
