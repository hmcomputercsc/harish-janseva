// ============================================================
//  HARSHISH JAN SEVA — Server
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
  limits: { fileSize: 5 * 1024 * 1024, files: 12 },
  fileFilter: (req, file, cb) => {
    if (/^\.(jpe?g|png|webp|pdf|heic)$/i.test(path.extname(file.originalname))) cb(null, true);
    else cb(new Error('सिर्फ फोटो (JPG/PNG) या PDF फाइल अपलोड करें।'));
  },
});
const docFields = ['doc0', 'doc1', 'doc2'].map((n) => ({ name: n, maxCount: 1 })).concat([{ name: 'docExtra', maxCount: 6 }]);

// ---------- admin session ----------
function makeToken() {
  const exp = Date.now() + 7 * 24 * 3600 * 1000;
  const data = 'admin.' + exp;
  const sig = crypto.createHmac('sha256', config.ADMIN_SECRET).update(data).digest('hex');
  return exp + '.' + sig;
}
function tokenValid(t) {
  if (!t) return false;
  const parts = String(t).split('.');
  if (parts.length !== 2) return false;
  const [exp, sig] = parts;
  if (!/^\d+$/.test(exp) || Date.now() > Number(exp)) return false;
  const expect = crypto.createHmac('sha256', config.ADMIN_SECRET).update('admin.' + exp).digest('hex');
  return sig === expect;
}
function isAdmin(req) {
  const cookie = req.headers.cookie || '';
  const m = cookie.split(/;\s*/).find((c) => c.startsWith('hjs_admin='));
  return tokenValid(m ? decodeURIComponent(m.slice(11)) : '');
}
function requireAdmin(req, res, next) {
  if (isAdmin(req)) return next();
  res.redirect('/admin');
}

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

    // collect docs
    const docs = [];
    ['doc0', 'doc1', 'doc2'].forEach((fn, i) => {
      (req.files && req.files[fn] ? req.files[fn] : []).forEach((f) => {
        docs.push({ label: svc.docUploads[i] || ('दस्तावेज़ ' + (i + 1)), filename: f.filename, original: f.originalname.slice(0, 80), size: f.size });
      });
    });
    (req.files && req.files.docExtra ? req.files.docExtra : []).forEach((f) => {
      docs.push({ label: 'अन्य दस्तावेज़', filename: f.filename, original: f.originalname.slice(0, 80), size: f.size });
    });

    const sub = db.createSubmission({
      serviceSlug: svc.slug,
      serviceName: svc.name,
      fields,
      docs,
    });
    res.redirect(303, '/receipt/' + encodeURIComponent(sub.receipt));
  });
});

// ---------- uploads (admin only) ----------
app.get('/uploads/:name', requireAdmin, (req, res) => {
  const name = path.basename(req.params.name);
  const file = path.join(db.UPLOAD_DIR, name);
  if (!fs.existsSync(file)) return res.status(404).send('File not found');
  res.sendFile(file);
});

// ---------- admin ----------
app.get('/admin', (req, res) => {
  if (!isAdmin(req)) return res.send(adminViews.adminLoginPage());
  const st = db.stats();
  const filters = {
    service: (req.query.service || '').toString(),
    status: (req.query.status || '').toString(),
    q: (req.query.q || '').toString().trim(),
  };
  const subs = db.listSubmissions(filters);
  res.send(adminViews.adminDashboard({ st, subs, filters }));
});

app.post('/admin/login', (req, res) => {
  const pass = (req.body.password || '').toString();
  if (pass === config.ADMIN_PASSWORD) {
    res.setHeader('Set-Cookie', 'hjs_admin=' + encodeURIComponent(makeToken()) + '; Path=/; HttpOnly; Max-Age=' + 7 * 24 * 3600);
    return res.redirect('/admin');
  }
  res.send(adminViews.adminLoginPage('गलत password! फिर से try करें।'));
});

app.post('/admin/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'hjs_admin=; Path=/; HttpOnly; Max-Age=0');
  res.redirect('/admin');
});

app.post('/admin/status/:id', requireAdmin, (req, res) => {
  const st = (req.body.status || '').toString();
  if (['pending', 'processing', 'completed', 'cancelled'].includes(st)) {
    db.updateStatus(req.params.id, st);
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

  const header = ['Receipt No', 'Date', 'Service', 'Status', 'Fees'].concat(allFieldNames.map(fieldLabelSafe)).concat(['Documents']);
  const rows = subs.map((s) => {
    const svc = services.find((x) => x.slug === s.serviceSlug);
    return [
      s.receipt,
      new Date(s.createdAt).toLocaleString('hi-IN'),
      s.serviceName,
      s.status,
      svc ? svc.fee : '',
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
  for (const s of services) {
    const f = s.extraFields.find((x) => x.name === k);
    if (f) return f.label;
  }
  return k;
}

// ---------- errors ----------
app.use((req, res) => res.status(404).send(views.errorPage('यह पेज नहीं मिला।', '/')));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send(views.errorPage('सर्वर में तकनीकी समस्या आई। कृपया दोबारा कोशिश करें या WhatsApp करें।', '/'));
});

app.listen(config.PORT, '0.0.0.0', () => {
  console.log('Harshish Jan Seva running on port ' + config.PORT);
});
