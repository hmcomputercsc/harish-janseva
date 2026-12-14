// ============================================================
//  Admin panel pages (owner ke liye)
// ============================================================
const { esc, I, badge, STATUS } = require('./views');
const config = require('./config');
const { services } = require('./services');

const svcBySlug = {};
services.forEach((s) => (svcBySlug[s.slug] = s));

const LABELS = {};
[...require('./services').commonFields, ...require('./services').addressFields].forEach((f) => (LABELS[f.name] = f.label));
function fieldLabel(k) {
  return LABELS[k] || k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

const adminCss = `
${'' /* reuses main css from layout below */}
.admin-head{display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; flex-wrap:wrap; gap:10px;}
.admin-head h1{font-size:24px; color:var(--blue);}
.admin-head .acts{display:flex; gap:8px; flex-wrap:wrap;}
`;

function shell(title, body) {
  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | Admin — ${config.BRAND.en}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>${baseCss()}</style>
<style>${adminCss}</style>
</head>
<body style="background:var(--bg);">
${body}
</body>
</html>`;
}

// ---------- login ----------
function adminLoginPage(error) {
  const body = `
<div class="login-box">
  <h1>Admin Login</h1>
  <p>${esc(config.BRAND.hi)} — customers ke saare आवेदन yahan dikhte hain.</p>
  ${error ? `<div class="err">${esc(error)}</div>` : ''}
  <form method="POST" action="/admin/login">
    <div class="fg">
      <label>Admin Password</label>
      <input type="password" name="password" placeholder="Password daalein" required autofocus>
    </div>
    <button class="btn" type="submit" style="width:100%; margin-top:14px;">Login करें</button>
  </form>
  <p style="margin-top:14px; text-align:center;"><a href="/">← Website par wapas jayein</a></p>
</div>
<style>${baseCss()}</style>`;
  return shell('Admin Login', body);
}

// ---------- dashboard ----------
function adminDashboard({ st, subs, filters, svcCount }) {
  const rows = subs.map((s) => {
    const svc = svcBySlug[s.serviceSlug];
    return `<tr>
      <td><b>${esc(s.receipt)}</b><br><small style="color:var(--muted)">${new Date(s.createdAt).toLocaleString('hi-IN', { dateStyle: 'short', timeStyle: 'short' })}</small></td>
      <td>${esc(s.serviceName)}${svc && svc.fee ? `<br><small style="color:var(--green);font-weight:600">${esc(svc.fee)}</small>` : ''}</td>
      <td><b>${esc(s.fields.name)}</b><br><small style="color:var(--muted)">${esc(s.fields.mobile)}</small></td>
      <td><a href="https://wa.me/91${esc(s.fields.mobile)}?text=${encodeURIComponent(`नमस्ते ${s.fields.name} जी! आपका आवेदन (${s.receipt}) - ${s.serviceName} के बारे में:`)}" target="_blank" class="doc-link">${I.chat} WhatsApp</a></td>
      <td>${badge(s.status)}</td>
      <td>${(s.docs || []).length} फाइल</td>
      <td style="white-space:nowrap;">
        <a class="btn sm out" href="/admin/detail/${s.id}">देखें</a>
      </td>
    </tr>`;
  }).join('');

  const statusOptions = ['', 'pending', 'processing', 'completed', 'cancelled'].map((v) =>
    `<option value="${v}" ${filters.status === v ? 'selected' : ''}>${v ? STATUS[v].label : 'सभी Status'}</option>`).join('');
  const svcOptions = ['<option value="">सभी सेवाएँ</option>'].concat(
    services.map((s) => `<option value="${s.slug}" ${filters.service === s.slug ? 'selected' : ''}>${esc(s.name)}</option>`)
  ).join('');

  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>${esc(config.BRAND.hi)} — Admin Panel</h1>
      <small style="color:var(--muted)">Customers ke saare आवेदन yahan hain. Status change karne ke liye "देखें" par click karein.</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/" target="_blank">Website dekhein</a>
      <a class="btn sm out" href="/admin/export.csv">Excel (CSV) Download</a>
      <a class="btn sm danger" href="#" onclick="if(confirm('Logout karein?')){document.getElementById('lf').submit()}return false;">Logout</a>
      <form id="lf" method="POST" action="/admin/logout" style="display:none"></form>
    </div>
  </div>

  <div class="stat-grid">
    <div class="stat blue"><b>${st.total}</b><span>कुल आवेदन</span></div>
    <div class="stat amber"><b>${st.pending}</b><span>नए (Pending)</span></div>
    <div class="stat blue"><b>${st.processing}</b><span>प्रक्रिया में</span></div>
    <div class="stat green"><b>${st.completed}</b><span>पूर्ण हुए</span></div>
    <div class="stat red"><b>${st.cancelled}</b><span>रद्द</span></div>
  </div>

  <form method="GET" action="/admin" class="filters">
    <select name="service">${svcOptions}</select>
    <select name="status">${statusOptions}</select>
    <input type="text" name="q" placeholder="नाम / मोबाइल / रसीद नंबर खोजें" value="${esc(filters.q || '')}">
    <button class="btn sm" type="submit">खोजें</button>
    <a class="btn sm out" href="/admin">साफ़ करें</a>
  </form>

  <div class="table-scroll">
  <table class="tbl">
    <thead><tr><th>रसीद / तिथि</th><th>सेवा</th><th>आवेदक</th><th>बात करें</th><th>Status</th><th>Docs</th><th></th></tr></thead>
    <tbody>${rows || `<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--muted)">अभी कोई आवेदन नहीं आया है। Customer फॉर्म भरेगा तो यहाँ दिखेगा।</td></tr>`}</tbody>
  </table>
  </div>
</div>
${adminCss}`;
  return shell('Admin — Dashboard', body);
}

// ---------- detail ----------
function adminDetailPage(sub) {
  const svc = svcBySlug[sub.serviceSlug];
  const docs = (sub.docs || []).map((d) =>
    `<a class="doc-link" href="/uploads/${d.filename}" target="_blank">${I.doc} ${esc(d.label)} — देखें (${Math.round(d.size / 1024)} KB)</a>`
  ).join('') || '<span style="color:var(--muted); font-size:14px;">कोई दस्तावेज़ अपलोड नहीं — WhatsApp पर माँग लें</span>';

  const fields = Object.entries(sub.fields).map(([k, v]) =>
    `<div class="docline"><span>${esc(fieldLabel(k))}</span><b>${esc(v || '—')}</b></div>`).join('');

  const statusBtns = ['pending', 'processing', 'completed', 'cancelled'].map((st) =>
    `<form method="POST" action="/admin/status/${sub.id}" style="display:inline;">
       <input type="hidden" name="status" value="${st}">
       <input type="hidden" name="back" value="detail">
       <button class="btn sm ${st === 'completed' ? '' : st === 'cancelled' ? 'danger' : 'out'}" type="submit">${STATUS[st].label}</button>
     </form>`).join(' ');

  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>${esc(sub.serviceName)}</h1>
      <small style="color:var(--muted)">जमा: ${new Date(sub.createdAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })} · अंतिम बदलाव: ${new Date(sub.updatedAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/receipt/${encodeURIComponent(sub.receipt)}" target="_blank">${I.print} रसीद प्रिंट</a>
      <a class="btn sm out" href="/admin">← वापस सूची</a>
    </div>
  </div>

  <div class="stat-grid">
    <div class="stat blue"><b style="font-size:20px">${esc(sub.receipt)}</b><span>रसीद नंबर</span></div>
    <div class="stat ${sub.status === 'completed' ? 'green' : sub.status === 'cancelled' ? 'red' : 'amber'}"><b style="font-size:16px">${STATUS[sub.status] ? STATUS[sub.status].label.split('—')[0] : ''}</b><span>Status</span></div>
    ${svc ? `<div class="stat green"><b>${esc(svc.fee)}</b><span>सेवा शुल्क</span></div>` : ''}
  </div>

  <div class="cols">
    <div class="panel">
      <h2>${I.doc} दस्तावेज़ — देखने के लिए क्लिक करें</h2>
      ${docs}
      <div style="border-top:1.5px solid var(--line); margin-top:16px; padding-top:14px;">
        <h2 style="margin-bottom:10px;">Status बदलें</h2>
        ${statusBtns}
        <form method="POST" action="/admin/delete/${sub.id}" style="margin-top:16px;" onsubmit="return confirm('यह आवेदन और सभी दस्तावेज़ हमेशा के लिए हट जाएँगे। हटाएँ?');">
          <button class="btn sm danger" type="submit">आवेदन हटाएँ (Delete)</button>
        </form>
      </div>
    </div>

    <div class="panel">
      <h2>${I.rupee} आवेदन की पूरी जानकारी</h2>
      <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px dashed var(--line); font-size:14px;"><span>आवेदक का नाम</span><b>${esc(sub.fields.name)}</b></div>
      <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px dashed var(--line); font-size:14px;"><span>मोबाइल</span><b><a href="tel:91${esc(sub.fields.mobile)}">${esc(sub.fields.mobile)}</a></b></div>
      ${fields}
    </div>
  </div>
</div>
${adminCss}`;
  return shell('आवेदन ' + sub.receipt, body);
}

function baseCss() {
  return require('./views').css;
}

module.exports = { adminLoginPage, adminDashboard, adminDetailPage };
