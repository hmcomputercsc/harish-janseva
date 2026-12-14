// ============================================================
//  Simple JSON database (koi native dependency nahi)
// ============================================================
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function load() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    return { submissions: [], counter: 0 };
  }
}

function save(db) {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function newReceiptNo(db) {
  db.counter = (db.counter || 0) + 1;
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `HJS-${yy}${mm}-${String(db.counter).padStart(4, '0')}`;
}

function createSubmission({ serviceSlug, serviceName, fields, docs, agent }) {
  const db = load();
  const receipt = newReceiptNo(db);
  const sub = {
    id: 's' + Date.now() + Math.floor(Math.random() * 1000),
    receipt,
    serviceSlug,
    serviceName,
    fields: fields || {},
    docs: docs || [],
    // agent ne submit kiya -> pehle super admin ki approval chahiye
    agent: agent ? { phone: agent.phone, name: agent.name || '' } : null,
    status: agent ? 'approval_pending' : 'pending',
    // fees jama/baki tracking (agent/admin mark karega)
    payStatus: 'pending',   // 'pending' = जमा बाकी | 'paid' = जमा हो गई
    payAmount: '',          // जमा की गई राशि (₹) — optional
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.submissions.push(sub);
  save(db);
  return sub;
}

function getSubmission(receipt) {
  const db = load();
  return db.submissions.find((s) => s.receipt.toLowerCase() === String(receipt).toLowerCase()) || null;
}

function getById(id) {
  const db = load();
  return db.submissions.find((s) => s.id === id) || null;
}

function listSubmissions({ service, status, q, agent, pay, limit = 200 } = {}) {
  const db = load();
  let list = db.submissions.slice().reverse(); // newest first
  if (service) list = list.filter((s) => s.serviceSlug === service);
  if (status) list = list.filter((s) => s.status === status);
  if (agent) list = list.filter((s) => s.agent && s.agent.phone === agent);
  if (pay === 'paid') list = list.filter((s) => s.payStatus === 'paid');
  if (pay === 'pending') list = list.filter((s) => s.payStatus !== 'paid');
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
  const db = load();
  const sub = db.submissions.find((s) => s.id === id);
  if (!sub) return null;
  sub.status = status;
  sub.updatedAt = new Date().toISOString();
  save(db);
  return sub;
}

// fees jama/baki update (agent ya admin)
function updatePayment(id, { payStatus, payAmount } = {}) {
  const db = load();
  const sub = db.submissions.find((s) => s.id === id);
  if (!sub) return null;
  if (payStatus === 'paid' || payStatus === 'pending') sub.payStatus = payStatus;
  sub.payAmount = (payAmount || '').toString().replace(/[^\d]/g, '').slice(0, 7);
  sub.updatedAt = new Date().toISOString();
  save(db);
  return sub;
}

// super admin approve kare -> processing shuru ho jayegi
function approveSubmission(id, approver) {
  const db = load();
  const sub = db.submissions.find((s) => s.id === id);
  if (!sub) return null;
  sub.status = 'pending';
  sub.approvedBy = approver || 'admin';
  sub.approvedAt = new Date().toISOString();
  sub.updatedAt = new Date().toISOString();
  save(db);
  return sub;
}

// super admin reject kare -> agent ko wajah dikhegi
function rejectSubmission(id, reason) {
  const db = load();
  const sub = db.submissions.find((s) => s.id === id);
  if (!sub) return null;
  sub.status = 'rejected';
  sub.rejectedReason = (reason || '').toString().slice(0, 300);
  sub.rejectedAt = new Date().toISOString();
  sub.updatedAt = new Date().toISOString();
  save(db);
  return sub;
}

function deleteSubmission(id) {
  const db = load();
  const idx = db.submissions.findIndex((s) => s.id === id);
  if (idx === -1) return false;
  const [removed] = db.submissions.splice(idx, 1);
  (removed.docs || []).forEach((d) => {
    try { fs.unlinkSync(path.join(UPLOAD_DIR, d.filename)); } catch (e) {}
  });
  save(db);
  return true;
}

function stats(agent) {
  const db = load();
  let list = db.submissions;
  if (agent) list = list.filter((s) => s.agent && s.agent.phone === agent);
  const total = list.length;
  const bySt = (st) => list.filter((s) => s.status === st).length;
  return {
    total,
    approval_pending: bySt('approval_pending'),
    pending: bySt('pending'),
    processing: bySt('processing'),
    completed: bySt('completed'),
    rejected: bySt('rejected'),
    cancelled: bySt('cancelled'),
    pay_pending: list.filter((s) => s.payStatus !== 'paid').length,
  };
}

module.exports = {
  UPLOAD_DIR,
  createSubmission,
  getSubmission,
  getById,
  listSubmissions,
  updateStatus,
  updatePayment,
  approveSubmission,
  rejectSubmission,
  deleteSubmission,
  stats,
};
