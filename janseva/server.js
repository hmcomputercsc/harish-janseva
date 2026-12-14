// ============================================================
//  HARSHISH JAN SEVA — Server
//  Roles: admin (super admin — sab data, approval) | agent (sirf apna kaam)
// ============================================================
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const config = require('./config');
const { services, commonFields, addressFields } = require('./services');
const db = require('./db');
const views = require('./views');
const adminViews = require('./adminViews');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ---------- uploads ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, db.UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = (path.extname(file.originalname).toLowerCase().match(/^\.(jpe?g|png|webp|pdf|heic)$/i) || ['.jpg'])[0];
    cb(null, Date.now() + '-' + Math.random().toString(36).slice(2, 8) + ext);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 14 },
  fileFilter: (req, file, cb) => {
    if (/^\.(jpe?g|png|webp|pdf|heic)$/i.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error('सिर्फ फोटो (JPG/PNG) या PDF फाइल अपलोड करें।'));
  },
});
// har service ke docUploads ke hisaab se doc0..docN fields (max 4 abhi)
const MAX_UPLOADS = Math.max(3, ...services.map((s) => s.docUploads.length));
const docFields = Array.from({ length: MAX_UPLOADS }, (_, i) => ({ name: 'doc' + i, maxCount: 1 }))
  .concat([{ name: 'docExtra', maxCount: 8 }]);

// ---------- login session (admin + agent) ----------
const COOKIE = 'hjs_session';
const WEEK = 7 * 24 * 3600 * 1000;

function makeToken(user, role) {
  const exp = Date.now() + WEEK;
  const data = `${user}.${role}.${exp}`;
  const sig = crypto.createHmac('sha256', config.ADMIN_SECRET).update(data).digest('hex');
  return `${data}.${sig}`;
}

function getSession(req) {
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
  const u = config.USERS[user];
  if (!u || u.role !== role) return null;
  return { user, role, name: u.name };
}

function requireAdmin(req, res, next) {
  const s = getSession(req);
  if (s && s.role === 'admin') return next();
  return res.redirect('/login');
}
function requireAgent(req, res, next) {
  const s = getSession(req);
  if (s && s.role === 'agent') return next();
  if (s) return res.redirect('/admin'); // admin ko agent panel nahi
  return res.redirect('/login');
}
function requireLogin(req, res, next) {
  if (getSession(req)) return next();
  return res.redirect('/login');
}
function setSessionCookie(res, token) {
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Max-Age=${WEEK / 1000}`);
}

// ---------- login routes ----------
app.get('/login', (req, res) => {
  const s = getSession(req);
  if (s) return res.redirect(s.role === 'admin' ? '/admin' : '/agent');
  res.send(adminViews.loginPage());
});

app.post('/login', (req, res) => {
  const username = (req.body.username || '').toString().trim();
  const password = (req.body.password || '').toString();
  const u = config.USERS[username];
  if (u && u.password === password) {
    setSessionCookie(res, makeToken(username, u.role));
    return res.redirect(u.role === 'admin' ? '/admin' : '/agent');
  }
  res.send(adminViews.loginPage('गलत username या password! फिर से try करें।'));
});

app.get('/logout', (req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Max-Age=0`);
  res.redirect('/');
});

// ---------- customer pages ----------
app.get('/', (req, res) => res.send(views.homePage(services)));
app.get('/sevayen', (req, res) => res.send(views.servicesPage(services)));

app.get('/seva/:slug', (req, res) => {
  const svc = services.find((s) => s.slug === req.params.slug);
  if (!svc) return res.status(404).send(views.errorPage('यह सेवा नहीं मिली।', '/sevayen'));
  res.send(views.serviceDetailPage(svc));
});

app.get('/status', (req, res) => {
  const q = (req.query.receipt || '').toString().trim();
  const result = q ? db.getSubmission(q) : null;
  res.send(views.statusPage(result, q));
});

app.get('/receipt/:receipt', (req, res) => {
  const sub = db.getSubmission(req.params.receipt);
  if (!sub) return res.status(404).send(views.errorPage('इस रसीद नंबर का आवेदन नहीं मिला।', '/status'));
  res.send(views.receiptPage(sub));
});

// downloadable govt forms (public)
app.get('/forms/selfdeclaration-hindi.pdf', (req, res) => {
  const f = path.join(__dirname, 'forms', 'selfdeclaration-hindi.pdf');
  if (!fs.existsSync(f)) return res.status(404).send('Form not found');
  res.setHeader('Content-Type', 'application/pdf');
  res.download(f, 'swayam-ghoshna-patra.pdf');
});

app.get('/healthz', (req, res) => res.json({ ok: true }));

// ---------- apply (multipart) ----------
const fieldDefs = [...commonFields, ...addressFields];

app.post('/api/apply/:slug', (req, res) => {
  const svc = services.find((s) => s.slug === req.params.slug);
  if (!svc) return res.status(404).send(views.errorPage('यह सेवा नहीं मिली।', '/sevayen'));

  upload.fields(docFields)(req, res, (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'फाइल 5 MB से बड़ी है। फोटो छोटी करके भेजें या WhatsApp पर भेजें।' : err.message;
      return res.status(400).send(views.errorPage(msg, '/seva/' + svc.slug));
    }

    const fields = {};
    fieldDefs.forEach((f) => (fields[f.name] = (req.body[f.name] || '').toString().trim()));
    svc.extraFields.forEach((f) => (fields[f.name] = (req.body[f.name] || '').toString().trim()));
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
    if (!/^\d{6}$/.test(fields.pincode)) problems.push('पिन कोड 6 अंक का होना चाहिए');
    svc.extraFields.forEach((f) => {
      if (f.required && !fields[f.name]) problems.push(f.label + ' ज़रूरी है');
    });
    if (problems.length) {
      return res.status(400).send(views.errorPage('कृपया ये सुधार करें: ' + problems.join('; '), '/seva/' + svc.slug));
    }

    // collect docs (docUploads में plain string या {label, area} object दोनों हो सकते हैं)
    const docs = [];
    svc.docUploads.forEach((d, i) => {
      const o = typeof d === 'string' ? { label: d } : d;
      (req.files && req.files['doc' + i] ? req.files['doc' + i] : []).forEach((f) => {
        docs.push({ label: o.label, filename: f.filename, original: f.originalname.slice(0, 80), size: f.size });
      });
    });
    (req.files && req.files.docExtra ? req.files.docExtra : []).forEach((f) => {
      docs.push({ label: 'अन्य दस्तावेज़', filename: f.filename, original: f.originalname.slice(0, 80), size: f.size });
    });

    // agent login ho kar bhej raha hai -> pehle super admin ki approval lagegi
    const session = getSession(req);
    const agent = session && session.role === 'agent'
      ? { phone: session.user, name: session.name }
      : null;

    const sub = db.createSubmission({
      serviceSlug: svc.slug,
      serviceName: svc.name,
      fields,
      docs,
      agent,
    });
    res.redirect(303, '/receipt/' + encodeURIComponent(sub.receipt));
  });
});

// ---------- uploads (logged-in: admin ya agent) ----------
app.get('/uploads/:name', requireLogin, (req, res) => {
  const name = path.basename(req.params.name);
  const file = path.join(db.UPLOAD_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).send('File not found');
  res.sendFile(file);
});

// ---------- SUPER ADMIN panel ----------
app.get('/admin', requireAdmin, (req, res) => {
  const st = db.stats();
  const filters = {
    service: (req.query.service || '').toString(),
    status: (req.query.status || '').toString(),
    pay: (req.query.pay || '').toString(),
    q: (req.query.q || '').toString().trim(),
  };
  const subs = db.listSubmissions(filters);
  res.send(adminViews.adminDashboard({ st, subs, filters }));
});

app.post('/admin/approve/:id', requireAdmin, (req, res) => {
  const session = getSession(req);
  db.approveSubmission(req.params.id, session ? session.user : 'admin');
  res.redirect('/admin');
});

app.post('/admin/reject/:id', requireAdmin, (req, res) => {
  db.rejectSubmission(req.params.id, (req.body.reason || '').toString());
  res.redirect('/admin');
});

app.post('/admin/status/:id', requireAdmin, (req, res) => {
  const st = (req.body.status || '').toString();
  if (['pending', 'processing', 'completed', 'rejected', 'cancelled'].includes(st)) {
    db.updateStatus(req.params.id, st);
  }
  if (req.body.back === 'detail') return res.redirect('/admin/detail/' + req.params.id);
  res.redirect('/admin');
});

// fees jama/baki mark (super admin)
app.post('/admin/pay/:id', requireAdmin, (req, res) => {
  if (db.getById(req.params.id)) {
    db.updatePayment(req.params.id, {
      payStatus: (req.body.payStatus || '').toString(),
      payAmount: (req.body.payAmount || '').toString(),
    });
  }
  if (req.body.back === 'detail') return res.redirect('/admin/detail/' + req.params.id);
  res.redirect('/admin');
});

app.post('/admin/delete/:id', requireAdmin, (req, res) => {
  db.deleteSubmission(req.params.id);
  res.redirect('/admin');
});

app.get('/admin/detail/:id', requireAdmin, (req, res) => {
  const sub = db.getById(req.params.id);
  if (!sub) return res.status(404).send(views.errorPage('आवेदन नहीं मिला।', '/admin'));
  res.send(adminViews.adminDetailPage(sub));
});

app.get('/admin/export.csv', requireAdmin, (req, res) => {
  const subs = db.listSubmissions({ limit: 5000 });
  const allFieldNames = [];
  const addF = (n) => { if (!allFieldNames.includes(n)) allFieldNames.push(n); };
  [...commonFields, ...addressFields].forEach((f) => addF(f.name));
  services.forEach((s) => s.extraFields.forEach((f) => addF(f.name)));
  if (!allFieldNames.includes('applicant_type')) allFieldNames.push('applicant_type');
  if (!allFieldNames.includes('area')) allFieldNames.push('area');

  const header = ['Receipt No', 'Date', 'Service', 'Status', 'Submitted By', 'Agent', 'Fees', 'फीस स्थिति', 'फीस राशि (₹)']
    .concat(allFieldNames.map(fieldLabelSafe)).concat(['Documents']);
  const rows = subs.map((s) => {
    const svc = services.find((x) => x.slug === s.serviceSlug);
    return [
      s.receipt,
      new Date(s.createdAt).toLocaleString('hi-IN'),
      s.serviceName,
      s.status,
      s.agent ? 'एजेंट' : 'Customer/स्वयं',
      s.agent ? s.agent.phone : '',
      svc ? svc.fee : '',
      s.payStatus === 'paid' ? 'जमा' : 'बाकी',
      s.payAmount || '',
    ].concat(allFieldNames.map((n) => s.fields[n] || '')).concat([(s.docs || []).map((d) => d.label).join(' | ')]);
  });
  const esc2 = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const csv = '\ufeff' + [header, ...rows].map((r) => r.map(esc2).join(',')).join('\r\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="harshish-jan-seva-applications.csv"');
  res.send(csv);
});

function fieldLabelSafe(k) {
  const all = [...commonFields, ...addressFields].find((f) => f.name === k);
  if (all) return all.label;
  if (k === 'applicant_type') return 'आवेदन प्रकार (वयस्क/नाबालिग)';
  if (k === 'area') return 'क्षेत्र (ग्रामीण/शहरी)';
  for (const s of services) {
    const f = s.extraFields.find((x) => x.name === k);
    if (f) return f.label;
  }
  return k;
}

// ---------- AGENT panel (sirf apna kaam) ----------
app.get('/agent', requireAgent, (req, res) => {
  const session = getSession(req);
  const st = db.stats(session.user);
  const filters = {
    service: (req.query.service || '').toString(),
    status: (req.query.status || '').toString(),
    pay: (req.query.pay || '').toString(),
    q: (req.query.q || '').toString().trim(),
  };
  const subs = db.listSubmissions({ ...filters, agent: session.user });
  res.send(adminViews.agentDashboard({ st, subs, filters, agentName: session.name, agentPhone: session.user }));
});

// fees jama/baki mark (agent — sirf apna aavedan)
app.post('/agent/pay/:id', requireAgent, (req, res) => {
  const session = getSession(req);
  const sub = db.getById(req.params.id);
  if (!sub || !sub.agent || sub.agent.phone !== (session && session.user)) {
    return res.status(403).send(views.errorPage('यह आवेदन आपका नहीं है।', '/agent'));
  }
  db.updatePayment(sub.id, {
    payStatus: (req.body.payStatus || '').toString(),
    payAmount: (req.body.payAmount || '').toString(),
  });
  if (req.body.back === 'detail') return res.redirect('/agent/detail/' + req.params.id);
  res.redirect('/agent');
});

app.get('/agent/detail/:id', requireAgent, (req, res) => {
  const session = getSession(req);
  const sub = db.getById(req.params.id);
  if (!sub) return res.status(404).send(views.errorPage('आवेदन नहीं मिला।', '/agent'));
  if (!sub.agent || sub.agent.phone !== session.user) {
    return res.status(403).send(views.errorPage('यह आवेदन आपका नहीं है — सिर्फ अपने जमा किए आवेदन देख सकते हैं।', '/agent'));
  }
  res.send(adminViews.agentDetailPage(sub));
});

// ---------- errors ----------
app.use((req, res) => res.status(404).send(views.errorPage('यह पेज नहीं मिला।', '/')));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send(views.errorPage('सर्वर में तकनीकी समस्या आई। कृपया दोबारा कोशिश करें या WhatsApp करें।', '/'));
});

app.listen(config.PORT, '0.0.0.0', () => {
  console.log('Harshish Jan Seva running on port ' + config.PORT);
});
