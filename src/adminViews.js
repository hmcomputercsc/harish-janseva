// ============================================================
//  Admin + Agent panel pages
//  - Super admin: sab data, approval/reject, CSV, delete
//  - Agent: sirf apne submit kiye kaam
// ============================================================
const { esc, I, badge, STATUS, slideImgUrl } = require('./views');
const config = require('./config');
const { services } = require('./services');

const svcBySlug = {};
services.forEach((s) => (svcBySlug[s.slug] = s));

const LABELS = {};
[...require('./services').commonFields, ...require('./services').addressFields].forEach((f) => (LABELS[f.name] = f.label));
LABELS.applicant_type = 'आवेदन प्रकार';
LABELS.area = 'क्षेत्र (ग्रामीण/शहरी)';
function fieldLabel(k) {
  return LABELS[k] || k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// ---------- फीस जमा/बाकी (payment tracking) ----------
function payBadge(sub) {
  const nakad = sub.payStatus === 'nakad';
  const amt = sub.payAmount ? ' · ₹' + esc(sub.payAmount) : '';
  return nakad
    ? `<span class="pay-badge paid">नकद${amt}</span>`
    : `<span class="pay-badge due">उधार${amt}</span>`;
}

function payBox(sub, action) {
  const nakad = sub.payStatus === 'nakad';
  const shot = (sub.docs || []).find((d) => d.label && /स्क्रीनशॉट/i.test(d.label));
  return `
    <div class="pay-box ${nakad ? 'paid' : 'due'}">
      <h2 style="margin-bottom:8px;">${I.rupee} फीस — नकद / उधार</h2>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
        ${nakad ? '<span class="pay-badge paid">नकद में मिल गई</span>' : '<span class="pay-badge due">उधार पर है — बाकी</span>'}
        ${sub.payAmount ? `<b style="font-size:16px;">₹${esc(sub.payAmount)}</b>` : ''}
      </div>
      ${shot ? `<div style="margin-bottom:12px;"><a class="doc-thumb" href="/uploads/${esc(shot.filename)}" target="_blank" style="max-width:230px;"><img src="/uploads/${esc(shot.filename)}" alt="payment screenshot"><b>पेमेंट स्क्रीनशॉट</b><small>पूरा देखने के लिए टैप करें</small></a></div>` : ''}
      <form method="POST" action="${action}" style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <input type="hidden" name="back" value="detail">
        <input type="number" name="payAmount" min="0" step="1" placeholder="राशि (₹) — optional" value="${esc(sub.payAmount || '')}" style="width:170px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:14px; font-family:inherit;">
        <button class="btn sm" style="background:var(--green)" name="payStatus" value="nakad" type="submit">नकद में मिली</button>
        <button class="btn sm danger" name="payStatus" value="udhar" type="submit">उधार पर है</button>
      </form>
      <small style="color:var(--muted); display:block; margin-top:7px;">Online (UPI स्क्रीनशॉट वाले) आवेदन अपने आप "नकद" में दर्ज होते हैं। दुकान पर फीस लेने के बाद "नकद में मिली" दबाएँ — उधार रहने देना हो तो "उधार पर है"। राशि भरना optional है।</small>
    </div>`;
}

const adminCss = `
.admin-head{display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; flex-wrap:wrap; gap:10px;}
.admin-head h1{font-size:24px; color:var(--blue);}
.admin-head .acts{display:flex; gap:8px; flex-wrap:wrap;}
.approve-box{background:#f0fdf4; border:1.5px solid #bbf7d0; border-radius:14px; padding:16px; margin-top:14px;}
.approve-box h2{color:#166534 !important;}
.reject-row{display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;}
.reject-row input{flex:1; min-width:200px; padding:9px 12px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:14px; font-family:inherit;}
.agent-tag{display:inline-block; background:#eff6ff; color:var(--blue2); font-size:11.5px; font-weight:700; padding:3px 9px; border-radius:99px;}
.pay-badge{display:inline-block; font-size:12px; font-weight:700; padding:3px 10px; border-radius:99px; white-space:nowrap;}
.pay-badge.paid{background:#dcfce7; color:#166534;}
.pay-badge.due{background:#fee2e2; color:#b91c1c;}
.pay-box{border:1.5px solid var(--line); border-radius:14px; padding:14px 16px; margin-top:14px; background:#fffbeb;}
.pay-box.paid{background:#f0fdf4;}
.pay-box h2{color:#92400e !important;}
.pay-box.paid h2{color:#166534 !important;}
/* एजेंट प्रबंधन */
.ag-add{max-width:560px;}
.ag-row{background:var(--card); border:1px solid var(--line); border-radius:14px; padding:14px 16px; margin-bottom:14px;}
.ag-grid{display:grid; grid-template-columns:1.4fr 1fr 1fr; gap:12px;}
@media (max-width:720px){ .ag-grid{grid-template-columns:1fr;} }
.ag-grid label{font-size:12.5px; color:var(--muted); font-weight:600; margin-bottom:4px; display:block;}
.ag-grid input{width:100%; padding:9px 11px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:14px; font-family:inherit;}
.ag-foot{display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:12px; padding-top:10px; border-top:1px dashed var(--line);}
.ag-danger{margin-left:auto; display:flex; gap:8px;}
/* दस्तावेज़ थंबनेल — फोटो सीधे admin panel में दिखें */
.doc-grid{display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:12px; margin:4px 0;}
.doc-thumb{display:flex; flex-direction:column; gap:6px; background:var(--card); border:1.5px solid var(--line); border-radius:14px; padding:9px; text-decoration:none; transition:border-color .15s;}
.doc-thumb:hover{border-color:var(--blue);}
.doc-thumb img{width:100%; height:110px; object-fit:cover; border-radius:9px; background:#f1f5f9;}
.doc-thumb b{font-size:12.5px; color:var(--ink); line-height:1.3;}
.doc-thumb small{font-size:11px; color:var(--muted);}
`;

function shell(title, body) {
  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | ${config.BRAND.en}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>${baseCss()}</style>
<style>${adminCss}</style>
</head>
<body style="background:var(--bg);">
${body}
</body>
</html>`;
}

// ---------- login (admin + agent dono yahin se) ----------
function loginPage(error) {
  const body = `
<div class="login-box">
  <h1>लॉगिन — Login</h1>
  <p>${esc(config.BRAND.hi)} — <b>एडमिन</b> और <b>एजेंट</b> दोनों यहीं से लॉगिन करें। Username = मोबाइल नंबर।</p>
  ${error ? `<div class="err">${esc(error)}</div>` : ''}
  <form method="POST" action="/login">
    <div class="fg">
      <label>Username (मोबाइल नंबर) <i>*</i></label>
      <input type="text" name="username" placeholder="जैसे: 7835908508" required autofocus>
    </div>
    <div class="fg" style="margin-top:10px;">
      <label>Password <i>*</i></label>
      <input type="password" name="password" placeholder="Password daalein" required>
    </div>
    <button class="btn" type="submit" style="width:100%; margin-top:14px;">Login करें</button>
  </form>
  ${error ? `<p style="margin-top:10px; text-align:center; font-size:13px; color:var(--muted);">Password भूल गए? WhatsApp करें: <a href="https://wa.me/${config.WHATSAPP}" target="_blank" rel="noopener" style="font-weight:700;">${esc(config.PHONE_DISPLAY)}</a></p>` : ''}
  <p style="margin-top:14px; text-align:center;"><a href="/agent-banein">नया एजेंट? फ्री में एजेंट बनें (₹0) →</a></p>
  <p style="margin-top:6px; text-align:center;"><a href="/">← Website par wapas jayein</a></p>
</div>`;
  return shell('Login', body);
}

// ---------- status filter options ----------
const FILTER_STATUSES = ['approval_pending', 'pending', 'processing', 'completed', 'rejected', 'cancelled'];

// ---------- agent waala row (admin table me) ----------
function agentTag(sub) {
  if (sub.agent) return `<span class="agent-tag">${I.chat} एजेंट: ${esc(sub.agent.phone)}</span>`;
  if (sub.payMethod === 'online-upi') return `<span class="agent-tag" style="background:#fff7ed; color:#9a3412;">Online — UPI स्क्रीनशॉट</span>`;
  return `<span style="color:var(--muted);font-size:12px;">सीधे (customer)</span>`;
}

// ---------- CALL option: dashboard se hi direct call ----------
function telHref(num) {
  let p = String(num || '').replace(/\D/g, '');
  if (p.length === 10) p = '91' + p;         // 10 digit -> India number
  return 'tel:+' + p;                         // +91XXXXXXXXXX — tap = dialer khulega
}
function callBtn(num, text) {
  const p = String(num || '').replace(/\D/g, '');
  if (p.length < 10) return '';               // number hi nahi — button mat dikhao
  return `<a class="btn sm call" href="${telHref(p)}" title="${esc(text || 'Call करें')}">${I.phone} ${esc(text || 'कॉल')}</a>`;
}

// ---------- SUPER ADMIN dashboard ----------
function adminDashboard({ st, subs, filters }) {
  const rows = subs.map((s) => {
    const svc = svcBySlug[s.serviceSlug];
    const approveBtn = s.status === 'approval_pending'
      ? `<form method="POST" action="/admin/approve/${s.id}" style="display:inline;">
           <button class="btn sm" style="background:var(--green)" type="submit">✓ Approve</button>
         </form> `
      : '';
    return `<tr>
      <td><b>${esc(s.receipt)}</b><br><small style="color:var(--muted)">${new Date(s.createdAt).toLocaleString('hi-IN', { dateStyle: 'short', timeStyle: 'short' })}</small></td>
      <td>${esc(s.serviceName)}${svc && svc.fee ? `<br><small style="color:var(--green);font-weight:600">${esc(svc.fee)}</small>` : ''}</td>
      <td><b>${esc(s.fields.name)}</b><br><a href="${telHref(s.fields.mobile)}" style="color:var(--muted); text-decoration:none;">${esc(s.fields.mobile)}</a>${s.fields.applicant_type === 'नाबालिग (पिता आवेदक)' ? '<br><small style="color:#b45309;font-weight:600">नाबालिग आवेदन</small>' : ''}</td>
      <td>${agentTag(s)}</td>
      <td style="white-space:nowrap;"><div class="call-flex">${callBtn(s.fields.mobile)}<a href="https://wa.me/91${esc(s.fields.mobile)}?text=${encodeURIComponent(`नमस्ते ${s.fields.name} जी! आपका आवेदन (${s.receipt}) - ${s.serviceName} के बारे में:`)}" target="_blank" class="doc-link">${I.chat} WhatsApp</a></div></td>
      <td>${badge(s.status)}</td>
      <td>${payBadge(s)}</td>
      <td>${(s.docs || []).length} फाइल</td>
      <td style="white-space:nowrap;">
        ${approveBtn}<a class="btn sm out" href="/admin/detail/${s.id}">देखें</a>
      </td>
    </tr>`;
  }).join('');

  const statusOptions = ['', ...FILTER_STATUSES].map((v) =>
    `<option value="${v}" ${filters.status === v ? 'selected' : ''}>${v ? STATUS[v].label : 'सभी Status'}</option>`).join('');
  const svcOptions = ['<option value="">सभी सेवाएँ</option>'].concat(
    services.map((s) => `<option value="${s.slug}" ${filters.service === s.slug ? 'selected' : ''}>${esc(s.name)}</option>`)
  ).join('');
  const payOptions = [
    ['', 'सभी फीस'],
    ['udhar', 'उधार — बाकी'],
    ['nakad', 'नकद — जमा'],
  ].map(([v, l]) => `<option value="${v}" ${filters.pay === v ? 'selected' : ''}>${l}</option>`).join('');

  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>${esc(config.BRAND.hi)} — सुपर एडमिन पैनल</h1>
      <small style="color:var(--muted)">सभी आवेदन (customer + agent) यहाँ हैं। एजेंट के भेजे आवेदन Approve/Reject करें — "देखें" पर क्लिक करें।</small>
    </div>
    <div class="acts">
      <a class="btn sm" href="/admin/agents" style="background:#eef2ff; color:#4338ca; border-color:#c7d2fe;">👥 एजेंट बनाएँ / एजेंट प्रबंधन</a>
      <a class="btn sm" href="/admin/wallet" style="background:#dcfce7; color:#166534; border-color:#bbf7d0;">💰 वॉलेट / EPIC रिचार्ज</a>
      <a class="btn sm orange" href="/admin/settings">⚙ Hero बैनर / UPI सेटिंग्स</a>
      <a class="btn sm out" href="/" target="_blank">Website dekhein</a>
      <a class="btn sm out" href="/admin/export.csv">Excel (CSV) Download</a>
      <a class="btn sm danger" href="/logout">Logout</a>
    </div>
  </div>

  <div class="stat-grid">
    <div class="stat blue"><b>${st.total}</b><span>कुल आवेदन</span></div>
    <div class="stat blue"><b>${st.approval_pending}</b><span>स्वीकृति हेतु (एजेंट)</span></div>
    <div class="stat amber"><b>${st.pending}</b><span>नए (Pending)</span></div>
    <div class="stat blue"><b>${st.processing}</b><span>प्रक्रिया में</span></div>
    <div class="stat green"><b>${st.completed}</b><span>पूर्ण हुए</span></div>
    <div class="stat red"><b>${st.rejected}</b><span>अस्वीकृत</span></div>
    <div class="stat red"><b>${st.cancelled}</b><span>रद्द</span></div>
    <div class="stat amber"><b>${st.pay_udhar}</b><span>फीस उधार (बाकी)</span></div>
    <div class="stat green"><b>${st.pay_nakad}</b><span>फीस नकद (जमा)</span></div>
  </div>

  <form method="GET" action="/admin" class="filters">
    <select name="service">${svcOptions}</select>
    <select name="status">${statusOptions}</select>
    <select name="pay">${payOptions}</select>
    <input type="text" name="q" placeholder="नाम / मोबाइल / रसीद नंबर खोजें" value="${esc(filters.q || '')}">
    <button class="btn sm" type="submit">खोजें</button>
    <a class="btn sm out" href="/admin">साफ़ करें</a>
  </form>

  <div class="table-scroll">
  <table class="tbl">
    <thead><tr><th>रसीद / तिथि</th><th>सेवा</th><th>आवेदक</th><th>किसने भेजा</th><th>बात करें</th><th>Status</th><th>फीस</th><th>Docs</th><th></th></tr></thead>
    <tbody>${rows || `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--muted)">अभी कोई आवेदन नहीं आया है। Customer या एजेंट फॉर्म भरेगा तो यहाँ दिखेगा।</td></tr>`}</tbody>
  </table>
  </div>
</div>`;
  return shell('सुपर एडमिन — Dashboard', body);
}

// ---------- AGENT dashboard (sirf apna kaam) ----------
function agentDashboard({ st, subs, filters, agentName, agentPhone, agentRate, agentEarned }) {
  const rate = Number(agentRate) || config.DEFAULT_COMMISSION || 20;
  const earned = Number(agentEarned) || 0;
  const rows = subs.map((s) => {
    const svc = svcBySlug[s.serviceSlug];
    return `<tr>
      <td><b>${esc(s.receipt)}</b><br><small style="color:var(--muted)">${new Date(s.createdAt).toLocaleString('hi-IN', { dateStyle: 'short', timeStyle: 'short' })}</small></td>
      <td>${esc(s.serviceName)}${svc && svc.fee ? `<br><small style="color:var(--green);font-weight:600">${esc(svc.fee)}</small>` : ''}</td>
      <td><b>${esc(s.fields.name)}</b><br><a href="${telHref(s.fields.mobile)}" style="color:var(--muted); text-decoration:none;">${esc(s.fields.mobile)}</a></td>
      <td style="white-space:nowrap;"><div class="call-flex">${callBtn(s.fields.mobile)}<a href="https://wa.me/91${esc(s.fields.mobile)}?text=${encodeURIComponent(`नमस्ते ${s.fields.name} जी! आपका आवेदन (${s.receipt}) - ${s.serviceName} के बारे में:`)}" target="_blank" class="doc-link">${I.chat} WhatsApp</a></div></td>
      <td>${badge(s.status)}${s.status === 'rejected' && s.rejectedReason ? `<br><small style="color:#b91c1c">कारण: ${esc(s.rejectedReason)}</small>` : ''}</td>
      <td>${payBadge(s)}</td>
      <td style="white-space:nowrap;"><b style="color:var(--green)">₹${Number(s.commission) || 0}</b></td>
      <td>${(s.docs || []).length} फाइल</td>
      <td><a class="btn sm out" href="/agent/detail/${s.id}">देखें</a></td>
    </tr>`;
  }).join('');

  const statusOptions = ['', ...FILTER_STATUSES].map((v) =>
    `<option value="${v}" ${filters.status === v ? 'selected' : ''}>${v ? STATUS[v].label : 'सभी Status'}</option>`).join('');
  const svcOptions = ['<option value="">सभी सेवाएँ</option>'].concat(
    services.map((s) => `<option value="${s.slug}" ${filters.service === s.slug ? 'selected' : ''}>${esc(s.name)}</option>`)
  ).join('');
  const payOptions = [
    ['', 'सभी फीस'],
    ['udhar', 'उधार — बाकी'],
    ['nakad', 'नकद — जमा'],
  ].map(([v, l]) => `<option value="${v}" ${filters.pay === v ? 'selected' : ''}>${l}</option>`).join('');

  // agent apni ID se koi bhi form bhar sake — sab services ka grid
  const svcGrid = services.map((s) => `
    <a class="svc-mini" href="/seva/${s.slug}" target="_blank" rel="noopener">
      <span class="mini-ic" style="background:${s.color}">${I[s.icon] || I.doc}</span>
      <span class="mini-body"><b>${esc(s.name)}</b><small>${esc(s.fee)}</small></span>
      <span class="mini-go">फॉर्म भरें →</span>
    </a>`).join('');

  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>एजेंट पैनल — ${esc(agentName)}</h1>
      <small style="color:var(--muted)">Agent ID: <b>${esc(agentPhone)}</b> — आपके द्वारा जमा किए गए आवेदन। Submit के बाद हर आवेदन <b>स्वीकृति हेतु</b> एडमिन (${esc(config.PHONE_DISPLAY)}) के पास जाता है — Approve होने पर प्रक्रिया शुरू होगी।</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/" target="_blank">नया फॉर्म भरें (Website)</a>
      <a class="btn sm danger" href="/logout">Logout</a>
    </div>
  </div>

  <div class="svc-box" style="background:linear-gradient(135deg,#064e3b,#059669); border:none; color:#fff;">
    <div class="svc-box-h" style="color:#fff; display:flex; align-items:center; gap:8px;">${I.rupee} मेरी कमाई — Commission</div>
    <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px;">
      <div style="background:rgba(255,255,255,.12); border:1px solid rgba(255,255,255,.25); border-radius:14px; padding:14px 16px;"><b style="font-size:24px;">₹${earned}</b><br><small style="color:#d1fae5;">कुल कमीशन कमाया</small></div>
      <div style="background:rgba(255,255,255,.12); border:1px solid rgba(255,255,255,.25); border-radius:14px; padding:14px 16px;"><b style="font-size:24px;">₹${rate}</b><br><small style="color:#d1fae5;">प्रति फॉर्म कमीशन दर</small></div>
      <div style="background:rgba(255,255,255,.12); border:1px solid rgba(255,255,255,.25); border-radius:14px; padding:14px 16px;"><b style="font-size:24px;">${st.total}</b><br><small style="color:#d1fae5;">कुल फॉर्म भरे</small></div>
      <div style="background:rgba(255,255,255,.12); border:1px solid rgba(255,255,255,.25); border-radius:14px; padding:14px 16px;"><b style="font-size:24px;">₹${rate * (st.approval_pending || 0)}</b><br><small style="color:#d1fae5;">स्वीकृति का इंतज़ार (${st.approval_pending || 0} फॉर्म)</small></div>
    </div>
    <p style="font-size:12.5px; color:#d1fae5; margin-top:10px;">हर नया फॉर्म जमा होते ही ₹${rate} कमीशन आपके खाते में जुड़ जाता है। हिसाब दुकान से लें — यहाँ पूरा रिकॉर्ड है।</p>
  </div>

  <div class="svc-box">
    <div class="svc-box-h">📝 कोई भी फॉर्म भरें — आपकी Agent ID (${esc(agentPhone)}) से जुड़ेगा</div>
    <div class="svc-mini-grid">${svcGrid}</div>
  </div>

  <div class="stat-grid">
    <div class="stat blue"><b>${st.total}</b><span>मेरे कुल आवेदन</span></div>
    <div class="stat blue"><b>${st.approval_pending}</b><span>स्वीकृति हेतु लंबित</span></div>
    <div class="stat amber"><b>${st.pending}</b><span>स्वीकार हुए</span></div>
    <div class="stat blue"><b>${st.processing}</b><span>प्रक्रिया में</span></div>
    <div class="stat green"><b>${st.completed}</b><span>पूर्ण हुए</span></div>
    <div class="stat red"><b>${st.rejected}</b><span>अस्वीकृत</span></div>
    <div class="stat amber"><b>${st.pay_udhar}</b><span>फीस उधार (बाकी)</span></div>
    <div class="stat green"><b>${st.pay_nakad}</b><span>फीस नकद (जमा)</span></div>
  </div>

  <form method="GET" action="/agent" class="filters">
    <select name="service">${svcOptions}</select>
    <select name="status">${statusOptions}</select>
    <select name="pay">${payOptions}</select>
    <input type="text" name="q" placeholder="नाम / मोबाइल / रसीद नंबर खोजें" value="${esc(filters.q || '')}">
    <button class="btn sm" type="submit">खोजें</button>
    <a class="btn sm out" href="/agent">साफ़ करें</a>
  </form>

  <div class="table-scroll">
  <table class="tbl">
    <thead><tr><th>रसीद / तिथि</th><th>सेवा</th><th>आवेदक</th><th>बात करें</th><th>Status</th><th>फीस</th><th>कमीशन</th><th>Docs</th><th></th></tr></thead>
    <tbody>${rows || `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--muted)">अभी आपने कोई आवेदन जमा नहीं किया। Website पर सेवा चुनकर फॉर्म भरें — लॉगिन होने पर आवेदन आपके नाम से जुड़ेगा।</td></tr>`}</tbody>
  </table>
  </div>
</div>`;
  return shell('एजेंट पैनल', body);
}

// ---------- shared detail body ----------
function detailFields(sub) {
  return Object.entries(sub.fields).map(([k, v]) =>
    `<div class="docline"><span>${esc(fieldLabel(k))}</span><b>${esc(v || '—')}</b></div>`).join('');
}

function detailDocs(sub) {
  const isImg = (fn) => /\.(jpe?g|png|webp)$/i.test(String(fn || ''));
  if ((sub.docs || []).length) {
    const links = (sub.docs || []).map((d) =>
      isImg(d.filename)
        ? `<a class="doc-thumb" href="/uploads/${esc(d.filename)}" target="_blank" title="${esc(d.label)} — पूरी फोटो खोलें"><img src="/uploads/${esc(d.filename)}" alt="${esc(d.label)}" loading="lazy"><b>${esc(d.label)}</b><small>${Math.round(d.size / 1024)} KB — पूरा देखने के लिए टैप करें</small></a>`
        : `<a class="doc-link" href="/uploads/${esc(d.filename)}" target="_blank">${I.doc} ${esc(d.label)} — देखें (${Math.round(d.size / 1024)} KB)</a>`
    ).join('');
    return `<div class="doc-grid">${links}</div>`;
  }
  // koi doc nahi — agar ye service documents mangti hai to saaf warning + WhatsApp button
  const svc = svcBySlug[sub.serviceSlug];
  const needsDocs = svc && (svc.docUploads || []).some((d) => (typeof d === 'string' ? { label: d } : d).optional !== true);
  if (!needsDocs) return '<span style="color:var(--muted); font-size:14px;">कोई दस्तावेज़ अपलोड नहीं</span>';
  const waPhone = String((sub.fields && sub.fields.mobile) || '').replace(/\D/g, '');
  const waLink = /^\d{10}$/.test(waPhone)
    ? `https://wa.me/91${waPhone}?text=${encodeURIComponent(`नमस्ते ${sub.fields.name || ''} जी! आपके आवेदन ${sub.receipt} (${sub.serviceName}) में दस्तावेज़ की फोटो/PDF नहीं मिली है। कृपया आधार कार्ड, फोटो और बाकी ज़रूरी दस्तावेज़ इसी WhatsApp पर भेज दें। धन्यवाद!`)}` : '';
  return `
  <div style="background:#fef2f2; border:1.5px solid #fecaca; border-radius:12px; padding:12px 14px;">
    <b style="color:#b91c1c;">⚠️ इस आवेदन में कोई दस्तावेज़ अपलोड नहीं हुआ</b>
    <div style="font-size:13px; color:#7f1d1d; margin:4px 0 10px;">अब फॉर्म बिना दस्तावेज़ भी जमा होता है — इसलिए ग्राहक ने दस्तावेज़ नहीं भेजे होंगे। काम शुरू करने से पहले नीचे के बटन से ग्राहक/एजेंट से WhatsApp पर दस्तावेज़ मांग लें।</div>
    ${waLink ? `<a class="btn sm orange" href="${waLink}" target="_blank" rel="noopener">WhatsApp पर दस्तावेज़ मांगें</a>` : ''}
    ${callBtn(waPhone, 'ग्राहक को कॉल करें')}
  </div>`;
}

function detailHeadStats(sub) {
  const svc = svcBySlug[sub.serviceSlug];
  const stColor = sub.status === 'completed' ? 'green' : (sub.status === 'cancelled' || sub.status === 'rejected') ? 'red' : 'amber';
  return `
  <div class="stat-grid">
    <div class="stat blue"><b style="font-size:20px">${esc(sub.receipt)}</b><span>रसीद नंबर</span></div>
    <div class="stat ${stColor}"><b style="font-size:16px">${STATUS[sub.status] ? STATUS[sub.status].label.split('—')[0] : ''}</b><span>Status</span></div>
    ${svc ? `<div class="stat green"><b>${esc(svc.fee)}</b><span>सेवा शुल्क</span></div>` : ''}
    ${sub.agent ? `<div class="stat blue"><b style="font-size:15px"><a href="${telHref(sub.agent.phone)}" style="color:inherit; text-decoration:none;">${esc(sub.agent.phone)} ${I.phone}</a></b><span>एजेंट — टैप करके कॉल करें</span></div>` : ''}
  </div>`;
}

function applicantNote(sub) {
  if (sub.fields.applicant_type !== 'नाबालिग (पिता आवेदक)') return '';
  return `<div class="note" style="margin-bottom:14px;"><b>नाबालिग आवेदन:</b> आवेदक = पिता/अभिभावक (आधार व मोबाइल पिता का), प्रमाण पत्र नाबालिग के नाम पर बनेगा।</div>`;
}

function custWa(sub) {
  return `https://wa.me/91${esc(sub.fields.mobile)}?text=${encodeURIComponent(`नमस्ते ${sub.fields.name} जी! आपका आवेदन (${sub.receipt}) - ${sub.serviceName} के बारे में:`)}`;
}

// यह आवेदन किस काम के पोर्टल से होगा (mgopan / edistrict / cmkamal)
function portalBox(sub) {
  const svc = svcBySlug[sub.serviceSlug];
  if (!svc || !svc.portal) return '';
  const p = svc.portal;
  return `
  <div style="background:#eff6ff; border:1.5px solid #bfdbfe; border-radius:14px; padding:14px 16px; margin-top:14px;">
    <h2 style="color:#1d4ed8 !important; margin-bottom:6px;">यह काम किस पोर्टल से होगा (Work Portal)</h2>
    <div style="font-size:14px; line-height:1.6;">
      <b>${esc(p.name)}</b> — <a class="doc-link" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.url)}</a>
      <div style="margin-top:6px; color:#334155;">${esc(p.note)}</div>
      <small style="color:var(--muted); display:block; margin-top:6px;">ग्राहक की ऊपर दी गई जानकारी और बाईं ओर के दस्तावेज़ इसी पोर्टल के फॉर्म में भरने के लिए हैं।</small>
    </div>
  </div>`;
}

// ---------- SUPER ADMIN detail ----------
function adminDetailPage(sub) {
  const isApproval = sub.status === 'approval_pending';

  const approveBox = isApproval ? `
    <div class="approve-box">
      <h2 style="margin-bottom:8px;">एजेंट का आवेदन — स्वीकृति दें?</h2>
      <p style="font-size:13.5px; color:#166534; margin-bottom:12px;">दस्तावेज़ और जानकारी जाँच लें। Approve करने पर आवेदन "स्वीकार हुआ (Pending)" में चला जाएगा और प्रक्रिया शुरू होगी।</p>
      <form method="POST" action="/admin/approve/${sub.id}">
        <button class="btn" style="background:var(--green)" type="submit">✓ स्वीकृत करें (Approve)</button>
      </form>
      <div class="reject-row">
        <form method="POST" action="/admin/reject/${sub.id}" style="display:flex; gap:8px; flex-wrap:wrap; width:100%;">
          <input type="text" name="reason" placeholder="अस्वीकृति का कारण (एजेंट को दिखेगा) — जैसे: आधार की फोटो साफ नहीं है">
          <button class="btn danger sm" type="submit">✗ अस्वीकृत करें (Reject)</button>
        </form>
      </div>
    </div>` : '';

  const statusBtns = isApproval ? '' : ['pending', 'processing', 'completed', 'rejected', 'cancelled'].map((st) =>
    `<form method="POST" action="/admin/status/${sub.id}" style="display:inline;">
       <input type="hidden" name="status" value="${st}">
       <input type="hidden" name="back" value="detail">
       <button class="btn sm ${st === 'completed' ? '' : (st === 'cancelled' || st === 'rejected') ? 'danger' : 'out'}" type="submit">${STATUS[st].label}</button>
     </form>`).join(' ');

  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>${esc(sub.serviceName)}</h1>
      <small style="color:var(--muted)">जमा: ${new Date(sub.createdAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })} · अंतिम बदलाव: ${new Date(sub.updatedAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })}${sub.approvedAt ? ` · Approved: ${new Date(sub.approvedAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })}` : ''}</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/receipt/${encodeURIComponent(sub.receipt)}" target="_blank">${I.print} रसीद प्रिंट</a>
      <a class="btn sm out" href="/admin">← वापस सूची</a>
    </div>
  </div>

  ${detailHeadStats(sub)}
  ${applicantNote(sub)}
  ${portalBox(sub)}

  <div class="cols">
    <div class="panel">
      <h2>${I.doc} दस्तावेज़ — देखने के लिए क्लिक करें</h2>
      ${detailDocs(sub)}
      ${approveBox}
      ${payBox(sub, '/admin/pay/' + sub.id)}
      <div style="border-top:1.5px solid var(--line); margin-top:16px; padding-top:14px;">
        <h2 style="margin-bottom:10px;">Status बदलें</h2>
        ${statusBtns || '<small style="color:var(--muted)">पहले Approve/Reject करें</small>'}
        <form method="POST" action="/admin/delete/${sub.id}" style="margin-top:16px;" onsubmit="return confirm('यह आवेदन और सभी दस्तावेज़ हमेशा के लिए हट जाएँगे। हटाएँ?');">
          <button class="btn sm danger" type="submit">आवेदन हटाएँ (Delete)</button>
        </form>
      </div>
    </div>

    <div class="panel">
      <h2>${I.rupee} आवेदन की पूरी जानकारी</h2>
      <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px dashed var(--line); font-size:14px;"><span>आवेदक का नाम</span><b>${esc(sub.fields.name)}</b></div>
      <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px dashed var(--line); font-size:14px;"><span>मोबाइल</span><b><div class="call-flex">${callBtn(sub.fields.mobile)}<a href="${custWa(sub)}" target="_blank">${esc(sub.fields.mobile)}</a> · <a class="doc-link" href="${custWa(sub)}" target="_blank">${I.chat} WhatsApp</a></div></b></div>
      ${detailFields(sub)}
      ${sub.rejectedReason ? `<div class="err" style="margin-top:14px;">अस्वीकृति का कारण: ${esc(sub.rejectedReason)}</div>` : ''}
    </div>
  </div>
</div>`;
  return shell('आवेदन ' + sub.receipt, body);
}

// ---------- AGENT detail (sirf apna aavedan) ----------
function agentDetailPage(sub) {
  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>${esc(sub.serviceName)}</h1>
      <small style="color:var(--muted)">जमा: ${new Date(sub.createdAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })} · एजेंट: ${esc(sub.agent ? sub.agent.phone : '')}</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/receipt/${encodeURIComponent(sub.receipt)}" target="_blank">${I.print} रसीद प्रिंट</a>
      <a class="btn sm orange" href="https://wa.me/${esc(config.WHATSAPP)}?text=${encodeURIComponent(`स्वीकृति हेतु आवेदन — ${sub.receipt} | ${sub.serviceName} | ${sub.fields.name}`)}" target="_blank">${I.chat} एडमिन को WhatsApp करें</a>
      <a class="btn sm out" href="/agent">← वापस सूची</a>
    </div>
  </div>

  ${detailHeadStats(sub)}
  ${sub.status === 'rejected' ? `<div class="err"><b>एडमिन ने अस्वीकृत किया।</b>${sub.rejectedReason ? `<br>कारण: ${esc(sub.rejectedReason)}` : ''}<br>सुधार करके दोबारा फॉर्म भरें।</div>` : ''}
  ${sub.status === 'approval_pending' ? `<div class="note" style="margin-bottom:14px;">एडमिन की स्वीकृति का इंतज़ार है — Approve होने पर Status "स्वीकार हुआ" हो जाएगा। जल्दी हो तो एडमिन (${esc(config.PHONE_DISPLAY)}) को WhatsApp करें।</div>` : ''}
  ${applicantNote(sub)}
  ${portalBox(sub)}

  <div class="cols">
    <div class="panel">
      <h2>${I.doc} दस्तावेज़ — देखने के लिए क्लिक करें</h2>
      ${detailDocs(sub)}
      ${payBox(sub, '/agent/pay/' + sub.id)}
    </div>
    <div class="panel">
      <h2>${I.rupee} आवेदन की पूरी जानकारी</h2>
      <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px dashed var(--line); font-size:14px;"><span>आवेदक का नाम</span><b>${esc(sub.fields.name)}</b></div>
      <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px dashed var(--line); font-size:14px;"><span>मोबाइल</span><b><div class="call-flex">${callBtn(sub.fields.mobile)}<a href="${custWa(sub)}" target="_blank">${esc(sub.fields.mobile)}</a> · <a class="doc-link" href="${custWa(sub)}" target="_blank">${I.chat} WhatsApp</a></div></b></div>
      ${detailFields(sub)}
    </div>
  </div>
</div>`;
  return shell('आवेदन ' + sub.receipt, body);
}

// ---------- सेटिंग्स: hero बैनर स्लाइड + UPI ----------
function settingsPage(settings) {
  const slides = (settings && Array.isArray(settings.heroSlides)) ? settings.heroSlides : [];
  const upi = (settings && settings.upiId) || config.DEFAULT_UPI;
  const rowStyle = 'border:1px solid var(--line); border-radius:14px; padding:14px; margin-bottom:12px;';
  let rows = '';
  for (let i = 0; i < 6; i++) {
    const sl = slides[i] || { badge: '', title: '', sub: '', cta: '', ctaLabel: '', img: '' };
    const hide = i >= Math.max(slides.length, 1) ? 'display:none; ' : '';
    const curImg = slideImgUrl(sl.img || '');
    rows += `
    <div class="slide-row" style="${hide}${rowStyle}">
      <div class="form-grid">
        <div class="fg"><label>Badge (ऊपर छोटा लेबल)</label><input name="slideBadge${i}" value="${esc(sl.badge || '')}" placeholder="जैसे: सरकारी योजना"></div>
        <div class="fg"><label>योजना / सेवा का नाम (बड़ा टेक्स्ट)</label><input name="slideTitle${i}" value="${esc(sl.title || '')}" placeholder="जैसे: मुख्यमंत्री कमल योजना"></div>
        <div class="fg full"><label>छोटी जानकारी (1 लाइन)</label><input name="slideSub${i}" value="${esc(sl.sub || '')}" placeholder="जैसे: हर महीने ₹1000 सीधे महिलाओं के खाते में"></div>
        <div class="fg"><label>बटन का लिंक</label><input name="slideCta${i}" value="${esc(sl.cta || '')}" placeholder="/seva/kamal-yojana"></div>
        <div class="fg"><label>बटन का टेक्स्ट</label><input name="slideLabel${i}" value="${esc(sl.ctaLabel || '')}" placeholder="अभी आवेदन करें"></div>
      </div>
      <div style="display:flex; gap:14px; align-items:center; margin-top:10px; flex-wrap:wrap;">
        <input type="hidden" name="slideImgKeep${i}" value="${esc(sl.img || '')}">
        <label style="font-size:13px; color:var(--muted); font-weight:600;">स्लाइड की फोटो (योजना/पोस्टर): <input type="file" name="slideImg${i}" accept="image/*" style="font-size:13px;"></label>
        ${curImg ? `<img src="${curImg}" alt="" style="max-width:160px; max-height:78px; border-radius:8px; border:1px solid var(--line);">` : '<span style="color:var(--muted); font-size:12.5px;">अभी फोटो नहीं — रंगीन ग्रेडिएंट बैनर दिखेगा</span>'}
      </div>
    </div>`;
  }
  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>सेटिंग्स — Hero बैनर + UPI</h1>
      <small style="color:var(--muted)">होमपेज पर घूमने वाली योजना स्लाइड और online पेमेंट की UPI ID यहाँ से बदलें। सेव करते ही website पर दिखने लगेगा।</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/admin">← Dashboard</a>
      <a class="btn sm danger" href="/logout">Logout</a>
    </div>
  </div>

  <form method="POST" action="/admin/settings" enctype="multipart/form-data">
    <div class="panel" style="margin-bottom:18px;">
      <h2>${I.rupee} UPI ID (Online पेमेंट के लिए)</h2>
      <div class="fg" style="max-width:420px;">
        <label>UPI ID</label>
        <input name="upiId" value="${esc(upi)}" placeholder="जैसे: shop@upi">
        <small>Website से (बिना agent login) आवेदन करने वाले customer इसी UPI पर भुगतान करके स्क्रीनशॉट अपलोड करेंगे — स्क्रीनशॉट के बिना आवेदन जमा नहीं होगा।</small>
      </div>
    </div>

    <div class="panel" style="margin-bottom:18px;">
      <h2>${I.doc} Hero बैनर फोटो</h2>
      <p style="font-size:13.5px; color:var(--muted); margin-bottom:12px;">चाहें तो होमपेज की पहली स्लाइड पर अपनी दुकान/पोस्टर की फोटो लगाएँ (JPG/PNG/WebP, 3 MB तक)। उसके बाद योजना स्लाइडें घूमती रहेंगी। फोटो न हो तो भी website पूरी तरह चलती है।</p>
      ${settings.heroBanner ? `<img src="/hero-banner?ts=${Date.now()}" alt="current banner" style="max-width:100%; max-height:220px; border-radius:12px; border:1px solid var(--line); margin-bottom:12px; display:block;">` : ''}
      <form method="POST" action="/admin/banner" enctype="multipart/form-data" style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
        <input type="file" name="banner" accept="image/*" required style="font-size:13px;">
        <button class="btn sm" type="submit">${settings.heroBanner ? 'बैनर बदलें' : 'बैनर अपलोड करें'}</button>
      </form>
      ${settings.heroBanner ? `<form method="POST" action="/admin/banner/remove" style="margin-top:10px;"><button class="btn sm danger" type="submit">बैनर हटाएँ</button></form>` : ''}
    </div>

    <div class="panel" style="margin-bottom:18px;">
      <h2>${I.doc} Hero बैनर स्लाइड (योजनाएँ + फोटो)</h2>
      <p style="font-size:13.5px; color:var(--muted); margin-bottom:14px;">होमपेज पर हर 4.5 सेकंड में स्लाइड बदलेगी (अपने-आप घूमेगी, फोटो के साथ)। हर स्लाइड पर योजना की फोटो चुनें — टेक्स्ट फोटो के ऊपर दिखेगा। नाम खाली छोड़ देने पर वह स्लाइड हट जाएगी। 3–6 स्लाइड रखें। पहली बार में सरकारी योजनाओं की 6 तैयार फोटोस्लाइड पहले से चल रही हैं।</p>
      ${rows}
      <button type="button" class="btn sm out" onclick="(function(){var rs=document.querySelectorAll('.slide-row');for(var k=0;k<rs.length;k++){if(rs[k].style.display.indexOf('none')>-1){rs[k].style.display='';break;}}})();">+ नई स्लाइड जोड़ें</button>
    </div>

    <button class="btn" type="submit" style="padding:13px 30px; font-size:16px;">सेटिंग्स सेव करें</button>
  </form>
</div>`;
  return shell('सेटिंग्स', body);
}

// ---------- एजेंट प्रबंधन (admin se agents banana) ----------
function agentsPage({ agents, counts, msg }) {
  const rows = (agents || []).map((a) => {
    const c = (counts && counts[a.username]) || { count: 0, commission: 0 };
    const cnt = c.count || 0;
    const cm = c.commission || 0;
    return `
    <div class="ag-row">
      <form method="POST" action="/admin/agents/update">
        <input type="hidden" name="username" value="${esc(a.username)}">
        <div class="ag-grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));">
          <div><label>एजेंट का नाम (दुकानदार / आदमी का नाम)</label><input name="name" value="${esc(a.name || '')}" maxlength="60"></div>
          <div><label>Agent ID (username)</label><input value="${esc(a.username)}" disabled style="background:#f1f5f9;color:#64748b;"></div>
          <div><label>कमीशन रेट ₹ / फॉर्म</label><input name="rate" value="${esc(a.rate != null ? a.rate : (config.DEFAULT_COMMISSION || 20))}" inputmode="numeric" maxlength="6" style="max-width:120px;"></div>
          <div><label>नया Password (खाली छोड़ें = पुराना रहेगा)</label><input name="password" type="text" placeholder="••••••" maxlength="30"></div>
        </div>
        <div class="ag-foot">
          <span class="agent-tag">${a.active ? '🟢 चालू' : '🔴 ब्लॉक'}</span>
          <span class="agent-tag" style="background:#f1f5f9; color:#475569;">${a.via === 'self' ? 'स्वयं जुड़ा (website से)' : 'एडमिन बनाया'}</span>
          <span style="color:var(--muted); font-size:13px;">इस एजेंट के आवेदन: <b>${cnt}</b> · कमीशन कमाया: <b style="color:var(--green)">₹${cm}</b></span>
          <button class="btn sm" type="submit">नाम/रेट/पासवर्ड सेव करें</button>
          <div class="ag-danger">
            ${callBtn(a.username, 'एजेंट को कॉल')}
            <button class="btn sm ${a.active ? 'danger' : ''}" type="submit" formaction="/admin/agents/update" onclick="this.form.active.value='${a.active ? '0' : '1'}';">${a.active ? 'ब्लॉक करें' : 'फिर चालू करें'}</button>
            <button class="btn sm danger" type="submit" formaction="/admin/agents/delete" onclick="return confirm('एजेंट ${esc(a.username)} हटाएँ? उसके पुराने आवेदन सुरक्षित रहेंगे।');">हटाएँ</button>
          </div>
        </div>
        <input type="hidden" name="active" value="">
      </form>
    </div>`;
  }).join('');

  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>एजेंट प्रबंधन — Agent Management</h1>
      <small style="color:var(--muted)">यहाँ से नया एजेंट बनाएँ। एजेंट को उसका <b>username (मोबाइल नंबर) + password</b> दे दें — वह <a href="/login" target="_blank">/login</a> से भरेगा। एजेंट जो भी फॉर्म भरेगा वह आवेदन उसी Agent ID पर रिकॉर्ड होगा और आपको हर आवेदन में "किसने भेजा" दिखेगा। एजेंट अपना पूरा रिकॉर्ड अपने पैनल में भी देख सकता है।<br>⭐ <b>मतदाता सूची रेट (एजेंटों के लिए)</b>: दिन में <b>${esc(String((config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.FREE_PER_DAY) || 5))} खोजें मुफ़्त</b> (EPIC समेत), उसके बाद सिर्फ <b>₹${esc(String((config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.EPIC_PRICE) || 5))}/नया मकान</b> — एजेंट अपने मोबाइल + पासवर्ड से /voter-login पर भी जा सकता है (वही रेट)।</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/admin">← Dashboard</a>
      <a class="btn sm danger" href="/logout">Logout</a>
    </div>
  </div>

  ${msg ? `<div class="ok" style="margin-bottom:16px;">${esc(msg)}</div>` : ''}

  <div class="panel ag-add" style="margin-bottom:20px;">
    <h2>➕ नया एजेंट बनाएँ</h2>
    <p style="font-size:13.5px; color:var(--muted); margin-bottom:14px;">Username = एजेंट का 10 अंक का मोबाइल नंबर (यही उसकी Agent ID बनेगी)। Password कम से कम 4 अक्षर का। कमीशन रेट = हर फॉर्म पर एजेंट को मिलने वाले ₹ (default ₹${config.DEFAULT_COMMISSION || 20})। नाम optional है।</p>
    <form method="POST" action="/admin/agents/add">
      <div class="ag-grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));">
        <div><label>एजेंट का नाम (optional)</label><input name="name" placeholder="जैसे: रामू जी" maxlength="60"></div>
        <div><label>Username (मोबाइल नंबर) <i style="color:#dc2626">*</i></label><input name="username" required pattern="\\d{10}" inputmode="numeric" placeholder="10 अंक का मोबाइल"></div>
        <div><label>Password <i style="color:#dc2626">*</i></label><input name="password" required minlength="4" maxlength="30" placeholder="कम से कम 4 अक्षर"></div>
        <div><label>कमीशन ₹/फॉर्म</label><input name="rate" inputmode="numeric" maxlength="6" placeholder="${config.DEFAULT_COMMISSION || 20}" style="max-width:120px;"></div>
      </div>
      <button class="btn" type="submit" style="margin-top:14px;">एजेंट बनाएँ ✅</button>
    </form>
    <p style="font-size:13px; color:var(--muted); margin-top:10px;">बाहर के लोग भी <a href="/agent-banein" target="_blank">website के "एजेंट बनें" page</a> (<b>/agent-banein</b>) से खुद जुड़ सकते हैं — वे यहाँ "स्वयं जुड़ा" दिखेंगे और उनका कमीशन भी यहीं ट्रैक होगा।</p>
  </div>

  <h2 style="font-size:18px; color:var(--blue); margin:6px 0 14px;">सभी एजेंट (${(agents || []).length})</h2>
  ${rows || '<div class="panel" style="text-align:center; color:var(--muted); padding:26px;">अभी कोई एजेंट नहीं है — ऊपर से बनाएँ।</div>'}
</div>`;
  return shell('एजेंट प्रबंधन', body);
}

// ---------- WALLET admin (voter EPIC recharge approve + user balances) ----------
function walletAdminPage({ txns = [], users = [], agentMobiles = [], epicPrice = 10, agentPrice = 5, agentFreePerDay = 5, msg = '', err = '' } = {}) {
  const agentSet = new Set((agentMobiles || []).map(String));
  const pending = txns.filter((t) => t.status === 'pending' && t.type === 'credit');
  const history = txns.filter((t) => !(t.status === 'pending' && t.type === 'credit'));
  const today = new Date().toDateString();

  const shotLink = (t) => t.shot
    ? `<a href="/wallet/shot/${encodeURIComponent(t.shot)}" target="_blank" rel="noopener" style="color:var(--blue2); font-weight:700;">📷 फोटो देखें</a>`
    : '';

  const pendingRows = pending.map((t) => `
    <tr>
      <td style="white-space:nowrap;">${new Date(t.createdAt).toLocaleString('hi-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
      <td><b>${esc(t.mobile)}</b></td>
      <td><b style="color:var(--green)">₹${esc(String(t.amount))}</b></td>
      <td>${t.utr ? `<span style="font-family:monospace;">${esc(t.utr)}</span>` : ''}${t.utr && t.shot ? '<br>' : ''}${shotLink(t)}${!t.utr && !t.shot ? '—' : ''}</td>
      <td style="white-space:nowrap;">
        <a class="btn sm out" href="https://wa.me/91${esc(t.mobile)}" target="_blank" rel="noopener">WhatsApp</a>
        <form method="POST" action="/admin/wallet/decide/${esc(t.id)}" style="display:inline;">
          <input type="hidden" name="approve" value="1">
          <button class="btn sm" style="background:var(--green)" type="submit">✓ Approve — ₹${esc(String(t.amount))} जोड़ें</button>
        </form>
        <form method="POST" action="/admin/wallet/decide/${esc(t.id)}" style="display:inline;">
          <input type="hidden" name="approve" value="0">
          <button class="btn sm danger" type="submit">✕ Reject</button>
        </form>
      </td>
    </tr>`).join('');

  const histRows = history.slice(0, 80).map((t) => `
    <tr>
      <td style="white-space:nowrap;">${new Date(t.createdAt).toLocaleString('hi-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
      <td>${esc(t.mobile)}</td>
      <td>${t.type === 'credit' ? '⬆️ जोड़' : '⬇️ कटौती'}</td>
      <td><b>₹${esc(String(t.amount))}</b></td>
      <td>${esc(t.reason || '—')}${t.utr ? ` <small style="color:var(--muted)">(UTR ${esc(t.utr)})</small>` : ''}${t.shot ? ` <a href="/wallet/shot/${encodeURIComponent(t.shot)}" target="_blank" rel="noopener" style="color:var(--blue2); font-weight:700;">📷 फोटो</a>` : ''}</td>
      <td>${t.status === 'pending' ? '⏳' : t.status === 'approved' ? '✅' : t.status === 'rejected' ? '❌' : '✔'}</td>
    </tr>`).join('');

  const userRows = users.map((u) => `
    <tr>
      <td><b>${esc(u.mobile)}</b>${agentSet.has(String(u.mobile)) ? ' <span class="agent-tag" style="background:#fef9c3; color:#854d0e;">⭐ एजेंट</span>' : ''}</td>
      <td><b style="color:${(Number(u.balance) || 0) > 0 ? 'var(--green)' : '#b91c1c'}">₹${esc(String(u.balance || 0))}</b></td>
      <td>${agentSet.has(String(u.mobile))
        ? `<b style="color:var(--green)">${u.daily && u.daily.date === today ? Math.max(0, agentFreePerDay - (Number(u.daily.count) || 0)) : agentFreePerDay}/${agentFreePerDay} आज बाकी</b> <small style="color:var(--muted)">— ₹${esc(String(agentPrice))}/मकान</small>`
        : (u.freeUsed ? 'हो चुकी' : '<b style="color:var(--green)">बाकी</b>')}</td>
      <td>${(u.unlocked || []).length}</td>
      <td style="white-space:nowrap;">
        <a class="btn sm out" href="https://wa.me/91${esc(u.mobile)}" target="_blank" rel="noopener">WhatsApp</a>
      </td>
    </tr>`).join('');

  const totalBalance = users.reduce((a, u) => a + (Number(u.balance) || 0), 0);

  const body = `
<div class="adm-wrap">
  <div class="admin-head">
    <div>
      <h1>💰 वॉलेट — मतदाता EPIC रिचार्ज</h1>
      <small style="color:var(--muted)">ग्राहक UPI QR स्कैन करके पैसा भेजता है, फिर <b>स्क्रीनशॉट अपलोड</b> या <b>UTR नंबर</b> जमा करता है — फोटो खोलकर जाँच करें और Approve करें (बैलेंस में जुड़ जाएगा)। सामान्य खाता = ₹${esc(String(epicPrice))}/मकान • ⭐ एजेंट खाता = दिन में ${esc(String(agentFreePerDay))} मुफ़्त, बाद में ₹${esc(String(agentPrice))}/मकान। दुकान पर नकद आए तो नीचे "सीधा जोड़ें" से manual credit करें।</small>
    </div>
    <div class="acts">
      <a class="btn sm out" href="/admin">← Dashboard</a>
      <a class="btn sm danger" href="/logout">Logout</a>
    </div>
  </div>

  ${msg ? `<div class="ok" style="margin-bottom:14px;">${esc(msg)}</div>` : ''}
  ${err ? `<div class="err" style="margin-bottom:14px;">${esc(err)}</div>` : ''}

  <div class="panel" style="margin-bottom:18px;">
    <h2>⏳ Pending recharge (${pending.length})</h2>
    ${pending.length ? `
    <div class="table-scroll"><table class="tbl">
      <thead><tr><th>समय</th><th>मोबाइल</th><th>रकम</th><th>UTR / स्क्रीनशॉट</th><th></th></tr></thead>
      <tbody>${pendingRows}</tbody>
    </table></div>`
    : '<p style="color:var(--muted); font-size:13.5px; margin:0;">अभी कोई pending recharge नहीं है।</p>'}
  </div>

  <div class="panel" style="margin-bottom:18px;">
    <h2>➕ सीधा जोड़ें / काटें (नकद/दुकान)</h2>
    <form method="POST" action="/admin/wallet/adjust">
      <div class="ag-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));">
        <div><label>मोबाइल (10 अंक)</label><input name="mobile" required pattern="\\d{10}" inputmode="numeric" placeholder="जैसे: 7835908508"></div>
        <div><label>रकम ₹ (+ जोड़ / − काट)</label><input name="amount" required inputmode="numeric" placeholder="50 या -10"></div>
        <div><label>कारण (optional)</label><input name="note" maxlength="80" placeholder="दुकान पर नकद"></div>
      </div>
      <button class="btn" type="submit" style="margin-top:12px;">वॉलेट अपडेट करें</button>
    </form>
  </div>

  <div class="panel" style="margin-bottom:18px;">
    <h2>👥 खाते (${users.length}) — कुल बैलेंस ₹${totalBalance}</h2>
    ${users.length ? `
    <div class="table-scroll"><table class="tbl">
      <thead><tr><th>मोबाइल</th><th>बैलेंस</th><th>फ्री खोज</th><th>खुले मकान</th><th></th></tr></thead>
      <tbody>${userRows}</tbody>
    </table></div>`
    : '<p style="color:var(--muted); font-size:13.5px; margin:0;">अभी कोई खाता नहीं।</p>'}
  </div>

  <div class="panel">
    <h2>📜 पूरा इतिहास</h2>
    ${history.length ? `
    <div class="table-scroll"><table class="tbl">
      <thead><tr><th>समय</th><th>मोबाइल</th><th>प्रकार</th><th>रकम</th><th>कारण</th><th></th></tr></thead>
      <tbody>${histRows}</tbody>
    </table></div>`
    : '<p style="color:var(--muted); font-size:13.5px; margin:0;">अभी कुछ नहीं।</p>'}
  </div>
</div>`;
  return shell('वॉलेट — EPIC रिचार्ज', body);
}

function baseCss() {
  return require('./views').css + `
/* agent panel: form grid */
/* CALL option — dashboard se direct call button */
.btn.call{background:#16a34a; color:#fff;}
.btn.call:hover{background:#15803d;}
.btn.call svg{width:15px; height:15px;}
.call-flex{display:inline-flex; align-items:center; gap:8px; flex-wrap:wrap;}
/* agent panel: form grid */
.svc-box{background:var(--card); border:1px solid var(--line); border-radius:16px; padding:16px 18px; margin-bottom:18px;}
.svc-box-h{font-size:15px; font-weight:800; color:var(--blue); margin-bottom:12px;}
.svc-mini-grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(230px,1fr)); gap:10px;}
.svc-mini{display:flex; align-items:center; gap:10px; background:#f8fafc; border:1px solid var(--line); border-radius:12px; padding:10px 12px; transition:.15s;}
.svc-mini:hover{border-color:#93c5fd; background:#eff6ff; transform:translateY(-2px);}
.mini-ic{width:34px; height:34px; border-radius:9px; display:flex; align-items:center; justify-content:center; color:#fff; flex-shrink:0;}
.mini-ic svg{width:17px; height:17px;}
.mini-body{flex:1; min-width:0;}
.mini-body b{display:block; font-size:13.5px; color:var(--text); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;}
.mini-body small{color:var(--green); font-weight:600; font-size:11.5px;}
.mini-go{font-size:11.5px; font-weight:700; color:var(--blue2); white-space:nowrap;}
`;
}

module.exports = { loginPage, adminDashboard, agentDashboard, adminDetailPage, agentDetailPage, settingsPage, agentsPage, walletAdminPage };
