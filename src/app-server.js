// ============================================================
//  HARSHISH JAN SEVA — Server
//  - Public customer: UPI payment (screenshot) ke saath apply
//  - Agent/Admin login: payment ke bina apply (approval flow)
//  - Vercel-ready: process.env.VERCEL set ho to serverless app,
//    data + uploads Vercel Blob par (storage.js)
// ============================================================
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const QRCode = require('qrcode');
const config = require('./config');
const { services, commonFields, addressFields } = require('./services');
const voters = require('./voters');
const db = require('./db');
const storage = require('./storage');
const views = require('./views');
const adminViews = require('./adminViews');

const IS_VERCEL = Boolean(process.env.VERCEL);

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ---------- PWA static (manifest, service worker, icons) ----------
// sw.js ko no-cache chahiye (updates turant lagu ho)
app.get('/sw.js', (req, res) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(__dirname, '..', 'public', 'sw.js'));
});
app.use(express.static(path.join(__dirname, '..', 'public'), { maxAge: '1h' }));

// async route handler wrapper
const wrap = (fn) => (req, res, next) => { Promise.resolve(fn(req, res, next)).catch(next); };

// ---------- uploads ----------
const FILE_RE = /^\.(jpe?g|png|webp|pdf|heic)$/i;
const multerStorage = IS_VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => { fs.mkdirSync(config.UPLOAD_DIR, { recursive: true }); cb(null, config.UPLOAD_DIR); },
      filename: (req, file, cb) => {
        const ext = (path.extname(file.originalname).toLowerCase().match(FILE_RE) || ['.jpg'])[0];
        cb(null, Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext);
      },
    });
const upload = multer({
  storage: multerStorage,
  limits: { fileSize: 3 * 1024 * 1024, files: 14 },
  fileFilter: (req, file, cb) => {
    if (FILE_RE.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error('सिर्फ फोटो (JPG/PNG) या PDF फाइल अपलोड करें।'));
  },
});

const MAX_UPLOADS = Math.max(3, ...services.map((s) => (s.docUploads || []).length));
const docFields = Array.from({ length: MAX_UPLOADS }, (_, i) => ({ name: 'doc' + i, maxCount: 1 }))
  .concat([{ name: 'docExtra', maxCount: 8 }, { name: 'docPay', maxCount: 1 }]);

// sab uploaded files ko docs[] banata hai (Vercel par blob par upload karke)
async function collectDocs(req) {
  const picked = [];
  const push = (name, label, isPay) => {
    ((req.files && req.files[name]) || []).forEach((f) => picked.push({ label, file: f, isPay }));
  };
  services.find((s) => s.slug === req.params.slug).docUploads.forEach((d, i) => {
    const o = typeof d === 'string' ? { label: d } : d;
    push('doc' + i, o.label);
  });
  push('docExtra', 'अन्य दस्तावेज़');
  push('docPay', 'पेमेंट स्क्रीनशॉट (UPI)', true);

  const out = await Promise.all(picked.map(async ({ label, file: f }) => {
    let filename;
    if (IS_VERCEL) {
      const ext = (path.extname(f.originalname).toLowerCase().match(FILE_RE) || ['.jpg'])[0];
      filename = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext;
      await storage.putFile(filename, f.buffer, f.mimetype); // deadline-bounded (storage.js)
    } else {
      filename = f.filename; // disk storage khud save kar chuka
    }
    return { label, filename, original: String(f.originalname || '').slice(0, 80), size: f.size };
  }));
  return out;
}

function handleMulterErr(err, res, backHref) {
  const msg = err && err.code === 'LIMIT_FILE_SIZE'
    ? 'कोई फाइल 3 MB से बड़ी है। फोटो छोटी करके भेजें या कागज़ की साफ फोटो (JPG) लेकर भेजें — अब भी दिक्कत हो तो WhatsApp (7835908508) पर दस्तावेज़ भेज दें, हम फॉर्म भर देंगे।'
    : (err && (err.code === 'LIMIT_UNEXPECTED_FILE' || /Unexpected field/.test(err.message || '')))
      ? 'फाइल फ़ील्ड नाम गलत है — फॉर्म पर दिए गए अपलोड बॉक्स ही इस्तेमाल करें, या बिना फाइल भेजकर आवेदन जमा करें (दस्तावेज़ WhatsApp पर भी चल जाएँगे)।'
      : (err && err.message) || 'फाइल अपलोड में समस्या आई — दोबारा कोशिश करें या WhatsApp (7835908508) पर दस्तावेज़ भेजें।';
  return res.status(400).send(views.errorPage(msg, backHref || '/'));
}

// ---------- login session (admin + agent) ----------
// NOTE: admin config.USERS me hai, agents ab DB (db.agents) me hain —
// isliye session verify async hai (agents admin panel se dynamic banate hain).
const COOKIE = 'hjs_session';
const WEEK = 7 * 24 * 3600 * 1000;

function makeToken(user, role) {
  const exp = Date.now() + WEEK;
  const data = `${user}.${role}.${exp}`;
  const sig = crypto.createHmac('sha256', config.ADMIN_SECRET).update(data).digest('hex');
  return `${data}.${sig}`;
}

async function getSession(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.split(/;\s*/).find((c) => c.startsWith(COOKIE + '='));
  if (!m) return null;
  const t = decodeURIComponent(m.slice(COOKIE.length + 1));
  const parts = t.split('.');
  if (parts.length !== 4) return null;
  const [user, role, exp, sig] = parts;
  if (!/^\d+$/.test(exp) || Date.now() > Number(exp)) return null;
  if (!['admin', 'agent'].includes(role)) return null;
  const expect = crypto.createHmac('sha256', config.ADMIN_SECRET).update(`${user}.${role}.${exp}`).digest('hex');
  if (sig !== expect) return null;
  if (role === 'admin') {
    const u = config.USERS[user];
    if (!u || u.role !== 'admin') return null;
    return { user, role, name: u.name };
  }
  // agent — DB se check (admin ne banaya, block kiya ya delete kiya ho to turant asar)
  const a = await db.findAgent(user);
  if (!a || !a.active) return null;
  return { user, role, name: a.name || ('एजेंट — ' + user) };
}

const requireAdmin = wrap(async (req, res, next) => {
  const s = await getSession(req);
  if (s && s.role === 'admin') return next();
  return res.redirect('/login');
});
const requireAgent = wrap(async (req, res, next) => {
  const s = await getSession(req);
  if (s && s.role === 'agent') return next();
  if (s) return res.redirect('/admin'); // admin ko agent panel nahi
  return res.redirect('/login');
});
const requireLogin = wrap(async (req, res, next) => {
  if (await getSession(req)) return next();
  return res.redirect('/login');
});
function setSessionCookie(req, res, token) {
  const secure = (req.secure || IS_VERCEL) ? '; Secure' : '';
  // append (setHeader nahi) — agent login par session + voter cookie DONO lagte hain
  res.append('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${secure}; Max-Age=${WEEK / 1000}`);
}

// ---------- login routes ----------
app.get('/login', wrap(async (req, res) => {
  const s = await getSession(req);
  if (s) return res.redirect(s.role === 'admin' ? '/admin' : '/agent');
  res.send(adminViews.loginPage());
}));

app.post('/login', wrap(async (req, res) => {
  const username = (req.body.username || '').toString().trim();
  const password = (req.body.password || '').toString();
  // pehle admin check karo (config), phir DB wale agents
  // NOTE: admin ke liye DO passwords chale hain — 251306121 (asli) + 251306
  // (chhota backup — owner kabhi lockout na ho; dono hi config me defined)
  const au = config.USERS[username];
  const adminPwds = (au && au.role === 'admin')
    ? [].concat(au.password, config.ADMIN_BACKUP_PASSWORD || [])
    : [];
  if (au && au.role === 'admin' && adminPwds.includes(password)) {
    setSessionCookie(req, res, makeToken(username, 'admin'));
    return res.redirect('/admin');
  }
  const ag = await db.findAgent(username);
  if (ag && ag.active && ag.password === password) {
    setSessionCookie(req, res, makeToken(username, 'agent'));
    // agent ko voter search me bhi turant access — uska mobile hi voter account
    // bana do (uske agent password se) taaki alag registration na karni pade.
    // Agent rate (din me 5 free + ₹5/EPIC) mobile match hone par apne aap lagega.
    try {
      const v = await db.findOrCreateVoter(ag.username, password);
      setVoterCookie(req, res, makeVoterToken(v.user.mobile));
    } catch (e) { /* password 4-8 ank na ho to voter account skip — baad me voter-login se ban jayega */ }
    return res.redirect('/agent');
  }
  res.send(adminViews.loginPage('गलत username या password! फिर से try करें।'));
}));

app.get('/logout', (req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Max-Age=0`);
  res.redirect('/');
});

// ---------- एजेंट बनें (public agent signup — बाहर से कोई भी जुड़ सकता है) ----------
const ADMIN_USERNAME = Object.keys(config.USERS)[0];

app.get('/agent-banein', (req, res) => {
  res.send(views.agentSignupPage({ rate: config.DEFAULT_COMMISSION }));
});

app.post('/agent-banein', wrap(async (req, res) => {
  const name = (req.body.name || '').toString().trim();
  const username = (req.body.username || '').toString().trim();
  const password = (req.body.password || '').toString().trim();
  const rate = config.DEFAULT_COMMISSION || 20;
  const fail = (msg) => res.send(views.agentSignupPage({ err: msg, rate }));
  if (!name) return fail('आपका नाम ज़रूरी है।');
  if (!/^\d{10}$/.test(username)) return fail('मोबाइल नंबर 10 अंक का होना चाहिए।');
  if (username === ADMIN_USERNAME) return fail('यह नंबर एडमिन का है — एजेंट के लिए अपना दूसरा मोबाइल नंबर चुनें।');
  if (password.length < 4) return fail('Password कम से कम 4 अक्षर का रखें।');
  let ag;
  try {
    ag = await db.addAgent({ username, password, name, via: 'self', rate });
  } catch (e) {
    return fail((e && e.message) || 'एजेंट खाता नहीं बन सका। थोड़ी देर में दोबारा कोशिश करें।');
  }
  // turant login karke agent panel par bhejo — wahan se hi wo forms bharega
  setSessionCookie(req, res, makeToken(ag.username, 'agent'));
  res.redirect(303, '/agent');
}));

// ---------- customer pages ----------
app.get('/', wrap(async (req, res) => {
  res.send(views.homePage(services, await db.getSettings()));
}));

app.get('/sevayen', (req, res) => res.send(views.servicesPage(services)));

app.get('/seva/:slug', wrap(async (req, res) => {
  const svc = services.find((s) => s.slug === req.params.slug);
  if (!svc) return res.status(404).send(views.errorPage('यह सेवा नहीं मिली।', '/sevayen'));
  // voter-list-find card instant search page par le jata hai (form page nahi hai)
  if (svc.href) return res.redirect(svc.href);
  res.send(views.serviceDetailPage(svc, await getSession(req), await db.getSettings()));
}));

// ============================================================
//  मतदाता सूची — दो सूचियाँ
//  1) विधान सभा 2027 (src/voters.js) — login + पहली खोज free + ₹10/मकान EPIC
//  2) ग्राम पंचायत बघरा (src/votersGP.js) — 100% निःशुल्क, बिना login
//  हाऊस नं 29 / 165 अ / 188-अ / 931-1 / 931/1 — sab ek tarah ki key banta hai;
//  मकान 1 डालें तो 1अ/1ब/1स (सब उप-नंबर) एक साथ खुलते हैं।
// ============================================================
let votersGP = null;
try { votersGP = require('./votersGP'); } catch (e) { votersGP = null; }

function houseKey(h) {
  let s = String(h || '').trim().toLowerCase();
  s = s.replace(/^(हाऊस|एच|house)\s*(नं|नम्बर|न)?\s*[-–]?\s*/, '');
  s = s.replace(/[\s\-–/.,?]/g, '');
  return s;
}

// exact match + isi makan ke variants (165 -> 165अ / 165-1; lekin 12 -> 125 galat match NAHI)
function houseMatches(list, key) {
  const keyS = String(key || '');
  if (!keyS) return { exact: [], variants: [] };
  const base = keyS.replace(/[^\d]+$/, '') || keyS; // trailing letters hatao (165अ -> 165)
  const exact = list.filter((r) => r.hk === keyS);
  const variants = list.filter((r) => {
    if (r.hk === keyS) return false;
    if (base !== keyS && r.hk === base) return true; // user ne 165अ likha, data me 165
    const h = String(r.h || '');
    const k = String(r.hk || '');
    const nextNonDigit = (s, pre) => { const ch = (s.slice(pre.length).charAt(0) || ''); return ch !== '' && !/\d/.test(ch); };
    if (h && h.startsWith(keyS) && nextNonDigit(h, keyS)) return true; // 165अ, 165-1
    if (k && k.startsWith(keyS) && nextNonDigit(k, keyS)) return true; // normalized hk 165अ
    return false;
  });
  return { exact, variants };
}

function voterRows(list, house) {
  const { exact, variants } = houseMatches(list, houseKey(house));
  const rows = exact.concat(variants);
  rows.sort((a, b) => (Number(a.p) || 0) - (Number(b.p) || 0)
    || (a.s === b.s ? (Number(a.c) || 0) - (Number(b.c) || 0) : String(a.s).localeCompare(String(b.s), 'hi')));
  return rows.slice(0, 300);
}

function listStats(list) {
  const total = list.length;
  const households = new Set(list.map((r) => r.hk).filter(Boolean)).size;
  const sections = new Set(list.map((r) => r.s).filter(Boolean)).size;
  const wards = new Set(list.map((r) => r.w).filter(Boolean)).size;
  return { total, households, sections, wards };
}

function csvOf(rows, { showEpic }) {
  const makanNum = (r) => { const m = String(r.hk || '').match(/^\d+/); return m ? parseInt(m[0], 10) : 999999; };
  rows = rows.slice().sort((a, b) => makanNum(a) - makanNum(b)
    || String(a.hk).localeCompare(String(b.hk), 'hi')
    || String(a.s).localeCompare(String(b.s), 'hi')
    || (Number(a.c) || 0) - (Number(b.c) || 0));
  const head = ['मकान नंबर', 'अनुभाग/मतदान केंद्र', 'भाग/वार्ड', 'क्रम', 'नाम', 'संबंध', 'संबंधी का नाम', 'आयु', 'लिंग']
    .concat(showEpic ? ['पहचान पत्र नंबर (EPIC)'] : ['पहचान पत्र नंबर — ₹10 (लॉक)'])
    .concat(['PDF पृष्ठ']);
  const line = (r) => [r.h, r.s, (r.p || r.w || ''), r.c, r.n, r.r, r.rn, r.a, r.g]
    .concat(showEpic ? [r.e] : [''])
    .concat([r.pg]);
  return '\uFEFF' + [head].concat(rows.map(line))
    .map((cols) => cols.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
}

// ---------- voter session (simple login users — alag cookie, admin/agent se alag) ----------
const VCOOKIE = 'hjs_voter';
const VOTER_DAYS = 90;

function makeVoterToken(mobile) {
  const exp = Date.now() + VOTER_DAYS * 24 * 3600 * 1000;
  const data = `${mobile}.voter.${exp}`;
  const sig = crypto.createHmac('sha256', config.ADMIN_SECRET).update(data).digest('hex');
  return `${data}.${sig}`;
}

function getVoterSession(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.split(/;\s*/).find((c) => c.startsWith(VCOOKIE + '='));
  if (!m) return null;
  const t = decodeURIComponent(m.slice(VCOOKIE.length + 1));
  const parts = t.split('.');
  if (parts.length !== 4) return null;
  const [user, role, exp, sig] = parts;
  if (role !== 'voter' || !/^\d+$/.test(exp) || Date.now() > Number(exp)) return null;
  const expect = crypto.createHmac('sha256', config.ADMIN_SECRET).update(`${user}.${role}.${exp}`).digest('hex');
  if (sig !== expect) return null;
  return { user, role: 'voter' };
}

function setVoterCookie(req, res, token) {
  const secure = (req.secure || IS_VERCEL) ? '; Secure' : '';
  // append (setHeader nahi) — agent login par session + voter cookie DONO lagte hain
  res.append('Set-Cookie', `${VCOOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${secure}; Max-Age=${VOTER_DAYS * 86400}`);
}

// VS list par: admin login ho to sab khula (dukan ke counter par owner khud nikalega);
// warna simple-login user ke wallet/unlock ke hisab se.
async function voterCtx(req) {
  const s = await getSession(req);
  const isAdmin = Boolean(s && s.role === 'admin');
  const vs = getVoterSession(req);
  const user = (!isAdmin && vs) ? await db.findVoter(vs.user) : null;
  return { isAdmin, user };
}

const voterLoginRedirect = (back) => '/voter-login?back=' + encodeURIComponent(back);

// ---------- routes: hub + login + wallet ----------
app.get('/voter-list', (req, res) => {
  const gpReady = Boolean(votersGP && votersGP.list && votersGP.list.length);
  res.send(views.voterHubPage({
    vsStats: listStats(voters.list),
    gpStats: gpReady ? listStats(votersGP.list) : {},
  }));
});

app.get('/voter-login', (req, res) => {
  const raw = (req.query.back || '/vidhan-sabha').toString();
  const back = raw.startsWith('/') ? raw : '/vidhan-sabha';
  if (getVoterSession(req)) return res.redirect(back);
  res.send(views.voterLoginPage({ back, msg: (req.query.msg || '').toString() }));
});

app.post('/voter-login', wrap(async (req, res) => {
  const mobile = (req.body.mobile || '').toString().trim();
  const password = (req.body.password || '').toString().trim();
  const raw = (req.body.back || '/vidhan-sabha').toString();
  const back = raw.startsWith('/') ? raw : '/vidhan-sabha';
  try {
    const { user, created } = await db.findOrCreateVoter(mobile, password);
    setVoterCookie(req, res, makeVoterToken(user.mobile));
    return res.redirect(back + (back.includes('?') ? '&' : '?') + (created ? 'new=1' : ''));
  } catch (e) {
    res.send(views.voterLoginPage({ err: (e && e.message) || 'लॉगिन नहीं हुआ — दोबारा कोशिश करें।', back }));
  }
}));

app.get('/voter-logout', (req, res) => {
  res.setHeader('Set-Cookie', `${VCOOKIE}=; Path=/; HttpOnly; Max-Age=0`);
  res.redirect('/voter-list');
});

app.get('/wallet', wrap(async (req, res) => {
  const vs = getVoterSession(req);
  const user = vs ? await db.findVoter(vs.user) : null;
  if (!user) return res.redirect(voterLoginRedirect('/wallet'));
  const [settings, txns, plan] = await Promise.all([
    db.getSettings(),
    db.listWalletTxns({ mobile: user.mobile, limit: 50 }),
    db.voterPlan(user.mobile),
  ]);
  res.send(views.walletPage({
    user, txns,
    upiId: settings.upiId,
    plan: { isAgent: plan.isAgent, price: plan.price, freePerDay: plan.freePerDay, todayCount: plan.todayCount, freeLeftToday: plan.freeLeftToday },
    msg: (req.query.msg || '').toString(),
    err: (req.query.err || '').toString(),
    need: Number(req.query.need) || 0,
  }));
}));

// wallet top-up form: screenshot (photo) YA UTR — dono optional, par kam-se-kam ek zaroori
const uploadShot = multer({
  storage: multer.memoryStorage(), // dono modes me buffer — storage.putFile khud disk/blob par daalta hai
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (/^\.(jpe?g|png|webp|pdf|heic)$/i.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error('स्क्रीनशॉट के लिए सिर्फ फोटो (JPG/PNG) या PDF चलेगा।'));
  },
});

app.post('/wallet/topup', (req, res) => {
  uploadShot.single('shot')(req, res, (err) => {
    if (err) return res.redirect('/wallet?err=' + encodeURIComponent((err && err.code === 'LIMIT_FILE_SIZE') ? 'फाइल 3 MB से बड़ी है — फोटो छोटी करके भेजें।' : ((err && err.message) || 'अपलोड नहीं हुआ।')));
    Promise.resolve((async () => {
      const vs = getVoterSession(req);
      if (!vs) return res.redirect(voterLoginRedirect('/wallet'));
      const amount = Number(req.body.amount);
      const utr = (req.body.utr || '').toString().trim();
      // payment screenshot: Vercel par blob par, local par disk par save karo
      let shot = '';
      if (req.file) {
        const ext = (path.extname(req.file.originalname).toLowerCase().match(/^\.(jpe?g|png|webp|pdf|heic)$/i) || ['.jpg'])[0];
        const fname = 'wshot-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext;
        await storage.putFile(fname, req.file.buffer, req.file.mimetype || 'image/jpeg');
        shot = fname;
      }
      try {
        await db.requestTopup({ mobile: vs.user, amount, utr, shot });
        return res.redirect('/wallet?msg=' + encodeURIComponent('रिक्वेस्ट मिल गई — एडमिन जाँच कर वॉलेट में ₹' + Math.round(amount) + ' जोड़ देगा (कुछ मिनट में)।'));
      } catch (e) {
        return res.redirect('/wallet?err=' + encodeURIComponent((e && e.message) || 'रिक्वेस्ट नहीं बन सकी।'));
      }
    })()).catch((e) => {
      console.error('topup failed:', e);
      res.redirect('/wallet?err=' + encodeURIComponent('रिक्वेस्ट नहीं बन सकी — दोबारा कोशिश करें या WhatsApp करें।'));
    });
  });
});

// voter apna payment screenshot dekh sake — sirf APNA hi (admin sab dekh sakta hai /uploads se bhi)
app.get('/wallet/shot/:name', wrap(async (req, res) => {
  const name = path.basename(String(req.params.name || ''));
  if (!name || !/^wshot-/.test(name)) return res.status(404).send('no file');
  const s = await getSession(req);
  const isAdmin = Boolean(s && s.role === 'admin');
  if (!isAdmin) {
    const vs = getVoterSession(req);
    if (!vs) return res.redirect(voterLoginRedirect('/wallet'));
    const own = await db.listWalletTxns({ mobile: vs.user, limit: 500 });
    if (!own.some((t) => t.shot === name)) return res.status(403).send(views.errorPage('यह स्क्रीनशॉट आपका नहीं है।', '/wallet'));
  }
  const ext = name.toLowerCase().split('.').pop();
  const type = ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  try {
    const buf = await storage.getFile(name);
    if (!buf) return res.status(404).send('no file');
    res.setHeader('Content-Type', type);
    res.setHeader('Content-Disposition', 'inline; filename="' + name.replace(/["\\]/g, '') + '"');
    res.send(buf);
  } catch (e) {
    res.status(404).send('no file');
  }
}));

// ---------- विधान सभा search (login zaroori; pehli 1 free user, agent ko din me 5 free; ₹10/₹5 EPIC) ----------
app.get('/vidhan-sabha', wrap(async (req, res) => {
  const ctx = await voterCtx(req);
  const isAdmin = ctx.isAdmin;
  let user = ctx.user;
  if (!isAdmin && !user) return res.redirect(voterLoginRedirect('/vidhan-sabha'));
  const plan = (!isAdmin && user) ? await db.voterPlan(user.mobile) : null;
  const q = { house: (req.query.house || '').toString().trim() };
  const searched = Boolean(q.house);
  const unlockedNow = req.query.new === '1' || req.query.unlocked === '1';
  let results = null;
  let matchType = '';
  if (searched) {
    const { exact, variants } = houseMatches(voters.list, houseKey(q.house));
    if (exact.length || variants.length) {
      results = voterRows(voters.list, q.house);
      matchType = exact.length ? (variants.length ? 'variants' : 'exact') : 'variants';
      // free search sirf results milne par kharch hoti hai:
      //  - normal user: pehli 1 (lifetime)
      //  - agent: din ke 5 free me se ek
      if (!isAdmin && user && (plan.isAgent ? plan.freeLeftToday > 0 : !user.freeUsed)) {
        const keys = Array.from(new Set(results.map((r) => String(r.hk || '')).filter(Boolean)));
        await db.recordVoterSearch(user.mobile, keys);
        user = await db.findVoter(user.mobile) || user;
      } else if (!isAdmin && user) {
        // paid search bhi history + daily counter me jaye (unlock abhi nahi hota)
        await db.recordVoterSearch(user.mobile, []);
      }
    }
  }
  res.send(views.vsSearchPage({
    q, results, matchType, searched,
    source: voters.source,
    stats: listStats(voters.list),
    user: isAdmin ? null : user,
    isAdmin, unlockedNow,
    plan: plan ? { isAgent: plan.isAgent, price: plan.price, freePerDay: plan.freePerDay, todayCount: plan.todayCount, freeLeftToday: plan.freeLeftToday } : null,
  }));
}));

app.post('/vidhan-sabha/unlock', wrap(async (req, res) => {
  const vs = getVoterSession(req);
  const house = (req.body.house || '').toString().trim();
  if (!vs) return res.redirect(voterLoginRedirect('/vidhan-sabha?house=' + encodeURIComponent(house)));
  const plan = await db.voterPlan(vs.user);
  const { exact, variants } = houseMatches(voters.list, houseKey(house));
  const keys = Array.from(new Set(exact.concat(variants).map((r) => String(r.hk || '')).filter(Boolean)));
  if (!keys.length) return res.redirect('/vidhan-sabha?house=' + encodeURIComponent(house));
  try {
    await db.unlockHouseEpic(vs.user, keys, plan.price);
    return res.redirect('/vidhan-sabha?house=' + encodeURIComponent(house) + '&unlocked=1');
  } catch (e) {
    if (e && e.code === 'INSUFFICIENT_BALANCE') return res.redirect('/wallet?need=' + plan.price);
    return res.redirect('/wallet?err=' + encodeURIComponent((e && e.message) || 'अनलॉक नहीं हुआ।'));
  }
}));

app.get('/vidhan-sabha/download', wrap(async (req, res) => {
  const house = (req.query.house || '').toString().trim();
  const { isAdmin, user } = await voterCtx(req);
  let rows;
  let fname;
  let showEpic = isAdmin; // poori soochi / bina login — EPIC band (pricing safe)
  if (house) {
    rows = voterRows(voters.list, house);
    fname = 'vidhan-sabha-makan-' + (houseKey(house) || 'x') + '.csv';
    if (!isAdmin && user) {
      const keys = Array.from(new Set(rows.map((r) => String(r.hk || '')).filter(Boolean)));
      showEpic = !user.freeUsed || keys.every((k) => (user.unlocked || []).includes(k));
    }
  } else {
    rows = voters.list.slice();
    fname = 'baghra-vidhan-sabha-makan-wise.csv';
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="' + fname + '"');
  res.send(csvOf(rows, { showEpic }));
}));

// purana link — VS download par le jao (EPIC wahan bhi same rules)
app.get('/voter-list/download', (req, res) => {
  res.redirect(301, '/vidhan-sabha/download' + (req.query.house ? '?house=' + encodeURIComponent(req.query.house) : ''));
});

// ---------- ग्राम पंचायत बघरा search — 100% निःशुल्क (no login, EPIC khula) ----------
app.get('/gram-panchayat', (req, res) => {
  const gpReady = Boolean(votersGP && votersGP.list && votersGP.list.length);
  const q = { house: (req.query.house || '').toString().trim() };
  const searched = Boolean(q.house);
  let results = null;
  let matchType = '';
  if (searched && gpReady) {
    const { exact, variants } = houseMatches(votersGP.list, houseKey(q.house));
    if (exact.length || variants.length) {
      results = voterRows(votersGP.list, q.house);
      matchType = exact.length ? (variants.length ? 'variants' : 'exact') : 'variants';
    }
  }
  res.send(views.gpSearchPage({
    q, results, matchType, searched,
    source: gpReady ? votersGP.source : '',
    stats: gpReady ? listStats(votersGP.list) : {},
    gpReady,
  }));
});

app.get('/gram-panchayat/download', (req, res) => {
  const gpReady = Boolean(votersGP && votersGP.list && votersGP.list.length);
  const house = (req.query.house || '').toString().trim();
  let rows;
  let fname;
  if (house && gpReady) {
    rows = voterRows(votersGP.list, house);
    fname = 'gram-panchayat-makan-' + (houseKey(house) || 'x') + '.csv';
  } else {
    rows = gpReady ? votersGP.list.slice() : [];
    fname = 'baghra-gram-panchayat-makan-wise.csv';
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="' + fname + '"');
  res.send(csvOf(rows, { showEpic: true })); // GP list hamesha free — EPIC samet
});

// app install page (PWA)
app.get('/app', (req, res) => res.send(views.appInstallPage()));

// status: रसीद नंबर YA मोबाइल नंबर se
app.get('/status', wrap(async (req, res) => {
  const q = (req.query.receipt || '').toString().trim();
  let result = null;
  let list = null;
  if (q) {
    if (/^\d{10}$/.test(q)) {
      list = await db.getByMobile(q);
    } else {
      result = await db.getSubmission(q);
    }
  }
  res.send(views.statusPage(result, q, list));
}));

app.get('/receipt/:receipt', wrap(async (req, res) => {
  const sub = await db.getSubmission(req.params.receipt);
  if (!sub) return res.status(404).send(views.errorPage('इस रसीद नंबर का आवेदन नहीं मिला।', '/status'));
  res.send(views.receiptPage(sub));
}));

// downloadable govt forms (public)
// PDF bundle me embed hai (src/pdf-b64.js) — Vercel par bhi bina file system ke chalega
const SELF_DECL_PDF = Buffer.from(require('./pdf-b64'), 'base64');
app.get('/forms/selfdeclaration-hindi.pdf', (req, res) => {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="swayam-ghoshna-patra.pdf"');
  res.send(SELF_DECL_PDF);
});

app.get('/healthz', (req, res) => res.json({ ok: true, storage: storage.isBlob() ? 'blob' : 'fs' }));

// ---------- UPI QR generator (PNG) ----------
// /qr.png?amt=50&tn=Wallet%20Recharge — UPI ID hamesha settings se (koi arbitrary ID encode nahi hogi).
// Wallet page + service detail page dono yahi use karte hain — bina internet QR API ke bhi chalega.
app.get('/qr.png', wrap(async (req, res) => {
  const settings = await db.getSettings();
  const amt = Math.min(100000, Math.max(1, Math.round(Number(req.query.amt) || 0))) || 10;
  const tn = String(req.query.tn || '').replace(/["'&<>]/g, '').slice(0, 60) || 'Payment';
  const uri = `upi://pay?pa=${encodeURIComponent(settings.upiId)}&pn=${encodeURIComponent(config.BRAND.en.toUpperCase())}&am=${amt}&cu=INR&tn=${encodeURIComponent(tn)}`;
  const png = await QRCode.toBuffer(uri, { width: 360, margin: 2, errorCorrectionLevel: 'M' });
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(png);
}));

// ---------- apply (multipart) ----------
const fieldDefs = [...commonFields, ...addressFields];

app.post('/api/apply/:slug', (req, res, next) => {
  const svc = services.find((s) => s.slug === req.params.slug);
  const back = svc ? '/seva/' + svc.slug : '/';
  upload.fields(docFields)(req, res, (err) => {
    if (err) return handleMulterErr(err, res, back);
    Promise.resolve(applyHandler(req, res, svc)).catch(next);
  });
});

async function applyHandler(req, res, svc) {
  if (!svc) return res.status(404).send(views.errorPage('यह सेवा नहीं मिली।', '/sevayen'));
  const session = await getSession(req);

  const fields = {};
  fieldDefs.forEach((f) => (fields[f.name] = (req.body[f.name] || '').toString().trim()));
  (svc.extraFields || []).forEach((f) => (fields[f.name] = (req.body[f.name] || '').toString().trim()));
  // आय/जाति/मूल निवास: वयस्क vs नाबालिग (पिता आवेदक)
  if (svc.applicantType) {
    fields.applicant_type = (req.body.applicant_type || 'adult') === 'minor' ? 'नाबालिग (पिता आवेदक)' : 'वयस्क (स्वयं)';
  }
  // आय/जाति/मूल निवास: ग्रामीण vs शहरी (दस्तावेज़ इसी हिसाब से)
  if (svc.areaType) {
    fields.area = (req.body.area || 'rural') === 'urban' ? 'शहरी (नगर/कस्बा)' : 'ग्रामीण (गाँव)';
  }

  // validation
  const problems = [];
  if (!fields.name) problems.push('नाम ज़रूरी है');
  if (!/^\d{10}$/.test(fields.mobile)) problems.push('मोबाइल नंबर 10 अंक का होना चाहिए');
  if (!/^\d{12}$/.test(fields.aadhaar)) problems.push('आधार नंबर 12 अंक का होना चाहिए');
  if (!svc.noAddress && !/^\d{6}$/.test(fields.pincode)) problems.push('पिन कोड 6 अंक का होना चाहिए');
  (svc.extraFields || []).forEach((f) => {
    if (f.required && !fields[f.name]) problems.push(f.label + (f.type === 'confirm' ? ' — यह चुकना ज़रूरी है' : ' ज़रूरी है'));
    if (f.pattern && fields[f.name] && !(new RegExp(f.pattern)).test(fields[f.name])) {
      problems.push(f.label + ' — सही फॉर्मेट में लिखें (' + (f.len ? f.len + ' अंक' : 'सही नंबर') + ')');
    }
  });

  // DASTAVEZ AB OPTIONAL HAIN — bina document upload ke bhi form submit hoga.
  // (admin ki demand: log upload nahi kar pate the, form hi jama nahi hota tha —
  //  ab form to jama hoga, dastavez baad me WhatsApp par mang lenge)

  // PAYMENT SCREENSHOT BHI OPTIONAL — bina pay-shot bhi submit hoga.
  // pay-shot aaya -> नकद (online-upi); nahi aaya -> उधार (फीस बाद में — admin
  // panel me नकद/उधार mark kar sakta hai). Koi validation rok nahi sakta.
  const payFiles = (req.files && req.files.docPay) || [];
  const isAgent = Boolean(session);
  // सर्वर-side कुल आकार guard (browser compression na chale to bhi saaf error mile)
  const totalBytes = Object.values(req.files || {}).reduce((n, arr) => n + arr.reduce((m, f) => m + f.size, 0), 0);
  if (totalBytes > 4.3 * 1024 * 1024) {
    return res.status(400).send(views.errorPage(
      'सभी फाइलों का कुल आकार ' + Math.round(totalBytes / 1048576) + ' MB — 4 MB से ज़्यादा है। फोटो छोटी करके भेजें, या बाकी दस्तावेज़ WhatsApp (7835908508) पर भेज दें — हम फॉर्म भर देंगे।',
      '/seva/' + svc.slug
    ));
  }
  if (problems.length) {
    return res.status(400).send(views.errorPage('कृपया ये सुधार करें: ' + problems.join('; '), '/seva/' + svc.slug));
  }

  // agent login ho kar bhej raha hai -> pehle super admin ki approval lagegi
  const agent = session && session.role === 'agent' ? { phone: session.user, name: session.name } : null;

  const docs = await collectDocs(req);
  // फीस: online (स्क्रीनशॉट सहित) = नकद | एजेंट/दुकान = उधार (बाद में बदल सकते हैं)
  const payStatus = !isAgent && payFiles.length ? 'nakad' : 'udhar';

  const sub = await db.createSubmission({
    serviceSlug: svc.slug,
    serviceName: svc.name,
    fields,
    docs,
    agent,
    payStatus,
  });
  res.redirect(303, '/receipt/' + encodeURIComponent(sub.receipt));
}

// ---------- uploads (logged-in: admin ya agent) ----------
app.get('/uploads/:name', requireLogin, wrap(async (req, res) => {
  const name = path.basename(req.params.name);
  const ext = name.toLowerCase().split('.').pop();
  const type = ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  res.setHeader('Content-Disposition', 'inline; filename="' + name.replace(/["\\]/g, '') + '"');
  try {
    const buf = await storage.getFile(name);
    if (!buf) return res.status(404).send('File not found');
    res.setHeader('Content-Type', type);
    res.send(buf);
  } catch (e) {
    res.status(404).send('File not found');
  }
}));

// ---------- SUPER ADMIN panel ----------
app.get('/admin', requireAdmin, wrap(async (req, res) => {
  const st = await db.stats();
  const filters = {
    service: (req.query.service || '').toString(),
    status: (req.query.status || '').toString(),
    pay: (req.query.pay || '').toString(),
    q: (req.query.q || '').toString().trim(),
  };
  const subs = await db.listSubmissions(filters);
  res.send(adminViews.adminDashboard({ st, subs, filters }));
}));

app.post('/admin/approve/:id', requireAdmin, wrap(async (req, res) => {
  const session = await getSession(req);
  await db.approveSubmission(req.params.id, session ? session.user : 'admin');
  res.redirect('/admin');
}));

app.post('/admin/reject/:id', requireAdmin, wrap(async (req, res) => {
  await db.rejectSubmission(req.params.id, (req.body.reason || '').toString());
  res.redirect('/admin');
}));

app.post('/admin/status/:id', requireAdmin, wrap(async (req, res) => {
  const st = (req.body.status || '').toString();
  if (['pending', 'processing', 'completed', 'rejected', 'cancelled'].includes(st)) {
    await db.updateStatus(req.params.id, st);
  }
  if (req.body.back === 'detail') return res.redirect('/admin/detail/' + req.params.id);
  res.redirect('/admin');
}));

// फीस नकद/उधार mark (super admin)
app.post('/admin/pay/:id', requireAdmin, wrap(async (req, res) => {
  const sub = await db.getById(req.params.id);
  if (sub) {
    await db.updatePayment(sub.id, {
      payStatus: (req.body.payStatus || '').toString(),
      payAmount: (req.body.payAmount || '').toString(),
    });
  }
  if (req.body.back === 'detail') return res.redirect('/admin/detail/' + req.params.id);
  res.redirect('/admin');
}));

app.post('/admin/delete/:id', requireAdmin, wrap(async (req, res) => {
  await db.deleteSubmission(req.params.id);
  res.redirect('/admin');
}));

app.get('/admin/detail/:id', requireAdmin, wrap(async (req, res) => {
  const sub = await db.getById(req.params.id);
  if (!sub) return res.status(404).send(views.errorPage('आवेदन नहीं मिला।', '/admin'));
  res.send(adminViews.adminDetailPage(sub));
}));

// ---------- सेटिंग्स: hero बैनर + UPI ----------
// form urlencoded YA multipart dono accept karo (multer fields parse karta hai,
// slide photos bhi isi form se aate hain)
const slideImgFields = Array.from({ length: 6 }, (_, i) => ({ name: 'slideImg' + i, maxCount: 1 }));
const uploadSlide = multer({
  storage: multer.memoryStorage(), // dono modes me buffer — filename hum khud 'slide-...' rakhte hain
  limits: { fileSize: 3 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    if (/^\.(jpe?g|png|webp)$/i.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error('स्लाइड के लिए सिर्फ फोटो (JPG/PNG/WebP) चलेगी।'));
  },
});
app.get('/admin/settings', requireAdmin, wrap(async (req, res) => {
  res.send(adminViews.settingsPage(await db.getSettings()));
}));

app.post('/admin/settings', requireAdmin, uploadSlide.fields(slideImgFields), wrap(async (req, res) => {
  const heroSlides = [];
  for (let i = 0; i < 6; i++) {
    const title = (req.body['slideTitle' + i] || '').toString().trim();
    if (!title) continue;
    // purani photo rakhо, nayi upload hui to usse badlo
    let img = (req.body['slideImgKeep' + i] || '').toString().trim();
    const up = (req.files && req.files['slideImg' + i] && req.files['slideImg' + i][0]) || null;
    if (up) {
      const ext = (path.extname(up.originalname).toLowerCase().match(/^\.(jpe?g|png|webp)$/i) || ['.jpg'])[0];
      const fname = 'slide-' + i + '-' + Date.now() + ext;
      await storage.putFile(fname, up.buffer, up.mimetype); // local: disk, Vercel: blob
      img = 'uploads/' + fname;
    }
    heroSlides.push({
      badge: (req.body['slideBadge' + i] || '').toString().trim().slice(0, 60),
      title: title.slice(0, 90),
      sub: (req.body['slideSub' + i] || '').toString().trim().slice(0, 200),
      cta: (req.body['slideCta' + i] || '').toString().trim() || '/sevayen',
      ctaLabel: (req.body['slideLabel' + i] || '').toString().trim() || 'अभी आवेदन करें',
      img,
    });
  }
  await db.saveSettings({
    upiId: (req.body.upiId || '').toString().trim() || config.DEFAULT_UPI,
    heroSlides,
  });
  res.redirect('/admin/settings');
}));

// ---------- hero banner photo (admin upload) ----------
const uploadBanner = multer({
  storage: multerStorage,
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (/^\.(jpe?g|png|webp)$/i.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error('बैनर के लिए सिर्फ फोटो (JPG/PNG/WebP) चलेगी।'));
  },
});

app.post('/admin/banner', requireAdmin, (req, res, next) => {
  uploadBanner.single('banner')(req, res, (err) => {
    if (err) return handleMulterErr(err, res, '/admin/settings');
    Promise.resolve((async () => {
      if (!req.file) return res.redirect('/admin/settings');
      const ext = (path.extname(req.file.originalname).toLowerCase().match(/^\.(jpe?g|png|webp)$/i) || ['.jpg'])[0];
      // Vercel: memory buffer ko blob par bhejo; local: disk storage khud save kar chuka (uska naam use karo)
      const name = IS_VERCEL ? 'banner-' + Date.now() + ext : req.file.filename;
      if (IS_VERCEL) await storage.putFile(name, req.file.buffer, req.file.mimetype);
      await db.saveSettings({ heroBanner: 'uploads/' + name });
      res.redirect('/admin/settings');
    })()).catch(next);
  });
});

app.post('/admin/banner/remove', requireAdmin, wrap(async (req, res) => {
  await db.saveSettings({ heroBanner: '' });
  res.redirect('/admin/settings');
}));

// public slide photos (hero slides ki admin-uploaded ya seed photos)
app.get('/slide-img/:name', wrap(async (req, res) => {
  const f = path.basename(String(req.params.name || ''));
  if (!f || !/^slide-/i.test(f)) return res.status(404).send('no image');
  const ext = f.toLowerCase().split('.').pop();
  const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  try {
    const buf = await storage.getFile(f);
    if (!buf) return res.status(404).send('no image');
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'no-cache');
    res.send(buf);
  } catch (e) {
    res.status(404).send('no image');
  }
}));

// public hero banner (sirf current banner file — customer docs /uploads me hi login-protected hain)
app.get('/hero-banner', wrap(async (req, res) => {
  const st = await db.getSettings();
  const f = st.heroBanner ? path.basename(String(st.heroBanner)) : '';
  if (!f) return res.status(404).send('no banner');
  const ext = f.toLowerCase().split('.').pop();
  const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const buf = await storage.getFile(f);
  if (!buf) return res.status(404).send('no banner');
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'no-cache');
  res.send(buf);
}));

app.get('/admin/export.csv', requireAdmin, wrap(async (req, res) => {
  const subs = await db.listSubmissions({ limit: 5000 });
  const allFieldNames = [];
  const addF = (n) => { if (!allFieldNames.includes(n)) allFieldNames.push(n); };
  [...commonFields, ...addressFields].forEach((f) => addF(f.name));
  services.forEach((s) => (s.extraFields || []).forEach((f) => addF(f.name)));
  if (!allFieldNames.includes('applicant_type')) allFieldNames.push('applicant_type');
  if (!allFieldNames.includes('area')) allFieldNames.push('area');

  const header = ['Receipt No', 'Date', 'Service', 'Status', 'Source', 'Agent', 'Fees', 'फीस स्थिति', 'फीस राशि (₹)', 'कमीशन (₹)']
    .concat(allFieldNames.map(fieldLabelSafe)).concat(['Documents']);
  const rows = subs.map((s) => {
    const svc = services.find((x) => x.slug === s.serviceSlug);
    const src = s.agent ? 'एजेंट' : (s.payMethod === 'online-upi' ? 'Online (UPI)' : 'Customer/स्वयं');
    return [
      s.receipt,
      new Date(s.createdAt).toLocaleString('hi-IN'),
      s.serviceName,
      s.status,
      src,
      s.agent ? s.agent.phone : '',
      svc ? svc.fee : '',
      s.payStatus === 'nakad' ? 'नकद' : 'उधार',
      s.payAmount || '',
      s.agent ? (Number(s.commission) || 0) : '',
    ].concat(allFieldNames.map((n) => s.fields[n] || '')).concat([(s.docs || []).map((d) => d.label).join(' | ')]);
  });
  const esc2 = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const csv = '\ufeff' + [header, ...rows].map((r) => r.map(esc2).join(',')).join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="harshish-jan-seva-applications.csv"');
  res.send(csv);
}));

function fieldLabelSafe(k) {
  const all = [...commonFields, ...addressFields].find((f) => f.name === k);
  if (all) return all.label;
  if (k === 'applicant_type') return 'आवेदन प्रकार (वयस्क/नाबालिग)';
  if (k === 'area') return 'क्षेत्र (ग्रामीण/शहरी)';
  for (const s of services) {
    const f = (s.extraFields || []).find((x) => x.name === k);
    if (f) return f.label;
  }
  return k;
}

// ---------- एजेंट प्रबंधन (admin se agents banana/hatana) ----------
app.get('/admin/agents', requireAdmin, wrap(async (req, res) => {
  const agents = await db.listAgents();
  const counts = await db.agentCounts();
  res.send(adminViews.agentsPage({ agents, counts, msg: (req.query.msg || '').toString() }));
}));

app.post('/admin/agents/add', requireAdmin, wrap(async (req, res) => {
  let msg = 'एजेंट बन गया ✅ — अब यही username + password एजेंट को दे दें। एजेंट /login से भरेगा और हर फॉर्म उसी Agent ID पर रिकॉर्ड होगा (कमीशन ₹' + ((Number(req.body.rate) || config.DEFAULT_COMMISSION || 20)) + '/फॉर्म)।';
  try {
    await db.addAgent({
      username: (req.body.username || '').toString(),
      password: (req.body.password || '').toString(),
      name: (req.body.name || '').toString(),
      rate: (req.body.rate || '').toString(),
    });
  } catch (e) {
    msg = '❌ ' + ((e && e.message) || 'एजेंट नहीं बन सका।');
  }
  res.redirect('/admin/agents?msg=' + encodeURIComponent(msg));
}));

app.post('/admin/agents/update', requireAdmin, wrap(async (req, res) => {
  let msg = 'एजेंट की जानकारी सेव हो गई ✅';
  try {
    const patch = {
      name: (req.body.name || '').toString(),
      password: (req.body.password || '').toString(),
      rate: (req.body.rate || '').toString(),
    };
    // sirf tab active badlo jab request me active field aaya ho (row-save me na badle)
    if (req.body.active !== undefined && req.body.active !== '') patch.active = String(req.body.active) === '1';
    await db.updateAgent((req.body.username || '').toString(), patch);
  } catch (e) {
    msg = '❌ ' + ((e && e.message) || 'बदलाव नहीं हुआ।');
  }
  res.redirect('/admin/agents?msg=' + encodeURIComponent(msg));
}));

app.post('/admin/agents/delete', requireAdmin, wrap(async (req, res) => {
  let msg = 'एजेंट हटा दिया गया — उसके पुराने आवेदन सुरक्षित रहेंगे।';
  try {
    await db.deleteAgent((req.body.username || '').toString());
  } catch (e) {
    msg = '❌ ' + ((e && e.message) || 'नहीं हट सका।');
  }
  res.redirect('/admin/agents?msg=' + encodeURIComponent(msg));
}));

// ---------- ADMIN: वॉलेट (voter EPIC recharge approvals) ----------
app.get('/admin/wallet', requireAdmin, wrap(async (req, res) => {
  const [txns, users, agents] = await Promise.all([
    db.listWalletTxns({ limit: 120 }),
    db.listVoterUsers(400),
    db.listAgents(),
  ]);
  res.send(adminViews.walletAdminPage({
    txns, users,
    agentMobiles: agents.filter((a) => a.active).map((a) => a.username),
    epicPrice: config.VOTER_SEARCH.EPIC_PRICE,
    agentPrice: (config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.EPIC_PRICE) || 5,
    agentFreePerDay: (config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.FREE_PER_DAY) || 5,
    msg: (req.query.msg || '').toString(),
    err: (req.query.err || '').toString(),
  }));
}));

app.post('/admin/wallet/decide/:txnId', requireAdmin, wrap(async (req, res) => {
  try {
    const t = await db.decideTopup(req.params.txnId, req.body.approve === '1');
    const msg = req.body.approve === '1'
      ? '✅ ₹' + t.amount + ' — ' + t.mobile + ' के वॉलेट में जुड़ गया।'
      : '❌ रिक्वेस्ट रद्द कर दी।';
    res.redirect('/admin/wallet?msg=' + encodeURIComponent(msg));
  } catch (e) {
    res.redirect('/admin/wallet?err=' + encodeURIComponent((e && e.message) || 'नहीं हुआ।'));
  }
}));

app.post('/admin/wallet/adjust', requireAdmin, wrap(async (req, res) => {
  try {
    await db.adminAdjustWallet(
      (req.body.mobile || '').toString(),
      (req.body.amount || '').toString(),
      (req.body.note || '').toString().slice(0, 80)
    );
    res.redirect('/admin/wallet?msg=' + encodeURIComponent('वॉलेट अपडेट हो गया।'));
  } catch (e) {
    res.redirect('/admin/wallet?err=' + encodeURIComponent((e && e.message) || 'नहीं हुआ।'));
  }
}));


// ---------- AGENT panel (sirf apna kaam) ----------
app.get('/agent', requireAgent, wrap(async (req, res) => {
  const session = await getSession(req);
  const st = await db.stats(session.user);
  const ag = await db.findAgent(session.user);
  const earn = await db.agentEarnings(session.user);
  const filters = {
    service: (req.query.service || '').toString(),
    status: (req.query.status || '').toString(),
    pay: (req.query.pay || '').toString(),
    q: (req.query.q || '').toString().trim(),
  };
  const subs = await db.listSubmissions({ ...filters, agent: session.user });
  res.send(adminViews.agentDashboard({
    st, subs, filters,
    agentName: session.name,
    agentPhone: session.user,
    agentRate: (ag && ag.rate != null) ? ag.rate : config.DEFAULT_COMMISSION,
    agentEarned: earn.commission,
  }));
}));

// फीस नकद/उधार mark (agent — sirf apna aavedan)
app.post('/agent/pay/:id', requireAgent, wrap(async (req, res) => {
  const session = await getSession(req);
  const sub = await db.getById(req.params.id);
  if (!sub || !sub.agent || sub.agent.phone !== (session && session.user)) {
    return res.status(403).send(views.errorPage('यह आवेदन आपका नहीं है।', '/agent'));
  }
  await db.updatePayment(sub.id, {
    payStatus: (req.body.payStatus || '').toString(),
    payAmount: (req.body.payAmount || '').toString(),
  });
  if (req.body.back === 'detail') return res.redirect('/agent/detail/' + req.params.id);
  res.redirect('/agent');
}));

app.get('/agent/detail/:id', requireAgent, wrap(async (req, res) => {
  const session = await getSession(req);
  const sub = await db.getById(req.params.id);
  if (!sub) return res.status(404).send(views.errorPage('आवेदन नहीं मिला।', '/agent'));
  if (!sub.agent || sub.agent.phone !== session.user) {
    return res.status(403).send(views.errorPage('यह आवेदन आपका नहीं है — सिर्फ अपने जमा किए आवेदन देख सकते हैं।', '/agent'));
  }
  res.send(adminViews.agentDetailPage(sub));
}));

// ---------- errors ----------
app.use((req, res) => res.status(404).send(views.errorPage('यह पेज नहीं मिला।', '/')));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send(views.errorPage('सर्वर में तकनीकी समस्या आई। कृपया दोबारा कोशिश करें या WhatsApp करें।', '/'));
});

// ---------- boot ----------
if (!IS_VERCEL && require.main === module) {
  fs.mkdirSync(config.DATA_DIR, { recursive: true });
  fs.mkdirSync(config.UPLOAD_DIR, { recursive: true });
  app.listen(config.PORT, '0.0.0.0', () => {
    console.log('Harshish Jan Seva running on port ' + config.PORT + ' (storage: ' + (storage.isBlob() ? 'blob' : 'local-fs') + ')');
  });
}

// Vercel serverless ke liye export
module.exports = app;
