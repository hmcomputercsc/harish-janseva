// ============================================================
//  Simple JSON database — local fs YA Vercel Blob (storage.js)
//  - hero banner slides + UPI settings (admin se badle)
//  - फीस ट्रैकिंग: 'nakad' (नकद) / 'udhar' (उधार)
//  - मोबाइल नंबर से आवेदन खोज
// ============================================================
const fs = require('fs');
const crypto = require('crypto');
const config = require('./config');
const storage = require('./storage');

const DB_KEY = 'data/db.json';

// Default hero slides (admin ne banaya nahi to ye ghoomenge)
// img = फोटो wali slide (public/banner-assets/ me b6 banner photos hain)
const DEFAULT_SLIDES = [
  { badge: 'नई योजना — उत्तर प्रदेश', title: 'मुख्यमंत्री कमल योजना', sub: 'UP की महिलाओं को हर महीने ₹1,000 सीधे बैंक खाते में — रजिस्ट्रेशन शुरू!', cta: '/seva/kamal-yojana', ctaLabel: 'अभी आवेदन करें', img: '/banner-assets/b1.jpg' },
  { badge: 'बिना OTP', title: 'PAN कार्ड — Without OTP', sub: 'सिर्फ आधार + फोटो भेजें, बाकी फॉर्म हम भर देंगे। ePAN जल्दी घर पर।', cta: '/seva/pan-card', ctaLabel: 'PAN आवेदन करें', img: '/banner-assets/b2.jpg' },
  { badge: 'श्रमिक योजना', title: 'ई-श्रम कार्ड', sub: '₹2 लाख का बीमा और सरकारी योजनाओं का लाभ — 10 मिनट में आवेदन।', cta: '/seva/e-shram', ctaLabel: 'आवेदन करें', img: '/banner-assets/b3.jpg' },
  { badge: 'बेटी के लिए', title: 'कन्या सुमंगला योजना', sub: 'बेटी के भविष्य के लिए सरकारी सहायता राशि — आज ही आवेदन करें।', cta: '/seva/kanya-sumangala', ctaLabel: 'आवेदन करें', img: '/banner-assets/b4.jpg' },
  { badge: 'व्यापार', title: 'GST रजिस्ट्रेशन — 1 घंटे में', sub: 'व्यापार शुरू करने के लिए GST नंबर — आज ही बनवाएँ।', cta: '/seva/gst', ctaLabel: 'GST बनवाएँ', img: '/banner-assets/b5.jpg' },
  { badge: 'किसान योजना', title: 'प्रधानमंत्री किसान सम्मान निधि', sub: '₹6,000 प्रति वर्ष सीधे किसान के खाते में — नई किस्त के लिए आवेदन/ई-केवाईसी कराएँ।', cta: '/sevayen', ctaLabel: 'अभी आवेदन करें', img: '/banner-assets/b6.jpg' },
];

// purani values ('paid'/'pending') ko naye नकद/उधार me badlo
function normalizePay(s) {
  if (s && (s.payStatus === 'paid' || s.payStatus === 'nakad')) s.payStatus = 'nakad';
  else if (s) s.payStatus = 'udhar';
}

// ---------- एजेंट स्टोर ----------
// Admin panel ke "एजेंट प्रबंधन" page se banaye jaate hain.
// Pehli baar (naya db) banne par ye 2 default agents khud ban jaate hain —
// uske baad admin chahe to add/block/delete/edit kar sakta hai.
const DEFAULT_AGENTS = [
  { username: '9528183874', password: '251306', name: 'एजेंट — 9528183874' },
  { username: '6398951587', password: '251306', name: 'एजेंट — 6398951587' },
];

// (rate har agent par config.DEFAULT_COMMISSION se aata hai)

// db shape normalize + pehli baar seed (agents)
function normalize(db) {
  if (!db || !Array.isArray(db.submissions)) db = { submissions: [], counter: 0 };
  if (!db.settings || typeof db.settings !== 'object') db.settings = {};
  if (!Array.isArray(db.agents)) db.agents = [];
  // sirf pehli baar seed karo (admin ne baad me agent delete kiya to dobara na bane)
  if (!db.agentsSeeded) {
    DEFAULT_AGENTS.forEach((d) => {
      if (!db.agents.some((a) => a.username === d.username)) {
        db.agents.push({
          username: d.username,
          password: d.password,
          name: d.name,
          rate: config.DEFAULT_COMMISSION || 20,
          via: 'admin',
          active: true,
          createdAt: new Date().toISOString(),
        });
      }
    });
    db.agentsSeeded = true;
  }
  db.submissions.forEach(normalizePay);
  if (!Array.isArray(db.users)) db.users = [];
  db.users.forEach(normalizeVoterUser);
  if (!Array.isArray(db.walletTxns)) db.walletTxns = [];
  return db;
}

function parseDoc(doc) {
  let db = null;
  try { db = doc && doc.text ? JSON.parse(doc.text) : null; } catch (e) { db = null; }
  return normalize(db);
}

// ---------- READ CACHE (rate-limit/outage resilience) ----------
// Har page-load par GitHub API call mehngi hai aur GitHub kabhi-kabhi 403/429
// (secondary abuse limit) de deta hai — us waqt agent LOGIN, status, admin
// panel sab 500 de kar FAIL ho jaate the. Ab: 60s tak fresh cache, aur GitHub
// fail ho jaye to STALE copy se kaam chalta hai (site kabhi nahi rukti).
let cache = { doc: null, at: 0 };
const CACHE_FRESH_MS = 60_000;

// ek-ek write queue (same instance ki races se bachav)
let chain = Promise.resolve();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function load() {
  const now = Date.now();
  if (cache.doc && now - cache.at < CACHE_FRESH_MS) return parseDoc(cache.doc);
  try {
    const doc = await storage.readDoc(DB_KEY);
    cache.doc = doc;
    cache.at = now;
    return parseDoc(doc);
  } catch (e) {
    // GitHub down / rate-limit / timeout -> stale cache se serve karo (read-only)
    if (cache.doc) return parseDoc(cache.doc);
    throw e;
  }
}

// ATOMIC read-modify-write:
// - same instance me chain se serialize
// - GitHub mode me sha-based optimistic concurrency: dusre instance ne beech
//   me likh diya to GIT_CONFLICT aata hai -> fresh data par mutator dobara
//   chalta hai (max tries) => submissions KABHI kho nahi jaate
// - GIT_RETRY (403/429/5xx rate-limit/abuse) par bhi backoff se retry
async function atomically(mutator, tries = 0, startedAt) {
  if (startedAt === undefined) startedAt = Date.now();
  const run = async () => {
    const doc = await storage.readDoc(DB_KEY);
    const db = parseDoc(doc);
    const out = await mutator(db);
    try {
      await storage.writeDoc(DB_KEY, JSON.stringify(db), doc ? doc.sha : undefined);
      // write ho gaya -> cache turant refresh (writeDoc naya sha deta hai na hi nahi,
      // isliye cache invalidate karte hain; agli read GitHub se fresh sha legi)
      cache.doc = doc ? { text: JSON.stringify(db), sha: doc.sha } : { text: JSON.stringify(db), sha: null };
      cache.at = Date.now();
      return out;
    } catch (e) {
      const retryable = e && (e.code === 'GIT_CONFLICT' || e.code === 'GIT_RETRY');
      // TIME BUDGET: Vercel function 30s limit hai — retry 20s ke andar band,
      // warna function kill ho jata tha aur aavedan gum ho jata tha
      if (retryable && tries < 12 && Date.now() - startedAt < 20000) {
        // conflict: chhota random wait | rate-limit: lamba wait
        const base = e.code === 'GIT_RETRY' ? 1200 : 150;
        await sleep(base + Math.floor(Math.random() * (e.code === 'GIT_RETRY' ? 1800 : 250)));
        return atomically(mutator, tries + 1, startedAt);
      }
      throw e;
    }
  };
  const p = chain.then(run, run);
  chain = p.then(() => undefined, () => undefined);
  return p;
}

function newReceiptNo(db) {
  db.counter = (db.counter || 0) + 1;
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `HJS-${yy}${mm}-${String(db.counter).padStart(4, '0')}`;
}

function createSubmission({ serviceSlug, serviceName, fields, docs, agent, payStatus }) {
  return atomically((db) => {
    const receipt = newReceiptNo(db);
    const sub = {
      id: 's' + Date.now() + Math.floor(Math.random() * 1000),
      receipt,
      serviceSlug,
      serviceName,
      fields: fields || {},
      docs: docs || [],
      // agent/admin ne submit kiya -> pehle super admin ki approval chahiye
      agent: agent ? { phone: agent.phone, name: agent.name || '' } : null,
      // COMMISSION: agent ke us-vaqt ke rate ka snapshot (admin badle to purane record na badle)
      commission: (() => {
        if (!agent) return 0;
        const ag = (db.agents || []).find((x) => x.username === agent.phone);
        return ag ? (Number(ag.rate) || config.DEFAULT_COMMISSION || 20) : (config.DEFAULT_COMMISSION || 20);
      })(),
      status: agent ? 'approval_pending' : 'pending',
      // फीस: online (UPI स्क्रीनशॉट सहित) = नकद | एजेंट/दुकान = उधार (बाद में बदलें)
      payStatus: payStatus === 'nakad' ? 'nakad' : 'udhar',
      payMethod: payStatus === 'nakad' ? 'online-upi' : 'shop',
      payAmount: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.submissions.push(sub);
    return sub;
  });
}

async function getSubmission(receipt) {
  const db = await load();
  return db.submissions.find((s) => s.receipt.toLowerCase() === String(receipt).toLowerCase()) || null;
}

async function getById(id) {
  const db = await load();
  return db.submissions.find((s) => s.id === id) || null;
}

async function getByMobile(mobile) {
  const db = await load();
  return db.submissions
    .filter((s) => String((s.fields && s.fields.mobile) || '') === String(mobile))
    .reverse();
}

async function listSubmissions({ service, status, q, agent, pay, limit = 200 } = {}) {
  const db = await load();
  let list = db.submissions.slice().reverse(); // newest first
  if (service) list = list.filter((s) => s.serviceSlug === service);
  if (status) list = list.filter((s) => s.status === status);
  if (agent) list = list.filter((s) => s.agent && s.agent.phone === agent);
  if (pay === 'nakad') list = list.filter((s) => s.payStatus === 'nakad');
  if (pay === 'udhar') list = list.filter((s) => s.payStatus !== 'nakad');
  if (q) {
    const t = q.toLowerCase();
    list = list.filter(
      (s) =>
        s.receipt.toLowerCase().includes(t) ||
        (s.fields.name || '').toLowerCase().includes(t) ||
        (s.fields.mobile || '').includes(t)
    );
  }
  return list.slice(0, limit);
}

function updateStatus(id, status) {
  return atomically((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub) return null;
    sub.status = status;
    sub.updatedAt = new Date().toISOString();
    return sub;
  });
}

// फीस नकद/उधार update (agent ya admin)
function updatePayment(id, { payStatus, payAmount } = {}) {
  return atomically((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub) return null;
    if (payStatus === 'nakad' || payStatus === 'udhar') sub.payStatus = payStatus;
    sub.payAmount = (payAmount || '').toString().replace(/[^\d]/g, '').slice(0, 7);
    sub.updatedAt = new Date().toISOString();
    return sub;
  });
}

// super admin approve kare -> processing shuru
function approveSubmission(id, approver) {
  return atomically((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub) return null;
    sub.status = 'pending';
    sub.approvedBy = approver || 'admin';
    sub.approvedAt = new Date().toISOString();
    sub.updatedAt = new Date().toISOString();
    return sub;
  });
}

// super admin reject kare -> agent ko wajah dikhegi
function rejectSubmission(id, reason) {
  return atomically((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub) return null;
    sub.status = 'rejected';
    sub.rejectedReason = (reason || '').toString().slice(0, 300);
    sub.rejectedAt = new Date().toISOString();
    sub.updatedAt = new Date().toISOString();
    return sub;
  });
}

function deleteSubmission(id) {
  return atomically(async (db) => {
    const idx = db.submissions.findIndex((s) => s.id === id);
    if (idx === -1) return false;
    const [removed] = db.submissions.splice(idx, 1);
    // local mode me file bhi hatao (blob me chhote files rahne do)
    if (!storage.isBlob()) {
      (removed.docs || []).forEach((d) => {
        try { fs.unlinkSync(require('path').join(config.UPLOAD_DIR, d.filename)); } catch (e) {}
      });
    }
    return true;
  });
}

// sirf READ — write nahi karte (stats par db save hona nahi chahiye)
async function stats(agent) {
  const db = await load();
  let list = db.submissions;
  if (agent) list = list.filter((s) => s.agent && s.agent.phone === agent);
  const bySt = (st) => list.filter((s) => s.status === st).length;
  return {
    total: list.length,
    approval_pending: bySt('approval_pending'),
    pending: bySt('pending'),
    processing: bySt('processing'),
    completed: bySt('completed'),
    rejected: bySt('rejected'),
    cancelled: bySt('cancelled'),
    pay_nakad: list.filter((s) => s.payStatus === 'nakad').length,
    pay_udhar: list.filter((s) => s.payStatus !== 'nakad').length,
  };
}

// ---------- hero banner + UPI settings ----------
async function getSettings() {
  const db = await load();
  const st = db.settings || {};
  const slides = Array.isArray(st.heroSlides) ? st.heroSlides.filter((s) => s && s.title) : [];
  return {
    upiId: ((st.upiId || '').toString().trim() || config.DEFAULT_UPI),
    heroBanner: (st.heroBanner || '').toString(),
    heroSlides: slides.length ? slides : DEFAULT_SLIDES,
    defaultSlides: DEFAULT_SLIDES,
  };
}

function saveSettings(patch) {
  return atomically((db) => {
    db.settings = Object.assign({}, db.settings || {}, patch);
    return db.settings;
  });
}

// ---------- एजेंट प्रबंधन (admin ke liye) ----------
async function listAgents() {
  const db = await load();
  return db.agents.slice().sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
}

async function findAgent(username) {
  const db = await load();
  return db.agents.find((a) => a.username === String(username || '').trim()) || null;
}

// har agent ne kitne aavedan jame kiye + kitna commission kamaya (admin list me dikhane ke liye)
// returns: { [phone]: { count, commission } }
async function agentCounts() {
  const db = await load();
  const map = {};
  db.submissions.forEach((s) => {
    const p = s.agent && s.agent.phone;
    if (!p) return;
    if (!map[p]) map[p] = { count: 0, commission: 0 };
    map[p].count += 1;
    map[p].commission += Number(s.commission) || 0;
  });
  return map;
}

// ek agent ke total forms + commission (agent panel ke liye)
async function agentEarnings(phone) {
  const db = await load();
  let count = 0, commission = 0, today = 0;
  const todayStr = new Date().toDateString();
  db.submissions.forEach((s) => {
    if (!s.agent || s.agent.phone !== String(phone)) return;
    count += 1;
    commission += Number(s.commission) || 0;
    if (new Date(s.createdAt).toDateString() === todayStr) today += 1;
  });
  return { count, commission, today };
}

// via: 'admin' (panel se bana) | 'self' (website ke एजेंट बनें page se khud juda)
function addAgent({ username, password, name, via, rate }) {
  return atomically((db) => {
    const un = String(username || '').trim();
    if (!/^\d{10}$/.test(un)) throw new Error('Username 10 अंक का मोबाइल नंबर होना चाहिए।');
    if (db.agents.some((a) => a.username === un)) throw new Error('इस username (' + un + ') से एजेंट पहले से मौजूद है।');
    const pw = String(password || '').trim();
    if (pw.length < 4) throw new Error('Password कम से कम 4 अक्षर का रखें।');
    const ag = {
      username: un,
      password: pw,
      name: String(name || '').trim().slice(0, 60) || ('एजेंट — ' + un),
      rate: Math.max(0, Math.min(Number(rate) || config.DEFAULT_COMMISSION || 20, 10000)),
      via: via === 'self' ? 'self' : 'admin',
      active: true,
      createdAt: new Date().toISOString(),
    };
    db.agents.push(ag);
    return ag;
  });
}

function updateAgent(username, patch) {
  return atomically((db) => {
    const a = db.agents.find((x) => x.username === String(username || '').trim());
    if (!a) throw new Error('एजेंट नहीं मिला।');
    if (patch.name !== undefined && String(patch.name).trim()) a.name = String(patch.name).trim().slice(0, 60);
    if (patch.rate !== undefined && String(patch.rate).trim() !== '') {
      const r = Number(String(patch.rate).replace(/[^\d.]/g, ''));
      if (!isNaN(r)) a.rate = Math.max(0, Math.min(r, 10000));
    }
    if (patch.password !== undefined && String(patch.password).trim()) {
      const pw = String(patch.password).trim();
      if (pw.length < 4) throw new Error('Password कम से कम 4 अक्षर का रखें।');
      a.password = pw.slice(0, 30);
    }
    if (patch.active !== undefined) a.active = Boolean(patch.active);
    a.updatedAt = new Date().toISOString();
    return a;
  });
}

function deleteAgent(username) {
  return atomically((db) => {
    const i = db.agents.findIndex((x) => x.username === String(username || '').trim());
    if (i === -1) throw new Error('एजेंट नहीं मिला।');
    db.agents.splice(i, 1);
    return true;
  });
}

// ============================================================
//  VOTER USERS + WALLET (मतदाता सूची search ke liye simple login)
//  - Login: mobile (10 ank) + 6-ank password (kuch bhi) — naya number
//    pehli baar aaye to account apne aap ban jaata hai.
//  - Pehli 1 search FREE (EPIC samet). Uske baad naye makan number par
//    EPIC dekhne ke ₹10 — wallet se kat kar us makan hamesha unlock ho jata hai.
//  - Wallet top-up: UPI karke UTR/reference no jama karo -> admin approve
//    karega -> balance add hoga.
// ============================================================
function pwHash(mobile, password) {
  return crypto.createHash('sha256').update(String(mobile) + '::' + String(password) + '::hjs-voter-v1').digest('hex');
}

function normalizeVoterUser(u) {
  if (!u) return u;
  u.mobile = String(u.mobile || '');
  u.balance = Number(u.balance) || 0;
  if (typeof u.freeUsed !== 'boolean') u.freeUsed = false;
  if (!Array.isArray(u.unlocked)) u.unlocked = [];
  if (!Array.isArray(u.searches)) u.searches = [];
  // agent ke liye: din-wise free search counter (har din reset)
  if (!u.daily || typeof u.daily !== 'object') u.daily = { date: '', count: 0 };
  if (!u.createdAt) u.createdAt = new Date().toISOString();
  return u;
}

function cleanMobile(m) {
  const d = String(m || '').replace(/\D/g, '');
  // 91-prefixed bhi chalega
  return d.length === 12 && d.startsWith('91') ? d.slice(2) : d;
}

// Login/register ek hi kaam: naya number -> account banao; purana -> password match
function findOrCreateVoter(mobile, password) {
  const m = cleanMobile(mobile);
  if (!/^\d{10}$/.test(m)) throw new Error('मोबाइल नंबर 10 अंक का होना चाहिए।');
  const pw = String(password || '').trim();
  if (!/^\d{4,8}$/.test(pw)) throw new Error('Password 4–8 अंक का नंबर रखें (जैसे 6 अंक) — याद रखने आसान।');
  return atomically((db) => {
    let u = db.users.find((x) => x.mobile === m);
    if (!u) {
      u = normalizeVoterUser({ mobile: m, pw: pwHash(m, pw), balance: 0, freeUsed: false, unlocked: [], searches: [] });
      db.users.push(u);
      return { user: u, created: true };
    }
    if (u.pw !== pwHash(m, pw)) throw new Error('यह मोबाइल नंबर पहले से है — पुराना ही password डालें (भूल गए तो WhatsApp करें: ' + config.PHONE_DISPLAY + ')।');
    normalizeVoterUser(u);
    return { user: u, created: false };
  });
}

async function findVoter(mobile) {
  const db = await load();
  const m = cleanMobile(mobile);
  return db.users.find((x) => x.mobile === m) || null;
}

// ye mobile active AGENT ka hai? (db.agents me ho + block na ho)
async function isAgentMobile(mobile) {
  const m = cleanMobile(mobile);
  if (!m) return false;
  const db = await load();
  return db.agents.some((a) => a.username === m && a.active);
}

// voter search ka plan (rate) — agent vs normal user
// returns: { isAgent, price, freeLeftToday, freeUsedToday, todayCount, freeUsed (sirf normal user) }
async function voterPlan(mobile) {
  const m = cleanMobile(mobile);
  const db = await load();
  const agent = m && db.agents.find((a) => a.username === m && a.active);
  if (agent) {
    const u = db.users.find((x) => x.mobile === m);
    const daily = u && u.daily && u.daily.date === new Date().toDateString() ? Number(u.daily.count) || 0 : 0;
    const freePerDay = (config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.FREE_PER_DAY) || 5;
    return {
      isAgent: true,
      price: (config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.EPIC_PRICE) || 5,
      freePerDay,
      todayCount: daily,
      freeLeftToday: Math.max(0, freePerDay - daily),
    };
  }
  const u = db.users.find((x) => x.mobile === m);
  return {
    isAgent: false,
    price: (config.VOTER_SEARCH && config.VOTER_SEARCH.EPIC_PRICE) || 10,
    freePerDay: 0,
    todayCount: 0,
    freeLeftToday: 0,
    freeUsed: u ? Boolean(u.freeUsed) : false,
  };
}

// search history + free search mark (agent: din me 5 free; normal: pehli 1 free)
// houseKeys = is search me mile makan numbers — free search me ye unlock ho jayenge
function recordVoterSearch(mobile, houseKeys) {
  const m = cleanMobile(mobile);
  if (!m) return;
  return atomically((db) => {
    const u = db.users.find((x) => x.mobile === m);
    if (!u) return null;
    normalizeVoterUser(u);
    const keys = (houseKeys || []).filter(Boolean).map(String);
    const isAgent = db.agents.some((a) => a.username === m && a.active);
    const today = new Date().toDateString();
    if (!u.daily || u.daily.date !== today) u.daily = { date: today, count: 0 };
    u.daily.count = (Number(u.daily.count) || 0) + 1;
    let free = false;
    if (isAgent) {
      const freePerDay = (config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.FREE_PER_DAY) || 5;
      free = u.daily.count <= freePerDay; // is search din ki free quota me aayi?
    } else {
      free = !u.freeUsed; // pehli search free
    }
    if (free) {
      keys.forEach((k) => { if (!u.unlocked.includes(k)) u.unlocked.push(k); });
    }
    if (!isAgent) u.freeUsed = true;
    u.searches.push({ t: new Date().toISOString(), h: keys[0] || '', free: free ? 1 : 0 });
    if (u.searches.length > 50) u.searches = u.searches.slice(-50);
    return u;
  });
}

// EPIC unlock — ₹10 kaat kar in makan numbers ko hamesha unlock karo
function unlockHouseEpic(mobile, houseKeys, price) {
  const m = cleanMobile(mobile);
  const keys = (houseKeys || []).filter(Boolean).map(String);
  if (!keys.length) throw new Error('मकान नंबर नहीं मिला।');
  return atomically((db) => {
    const u = db.users.find((x) => x.mobile === m);
    if (!u) throw new Error('खाता नहीं मिला — दोबारा login करें।');
    const fresh = keys.filter((k) => !u.unlocked.includes(k));
    if (!fresh.length) return { charged: 0, already: true, user: u };
    const p = Number(price) || (config.VOTER_SEARCH && config.VOTER_SEARCH.EPIC_PRICE) || 10;
    if (Number(u.balance) < p) {
      const e = new Error('वॉलेट में पैसा कम है — पहले ₹' + p + ' जोड़ें।');
      e.code = 'INSUFFICIENT_BALANCE';
      throw e;
    }
    u.balance = Number(u.balance) - p;
    fresh.forEach((k) => { if (!u.unlocked.includes(k)) u.unlocked.push(k); });
    if (!Array.isArray(db.walletTxns)) db.walletTxns = [];
    db.walletTxns.push({
      id: 'w' + Date.now() + Math.floor(Math.random() * 1000),
      mobile: m,
      type: 'debit',
      amount: p,
      reason: 'EPIC नंबर — मकान ' + fresh.slice(0, 6).join(', ') + (fresh.length > 6 ? '…' : ''),
      status: 'done',
      createdAt: new Date().toISOString(),
    });
    return { charged: p, already: false, user: u };
  });
}

// wallet top-up request (screenshot YA UTR ke saath) — admin approve karega
// dono me se KAM-SE-KAM EK zaroori: screenshot (photo) ya UTR/reference number
function requestTopup({ mobile, amount, utr, shot }) {
  const m = cleanMobile(mobile);
  const amt = Math.round(Number(amount));
  if (!m || !/^\d{10}$/.test(m)) throw new Error('पहले login करें।');
  if (!amt || amt < (config.VOTER_SEARCH ? config.VOTER_SEARCH.MIN_TOPUP : 10)) throw new Error('कम से कम ₹' + (config.VOTER_SEARCH ? config.VOTER_SEARCH.MIN_TOPUP : 10) + ' जोड़ें।');
  if (amt > 5000) throw new Error('एक बार में ₹5,000 से ज़्यादा नहीं।');
  const ref = String(utr || '').trim();
  const pic = String(shot || '').trim();
  // UTR NAHI hai to screenshot hone hi chahiye (aur Ulta bhi — khaali request na bane)
  if (!ref && !pic) throw new Error('Payment के बाद स्क्रीनशॉट अपलोड करें या payment app का UTR/Reference नंबर डालें — दोनों में से कोई एक ज़रूरी है।');
  if (ref && !/^[A-Za-z0-9\-]{4,24}$/.test(ref)) throw new Error('UTR/Reference नंबर सिर्फ अक्षर-अंक हो सकता है (12 अंक जैसा — payment app ke history me milta hai)।');
  return atomically((db) => {
    let u = db.users.find((x) => x.mobile === m);
    if (!u) { u = normalizeVoterUser({ mobile: m, pw: '', balance: 0 }); db.users.push(u); }
    if (!Array.isArray(db.walletTxns)) db.walletTxns = [];
    // same UTR dubara na jama ho (sirf tab jab UTR diya gaya ho)
    if (ref && db.walletTxns.some((t) => t.utr && t.utr.toLowerCase() === ref.toLowerCase())) {
      throw new Error('यह UTR पहले जमा हो चुका है — दूसरा payment भेजकर उसका UTR डालें।');
    }
    const txn = {
      id: 'w' + Date.now() + Math.floor(Math.random() * 1000),
      mobile: m,
      type: 'credit',
      amount: amt,
      utr: ref,
      shot: pic,
      reason: 'वॉलेट रिचार्ज (UPI)',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    db.walletTxns.push(txn);
    return txn;
  });
}

// admin: top-up approve/reject
function decideTopup(txnId, approve) {
  return atomically((db) => {
    const t = (db.walletTxns || []).find((x) => x.id === txnId);
    if (!t) throw new Error('रिक्वेस्ट नहीं मिली।');
    if (t.status !== 'pending') throw new Error('यह रिक्वेस्ट पहले ही निपट चुकी है।');
    t.status = approve ? 'approved' : 'rejected';
    t.decidedAt = new Date().toISOString();
    if (approve) {
      const u = db.users.find((x) => x.mobile === t.mobile);
      if (!u) { db.users.push(normalizeVoterUser({ mobile: t.mobile, pw: '', balance: Number(t.amount) || 0 })); }
      else u.balance = Number(u.balance) + (Number(t.amount) || 0);
    }
    return t;
  });
}

// admin: seedha paisa add/remove (bina UTR — dukaan par cash aaye to)
function adminAdjustWallet(mobile, amount, note) {
  const m = cleanMobile(mobile);
  const amt = Math.round(Number(amount));
  if (!m || !/^\d{10}$/.test(m)) throw new Error('10 अंक का मोबाइल नंबर डालें।');
  if (!amt) throw new Error('रकम (amount) डालें — minus (-) लगाकर कटौती।');
  return atomically((db) => {
    let u = db.users.find((x) => x.mobile === m);
    if (!u) u = db.users[db.users.push(normalizeVoterUser({ mobile: m, pw: '', balance: 0 })) - 1];
    u.balance = Number(u.balance) + amt;
    if (u.balance < 0) u.balance = 0;
    if (!Array.isArray(db.walletTxns)) db.walletTxns = [];
    db.walletTxns.push({
      id: 'w' + Date.now() + Math.floor(Math.random() * 1000),
      mobile: m,
      type: amt > 0 ? 'credit' : 'debit',
      amount: Math.abs(amt),
      reason: note || (amt > 0 ? 'एडमिन द्वारा जोड़ा (नकद)' : 'एडमिन द्वारा कटौती'),
      status: 'done',
      by: 'admin',
      createdAt: new Date().toISOString(),
    });
    return u;
  });
}

async function listWalletTxns({ mobile, status, limit = 60 } = {}) {
  const db = await load();
  let list = (db.walletTxns || []).slice().reverse();
  const m = cleanMobile(mobile);
  if (m) list = list.filter((t) => t.mobile === m);
  if (status) list = list.filter((t) => t.status === status);
  return list.slice(0, limit);
}

async function listVoterUsers(limit = 200) {
  const db = await load();
  return db.users.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).slice(0, limit);
}

function voterPwOk(mobile, password) {
  // sirf check (naya account banaye bina)
  return findVoter(mobile).then((u) => Boolean(u && u.pw === pwHash(cleanMobile(mobile), String(password || '').trim())));
}

module.exports = {
  DEFAULT_SLIDES,
  createSubmission,
  getSubmission,
  getById,
  getByMobile,
  listSubmissions,
  updateStatus,
  updatePayment,
  approveSubmission,
  rejectSubmission,
  deleteSubmission,
  stats,
  getSettings,
  saveSettings,
  listAgents,
  findAgent,
  addAgent,
  updateAgent,
  deleteAgent,
  agentCounts,
  agentEarnings,
  // voter users + wallet
  findOrCreateVoter,
  findVoter,
  isAgentMobile,
  voterPlan,
  recordVoterSearch,
  unlockHouseEpic,
  requestTopup,
  decideTopup,
  adminAdjustWallet,
  listWalletTxns,
  listVoterUsers,
  voterPwOk,
  cleanMobile,
};
