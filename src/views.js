// ============================================================
//  Customer-facing pages (Hindi + English mix)
// ============================================================
const config = require('./config');
const { services, commonFields, addressFields } = require('./services');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ---------- SVG icons ----------
const I = {
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  idcard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M6 16c.5-1.5 3.5-1.5 4 0"/><line x1="14" y1="10" x2="19" y2="10"/><line x1="14" y1="14" x2="19" y2="14"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
  briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
  receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2h16v20l-3-2-2.5 2L12 20l-2.5 2L7 20l-3 2z"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="12" y2="15"/></svg>',
  rupee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12"/><path d="M6 8h12"/><path d="M6 13l8.5 0a3.5 3.5 0 0 1 0 8L6 21l0 0"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
};

const STATUS = {
  approval_pending: { label: 'स्वीकृति हेतु लंबित', cls: 'st-approval' },
  pending:   { label: 'स्वीकार हुआ — Pending', cls: 'st-pending' },
  processing:{ label: 'प्रक्रिया में — Processing', cls: 'st-processing' },
  completed: { label: 'पूर्ण हुआ — Completed', cls: 'st-completed' },
  rejected:  { label: 'अस्वीकृत — Rejected', cls: 'st-cancelled' },
  cancelled: { label: 'रद्द — Cancelled', cls: 'st-cancelled' },
};
function badge(st) {
  const s = STATUS[st] || STATUS.pending;
  return `<span class="badge ${s.cls}">${s.label}</span>`;
}

// ---------- CSS ----------
const css = `
:root{
  --blue:#1e40af; --blue2:#2563eb; --saffron:#f59e0b; --wa:#25d366;
  --bg:#f4f6fb; --card:#ffffff; --text:#1f2937; --muted:#64748b;
  --line:#e2e8f0; --red:#dc2626; --green:#16a34a;
}
*{box-sizing:border-box; margin:0; padding:0;}
html{scroll-behavior:smooth;}
body{font-family:'Noto Sans Devanagari','Segoe UI',system-ui,sans-serif; background:var(--bg); color:var(--text); line-height:1.6;}
.wrap{max-width:1100px; margin:0 auto; padding:0 16px;}
a{color:var(--blue2); text-decoration:none;}
img{max-width:100%;}

/* header */
.topbar{background:#0f2a6b; color:#dbeafe; font-size:13px; padding:7px 0;}
.topbar .wrap{display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;}
.topbar a{color:#fff; display:inline-flex; align-items:center; gap:6px;}
.topbar svg{width:14px; height:14px;}
header.site{background:#fff; box-shadow:0 2px 10px rgba(15,42,107,.08); position:sticky; top:0; z-index:50;}
header.site .wrap{display:flex; align-items:center; justify-content:space-between; padding:12px 16px; flex-wrap:wrap; gap:10px;}
.brand{display:flex; align-items:center; gap:12px;}
.brand .logo{width:48px; height:48px; border-radius:12px; background:linear-gradient(135deg,var(--blue),var(--saffron)); color:#fff; display:flex; align-items:center; justify-content:center; font-size:24px; font-weight:700; flex-shrink:0;}
.brand b{font-size:20px; color:var(--blue); display:block; line-height:1.2;}
.brand small{color:var(--muted); font-size:12px; letter-spacing:.5px;}
nav.main{display:flex; gap:4px; flex-wrap:wrap;}
nav.main a{padding:8px 14px; border-radius:10px; color:#334155; font-weight:600; font-size:15px;}
nav.main a:hover, nav.main a.on{background:#eff6ff; color:var(--blue);}
.btn{display:inline-flex; align-items:center; justify-content:center; gap:8px; background:var(--blue2); color:#fff; border:none; padding:11px 22px; border-radius:12px; font-size:15px; font-weight:600; cursor:pointer; font-family:inherit; transition:.2s;}
.btn:hover{background:var(--blue);}
.btn.wa{background:var(--wa);} .btn.wa:hover{background:#1da851;}
.btn.orange{background:var(--saffron);} .btn.orange:hover{background:#d97706;}
.btn.out{background:#fff; color:var(--blue2); border:2px solid var(--blue2);}
.btn.out:hover{background:#eff6ff;}
.btn svg{width:18px; height:18px;}
.btn.sm{padding:7px 14px; font-size:13px; border-radius:9px;}
.btn.danger{background:var(--red);} .btn.danger:hover{background:#b91c1c;}

/* hero */
.hero{background:linear-gradient(135deg,#0f2a6b 0%,#1e40af 55%,#2563eb 100%); color:#fff; padding:56px 0 64px; position:relative; overflow:hidden;}
.hero:after{content:''; position:absolute; right:-90px; top:-90px; width:320px; height:320px; border-radius:50%; background:rgba(255,255,255,.07);}
.hero:before{content:''; position:absolute; left:-60px; bottom:-120px; width:260px; height:260px; border-radius:50%; background:rgba(245,158,11,.15);}
.hero .wrap{position:relative; z-index:2;}
.hero .kicker{display:inline-block; background:rgba(255,255,255,.15); border:1px solid rgba(255,255,255,.3); padding:6px 14px; border-radius:99px; font-size:13px; font-weight:600; margin-bottom:16px;}
.hero h1{font-size:38px; line-height:1.25; margin-bottom:12px;}
.hero h1 span{color:#fbbf24;}
.hero p{font-size:17px; color:#dbeafe; max-width:560px; margin-bottom:24px;}
.hero .acts{display:flex; gap:12px; flex-wrap:wrap;}
.hero .chips{display:flex; gap:10px; margin-top:28px; flex-wrap:wrap;}
.chip{background:rgba(255,255,255,.12); border:1px solid rgba(255,255,255,.25); padding:8px 16px; border-radius:12px; font-size:14px; font-weight:600; display:inline-flex; align-items:center; gap:8px; white-space:nowrap;}
.chip svg{width:16px; height:16px; flex-shrink:0;}

/* sections */
section{padding:48px 0;}
.sec-h{text-align:center; margin-bottom:30px;}
.sec-h h2{font-size:28px; color:var(--blue); margin-bottom:6px;}
.sec-h p{color:var(--muted); font-size:15px;}

/* service cards */
.grid{display:grid; grid-template-columns:repeat(auto-fill,minmax(255px,1fr)); gap:16px;}
.scard{background:var(--card); border:1px solid var(--line); border-radius:16px; padding:20px; display:flex; flex-direction:column; gap:10px; transition:.2s; position:relative;}
.scard:hover{transform:translateY(-3px); box-shadow:0 10px 24px rgba(30,64,175,.12); border-color:#bfdbfe;}
.scard .ic{width:46px; height:46px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:#fff;}
.scard .ic svg{width:24px; height:24px;}
.scard h3{font-size:17px; color:var(--text);}
.scard .en{font-size:12px; color:var(--muted); margin-top:-8px;}
.scard p{font-size:13.5px; color:var(--muted); flex:1;}
.scard .fee{font-size:13px; font-weight:700; color:var(--green);}
.scard .time{font-size:12px; font-weight:600; color:#b45309; display:flex; align-items:center; gap:5px; margin-top:-6px;}
.scard .time svg{width:13px; height:13px;}
.scard .ribbon{position:absolute; top:14px; right:14px; background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:700; padding:4px 10px; border-radius:99px;}

/* steps */
.steps{display:grid; grid-template-columns:repeat(auto-fit,minmax(230px,1fr)); gap:16px;}
.step{background:var(--card); border:1px solid var(--line); border-radius:16px; padding:22px; text-align:center;}
.step .no{width:44px; height:44px; border-radius:50%; background:#eff6ff; color:var(--blue2); font-weight:800; font-size:19px; display:flex; align-items:center; justify-content:center; margin:0 auto 12px;}
.step h3{font-size:16px; margin-bottom:6px;}
.step p{font-size:13.5px; color:var(--muted);}

/* features */
.feats{display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:16px;}
.feat{background:var(--card); border:1px solid var(--line); border-radius:16px; padding:20px;}
.feat .fi{width:40px; height:40px; border-radius:10px; background:#fef3c7; color:#b45309; display:flex; align-items:center; justify-content:center; margin-bottom:10px;}
.feat .fi svg{width:20px; height:20px;}
.feat h3{font-size:15.5px; margin-bottom:4px;}
.feat p{font-size:13.5px; color:var(--muted);}

/* contact */
.contact{background:var(--card); border:1px solid var(--line); border-radius:18px; padding:26px; display:grid; grid-template-columns:repeat(auto-fit,minmax(230px,1fr)); gap:16px;}
.cbox{display:flex; gap:12px; align-items:flex-start;}
.cbox .ci{width:42px; height:42px; border-radius:12px; background:#eff6ff; color:var(--blue2); display:flex; align-items:center; justify-content:center; flex-shrink:0;}
.cbox .ci svg{width:20px; height:20px;}
.cbox b{display:block; font-size:14px;}
.cbox span{color:var(--muted); font-size:14px;}

/* service detail */
.crumbs{font-size:13px; color:var(--muted); padding:16px 0 0;}
.crumbs a{color:var(--muted);}
.svc-head{background:var(--card); border:1px solid var(--line); border-radius:18px; padding:24px; margin:16px 0; display:flex; gap:16px; align-items:flex-start; flex-wrap:wrap;}
.svc-head .ic{width:60px; height:60px; border-radius:14px; display:flex; align-items:center; justify-content:center; color:#fff; flex-shrink:0;}
.svc-head .ic svg{width:30px; height:30px;}
.svc-head h1{font-size:24px; color:var(--blue);}
.svc-head .en{color:var(--muted); font-size:14px;}
.svc-head p{margin-top:8px; font-size:14.5px; color:#475569; max-width:640px;}
.fee-tag{margin-left:auto; text-align:center; background:#f0fdf4; border:1px solid #bbf7d0; color:var(--green); border-radius:14px; padding:10px 18px;}
.fee-tag b{font-size:22px; display:block;}
.fee-tag small{font-size:11.5px; color:var(--muted);}
.note{background:#fffbeb; border:1px solid #fde68a; color:#92400e; padding:12px 16px; border-radius:12px; font-size:14px; margin-bottom:16px;}
.cols{display:grid; grid-template-columns:1fr 1.4fr; gap:18px; align-items:start;}
@media(max-width:860px){ .cols{grid-template-columns:1fr;} }
.panel{background:var(--card); border:1px solid var(--line); border-radius:18px; padding:22px;}
.panel h2{font-size:18px; color:var(--blue); margin-bottom:14px; display:flex; align-items:center; gap:8px;}
.panel h2 svg{width:20px; height:20px; flex-shrink:0;}
.doc-link svg{width:15px; height:15px; flex-shrink:0;}
.dlist{list-style:none;}
.dlist li{display:flex; gap:10px; padding:9px 0; border-bottom:1px dashed var(--line); font-size:14.5px; align-items:flex-start;}
.dlist li:last-child{border:none;}
.dlist .ck{color:var(--green); flex-shrink:0; margin-top:3px;}
.dlist .ck svg{width:16px; height:16px; display:block;}
.dlist small{display:block; color:var(--muted); font-size:12px;}

/* forms */
.form-grid{display:grid; grid-template-columns:1fr 1fr; gap:14px;}
@media(max-width:640px){ .form-grid{grid-template-columns:1fr;} }
.fg label{display:block; font-size:13.5px; font-weight:600; margin-bottom:5px; color:#334155;}
.fg label i{color:var(--red); font-style:normal;}
.fg input,.fg select,.fg textarea{width:100%; padding:11px 13px; border:1.5px solid #cbd5e1; border-radius:11px; font-size:15px; font-family:inherit; background:#fff; color:var(--text);}
.fg input:focus,.fg select:focus,.fg textarea:focus{outline:none; border-color:var(--blue2); box-shadow:0 0 0 3px rgba(37,99,235,.12);}
.fg small{color:var(--muted); font-size:11.5px; display:block; margin-top:3px;}
.fg.full{grid-column:1/-1;}
.fsec{grid-column:1/-1; font-size:15px; font-weight:700; color:var(--blue); border-top:1.5px solid var(--line); padding-top:16px; margin-top:6px; display:flex; align-items:center; gap:8px;}
.file-in{padding:9px !important; font-size:13px !important; background:#f8fafc !important;}
.err{background:#fef2f2; border:1px solid #fecaca; color:#b91c1c; padding:12px 16px; border-radius:12px; margin-bottom:16px; font-size:14px;}
.ok{background:#f0fdf4; border:1px solid #bbf7d0; color:#166534; padding:12px 16px; border-radius:12px; margin-bottom:16px; font-size:14px;}

/* status / receipt */
.status-card{background:var(--card); border:1px solid var(--line); border-radius:18px; padding:26px; max-width:720px; margin:0 auto;}
.searchbox{display:flex; gap:10px; max-width:520px; margin:0 auto;}
.searchbox input{flex:1; padding:12px 15px; border:1.5px solid #cbd5e1; border-radius:12px; font-size:15px; text-transform:uppercase;}
.searchbox input:focus{outline:none; border-color:var(--blue2);}
.big-receipt{background:linear-gradient(135deg,#0f2a6b,#1e40af); color:#fff; border-radius:16px; padding:20px 24px; text-align:center; margin-bottom:20px;}
.big-receipt small{color:#93c5fd; font-size:12px; letter-spacing:1px;}
.big-receipt b{font-size:30px; letter-spacing:2px; display:block;}
.kv{display:grid; grid-template-columns:170px 1fr; gap:6px 14px; font-size:14.5px;}
.kv dt{color:var(--muted);} .kv dd{font-weight:600;}
.badge{display:inline-block; padding:5px 13px; border-radius:99px; font-size:12.5px; font-weight:700;}
.st-approval{background:#e0e7ff; color:#4338ca;}
.st-pending{background:#fef3c7; color:#92400e;}
.st-processing{background:#dbeafe; color:#1e40af;}
.st-completed{background:#dcfce7; color:#166534;}
.st-cancelled{background:#fee2e2; color:#991b1b;}
.timeline{display:flex; margin:22px 0 8px;}
.timeline .tnode{flex:1; text-align:center; position:relative; font-size:12px; color:var(--muted);}
.timeline .tnode:before{content:''; width:16px; height:16px; border-radius:50%; background:#e2e8f0; margin:0 auto 6px; display:block; position:relative; z-index:2; border:3px solid #fff; box-shadow:0 0 0 1.5px #cbd5e1;}
.timeline .tnode:after{content:''; position:absolute; top:8px; left:-50%; width:100%; height:2px; background:#e2e8f0; z-index:1;}
.timeline .tnode:first-child:after{display:none;}
.timeline .tnode.done:before{background:var(--green); box-shadow:0 0 0 1.5px var(--green);}
.timeline .tnode.done{color:var(--green); font-weight:700;}
.timeline .tnode.done:after{background:var(--green);}
.docline{display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px dashed var(--line); font-size:14px;}
.docline:last-child{border:none;}
.print-area{display:none;}

/* footer */
footer.site{background:#0f2a6b; color:#93a7d9; padding:36px 0 90px; margin-top:30px; font-size:14px;}
footer.site .cols{display:grid; grid-template-columns:1.4fr 1fr 1fr; gap:24px;}
@media(max-width:720px){ footer.site .cols{grid-template-columns:1fr;} }
footer.site h4{color:#fff; margin-bottom:10px; font-size:15px;}
footer.site a{color:#bfdbfe; display:block; padding:3px 0;}
footer.site .copy{border-top:1px solid rgba(255,255,255,.12); margin-top:22px; padding-top:16px; font-size:12.5px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;}
footer.site .copy a{display:inline;}

/* floating buttons */
.floats{position:fixed; right:16px; bottom:18px; display:flex; flex-direction:column; gap:10px; z-index:60;}
.floats a{width:54px; height:54px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; box-shadow:0 8px 20px rgba(0,0,0,.25);}
.floats a svg{width:24px; height:24px;}
.floats .fwa{background:var(--wa);} .floats .fcall{background:var(--blue2);}

/* admin */
.adm-wrap{max-width:1150px; margin:24px auto; padding:0 16px;}
.stat-grid{display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:12px; margin-bottom:18px;}
.stat{background:#fff; border:1px solid var(--line); border-radius:14px; padding:16px; text-align:center;}
.stat b{font-size:26px; display:block;}
.stat span{font-size:12.5px; color:var(--muted);}
.stat.blue b{color:var(--blue2);} .stat.amber b{color:#b45309;} .stat.green b{color:var(--green);} .stat.red b{color:var(--red);}
.filters{display:flex; gap:10px; flex-wrap:wrap; margin-bottom:14px;}
.filters select,.filters input{padding:9px 12px; border:1.5px solid #cbd5e1; border-radius:10px; font-size:14px; font-family:inherit;}
table.tbl{width:100%; background:#fff; border:1px solid var(--line); border-radius:14px; overflow:hidden; border-collapse:separate; border-spacing:0; font-size:14px;}
table.tbl th{background:#f1f5f9; text-align:left; padding:10px 12px; font-size:12.5px; color:#475569; text-transform:uppercase; letter-spacing:.4px;}
table.tbl td{padding:10px 12px; border-top:1px solid var(--line); vertical-align:top;}
table.tbl tr:hover td{background:#f8fafc;}
.table-scroll{overflow-x:auto; border-radius:14px;}
.login-box{max-width:400px; margin:60px auto; background:#fff; border:1px solid var(--line); border-radius:18px; padding:30px;}
.login-box h1{font-size:22px; color:var(--blue); margin-bottom:6px;}
.login-box p{color:var(--muted); font-size:13.5px; margin-bottom:18px;}
.doc-link{display:inline-flex; align-items:center; gap:6px; background:#eff6ff; color:var(--blue2); padding:6px 12px; border-radius:9px; font-size:13px; font-weight:600; margin:4px 6px 0 0;}
.doc-link:hover{background:#dbeafe;}

/* hero slider (yojanas rotate) */
.hslider{position:relative; min-height:300px;}
.hslide{position:absolute; inset:0; opacity:0; visibility:hidden; transition:opacity .7s ease, visibility .7s; display:flex; flex-direction:column; justify-content:center; z-index:1;}
.hslide.on{opacity:1; visibility:visible; z-index:2;}
.hslide .kicker{display:inline-block; width:fit-content; background:rgba(255,255,255,.15); border:1px solid rgba(255,255,255,.3); padding:6px 14px; border-radius:99px; font-size:13px; font-weight:600; margin-bottom:14px;}
.hslide h1{font-size:36px; line-height:1.25; margin:0 0 12px; color:#fff; max-width:660px;}
.hslide h1 span{color:#fbbf24;}
.hslide p{font-size:16.5px; color:#dbeafe; max-width:580px; margin-bottom:20px;}
.hslide .acts{display:flex; gap:12px; flex-wrap:wrap;}
.hdots{display:flex; gap:8px; justify-content:center; margin-top:16px; position:relative; z-index:3;}
.hdots button{width:10px; height:10px; border-radius:99px; border:none; background:rgba(255,255,255,.35); cursor:pointer; padding:0; transition:.25s;}
.hdots button.on{background:#fbbf24; width:28px;}
.hero .chips{margin-top:18px;}
/* hero banner photo slide (admin-uploaded) */
.hslide.imgslide{padding:0;}
.hslide.imgslide .imgov{position:absolute; inset:0; background:linear-gradient(rgba(15,23,42,.5), rgba(15,23,42,.82)); z-index:1;}
.hslide.imgslide .imgbody{position:relative; z-index:2; width:100%;}
.harrow{position:absolute; top:50%; transform:translateY(-50%); z-index:4; background:rgba(15,23,42,.35); border:1px solid rgba(255,255,255,.4); color:#fff; width:40px; height:40px; border-radius:99px; font-size:22px; line-height:1; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:.2s; padding:0;}
.harrow:hover{background:rgba(15,23,42,.7);}
.harrow.prev{left:10px;}
.harrow.next{right:10px;}
@media(max-width:640px){ .harrow{display:none;} }
.agent-sec{background:linear-gradient(135deg,#064e3b 0%,#059669 100%); color:#fff;}
.agent-sec .sec-h h2{color:#fff;}
.agent-sec .sec-h p{color:#d1fae5;}
.perk{background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.22); border-radius:16px; padding:16px 18px;}
.perk h3{font-size:16px; margin-bottom:6px; display:flex; align-items:center; gap:8px;}
.perk p{font-size:13.5px; color:#d1fae5; line-height:1.55;}
.perk svg{width:18px; height:18px;}

/* pay badge (public + admin dono me) */
.pay-badge{display:inline-block; font-size:12px; font-weight:700; padding:3px 10px; border-radius:99px; white-space:nowrap;}
.pay-badge.paid{background:#dcfce7; color:#166534;}
.pay-badge.due{background:#fee2e2; color:#b91c1c;}

/* UPI payment panel (public form) */
.pay-panel{background:#fff7ed; border:1.5px solid #fdba74; border-radius:14px; padding:16px 18px;}
.pay-panel h3{margin:0 0 8px; color:#9a3412; font-size:16px; display:flex; align-items:center; gap:8px;}
.pay-panel h3 svg{width:18px; height:18px;}
.upi-row{display:flex; gap:16px; align-items:center; flex-wrap:wrap; margin:12px 0 14px;}
.upi-qr{background:#fff; border:1px solid #fdba74; border-radius:12px; padding:7px; width:124px; height:124px; flex-shrink:0;}
.upi-qr img{width:100%; height:100%; display:block;}
.upi-id{display:inline-flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:16px; font-weight:800; color:#9a3412; background:#fff; border:1.5px dashed #fdba74; border-radius:10px; padding:8px 12px;}
.upi-id button{border:none; background:#9a3412; color:#fff; border-radius:8px; padding:6px 12px; font-size:12.5px; cursor:pointer; font-family:inherit;}

/* mobile status results */
.mres{display:flex; justify-content:space-between; align-items:center; gap:10px; background:var(--card); border:1px solid var(--line); border-radius:14px; padding:13px 16px; margin-bottom:10px; flex-wrap:wrap;}
.mres b{color:var(--blue);}
.mres small{color:var(--muted);}

/* agent login bar on form pages */
.agent-bar{background:#eff6ff; border:1.5px solid #bfdbfe; border-radius:14px; padding:12px 16px; margin:14px 0 0; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; font-size:14px; color:#1e3a8a;}
.agent-bar b{color:var(--blue);}
.agent-bar svg{width:16px; height:16px; vertical-align:-2px;}

/* app install page */
.app-hero{text-align:center; padding:44px 0 30px;}
.app-hero .appic{width:96px; height:96px; border-radius:22px; margin:0 auto 14px; box-shadow:0 14px 30px rgba(30,64,175,.25);}
.app-hero h1{font-size:30px; color:var(--blue); margin-bottom:8px;}
.app-hero p{color:var(--muted); font-size:15px; max-width:520px; margin:0 auto;}
.app-cta{display:flex; flex-direction:column; align-items:center; gap:10px; margin:22px 0 6px;}
.app-cta .btn{font-size:17px; padding:14px 34px;}
.app-note{font-size:13px; color:var(--muted);}
.app-cols{display:grid; grid-template-columns:1fr 1fr; gap:16px;}
.app-card{background:var(--card); border:1px solid var(--line); border-radius:16px; padding:22px;}
.app-card h3{color:var(--blue); font-size:17px; margin-bottom:12px; display:flex; align-items:center; gap:8px;}
.app-card ol{padding-left:20px; font-size:14.5px; color:#334155;}
.app-card ol li{margin-bottom:8px;}
.app-feat{background:#fff; border-top:1px solid var(--line);}
.app-feat .fgrid{display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:14px;}
.app-feat .fitem{background:var(--card); border:1px solid var(--line); border-radius:14px; padding:16px; font-size:14px; color:#334155;}
.app-feat .fitem b{display:block; color:var(--blue); margin-bottom:4px;}
@media(max-width:640px){
  .hero h1{font-size:28px;}
  .hero{padding:40px 0 48px;}
  .hslide h1{font-size:25px;}
  .hslider{min-height:330px;}
  section{padding:34px 0;}
  .kv{grid-template-columns:1fr; gap:2px;}
  .kv dt{margin-top:8px;}
  .fee-tag{margin-left:0;}
  .app-cols{grid-template-columns:1fr;}
}
@media print{
  header.site, footer.site, .floats, .topbar, .no-print{display:none !important;}
  body{background:#fff;}
  .status-card{border:none; max-width:100%;}
}
`;

// ---------- layout ----------
function layout(title, bodyHtml, active = '') {
  const nav = [
    ['/', 'होम', 'home'],
    ['/sevayen', 'सेवाएँ', 'services'],
    ['/voter-list', 'मतदाता सूची', 'voterlist'],
    ['/status', 'स्टेटस चेक', 'status'],
    ['/agent-banein', 'एजेंट बनें', 'agentjoin'],
    ['/#contact', 'संपर्क', 'contact'],
  ].map(([href, label, key]) => `<a href="${href}" class="${active === key ? 'on' : ''}">${label}</a>`).join('');

  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} | ${config.BRAND.en}</title>
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#1e40af">
<meta name="description" content="${esc(config.BRAND.hi)} — ${esc(config.BRAND.tagline)} आय, जाति, निवास प्रमाण पत्र, PAN, ई-श्रम, राशन कार्ड, MSME, GST और सभी मुख्यमंत्री योजनाएँ।">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="जन सेवा">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body>
<div class="topbar">
  <div class="wrap">
    <span>दस्तावेज़ घर बैठे भेजें — फॉर्म हम भर देंगे</span>
    <span style="display:inline-flex; gap:14px; align-items:center;">
      <a href="/app">${I.phone} ऐप डाउनलोड करें</a>
      <a href="https://wa.me/${config.WHATSAPP}" target="_blank" rel="noopener">${I.chat} WhatsApp: ${esc(config.PHONE_DISPLAY)}</a>
    </span>
  </div>
</div>
<header class="site">
  <div class="wrap">
    <a href="/" class="brand">
      <div class="logo">ह</div>
      <div><b>${esc(config.BRAND.hi)}</b><small>${esc(config.BRAND.en.toUpperCase())}</small></div>
    </a>
    <nav class="main">${nav}</nav>
  </div>
</header>
${bodyHtml}
<footer class="site">
  <div class="wrap">
    <div class="cols">
      <div>
        <h4>${esc(config.BRAND.hi)} — ${esc(config.BRAND.en)}</h4>
        <p>${esc(config.BRAND.tagline)} सभी सरकारी फॉर्म और सेवाएँ — आय, जाति, निवास प्रमाण पत्र, PAN, ई-श्रम, राशन कार्ड, MSME, GST, ITR और सभी मुख्यमंत्री योजनाएँ।</p>
      </div>
      <div>
        <h4>जरूरी लिंक</h4>
        <a href="/app">मोबाइल ऐप डाउनलोड करें</a>
        <a href="/agent-banein">एजेंट बनें (कमीशन कमाएँ)</a>
        <a href="/sevayen">सभी सेवाएँ</a>
        <a href="/status">फॉर्म स्टेटस चेक करें</a>
        <a href="/#contact">संपर्क करें</a>
      </div>
      <div>
        <h4>संपर्क</h4>
        <a href="https://wa.me/${config.WHATSAPP}" target="_blank" rel="noopener">WhatsApp: ${esc(config.PHONE_DISPLAY)}</a>
        <span style="display:block;padding:3px 0;color:#64748b">केवल WhatsApp पर संपर्क करें</span>
        ${config.TIMING ? `<span style="display:block;padding:3px 0">समय: ${esc(config.TIMING)}</span>` : ''}
        ${config.ADDRESS ? `<span style="display:block;padding:3px 0">पता: ${esc(config.ADDRESS)}</span>` : ''}
      </div>
    </div>
    <div class="copy">
      <span>© ${new Date().getFullYear()} ${esc(config.BRAND.en)} — सभी अधिकार सुरक्षित</span>
      <a href="/login" style="color:#64748b;">एजेंट / एडमिन लॉगिन</a>
    </div>
  </div>
</footer>
<div class="floats">
  <a class="fwa" href="https://wa.me/${config.WHATSAPP}?text=${encodeURIComponent('नमस्ते! मुझे सेवा के बारे में जानकारी चाहिए।')}" target="_blank" rel="noopener" title="WhatsApp">${I.chat}</a>
</div>
<script>
// ---------- PWA: install prompt + service worker ----------
(function(){
  var deferred = null;
  function anyBtn(){ return document.querySelectorAll('.js-install').length; }
  function showBtns(){
    document.querySelectorAll('.js-install').forEach(function(b){
      b.style.display = 'inline-flex';
      b.addEventListener('click', function(ev){
        ev.preventDefault();
        if (deferred) {
          deferred.prompt();
          deferred.userChoice.then(function(){ deferred = null; });
        } else {
          location.href = '/app';
        }
      });
    });
  }
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault();
    deferred = e;
    showBtns();
  });
  if (anyBtn() && deferred) showBtns();
  // iOS pe button hamesha dikhe (instructions page par le jayega)
  if (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) showBtns();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('/sw.js').catch(function(){});
    });
  }
})();
</script>
</body>
</html>`;
}

// ---------- home ----------
// slide photo URL: 'uploads/x.jpg' (blob/disk) -> public /slide-img/x.jpg
function slideImgUrl(img) {
  const s = String(img || '').trim();
  if (!s) return '';
  if (s.startsWith('uploads/')) return '/slide-img/' + encodeURIComponent(s.slice('uploads/'.length));
  return s;
}

function homePage(services, settings) {
  const rate = config.DEFAULT_COMMISSION || 20;
  const slides = (settings && Array.isArray(settings.heroSlides) && settings.heroSlides.length)
    ? settings.heroSlides
    : require('./db').DEFAULT_SLIDES;
  // admin ne hero banner photo upload kiya to wohi pehli slide
  const slideList = [];
  if (settings && settings.heroBanner) {
    slideList.push(`
    <div class="hslide imgslide on" style="background-image:url('/hero-banner?ts=${Date.now()}')">
      <div class="imgov"></div>
      <div class="imgbody">
        <span class="kicker">${esc(config.BRAND.hi)}</span>
        <h1>घर बैठे <span>सरकारी काम</span></h1>
        <p>${esc(config.BRAND.tagline)}</p>
        <div class="acts">
          <a class="btn orange" href="/sevayen">सभी सेवाएँ देखें</a>
          <a class="btn wa" href="https://wa.me/${config.WHATSAPP}" target="_blank" rel="noopener">${I.chat} WhatsApp करें</a>
        </div>
      </div>
    </div>`);
  }
  slides.forEach((sl) => {
    const bg = slideImgUrl(sl.img);
    slideList.push(`
    <div class="hslide${bg ? ' imgslide' : ''}${slideList.length === 0 ? ' on' : ''}"${bg ? ` style="background-image:url('${bg}'); background-size:cover; background-position:center;"` : ''}>
      ${bg ? '<div class="imgov"></div>' : ''}
      <div class="${bg ? 'imgbody' : ''}">
        <span class="kicker">${esc(sl.badge || 'सरकारी योजना')}</span>
        <h1>${esc(sl.title)}</h1>
        ${sl.sub ? `<p>${esc(sl.sub)}</p>` : ''}
        <div class="acts">
          <a class="btn orange" href="${esc(sl.cta || '/sevayen')}">${esc(sl.ctaLabel || 'अभी आवेदन करें')}</a>
          <a class="btn wa" href="https://wa.me/${config.WHATSAPP}" target="_blank" rel="noopener">${I.chat} WhatsApp करें</a>
        </div>
      </div>
    </div>`);
  });
  const slideHtml = slideList.join('');
  const dots = slideList.map((_, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" onclick="hgo(${i})" aria-label="स्लाइड ${i + 1}"></button>`).join('');
  const slider = slideList.length ? `
    <div class="hslider" id="hslider">${slideHtml}
      <button type="button" class="harrow prev" id="hprev" aria-label="पिछली स्लाइड">‹</button>
      <button type="button" class="harrow next" id="hnext" aria-label="अगली स्लाइड">›</button>
    </div>
    ${slideList.length > 1 ? `<div class="hdots" id="hdots">${dots}</div>` : ''}
  ` : '';
  const cards = services.map((s) => `
    <div class="scard">
      ${s.badge ? `<span class="ribbon">${esc(s.badge)}</span>` : ''}
      <div class="ic" style="background:${s.color}">${I[s.icon]}</div>
      <h3>${esc(s.name)}</h3>
      <div class="en">${esc(s.nameEn)}</div>
      <p>${esc(s.short)}</p>
      <div class="fee">सेवा शुल्क: ${esc(s.fee)} ${s.feeNote ? `· <small style="color:var(--muted);font-weight:500">${esc(s.feeNote)}</small>` : ''}</div>
      ${s.time ? `<div class="time">${I.clock} ${esc(s.time)}</div>` : ''}
      <a class="btn sm" href="${s.href || '/seva/' + s.slug}">${s.href ? 'अभी खोजें — फ्री' : 'फॉर्म भरें'}</a>
    </div>`).join('');

  const body = `
<section class="hero">
  <div class="wrap">
    ${slider}
    <div class="chips">
      <span class="chip">${services.length}+ सेवाएँ</span>
      <span class="chip">घर बैठे आवेदन</span>
      <span class="chip">दस्तावेज़ की पूरी सूची</span>
      <span class="chip">स्टेटस चेक सुविधा</span>
      <span class="chip">UPI भुगतान</span>
      <a class="chip chip-app" href="/agent-banein" style="color:#fff; font-weight:700;">${I.rupee} एजेंट बनें — हर फॉर्म पर ₹${rate} कमीशन</a>
      <a class="chip chip-app" href="/app" style="color:#fff; font-weight:700;">${I.phone} ऐप डाउनलोड करें — Mobile App</a>
    </div>
  </div>
</section>
<script>
(function(){
  var sl = document.querySelectorAll('#hslider .hslide');
  var dots = document.querySelectorAll('#hdots button');
  if (sl.length < 2) return;
  var i = 0, timer = null;
  function go(n){
    sl[i].classList.remove('on');
    if (dots[i]) dots[i].classList.remove('on');
    i = (n + sl.length) % sl.length;
    sl[i].classList.add('on');
    if (dots[i]) dots[i].classList.add('on');
  }
  function play(){ if (timer) clearInterval(timer); timer = setInterval(function(){ go(i + 1); }, 4500); }
  window.hgo = function(n){ go(n); play(); };
  play();
  var prev = document.getElementById('hprev'), next = document.getElementById('hnext');
  if (prev) prev.addEventListener('click', function(){ window.hgo(i - 1); });
  if (next) next.addEventListener('click', function(){ window.hgo(i + 1); });
  var box = document.getElementById('hslider');
  if (box) {
    var x0 = null;
    box.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    box.addEventListener('touchend', function(e){
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) window.hgo(i + (dx < 0 ? 1 : -1));
      x0 = null;
    }, {passive:true});
    box.addEventListener('mouseenter', function(){ if (timer) clearInterval(timer); });
    box.addEventListener('mouseleave', play);
  }
})();
</script>

<section id="services">
  <div class="wrap">
    <div class="sec-h"><h2>हमारी सेवाएँ — Our Services</h2><p>हर सेवा का अलग फॉर्म — क्लिक करें और 5 मिनट में आवेदन पूरा करें</p></div>
    <div class="grid">${cards}</div>
  </div>
</section>

<section style="background:#fff; border-top:1px solid var(--line);">
  <div class="wrap">
    <div class="sec-h"><h2>कैसे काम करता है? — How It Works</h2><p>सिर्फ 3 आसान स्टेप</p></div>
    <div class="steps">
      <div class="step"><div class="no">1</div><h3>सेवा चुनें</h3><p>ऊपर से अपनी ज़रूरी सेवा चुनें — वहाँ दस्तावेज़ की पूरी सूची भी दिखेगी।</p></div>
      <div class="step"><div class="no">2</div><h3>फॉर्म + दस्तावेज़ भेजें</h3><p>घर बैठे ऑनलाइन फॉर्म भरें और दस्तावेज़ की फोटो/PDF अपलोड कर दें।</p></div>
      <div class="step"><div class="no">3</div><h3>हम आवेदन भर देंगे</h3><p>हम आपका सरकारी पोर्टल फॉर्म भरकर आवेदन जमा कर देंगे। रसीद नंबर से स्टेटस चेक करें।</p></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-h"><h2>हम क्यों बेहतर हैं? — Why Us</h2></div>
    <div class="feats">
      <div class="feat"><div class="fi">${I.home}</div><h3>घर बैठे आवेदन</h3><p>केंद्र आने की ज़रूरत नहीं — फोन से भी काम हो जाएगा।</p></div>
      <div class="feat"><div class="fi">${I.doc}</div><h3>सही दस्तावेज़ सूची</h3><p>हर सेवा के लिए ज़रूरी दस्तावेज़ पहले ही साफ-साफ दिख जाते हैं।</p></div>
      <div class="feat"><div class="fi">${I.receipt}</div><h3>रसीद + स्टेटस चेक</h3><p>हर आवेदन की रसीद मिलेगी, स्टेटस ऑनलाइन चेक किया जा सकता है।</p></div>
      <div class="feat"><div class="fi">${I.shield}</div><h3>भरोसेमंद सेवा</h3><p>आपकी जानकारी सिर्फ फॉर्म भरने के काम में इस्तेमाल होती है।</p></div>
    </div>
  </div>
</section>

<section class="agent-sec" id="agent-join">
  <div class="wrap">
    <div class="sec-h"><h2>एजेंट बनें और कमाई करें — Become an Agent</h2><p>बाहर से भी कोई भी जुड़ सकता है — फ्री रजिस्ट्रेशन, हर फॉर्म पर कमीशन।</p></div>
    <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:14px;">
      <div class="perk"><h3>${I.rupee} हर फॉर्म पर ₹${rate}</h3><p>आपने जितने आवेदन भरे — उतना कमीशन। 10 फॉर्म = ₹${rate * 10}, 50 फॉर्म = ₹${rate * 50}।</p></div>
      <div class="perk"><h3>${I.check} फ्री रजिस्ट्रेशन — ₹0</h3><p>कोई चार्ज नहीं। सिर्फ नाम + मोबाइल + password डालें और सीधा एजेंट पैनल पाएँ।</p></div>
      <div class="perk"><h3>${I.receipt} अपना पूरा रिकॉर्ड</h3><p>आपने कौन-कौन से फॉर्म भरे, कितना कमीशन कमाया — सब आपके पैनल में दिखेगा।</p></div>
      <div class="perk"><h3>${I.clock} घर से काम</h3><p>गाँव-मोहल्ले में लोगों का फॉर्म भरकर दुकान को भेज दें — बाकी काम हम करेंगे।</p></div>
    </div>
    <div style="text-align:center; margin-top:22px;">
      <a class="btn orange" href="/agent-banein" style="font-size:17px; padding:14px 34px;">फ्री में एजेंट बनें — ₹0</a>
      <a class="btn" href="/login" style="background:rgba(255,255,255,.15); border-color:rgba(255,255,255,.35); color:#fff;">पहले से एजेंट हैं? लॉगिन करें</a>
    </div>
  </div>
</section>

<section id="contact" style="background:#fff; border-top:1px solid var(--line);">
  <div class="wrap">
    <div class="sec-h"><h2>संपर्क करें — Contact Us</h2><p>कोई भी शक हो तो सीधे बात करें</p></div>
    <div class="contact">
      <div class="cbox"><div class="ci" style="background:#dcfce7;color:#16a34a">${I.chat}</div><div><b>WhatsApp — केवल WhatsApp</b><span><a href="https://wa.me/${config.WHATSAPP}?text=${encodeURIComponent('नमस्ते! मुझे सेवा के बारे में जानकारी चाहिए।')}" target="_blank" rel="noopener">${esc(config.PHONE_DISPLAY)}</a></span></div></div>
      ${config.TIMING ? `<div class="cbox"><div class="ci">${I.receipt}</div><div><b>समय / Timing</b><span>${esc(config.TIMING)}</span></div></div>` : ''}
      ${config.ADDRESS ? `<div class="cbox"><div class="ci">${I.home}</div><div><b>पता / Address</b><span>${esc(config.ADDRESS)}</span></div></div>` : ''}
    </div>
  </div>
</section>`;
  return layout(config.BRAND.hi + ' — घर बैठे सरकारी काम', body, 'home');
}

// ---------- services list ----------
function servicesPage(services) {
  const cards = services.map((s) => `
    <div class="scard">
      ${s.badge ? `<span class="ribbon">${esc(s.badge)}</span>` : ''}
      <div class="ic" style="background:${s.color}">${I[s.icon]}</div>
      <h3>${esc(s.name)}</h3>
      <div class="en">${esc(s.nameEn)}</div>
      <p>${esc(s.short)}</p>
      <div class="fee">सेवा शुल्क: ${esc(s.fee)} ${s.feeNote ? `· <small style="color:var(--muted);font-weight:500">${esc(s.feeNote)}</small>` : ''}</div>
      ${s.time ? `<div class="time">${I.clock} ${esc(s.time)}</div>` : ''}
      <a class="btn sm" href="${s.href || '/seva/' + s.slug}">${s.href ? 'अभी खोजें — फ्री' : 'फॉर्म भरें'}</a>
    </div>`).join('');
  const body = `
<section class="hero" style="padding:36px 0 40px;"><div class="wrap">
  <h1 style="font-size:30px;">सभी सेवाएँ — All Services</h1>
  <p>जो सेवा चाहिए उस पर क्लिक करें — दस्तावेज़ की सूची और फॉर्म वहीं मिलेगा।</p>
</div></section>
<section><div class="wrap"><div class="grid">${cards}</div></div></section>`;
  return layout('सभी सेवाएँ', body, 'services');
}

// ---------- field html ----------
function fieldHtml(f) {
  const req = f.required ? '<i> *</i>' : '';
  if (f.type === 'select') {
    return `<div class="fg"><label>${esc(f.label)}${req}</label>
      <select name="${f.name}" ${f.required ? 'required' : ''}>
        <option value="">— चुनें —</option>
        ${f.options.map((o) => `<option>${esc(o)}</option>`).join('')}
      </select></div>`;
  }
  // confirm checkbox — शर्त स्वीकार (जैसे: आधार में मोबाइल लिंक है) — चुनना ज़रूरी
  if (f.type === 'confirm') {
    return `<div class="fg full" style="background:#fff7ed; border:1.5px solid #fed7aa; border-radius:12px; padding:12px 14px;">
      <label style="display:flex; align-items:flex-start; gap:10px; margin:0; font-weight:600; font-size:14.5px;">
        <input type="checkbox" name="${f.name}" value="1" ${f.required ? 'required' : ''} style="width:22px; height:22px; margin-top:1px; flex:none;">
        <span>${esc(f.label)} ${req}</span>
      </label>
    </div>`;
  }
  const len = f.len ? `minlength="${f.len}" maxlength="${f.len}"` : '';
  const pat = f.pattern ? ` pattern="${f.pattern}"` : '';
  return `<div class="fg"><label>${esc(f.label)}${req}</label>
    <input type="${f.type}" name="${f.name}" placeholder="${esc(f.ph || '')}" ${f.required ? 'required' : ''} ${len}${pat}>
    ${f.len ? `<small>${f.len} अंक</small>` : ''}</div>`;
}

// service fee ka number (UPI amount ke liye) — '₹5,000' -> 5000
function feeAmount(svc) {
  const m = String(svc.fee || '').replace(/,/g, '').match(/(\d+)/);
  return m ? Number(m[1]) : 150;
}

// ---------- service detail + form ----------
function serviceDetailPage(svc, session, settings) {
  const docItem = (d) => `<li><span class="ck">${I.check}</span><span>${esc(d)}</span></li>`;
  const docList = svc.areaType
    ? `
      <div style="background:#f0fdf4; border:1.5px solid #bbf7d0; border-radius:12px; padding:12px 14px; margin-bottom:12px;">
        <b style="color:#166534; display:block; margin-bottom:8px;">ग्रामीण आवेदक के लिए (Village)</b>
        <ul class="dlist" style="margin:0;">${svc.docsRural.map(docItem).join('')}</ul>
      </div>
      <div style="background:#eff6ff; border:1.5px solid #bfdbfe; border-radius:12px; padding:12px 14px;">
        <b style="color:#1d4ed8; display:block; margin-bottom:8px;">शहरी आवेदक के लिए (City / Town)</b>
        <ul class="dlist" style="margin:0;">${svc.docsUrban.map(docItem).join('')}</ul>
      </div>`
    : svc.docs.map(docItem).join('');

  // सभी अपलोड स्लॉट अब वैकल्पिक — बिना दस्तावेज़ भी फॉर्म जमा होगा
  const uploads = svc.docUploads.map((d, i) => {
    const o = typeof d === 'string' ? { label: d } : d;
    const areaAttr = o.area ? ` data-area="${o.area}"` : '';
    return `
    <div class="fg full upl"${areaAttr}>
      <label>${esc(o.label)} — फोटो / PDF <i style="color:var(--muted);font-weight:500">(वैकल्पिक — हो तो दें)</i></label>
      <input type="file" name="doc${i}" accept="image/*,.pdf" class="file-in">
      <small>अभी नहीं है तो खाली छोड़ दें — फॉर्म बिना इसके भी जमा हो जाएगा, दस्तावेज़ बाद में WhatsApp (${config.PHONE_DISPLAY}) पर भेज दें। (फोटो अपने आप छोटी हो जाएगी) JPG / PNG / PDF — हर फाइल 3 MB तक।</small>
    </div>`;
  }).join('');

  // बिना दस्तावेज़ भी जमा होगा — साफ संदेश
  const noDocNote = `
          <div class="fg full" style="background:#ecfdf5; border:1.5px solid #6ee7b7; color:#065f46; border-radius:12px; padding:12px 14px; font-size:13.5px; font-weight:600;">
            ${I.doc} दस्तावेज़ अभी नहीं हैं? कोई बात नहीं — <b>बिना दस्तावेज़ अपलोड किए भी नीचे से फॉर्म जमा करें</b>। दस्तावेज़ की फोटो बाद में WhatsApp (${config.PHONE_DISPLAY}) पर भेज दें — हम फॉर्म भरने का काम शुरू कर देंगे।
          </div>`;

  // ---------- UPI payment (sirf public / bahar se — agent ya admin login ho to nahi) ----------
  const upiId = (settings && settings.upiId) || config.DEFAULT_UPI;
  const amt = feeAmount(svc);
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(config.BRAND.en.toUpperCase())}&am=${amt}&cu=INR&tn=${encodeURIComponent('HJS ' + svc.slug)}`;
  const qrSrc = '/qr.png?amt=' + encodeURIComponent(amt) + '&tn=' + encodeURIComponent('HJS ' + svc.slug);
  const payBlock = session ? '' : `
          <div class="fg full pay-panel">
            <h3>${I.rupee} भुगतान करें — Payment</h3>
            <p style="font-size:14px; margin:0 0 4px;">सेवा शुल्क: <b>${esc(svc.fee)}</b> — नीचे दिए गए UPI से भुगतान करें (PhonePe / Google Pay / Paytm — कोई भी UPI ऐप)।</p>
            <p style="font-size:13px; color:#9a3412; margin:0;">भुगतान करके <b>स्क्रीनशॉट अपलोड करें</b> तो आवेदन सबसे तेज़ चलेगा। अभी भुगतान नहीं कर सकते? कोई बात नहीं — <b>स्क्रीनशॉट के बिना भी फॉर्म जमा होगा</b>, फीस बाद में दें (उधार) — हम WhatsApp पर बता देंगे।</p>
            <div class="upi-row">
              <div class="upi-qr"><img src="${qrSrc}" alt="UPI QR"></div>
              <div>
                <div style="font-size:13px; color:#7c2d12; margin-bottom:6px;">QR स्कैन करें या UPI ID कॉपी करें:</div>
                <div class="upi-id"><span>${esc(upiId)}</span><button type="button" onclick="copyUpi('${esc(upiId)}', this)">कॉपी करें</button></div>
                <a class="btn sm orange" style="margin-top:10px;" href="${upiUri}">UPI ऐप में खोलें</a>
              </div>
            </div>
            <label style="font-size:13.5px; font-weight:600; margin-bottom:5px; display:block;">पेमेंट का स्क्रीनशॉट अपलोड करें <i style="color:var(--muted);font-weight:500">(वैकल्पिक — नहीं है तो छोड़ दें)</i></label>
            <input type="file" name="docPay" accept="image/*,.pdf" class="file-in">
            <small>स्क्रीनशॉट में राशि और UPI ID साफ दिखे। JPG / PNG / PDF — 3 MB तक। भुगतान में दिक्कत हो तो WhatsApp करें।</small>
          </div>`;

  const dlForms = (svc.downloadForms || []).map((f) =>
    `<a class="doc-link" href="${f.href}" download>${I.doc} ${esc(f.label)} — PDF डाउनलोड करें</a>`).join('');

  // आय/जाति/मूल निवास: नाबालिग = पिता आवेदक, वयस्क = स्वयं
  const applicantBlock = svc.applicantType ? `
          <div class="fg full" style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:12px; padding:12px 14px;">
            <label style="margin-bottom:8px;">आवेदन किसके लिए है? <i> *</i></label>
            <div style="display:flex; gap:20px; flex-wrap:wrap; font-size:15px; font-weight:600;">
              <label style="display:flex; align-items:center; gap:7px; margin:0;"><input type="radio" name="applicant_type" value="adult" checked style="width:auto;"> वयस्क — अपने लिए (18+)</label>
              <label style="display:flex; align-items:center; gap:7px; margin:0;"><input type="radio" name="applicant_type" value="minor" style="width:auto;"> नाबालिग के लिए (पिता आवेदक)</label>
            </div>
            <small id="minorNote" style="display:none; background:#fffbeb; border:1px solid #fde68a; color:#92400e; padding:8px 10px; border-radius:9px; margin-top:8px; font-size:12.5px;">
              <b>नाबालिग (18 वर्ष से कम):</b> पिता/अभिभावक ही आवेदक होते हैं — नीचे पिता का आधार नंबर और मोबाइल भरें। नाम में नाबालिग का नाम लिखें — प्रमाण पत्र नाबालिग के नाम पर बनेगा।
            </small>
          </div>` : '';

  // आय/जाति/मूल निवास: ग्रामीण vs शहरी — दस्तावेज़ क्षेत्र के हिसाब से
  const areaBlock = svc.areaType ? `
          <div class="fg full" style="background:#f0fdf4; border:1.5px solid #bbf7d0; border-radius:12px; padding:12px 14px;">
            <label style="margin-bottom:8px;">आप ग्रामीण हैं या शहरी? <i> *</i></label>
            <div style="display:flex; gap:20px; flex-wrap:wrap; font-size:15px; font-weight:600;">
              <label style="display:flex; align-items:center; gap:7px; margin:0;"><input type="radio" name="area" value="rural" checked style="width:auto;"> ग्रामीण (गाँव)</label>
              <label style="display:flex; align-items:center; gap:7px; margin:0;"><input type="radio" name="area" value="urban" style="width:auto;"> शहरी (नगर/कस्बा)</label>
            </div>
            <small style="display:block; margin-top:8px; font-size:12.5px; color:var(--muted);">क्षेत्र चुनने पर उसी हिसाब से दस्तावेज़ अपलोड की जगह नीचे दिखेगी — ग्रामीण: प्रधान लेटर / पुराना निवास / राशन कार्ड (कोई एक), शहरी: मेयर/नगर पालिका लेटर (+ राशन कार्ड वैकल्पिक)।</small>
          </div>` : '';

  const extraFields = (svc.extraFields || []).map(fieldHtml).join('');
  const commons = commonFields.map(fieldHtml).join('');
  const addr = addressFields.map(fieldHtml).join('');

  // एजेंट/एडमिन लॉगिन हो तो साफ संदेश — "आप अपनी ID से भर रहे हैं"
  const loginBar = session ? `
  <div class="wrap">
    <div class="agent-bar">
      <span>${I.idcard} आप <b>${esc(session.name)}</b> (ID: <b>${esc(session.user)}</b>) की ओर से फॉर्म भर रहे हैं — आवेदन आपके ${session.role === 'admin' ? 'एडमिन' : 'Agent'} ID से जुड़ेगा। ग्राहक की जानकारी फॉर्म में भरें। यहाँ UPI पेमेंट ज़रूरी नहीं — फीस बाद में <b>नकद/उधार</b> दर्ज कर सकते हैं।</span>
      <a class="btn sm out" href="${session.role === 'admin' ? '/admin' : '/agent'}" target="_blank" rel="noopener">मेरे आवेदन देखें</a>
    </div>
  </div>` : '';

  const body = `
<div class="wrap crumbs"><a href="/">होम</a> &rsaquo; <a href="/sevayen">सेवाएँ</a> &rsaquo; ${esc(svc.name)}</div>
${loginBar}
<div class="wrap">
  <div class="svc-head">
    <div class="ic" style="background:${svc.color}">${I[svc.icon]}</div>
    <div>
      <h1>${esc(svc.name)}</h1>
      <div class="en">${esc(svc.nameEn)}</div>
      <p>${esc(svc.desc)}</p>
    </div>
    <div class="fee-tag"><small>सेवा शुल्क</small><b>${esc(svc.fee)}</b><small>${esc(svc.feeNote || '')}</small>${svc.time ? `<small style="display:block; margin-top:4px; color:#b45309; font-weight:600;">${I.clock} ${esc(svc.time)}</small>` : ''}</div>
  </div>
  ${svc.note ? `<div class="note">${esc(svc.note)}</div>` : ''}

  <div class="cols">
    <div class="panel">
      <h2>${I.doc} ज़रूरी दस्तावेज़ की सूची</h2>
      <ul class="dlist">${docList}</ul>
      ${dlForms ? `<div style="margin-top:12px;">${dlForms}</div>` : ''}
      <p style="font-size:13px;color:var(--muted);margin-top:12px;">फोटो अच्छी रोशनी में, पूरा दस्तावेज़ दिखे ऐसे लें। कोई दस्तावेज़ अभी नहीं है तो फॉर्म भर दें — बाद में WhatsApp पर भेज सकते हैं।</p>
    </div>

    <div class="panel">
      <h2>${I.rupee} आवेदन फॉर्म — Application Form</h2>
      <form id="applyForm" action="/api/apply/${svc.slug}" method="POST" enctype="multipart/form-data">
        <div class="form-grid">
          <div class="fsec">व्यक्तिगत जानकारी — Personal Details</div>
          ${applicantBlock}
          ${areaBlock}
          ${commons}
          ${svc.noAddress ? '' : `<div class="fsec">पता — Address</div>
          ${addr}`}
          ${(svc.extraFields || []).length ? `<div class="fsec">सेवा संबंधी जानकारी — Service Details</div>` : ''}
          ${extraFields}
          <div class="fsec">दस्तावेज़ अपलोड करें — Upload Documents (सब वैकल्पिक)</div>
          ${noDocNote}
          ${uploads}
          <div class="fg full">
            <label>अन्य दस्तावेज़ (एक साथ कई चुन सकते हैं)</label>
            <input type="file" name="docExtra" multiple accept="image/*,.pdf" class="file-in">
            <small>Optional — बाकी दस्तावेज़ यहाँ भेजें</small>
          </div>
          ${payBlock}
          <div class="fg full">
            <label>
              <input type="checkbox" required style="width:auto;margin-right:8px;">
              मैं पुष्टि करता/करती हूँ कि दी गई जानकारी सही है और यह जानकारी सिर्फ सरकारी फॉर्म भरने के लिए इस्तेमाल होगी।
            </label>
          </div>
          <div class="fg full" style="margin-top:6px;">
            <button type="submit" class="btn orange" style="width:100%; font-size:17px; padding:14px;">आवेदन जमा करें — Submit Application</button>
          </div>
        </div>
      </form>
    </div>
  </div>
</div>
<script>
(function(){
  var f = document.getElementById('applyForm');
  if(!f) return;
  window.copyUpi = function(v, btn){
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(v).then(function(){ btn.textContent = 'कॉपी हो गया ✓'; setTimeout(function(){ btn.textContent = 'कॉपी करें'; }, 2500); });
    } else {
      var t = document.createElement('input'); t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t); btn.textContent = 'कॉपी हो गया ✓';
    }
  };
  // नाबालिग/वयस्क label switch
  var radios = f.querySelectorAll('[name=applicant_type]');
  if(radios.length){
    var L = {
      adult: { name:'आवेदक का नाम (Full Name)', father:'पिता / पति का नाम', dob:'जन्म तिथि (Date of Birth)', aadhaar:'आधार नंबर (Aadhaar No.)' },
      minor: { name:'नाबालिग का नाम (बच्चे का नाम)', father:'पिता / अभिभावक का नाम — आवेदक', dob:'नाबालिग की जन्म तिथि', aadhaar:'पिता / अभिभावक का आधार नंबर' }
    };
    function setMode(m){
      ['name','father','dob','aadhaar'].forEach(function(nm){
        var inp = f.querySelector('[name='+nm+']');
        if(!inp) return;
        var wrap = inp.closest('.fg');
        var lab = wrap ? wrap.querySelector('label') : null;
        if(lab) lab.innerHTML = L[m][nm] + ' <i>*</i>';
      });
      var note = document.getElementById('minorNote');
      if(note) note.style.display = (m === 'minor') ? 'block' : 'none';
    }
    radios.forEach(function(r){ r.addEventListener('change', function(){ setMode(r.value); }); });
  }
  // ग्रामीण/शहरी — अपलोड की जगह क्षेत्र के हिसाब से दिखे
  var areaRadios = f.querySelectorAll('[name=area]');
  if(areaRadios.length){
    function setArea(v){
      f.querySelectorAll('.upl[data-area]').forEach(function(el){
        el.style.display = (el.getAttribute('data-area') === v) ? '' : 'none';
      });
    }
    areaRadios.forEach(function(r){ r.addEventListener('change', function(){ setArea(r.value); }); });
    var chk = f.querySelector('[name=area]:checked');
    setArea(chk ? chk.value : 'rural');
  }
  // ===== DOCUMENT UPLOAD ENGINE =====
  // Mobile photos 2-6 MB ki hoti hain; server par 4.5 MB body limit + 30s limit.
  // Isliye: har photo browser me hi 500 KB tak chhoti ho jaati hai (multi-step),
  // compression khatam hone tak submit roka jaata hai, aur badi PDF / HEIC par
  // saaf Hindi message — taaki documents 100% admin tak pahunchen.
  var MB = 1024 * 1024;
  var WA = '${config.PHONE_DISPLAY}';
  var pending = 0;
  var totalBox = null;
  function fmtKB(b){ return b >= MB ? (b/MB).toFixed(1) + ' MB' : Math.max(1, Math.round(b/1024)) + ' KB'; }
  function makeStatusLine(){
    if (totalBox) return totalBox;
    totalBox = document.createElement('div');
    totalBox.style.cssText = 'background:#ecfdf5;border:1.5px solid #6ee7b7;color:#065f46;font-size:13.5px;font-weight:600;border-radius:10px;padding:10px 12px;margin:0 0 12px;';
    var btn = f.querySelector('button[type=submit]');
    btn.parentNode.insertBefore(totalBox, btn);
    return totalBox;
  }
  function updTotal(){
    var total = 0, any = false;
    f.querySelectorAll('input[type=file]').forEach(function(inp){ Array.prototype.forEach.call(inp.files, function(x){ total += x.size; any = true; }); });
    if(!any){ if(totalBox) totalBox.style.display='none'; return; }
    var box = makeStatusLine(); box.style.display='';
    if (pending > 0) box.innerHTML = '⏳ फोटो अपने आप छोटी हो रही है (' + pending + ' बाकी)... ' + fmtKB(total) + ' — कुछ सेकंड रुकें';
    else if (total > 4 * MB) box.innerHTML = '❌ कुल आकार ' + fmtKB(total) + ' — 4 MB से ज़्यादा! कुछ फाइलें छोटी करें या बाकी दस्तावेज़ WhatsApp पर भेजें';
    else box.innerHTML = '✅ कुल ' + fmtKB(total) + ' — ठीक है, अब आवेदन जमा करें';
  }
  function compressFile(file){
    return new Promise(function(res){
      if(!file || !/^image\\//.test(file.type)) return res(file);      // PDF — jaisi hai waisi
      if(file.size < 250 * 1024) return res(file);                     // chhoti photo — theek
      if(!window.URL || !window.URL.createObjectURL || !window.DataTransfer) return res(file);
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function(){
        try {
          var w0 = img.naturalWidth, h0 = img.naturalHeight;
          if(!w0 || !h0){ URL.revokeObjectURL(url); return res(file); }
          var steps = [[1600, 0.82], [1280, 0.72], [1024, 0.65], [820, 0.6]];
          var i = 0, best = null;
          function step(){
            if(i >= steps.length){ URL.revokeObjectURL(url); return res(best || file); }
            var s = steps[i++];
            var r = Math.min(s[0]/w0, s[0]/h0, 1);
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(w0*r)); c.height = Math.max(1, Math.round(h0*r));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            c.toBlob(function(b){
              if(b && b.size < file.size){
                var nm = file.name.replace(/\\.[^.]+$/, '') + '.jpg';
                try { var nf = new File([b], nm, {type:'image/jpeg'}); if(!best || nf.size < best.size) best = nf; } catch(e2){}
              }
              if(best && best.size < 500 * 1024){ URL.revokeObjectURL(url); return res(best); }
              step();
            }, 'image/jpeg', s[1]);
          }
          step();
        } catch(err){ try { URL.revokeObjectURL(url); } catch(e3){} res(file); }
      };
      img.onerror = function(){ URL.revokeObjectURL(url); res(file); }; // HEIC — chhoti ho to chalegi
      img.src = url;
    });
  }
  f.querySelectorAll('input[type=file]').forEach(function(inp){
    inp.addEventListener('change', function(){
      var files = Array.prototype.slice.call(inp.files);
      if(!files.length) return;
      var need = files.some(function(x){ return /^image\\//.test(x.type) && x.size >= 250 * 1024; });
      if(!need){ updTotal(); return; }
      pending += files.length; updTotal();
      Promise.all(files.map(compressFile)).then(function(out){
        try {
          var dt = new DataTransfer();
          out.forEach(function(x){ dt.items.add(x); });
          inp.files = dt.files;
        } catch(e){ /* purana browser — originals jayenge */ }
        pending = Math.max(0, pending - files.length); updTotal();
      });
    });
  });
  f.addEventListener('submit', function(e){
  var fm = this;
  var total = 0, bigPdf = null, bigImg = null;
  fm.querySelectorAll('input[type=file]').forEach(function(inp){ Array.prototype.forEach.call(inp.files, function(x){
    total += x.size;
    if(!/^image\\//.test(x.type) && x.size > 3 * MB && !bigPdf) bigPdf = x;
    if(/^image\\//.test(x.type) && x.size > 1.6 * MB && !bigImg) bigImg = x;
  }); });
  // (0) compression abhi chal rahi hai? -> rok kar khatam hone par khud submit karo
  if (pending > 0){
    e.preventDefault();
    var b0 = fm.querySelector('button[type=submit]');
    b0.disabled = true; b0.textContent = 'फोटो छोटी हो रही है... कुछ सेकंड';
    var t0 = setInterval(function(){
      if (pending <= 0){ clearInterval(t0); if (fm.requestSubmit) fm.requestSubmit(); else fm.submit(); }
    }, 250);
    return;
  }
  if (bigImg){ e.preventDefault(); alert('यह फोटो (' + bigImg.name + ', ' + fmtKB(bigImg.size) + ') छोटी नहीं हो सकी। फोटो दोबारा लें या दस्तावेज़ WhatsApp ' + WA + ' पर भेज दें — हम फॉर्म भर देंगे।'); return; }
  if (bigPdf){ e.preventDefault(); alert('PDF फाइल (' + bigPdf.name + ') 3 MB से बड़ी है। कागज़ की साफ फोटो खींचकर (JPG) भेजें, या WhatsApp ' + WA + ' पर भेज दें।'); return; }
  if (total > 4 * MB){ e.preventDefault(); updTotal(); alert('सभी फाइलों का कुल आकार ' + fmtKB(total) + ' — 4 MB से ज़्यादा है। कुछ फाइलें छोटी करें या बाकी दस्तावेज़ WhatsApp ' + WA + ' पर भेजें।'); return; }
  // DASTAVEZ OPTIONAL — bina upload bhi submit hoga (koi doc-check alert nahi)
  var mob = fm.querySelector('[name=mobile]');
  if(mob && !/^\\d{10}$/.test(mob.value.trim())){ e.preventDefault(); alert('मोबाइल नंबर 10 अंक का होना चाहिए।'); mob.focus(); return; }
  var ad = fm.querySelector('[name=aadhaar]');
  if(ad && !/^\\d{12}$/.test(ad.value.replace(/\\s/g,''))){ e.preventDefault(); alert('आधार नंबर 12 अंक का होना चाहिए।'); ad.focus(); return; }
  var pin = fm.querySelector('[name=pincode]');
  if(pin && !/^\\d{6}$/.test(pin.value.trim())){ e.preventDefault(); alert('पिन कोड 6 अंक का होना चाहिए।'); pin.focus(); return; }
  updTotal();
  var btn = fm.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'जमा हो रहा है... कृपया प्रतीक्षा करें (पेज बंद न करें)';
  });
})();
</script>`;
  return layout(svc.name + ' — फॉर्म भरें', body);
}

// ---------- app install page (APK download — user ki banayi app) ----------
function appInstallPage() {
  const apkSizeMb = 11;
  const body = `
<section class="app-hero">
  <div class="wrap">
    <img class="appic" src="/icons/icon-192.png" alt="जन सेवा ऐप आइकन">
    <h1>मोबाइल APP डाउनलोड करें 📱</h1>
    <p>${esc(config.BRAND.hi)} का <b>Android APP (APK)</b> डाउनलोड करके फोन में इंस्टॉल कर लें — फिर होम स्क्रीन के आइकन से <b>Play Store के ऐप जैसा</b> सीधा खुलेगा। सभी सेवाएँ, फॉर्म, UPI भुगतान और स्टेटस चेक — सब ऐप में ही।</p>
    <div class="app-cta">
      <a class="btn orange" href="/harshish-jan-seva.apk" download>⬇️ APP डाउनलोड करें (APK — ${apkSizeMb} MB)</a>
      <span class="app-note">Android फोन के लिए · डाउनलोड के बाद नीचे दिए स्टेप से इंस्टॉल करें</span>
      <button type="button" class="btn out js-install" style="display:none;">📲 वैकल्पिक: बिना डाउनलोड वेब-ऐप इंस्टॉल करें</button>
      <a class="btn out" href="/sevayen">पहले सेवाएँ देखें</a>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="app-cols">
      <div class="app-card">
        <h3>🤖 Android — APK इंस्टॉल करने के आसान स्टेप</h3>
        <ol>
          <li>ऊपर दिए <b>“APP डाउनलोड करें”</b> बटन पर टैप करें — APK फाइल डाउनलोड होने लगेगी</li>
          <li>अगर Chrome पूछे <b>“यह फाइल हानिकारक हो सकती है”</b> — घबराएँ नहीं, <b>“डाउनलोड करें / Keep”</b> दबाएँ (यह हमारी ऑफिशियल ऐप है)</li>
          <li>डाउनलोड पूरा होने पर <b>“Open / खोलें”</b> दबाएँ (या Notification या Downloads से फाइल खोलें)</li>
          <li>फोन पूछे <b>“अज्ञात स्रोत / Install unknown apps”</b> तो <b>Allow करें</b> → वापस आकर <b>Install</b> दबाएँ</li>
          <li>होम स्क्रीन पर <b>“जन सेवा”</b> आइकन आ जाएगा ✅ — अब सीधे ऐप से सारा काम करें</li>
          <li>अगर ऐप में कभी <b>फाइल/कैमरा अपलोड न खुले</b> — तो बिना घबराए Chrome में <b>harshish-jan-seva.vercel.app</b> खोलकर वही फॉर्म भरें, सब कुछ वहीं चलेगा ✅</li>
        </ol>
      </div>
      <div class="app-card">
        <h3>🍎 वैकल्पिक तरीका — बिना APK डाउनलोड</h3>
        <ol>
          <li><b>iPhone (Safari):</b> नीचे बीच में Share (⬆️) दबाएँ → <b>“Add to Home Screen”</b> → <b>Add</b></li>
          <li><b>Android (Chrome):</b> ऊपर <b>⋮ (तीन बिंदु)</b> → <b>“Add to Home screen / Install app”</b> → <b>Install</b></li>
          <li>होम स्क्रीन के आइकन से वेबसाइट ऐप की तरह खुलेगी ✅</li>
        </ol>
      </div>
    </div>
  </div>
</section>

<section class="app-feat">
  <div class="wrap">
    <div class="sec-h"><h2>ऐप में क्या-क्या मिलेगा?</h2><p>वही पूरी सेवा — बस होम स्क्रीन से सीधे खुलेगा</p></div>
    <div class="fgrid">
      <div class="fitem"><b>सभी ${services.length}+ सेवाएँ</b>आय, जाति, निवास, PAN, ई-श्रम, राशन कार्ड, MSME, GST और सभी मुख्यमंत्री योजनाएँ</div>
      <div class="fitem"><b>घर बैठे फॉर्म भरें</b>फोटो/दस्तावेज़ अपलोड करें — बाकी हम भर देंगे</div>
      <div class="fitem"><b>UPI भुगतान</b>QR स्कैन करें, स्क्रीनशॉट अपलोड करें — बस हो गया</div>
      <div class="fitem"><b>स्टेटस चेक</b>रसीद नंबर या मोबाइल नंबर से आवेदन की हालत देखें</div>
    </div>
  </div>
</section>

<script>
// Chrome me web-app install possible ho to wala button bhi dikha do (APK ke saath extra option)
(function(){
  var btn = document.querySelector('.js-install');
  if (!btn) return;
  var deferred = null;
  function show(){ btn.style.display = 'inline-flex'; }
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault(); deferred = e; show();
  });
  // agar event pehle aa chuka hai to thodi der baad bhi try karo
  setTimeout(function(){
    window.addEventListener('beforeinstallprompt', function(e){
      e.preventDefault(); deferred = e; show();
    });
  }, 300);
  btn.addEventListener('click', function(){
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function(){ deferred = null; btn.style.display = 'none'; });
    }
  });
  // app pehle se installed hai (standalone mode) — download buttons hata do
  if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    var apk = document.querySelector('.app-cta .btn.orange');
    if (apk) apk.style.display = 'none';
    var note = document.querySelector('.app-note');
    if (note) note.innerHTML = '<b style="color:var(--green)">✅ ऐप पहले से लगा है — आप होम स्क्रीन से खोल रहे हैं।</b>';
  }
})();
</script>`;
  return layout('ऐप डाउनलोड करें', body, 'app');
}

// ---------- status page ----------
function statusPage(result, receiptQ, mobileList) {
  let card = `
  <div class="status-card">
    <h2 style="font-size:20px;color:var(--blue);text-align:center;margin-bottom:6px;">फॉर्म स्टेटस चेक करें</h2>
    <p style="text-align:center;color:var(--muted);font-size:14px;margin-bottom:18px;">आवेदन के समय मिला <b>रसीद नंबर (HJS-XXXX-XXXX)</b> या आवेदक का <b>मोबाइल नंबर</b> डालें</p>
    <form method="GET" action="/status" class="searchbox">
      <input type="text" name="receipt" placeholder="HJS-XXXX-XXXX या 10 अंक का मोबाइल" value="${esc(receiptQ || '')}" required>
      <button class="btn" type="submit">चेक करें</button>
    </form>
  </div>`;

  // मोबाइल नंबर से खोज — उस नंबर के सभी आवेदन दिखेंगे
  if (mobileList && mobileList.length) {
    const rows = mobileList.map((s) => `
      <div class="mres">
        <div>
          <b>${esc(s.receipt)}</b> — ${esc(s.serviceName)}
          <br><small>${esc(s.fields.name || '')} · जमा: ${new Date(s.createdAt).toLocaleString('hi-IN', { dateStyle: 'short', timeStyle: 'short' })}</small>
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          ${badge(s.status)}
          ${s.payStatus === 'nakad' ? '<span class="pay-badge paid">नकद</span>' : '<span class="pay-badge due">उधार</span>'}
          <a class="btn sm out" href="/receipt/${encodeURIComponent(s.receipt)}">रसीद देखें</a>
        </div>
      </div>`).join('');
    card += `
  <div class="status-card" style="margin-top:16px;">
    <h2 style="font-size:17px;color:var(--blue);margin-bottom:10px;">मोबाइल ${esc(receiptQ)} से जुड़े ${mobileList.length} आवेदन मिले</h2>
    ${rows}
  </div>`;
  }

  if (receiptQ && !result && !(mobileList && mobileList.length)) {
    card += `<div class="status-card" style="margin-top:16px;"><div class="err" style="margin:0;">"<b>${esc(receiptQ)}</b>" से कोई आवेदन नहीं मिला। नंबर फिर से जाँच लें (रसीद नंबर या 10 अंक का मोबाइल) या WhatsApp पर संपर्क करें।</div></div>`;
  }

  if (result) {
    const steps = [
      ['pending', 'स्वीकार हुआ'],
      ['processing', 'प्रक्रिया में'],
      ['completed', 'पूर्ण हुआ'],
    ];
    const order = { pending: 0, processing: 1, completed: 2, cancelled: -1, rejected: -1, approval_pending: -0.5 };
    const cur = order[result.status] ?? 0;
    const cancelled = result.status === 'cancelled';
    const isApproval = result.status === 'approval_pending';
    const isRejected = result.status === 'rejected';
    let special = '';
    if (isApproval) {
      special = `<div class="ok" style="margin:18px 0 0;">आपका आवेदन मिल गया है और <b>स्वीकृति (Approval)</b> के लिए भेजा गया है। स्वीकृति होते ही प्रक्रिया शुरू हो जाएगी।</div>`;
    } else if (isRejected) {
      special = `<div class="err" style="margin:18px 0 0;"><b>यह आवेदन अस्वीकृत (Reject) किया गया है।</b>${result.rejectedReason ? `<br>कारण: ${esc(result.rejectedReason)}` : ''}<br>सुधार करके दोबारा आवेदन करें या WhatsApp पर संपर्क करें।</div>`;
    }
    const timeline = cancelled
      ? `<div class="err" style="margin:18px 0 0;">यह आवेदन रद्द (Cancel) किया गया है। कृपया संपर्क करें।</div>`
      : (isApproval || isRejected)
        ? special
        : `<div class="timeline">${steps.map(([key, label], i) => `<div class="tnode ${i <= cur ? 'done' : ''}">${label}</div>`).join('')}</div>${isApproval ? '' : ''}`;

    card += `
  <div class="status-card" style="margin-top:16px;">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
      <h2 style="font-size:18px;color:var(--blue);">${esc(result.serviceName)}</h2>
      ${badge(result.status)}
    </div>
    <dl class="kv">
      <dt>रसीद नंबर</dt><dd>${esc(result.receipt)}</dd>
      <dt>आवेदक का नाम</dt><dd>${esc(result.fields.name)}</dd>
      <dt>मोबाइल</dt><dd>${esc(result.fields.mobile)}</dd>
      <dt>जमा तिथि</dt><dd>${new Date(result.createdAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
      <dt>फीस</dt><dd>${result.payStatus === 'nakad' ? 'नकद — भुगतान प्राप्त' : 'उधार'}</dd>
      <dt>दस्तावेज़</dt><dd>${(result.docs || []).length} फाइल अपलोड हुई</dd>
    </dl>
    ${timeline}
    <div class="no-print" style="text-align:center; margin-top:18px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
      <a class="btn sm out" href="/receipt/${encodeURIComponent(result.receipt)}">पूरी रसीद देखें</a>
      <a class="btn sm wa" href="https://wa.me/${config.WHATSAPP}?text=${encodeURIComponent(`नमस्ते! मेरा आवेदन ${result.receipt} का स्टेटस जानना है (${result.serviceName}).`)}" target="_blank" rel="noopener">WhatsApp पर पूछें</a>
    </div>
  </div>`;
  }

  const body = `<section><div class="wrap">${card}</div></section>`;
  return layout('स्टेटस चेक', body, 'status');
}

// ---------- receipt page ----------
function receiptPage(sub) {
  const svcFields = Object.entries(sub.fields)
    .filter(([k]) => !['name', 'mobile'].includes(k))
    .map(([k, v]) => (v ? `<div class="docline"><span>${esc(fieldLabel(k))}</span><b>${esc(v)}</b></div>` : ''))
    .join('');

  const docs = (sub.docs || []).map((d) => `<div class="docline"><span>${esc(d.label)}</span><span>${esc(d.original)} (${Math.round(d.size / 1024)} KB)</span></div>`).join('');

  const waText = `नमस्ते! मैंने ${sub.serviceName} का आवेदन फॉर्म भरा है। रसीद नंबर: ${sub.receipt}. नाम: ${sub.fields.name}`;

  const body = `
<section><div class="wrap">
  <div class="status-card">
    <div class="big-receipt">
      <small>आवेदन जमा हो गया — APPLICATION RECEIVED</small>
      <b>${esc(sub.receipt)}</b>
      <small>यह रसीद नंबर सुरक्षित रखें — स्टेटस चेक करने के काम आएगा</small>
    </div>
    <div style="text-align:center; margin-bottom:18px;">${badge(sub.status)}</div>
    ${sub.agent ? `<div class="docline" style="background:#eff6ff;border-radius:9px;padding:8px 12px;margin-bottom:10px;"><span>एजेंट द्वारा जमा — स्वीकृति हेतु भेजा गया</span><b>${esc(sub.agent.name || '')} (${esc(sub.agent.phone)})</b></div>` : ''}
    <dl class="kv" style="margin-bottom:14px;">
      <dt>सेवा</dt><dd>${esc(sub.serviceName)}</dd>
      <dt>आवेदक का नाम</dt><dd>${esc(sub.fields.name)}</dd>
      <dt>मोबाइल</dt><dd>${esc(sub.fields.mobile)}</dd>
      <dt>जमा तिथि</dt><dd>${new Date(sub.createdAt).toLocaleString('hi-IN', { dateStyle: 'medium', timeStyle: 'short' })}</dd>
      <dt>फीस</dt><dd>${sub.payStatus === 'nakad' ? 'नकद — भुगतान प्राप्त ✓' : 'उधार (दुकान से तय करें)'}</dd>
    </dl>
    ${svcFields ? `<h3 style="font-size:15px;margin-bottom:6px;">आवेदन की जानकारी</h3>${svcFields}` : ''}
    <h3 style="font-size:15px;margin:16px 0 6px;">अपलोड किए गए दस्तावेज़</h3>
    ${docs || '<div class="docline"><span>अभी कोई दस्तावेज़ अपलोड नहीं हुआ — बाद में WhatsApp पर भेजें</span></div>'}
    <div style="background:#fefce8; border:1px solid #fde68a; border-radius:12px; padding:12px 14px; font-size:13.5px; margin-top:16px;">
      <b>आगे क्या होगा?</b> हम आपका विवरण जाँचकर सरकारी पोर्टल पर आवेदन भर देंगे। अगर कोई दस्तावेज़ कम है तो हम आपको ${esc(config.PHONE_DISPLAY)} (WhatsApp) पर संपर्क करेंगे। कोई सुधार करना हो तो WhatsApp पर रसीद नंबर भेजें।
    </div>
    <div class="no-print" style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:20px;">
      <button class="btn" onclick="window.print()">${I.print} रसीद प्रिंट / सेव करें</button>
      ${sub.agent ? `<a class="btn orange" href="https://wa.me/${config.WHATSAPP}?text=${encodeURIComponent(`स्वीकृति हेतु नया आवेदन — ${sub.receipt} | ${sub.serviceName} | ${sub.fields.name} (${sub.fields.mobile}) | एजेंट: ${sub.agent.phone}`)}" target="_blank" rel="noopener">${I.chat} एडमिन को WhatsApp करें (Approval हेतु)</a>` : ''}
      <a class="btn wa" href="https://wa.me/${config.WHATSAPP}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener">${I.chat} WhatsApp पर भेजें</a>
      <a class="btn out" href="/status?receipt=${encodeURIComponent(sub.receipt)}">स्टेटस चेक करें</a>
      <a class="btn out" href="/">होम पर जाएँ</a>
    </div>
  </div>
</div></section>`;
  return layout(`रसीद ${sub.receipt}`, body);
}

// labels for receipt fields (field name -> label)
const LABELS = {};
[...require('./services').commonFields, ...require('./services').addressFields].forEach((f) => (LABELS[f.name] = f.label));
LABELS.applicant_type = 'आवेदन प्रकार';
LABELS.area = 'क्षेत्र (ग्रामीण/शहरी)';
function fieldLabel(k) {
  return LABELS[k] || k
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function errorPage(msg, backHref) {
  const body = `<section><div class="wrap" style="max-width:600px;">
    <div class="status-card" style="text-align:center;">
      <h2 style="color:var(--red); margin-bottom:8px;">कुछ समस्या हुई</h2>
      <p style="color:var(--muted); margin-bottom:18px;">${esc(msg)}</p>
      <a class="btn" href="${backHref || '/'}">वापस जाएँ</a>
    </div>
  </div></section>`;
  return layout('समस्या', body);
}

// ---------- एजेंट बनें (public signup — बाहर से कोई भी जुड़ सकता है) ----------
function agentSignupPage({ msg, err, rate }) {
  const r = Number(rate) || config.DEFAULT_COMMISSION || 20;
  const body = `
<section style="padding-top:34px;">
  <div class="wrap" style="max-width:960px;">
    <div class="sec-h">
      <h2>एजेंट बनें — Become an Agent</h2>
      <p>फ्री रजिस्ट्रेशन (₹0) — नीचे फॉर्म भरें, सीधे अपना एजेंट पैनल पाएँ और हर फॉर्म पर <b style="color:var(--green)">₹${r} कमीशन</b> कमाएँ।</p>
    </div>
    <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:18px; align-items:start;">
      <div class="status-card" style="margin:0; max-width:100%;">
        ${err ? `<div class="err">${esc(err)}</div>` : ''}
        <h3 style="font-size:18px; margin-bottom:14px;">जुड़ने के लिए फॉर्म भरें</h3>
        <form method="POST" action="/agent-banein">
          <div class="fg"><label>आपका नाम <i>*</i></label><input name="name" required maxlength="60" placeholder="जैसे: राम कुमार यादव"></div>
          <div class="fg"><label>मोबाइल नंबर <i>*</i> <small style="color:var(--muted); font-weight:500">(यही आपकी Agent ID बनेगी)</small></label>
            <input name="username" required pattern="\\d{10}" inputmode="numeric" maxlength="10" placeholder="10 अंक का मोबाइल नंबर">
            <small>10 अंक</small></div>
          <div class="fg"><label>Password <i>*</i></label><input name="password" type="password" required minlength="4" maxlength="30" placeholder="कम से कम 4 अक्षर"></div>
          <button class="btn" type="submit" style="width:100%; margin-top:8px; font-size:16px;">फ्री में एजेंट बनें — ₹0</button>
        </form>
        <p style="margin-top:14px; font-size:13.5px; color:var(--muted); text-align:center;">पहले से एजेंट हैं? <a href="/login">यहाँ लॉगिन करें</a></p>
      </div>
      <div>
        <div style="background:linear-gradient(135deg,#064e3b,#059669); color:#fff; border-radius:18px; padding:20px 22px; margin-bottom:14px;">
          <h3 style="font-size:18px; display:flex; align-items:center; gap:8px; margin-bottom:8px;">${I.rupee} कमीशन — ₹${r} प्रति फॉर्म</h3>
          <p style="font-size:14px; color:#d1fae5; line-height:1.6;">आपने जितने फॉर्म भरे उतना कमीशन:
          10 फॉर्म = ₹${r * 10} · 50 फॉर्म = ₹${r * 50} · 100 फॉर्म = ₹${r * 100}।
          हिसाब सीधे दुकान से — आपके पैनल में लाइव दिखता है।</p>
        </div>
        <div class="status-card" style="max-width:100%; margin:0;">
          <h3 style="font-size:16px; margin-bottom:10px;">कैसे कमाएँ? — 3 आसान स्टेप</h3>
          <div class="steps" style="gap:12px; display:flex; flex-direction:column;">
            <div class="step" style="text-align:left;"><div class="no">1</div><div><h3 style="font-size:14.5px;">फॉर्म भरें</h3><p style="font-size:13px;">ग्राहक की जानकारी से website पर कोई भी सेवा का फॉर्म भरें (लॉगिन करके)।</p></div></div>
            <div class="step" style="text-align:left;"><div class="no">2</div><div><h3 style="font-size:14.5px;">आपकी Agent ID से रिकॉर्ड</h3><p style="font-size:13px;">हर आवेदन आपकी Agent ID पर रिकॉर्ड होगा — कमीशन अपने-आप जुड़ेगा।</p></div></div>
            <div class="step" style="text-align:left;"><div class="no">3</div><div><h3 style="font-size:14.5px;">कमीशन लें</h3><p style="font-size:13px;">दुकान से तय दिन पर पूरा कमीशन ले जाएँ — पैनल में कुल कमाई दिखती है।</p></div></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;
  return layout('एजेंट बनें', body, 'agentjoin');
}

// ---------- मतदाता सूची खोज (bilkul simple — सिर्फ मकान नंबर = पूरा परिवार) ----------
// ============================================================
//  मतदाता सूची — HUB (दो सूचियाँ: विधान सभा 2027 + ग्राम पंचायत बघरा)
// ============================================================
function voterHubPage({ vsStats = {}, gpStats = {} }) {
  const vsHouses = esc(String(vsStats.households || 0));
  const body = `
<section class="hero" style="padding:36px 0 40px;"><div class="wrap">
  <h1 style="font-size:30px;">मतदाता सूची — दो सूचियाँ</h1>
  <p>बघरा की <b>विधान सभा मतदाता सूची 2027</b> और <b>ग्राम पंचायत बघरा की सूची (प्रधान वाली)</b> — दोनों में बस <b>मकान नंबर डालें</b>, उस मकान पर रहने वाले सब लोग (1, 1अ, 1ब, 1स — सब उप-नंबर समेत) एक साथ दिख जाएँगे।</p>
</div></section>

<section><div class="wrap">
  <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:16px;">

    <div class="status-card" style="border-top:4px solid var(--blue);">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <h2 style="font-size:19px; margin:0; color:var(--blue);">🏛️ विधान सभा मतदाता सूची 2027</h2>
        <span class="pill" style="background:#fef3c7; color:#92400e; font-weight:700; font-size:12px; padding:3px 10px; border-radius:99px; white-space:nowrap;">पहली खोज निःशुल्क</span>
      </div>
      <p style="color:var(--muted); font-size:14px; margin:10px 0 0;">
        बघरा, पीरबड मजरा बघरा, बघरा पूर्वी — सभी ${esc(String(vsStats.sections || 22))} अनुभाग (भाग 237–249)।
        <b>${esc(String(vsStats.total || 0))} मतदाता • ${vsHouses} मकान नंबर।</b>
      </p>
      <ul class="dlist" style="margin:12px 0;">
        <li><span class="ck">${I.check}</span><span>मोबाइल + 6 अंक का पासवर्ड से सिंपल लॉगिन</span></li>
        <li><span class="ck">${I.check}</span><span><b>पहली खोज पूरी तरह निःशुल्क</b> — वोटर ID नंबर (EPIC) समेत</span></li>
        <li><span class="ck">${I.check}</span><span>उसके बाद हर नए मकान का EPIC नंबर <b>₹${esc(String(config.VOTER_SEARCH.EPIC_PRICE))}</b> (वॉलेट से)</span></li>
        <li><span class="ck">${I.check}</span><span>एक बार ₹10 देकर खोला मकान <b>हमेशा के लिए खुला</b> रहता है</span></li>
        <li><span class="ck">${I.check}</span><span>⭐ <b>एजेंटों के लिए</b>: दिन में <b>${esc(String((config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.FREE_PER_DAY) || 5))} खोजें मुफ़्त</b> — उसके बाद सिर्फ ₹${esc(String((config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.EPIC_PRICE) || 5))}/मकान (एजेंट मोबाइल से लॉगिन करें)</span></li>
      </ul>
      <a class="btn" style="width:100%; justify-content:center; font-size:16px;" href="/vidhan-sabha">🔍 विधान सभा सूची खोजें</a>
      <small style="display:block; text-align:center; color:var(--muted); margin-top:8px;">EPIC नंबर नहीं चाहिए? नाम/पता/आयु वैसे ही मुफ़्त दिखती है।</small>
    </div>

    <div class="status-card" style="border-top:4px solid var(--green);">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <h2 style="font-size:19px; margin:0; color:var(--green);">🏘️ ग्राम पंचायत बघरा — सूची (प्रधान वाली)</h2>
        <span class="pill" style="background:#dcfce7; color:#166534; font-weight:700; font-size:12px; padding:3px 10px; border-radius:99px; white-space:nowrap;">100% निःशुल्क</span>
      </div>
      <p style="color:var(--muted); font-size:14px; margin:10px 0 0;">
        ग्राम पंचायत बघरा (वार्ड 1–${esc(String(gpStats.wards || 13))}) की मतदाता सूची — SIR 2026।
        <b>${esc(String(gpStats.total || 0))} मतदाता • ${esc(String(gpStats.households || 0))} मकान नंबर।</b>
      </p>
      <ul class="dlist" style="margin:12px 0;">
        <li><span class="ck">${I.check}</span><span><b>कोई लॉगिन नहीं, कोई पैसा नहीं</b> — सीधा मकान नंबर डालें</span></li>
        <li><span class="ck">${I.check}</span><span>वोटर ID नंबर (EPIC) भी निःशुल्क दिखेगा</span></li>
        <li><span class="ck">${I.check}</span><span>मकान 1 डालें तो 1अ / 1ब / 1स सब उप-नंबर खुलेंगे</span></li>
      </ul>
      <a class="btn" style="width:100%; justify-content:center; font-size:16px; background:var(--green);" href="/gram-panchayat">🔍 ग्राम पंचायत सूची खोजें — निःशुल्क</a>
    </div>

  </div>

  <div class="ok" style="margin-top:16px;">
    📌 नकद/दुकान वाले: दुकान पर आकर हम आपके लिए ₹${esc(String(config.VOTER_SEARCH.EPIC_PRICE))} में EPIC नंबर निकाल देंगे — या WhatsApp (${esc(config.PHONE_DISPLAY)}) पर मकान नंबर भेज दें।
  </div>
</div></section>

<section style="background:#fff; border-top:1px solid var(--line);"><div class="wrap">
  <div class="sec-h"><h2>मतदाता सूची से और क्या काम? — More Voter Services</h2></div>
  <div class="steps">
    <div class="step"><div class="no">1</div><h3>प्रिंट / PDF कॉपी</h3><p>परिवार की सूची "प्रिंट / PDF" बटन से कॉपी ले सकते हैं — या WhatsApp (${esc(config.PHONE_DISPLAY)}) पर माँग लें।</p></div>
    <div class="step"><div class="no">2</div><h3>नई वोटर ID (18+)</h3><p>नाम पहली बार वोटर लिस्ट में जुड़वाना है? <a href="/sevayen" style="color:var(--blue)">सभी सेवाएँ</a> देखें या WhatsApp करें।</p></div>
    <div class="step"><div class="no">3</div><h3>शादी के बाद वोटर ID</h3><p>लड़की की शादी के बाद नई वोटर ID या पता बदलवाना — <a href="/seva/voter-vivah" style="color:var(--blue)">विवाह वोटर ID सेवा</a> पर आवेदन करें।</p></div>
  </div>
</div></section>`;
  return layout('मतदाता सूची — विधान सभा + ग्राम पंचायत', body, 'voterlist');
}

// ---------- simple voter login (mobile + 4–8 ank password) ----------
function voterLoginPage({ err = '', msg = '', back = '/vidhan-sabha' } = {}) {
  const body = `
<section class="hero" style="padding:34px 0 36px;"><div class="wrap">
  <h1 style="font-size:28px;">लॉगिन — सिंपल वाला</h1>
  <p>बस <b>मोबाइल नंबर</b> + <b>6 अंक का पासवर्ड</b> (कोई भी — जो आप खुद बना लें)। OTP का झंझट नहीं।</p>
</div></section>
<section><div class="wrap">
  <div class="status-card" style="max-width:460px; margin:0 auto;">
    ${err ? `<div class="err">${esc(err)}</div>` : ''}
    ${msg ? `<div class="ok">${esc(msg)}</div>` : ''}
    <form method="POST" action="/voter-login">
      <input type="hidden" name="back" value="${esc(back)}">
      <label style="font-weight:700;">मोबाइल नंबर (10 अंक)</label>
      <input type="tel" name="mobile" required pattern="[0-9]{10}" inputmode="numeric" maxlength="10"
        placeholder="जैसे: 9876543210" style="font-size:19px; padding:12px; margin:8px 0 14px;">
      <label style="font-weight:700;">पासवर्ड (4–8 अंक का नंबर — कुछ भी)</label>
      <input type="password" name="password" required inputmode="numeric" maxlength="8"
        placeholder="जैसे: 123456" style="font-size:19px; padding:12px; margin:8px 0 6px;">
      <small style="display:block; color:var(--muted); margin-bottom:14px;">
        🆕 नया उपयोगकर्ता? बस अपना मोबाइल + नया पासवर्ड बनाकर भेज दें — <b>खाता अपने आप बन जाएगा</b>।
        पहली खोज निःशुल्क मिलेगी।
        ${config.AGENT_VOTER_SEARCH ? '<br>⭐ <b>एजेंट</b> अपना वही एजेंट मोबाइल + पासवर्ड डालें — दिन में ' + ((config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.FREE_PER_DAY) || 5) + ' मुफ़्त खोजें और ₹' + ((config.AGENT_VOTER_SEARCH && config.AGENT_VOTER_SEARCH.EPIC_PRICE) || 5) + '/मकान रेट अपने आप मिलेगा।' : ''}
      </small>
      <button class="btn" type="submit" style="width:100%; justify-content:center; font-size:17px;">लॉगिन / खाता बनाएँ</button>
    </form>
    <p style="text-align:center; margin:14px 0 0; font-size:13px; color:var(--muted);">
      पासवर्ड भूल गए? WhatsApp करें: <a href="https://wa.me/${config.WHATSAPP}" target="_blank" rel="noopener">${esc(config.PHONE_DISPLAY)}</a>
    </p>
  </div>
</div></section>`;
  return layout('लॉगिन — मतदाता सूची', body, 'voterlist');
}

// ---------- shared: sub-house grouping (1 -> 1, 1अ, 1ब, 1स sab alag group) ----------
function hkNum(k) {
  const m = String(k || '').match(/^\d+/);
  return m ? parseInt(m[0], 10) : 999999;
}

function houseGroups(results) {
  const map = new Map();
  for (const r of results) {
    const k = String(r.hk || r.h || '—');
    if (!map.has(k)) map.set(k, { hk: k, h: r.h || k, rows: [], wards: new Set(), booths: new Set(), secs: new Set() });
    const g = map.get(k);
    g.rows.push(r);
    if (r.w) g.wards.add(String(r.w));
    if (r.s) g.booths.add(String(r.s));
    if (r.s && r.p) g.secs.add(r.s + (r.p ? ' (भाग ' + r.p + ')' : ''));
  }
  const groups = Array.from(map.values());
  groups.sort((a, b) => hkNum(a.hk) - hkNum(b.hk) || String(a.hk).localeCompare(String(b.hk)));
  groups.forEach((g) => g.rows.sort((a, b) => String(a.s || '').localeCompare(String(b.s || ''), 'hi') || (Number(a.c) || 0) - (Number(b.c) || 0)));
  return groups;
}

// EPIC cell — showEpic false par lock dikhao
function epicCell(r, showEpic) {
  if (showEpic) return `<td style="font-family:monospace; font-weight:700; white-space:nowrap;">${esc(r.e || '—')}</td>`;
  return `<td style="white-space:nowrap; color:var(--muted);">🔒 <b>लॉक</b></td>`;
}

function groupTablesHtml(groups, { showEpic, kind = 'vs' }) {
  return groups.map((g) => {
    const meta = kind === 'gp'
      ? (g.wards.size ? `वार्ड ${esc(Array.from(g.wards).join(', '))}` : '')
      : (g.secs.size ? esc(Array.from(g.secs).slice(0, 3).join(' • ')) : '');
    const rows = g.rows.map((r) => `
        <tr>
          <td>${esc(String(r.c))}</td>
          <td><b>${esc(r.n)}</b></td>
          <td>${esc((r.r || '') + ' — ' + (r.rn || '—'))}</td>
          <td>${esc(String(r.a == null || r.a === 0 ? '—' : r.a))}</td>
          <td>${esc(r.g || '—')}</td>
          <td style="font-size:12px; color:var(--muted);">${esc(kind === 'gp' ? String(r.s || '—') : String(r.s || '—'))}</td>
          ${epicCell(r, showEpic)}
        </tr>`).join('');
    const thead = `<thead><tr><th>क्रम</th><th>नाम</th><th>पिता/पति/माता</th><th>आयु</th><th>लिंग</th><th>${kind === 'gp' ? 'मतदान केंद्र' : 'अनुभाग'}</th><th>वोटर ID (EPIC)</th></tr></thead>`;
    return `
      <div style="margin-top:14px;">
        <h3 style="font-size:16px; margin:0 0 6px; color:var(--blue);">🏠 मकान नंबर <b>${esc(g.h)}</b>
          <small style="color:var(--muted); font-weight:400;">— ${g.rows.length} मतदाता${meta ? ' • ' + meta : ''}</small></h3>
        <div class="table-scroll"><table class="tbl">${thead}<tbody>${rows}</tbody></table></div>
      </div>`;
  }).join('');
}

// ---------- विधान सभा search (login + free quota + ₹10/₹5 EPIC) ----------
function vsSearchPage({ q = {}, results = null, matchType = '', searched = false, source = '', stats = {},
                        user = null, isAdmin = false, unlockedNow = false, plan = null } = {}) {
  const house = q.house || '';
  const isAgent = Boolean(plan && plan.isAgent);
  const price = (plan && plan.price) || config.VOTER_SEARCH.EPIC_PRICE;
  const freePerDay = (plan && plan.freePerDay) || 0;
  const freeLeftToday = (plan && plan.freeLeftToday) || 0;
  // free bachta hai? — agent: aaj ka quota | normal user: pehli 1
  const freeBaki = isAdmin ? true : (isAgent ? freeLeftToday > 0 : Boolean(user && !user.freeUsed));
  const balance = user ? Number(user.balance) || 0 : 0;

  // kis makan par lock lagana hai?
  let showEpic = true;
  let lockedKeys = [];
  if (searched && results && results.length && !isAdmin) {
    const keys = Array.from(new Set(results.map((r) => String(r.hk || '')).filter(Boolean)));
    lockedKeys = keys.filter((k) => !((user && user.unlocked) || []).includes(k));
    showEpic = freeBaki || lockedKeys.length === 0;
  }

  const topBar = `
  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
    <div>
      ${isAdmin
        ? '<span class="pill" style="background:#e0e7ff; color:#3730a3; font-weight:700; padding:4px 12px; border-radius:99px;">👑 एडमिन व्यू — सब खुला (कोई चार्ज नहीं)</span>'
        : `<span class="pill" style="background:${isAgent ? '#fef9c3; color:#854d0e' : '#e0e7ff; color:#3730a3'}; font-weight:700; padding:4px 12px; border-radius:99px;">${isAgent ? '⭐ एजेंट — ' : '👤 '}${esc(user ? user.mobile : '')}</span>
           <span class="pill" style="background:${balance >= price ? '#dcfce7' : '#fef3c7'}; color:${balance >= price ? '#166534' : '#92400e'}; font-weight:700; padding:4px 12px; border-radius:99px;">💰 वॉलेट ₹${balance}</span>
           ${isAgent
             ? (freeLeftToday > 0
                ? `<span class="pill" style="background:#dcfce7; color:#166534; font-weight:700; padding:4px 12px; border-radius:99px; margin-left:6px;">🎁 आज की ${freeLeftToday} मुफ़्त खोजें बाकी (कुल ${freePerDay}/दिन)</span>`
                : `<span class="pill" style="background:#fef3c7; color:#92400e; font-weight:700; padding:4px 12px; border-radius:99px; margin-left:6px;">आज की ${freePerDay} मुफ़्त खोजें पूरी — अब ₹${price}/नया मकान</span>`)
             : (freeBaki ? '<span class="pill" style="background:#dcfce7; color:#166534; font-weight:700; padding:4px 12px; border-radius:99px; margin-left:6px;">🎁 आपकी पहली खोज निःशुल्क बाकी है</span>' : '')}`}
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      ${isAdmin ? '' : `<a class="btn sm out" href="/wallet">💰 वॉलेट</a>`}
      <a class="btn sm out" href="/voter-logout">बाहर</a>
    </div>
  </div>`;

  let resultHtml = '';
  if (searched && results && results.length) {
    const groups = houseGroups(results);
    const unlockHtml = (!showEpic && !isAdmin) ? `
      <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:12px; padding:14px; margin-top:12px; text-align:center;">
        <b style="font-size:16px;">वोटर ID नंबर (EPIC) देखने के लिए ₹${price} — वॉलेट से कटेगा</b>
        <p style="color:var(--muted); font-size:13px; margin:6px 0 12px;">एक बार भुगतान के बाद यह मकान नंबर (सब उप-नंबर समेत) आपके खाते में <b>हमेशा के लिए खुला</b> रहेगा — दोबारा ₹${price} नहीं लगेगा।</p>
        ${balance >= price
          ? `<form method="POST" action="/vidhan-sabha/unlock" style="display:inline-block;">
               <input type="hidden" name="house" value="${esc(house)}">
               <button class="btn" type="submit" style="font-size:16px;">🔓 EPIC नंबर दिखाएँ — ₹${price}</button>
             </form>`
          : `<a class="btn" style="background:#d97706; font-size:16px;" href="/wallet?need=${price}">💰 पहले वॉलेट में ₹${price} जोड़ें</a>`}
        <small style="display:block; margin-top:8px; color:var(--muted);">नाम, पिता का नाम, आयु — सब मुफ़्त दिख रहा है। सिर्फ वोटर ID नंबर लॉक है।</small>
      </div>` : '';

    resultHtml = `
    <div class="status-card" style="margin-top:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <h2 style="font-size:18px; color:var(--blue); margin:0;">🏠 मकान नंबर <b>${esc(house)}</b> — ${results.length} मतदाता, ${groups.length} मकान/उप-नंबर</h2>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a class="btn sm out" href="/vidhan-sabha/download?house=${encodeURIComponent(house)}">⬇️ CSV${showEpic ? '' : ' (EPIC लॉक)'}</a>
          <button type="button" class="btn sm out" onclick="window.print()">🖨️ प्रिंट / PDF</button>
        </div>
      </div>
      ${unlockedNow ? `<div class="ok" style="margin-top:10px;">✅ वोटर ID नंबर खुल गए — यह मकान अब हमेशा आपके लिए खुला रहेगा।</div>` : ''}
      ${matchType === 'variants' ? '<div class="ok" style="margin-top:10px;">ℹ️ इसी मकान के सब उप-नंबर (1अ/1ब/1स जैसे) एक साथ खोल दिए गए हैं — नीचे हर मकान अपनी अलग टेबल में।</div>' : ''}
      ${unlockHtml}
      ${groupTablesHtml(groups, { showEpic, kind: 'vs' })}
      <p style="font-size:13px; color:var(--muted); margin:12px 0 0;">स्रोत: ${esc(source || 'मतदाता सूची 2027')}।</p>
    </div>`;
  } else if (searched) {
    resultHtml = `
    <div class="status-card" style="margin-top:16px;">
      <div class="err" style="margin:0;">
        मकान नंबर <b>${esc(house)}</b> पर कोई मतदाता नहीं मिला। ऐसा करें:
        <ul style="margin:8px 0 0 18px; text-align:left;">
          <li>नंबर दोबारा देखें — घर के बाहर लिखा नंबर डालें। 134, 134अ, 134-1 — कोई भी तरीका चलेगा।</li>
          <li>ग्राम पंचायत सूची में भी देखें — <a href="/gram-panchayat?house=${encodeURIComponent(house)}" style="color:var(--blue)">वहाँ खोजें</a> (निःशुल्क)।</li>
          <li>फिर भी न मिले तो WhatsApp (${esc(config.PHONE_DISPLAY)}) पर नाम + मकान नंबर भेजें — हम ढूँढ देंगे।</li>
        </ul>
      </div>
    </div>`;
  } else if (searched && false) {
    // no results — free search kharch NAHI hui (results khali the)
  }

  const body = `
<section class="hero" style="padding:32px 0 36px;"><div class="wrap">
  <h1 style="font-size:28px;">🏛️ विधान सभा मतदाता सूची 2027 — मकान नंबर से</h1>
  <p>बघरा + पीरबड मजरा बघरा + बघरा पूर्वी — सभी अनुभाग। <b>${esc(String(stats.total || 0))} मतदाता • ${esc(String(stats.households || 0))} मकान नंबर।</b>
  ${isAgent
    ? `⭐ एजेंट रेट: <b>दिन में ${freePerDay} खोजें मुफ़्त</b> (EPIC समेत) — उसके बाद हर नए मकान का EPIC सिर्फ <b>₹${price}</b>।`
    : `पहली खोज निःशुल्क (EPIC समेत) — बाद में हर नए मकान का EPIC ₹${price}।`}</p>
</div></section>

<section><div class="wrap">
  ${topBar}
  <div class="status-card">
    <form method="GET" action="/vidhan-sabha" style="text-align:center;">
      <label style="font-weight:700; font-size:16px;">मकान नंबर (House No.)</label>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
        <input type="text" name="house" required placeholder="जैसे: 134" value="${esc(house)}"
          style="font-size:22px; text-align:center; max-width:260px; padding:12px;">
        <button class="btn" type="submit" style="font-size:17px;">🔍 पूरा परिवार दिखाएँ</button>
      </div>
      <small style="display:block; margin-top:12px; color:var(--muted);">
        134 लिखेंगे तो 134अ / 134-1 (सब उप-नंबर) भी अपने आप मिल जाएँगे — हर मकान अलग टेबल में खुलेगा।
      </small>
    </form>
  </div>
  ${resultHtml}
</div></section>

<section style="background:#fff; border-top:1px solid var(--line);"><div class="wrap">
  <div class="sec-h"><h2>समझें — कैसे चलता है</h2></div>
  <div class="steps">
    <div class="step"><div class="no">1</div><h3>${isAgent ? `एजेंट — दिन में ${freePerDay} मुफ़्त` : 'पहली खोज निःशुल्क'}</h3><p>${isAgent ? `हर दिन पहली ${freePerDay} खोजें पूरी निःशुल्क — वोटर ID नंबर समेत। अगली रात 12 बजे नए सिरे से मिलेंगी।` : 'खाता बनाते ही पहली खोज पूरी निःशुल्क — वोटर ID नंबर समेत। नाम/पता हर खोज में मुफ़्त दिखता है।'}</p></div>
    <div class="step"><div class="no">2</div><h3>₹${price} — EPIC खोलें</h3><p>बाद की खोजों में EPIC नंबर ₹${price}/मकान है${isAgent ? ' (एजेंट रेट)' : ''} — वॉलेट से कटता है। खुला मकान फिर हमेशा खुला।</p></div>
    <div class="step"><div class="no">3</div><h3>ग्राम पंचायत सूची मुफ़्त</h3><p>प्रधान वाली (ग्राम पंचायत बघरा) सूची में EPIC भी निःशुल्क — <a href="/gram-panchayat" style="color:var(--blue)">वहाँ खोजें</a>।</p></div>
  </div>
</div></section>`;
  return layout('विधान सभा मतदाता सूची — खोज', body, 'voterlist');
}

// ---------- ग्राम पंचायत बघरा search — 100% FREE (no login) ----------
function gpSearchPage({ q = {}, results = null, matchType = '', searched = false, source = '', stats = {}, gpReady = true } = {}) {
  const house = q.house || '';

  let resultHtml = '';
  if (searched && gpReady && results && results.length) {
    const groups = houseGroups(results);
    resultHtml = `
    <div class="status-card" style="margin-top:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <h2 style="font-size:18px; color:var(--green); margin:0;">🏠 मकान नंबर <b>${esc(house)}</b> — ${results.length} मतदाता, ${groups.length} मकान/उप-नंबर</h2>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a class="btn sm out" href="/gram-panchayat/download?house=${encodeURIComponent(house)}">⬇️ CSV</a>
          <button type="button" class="btn sm out" onclick="window.print()">🖨️ प्रिंट / PDF</button>
        </div>
      </div>
      ${matchType === 'variants' ? '<div class="ok" style="margin-top:10px;">ℹ️ इसी मकान के सब उप-नंबर (1अ/1ब/1स जैसे) एक साथ खोल दिए गए हैं — नीचे हर मकान अपनी अलग टेबल में।</div>' : ''}
      ${groupTablesHtml(groups, { showEpic: true, kind: 'gp' })}
      <p style="font-size:13px; color:var(--muted); margin:12px 0 0;">स्रोत: ${esc(source || 'ग्राम पंचायत बघरा मतदाता सूची (SIR 2026)')} — यह सूची हमेशा निःशुल्क।</p>
    </div>`;
  } else if (searched && gpReady) {
    resultHtml = `
    <div class="status-card" style="margin-top:16px;">
      <div class="err" style="margin:0;">
        मकान नंबर <b>${esc(house)}</b> पर कोई मतदाता नहीं मिला।
        <ul style="margin:8px 0 0 18px; text-align:left;">
          <li>नंबर दोबारा देखें — 134, 134अ, 134-1 कोई भी तरीका चलेगा।</li>
          <li>विधान सभा सूची में भी देखें — <a href="/vidhan-sabha?house=${encodeURIComponent(house)}" style="color:var(--blue)">वहाँ खोजें</a>।</li>
          <li>फिर भी न मिले तो WhatsApp (${esc(config.PHONE_DISPLAY)}) पर नाम + मकान नंबर भेजें।</li>
        </ul>
      </div>
    </div>`;
  } else if (searched && !gpReady) {
    resultHtml = `<div class="status-card" style="margin-top:16px;"><div class="err" style="margin:0;">ग्राम पंचायत सूची अभी अपलोड हो रही है — 1–2 घंटे में चल जाएगी। तब तक विधान सभा सूची इस्तेमाल करें।</div></div>`;
  }

  const body = `
<section class="hero" style="padding:32px 0 36px;"><div class="wrap">
  <h1 style="font-size:28px;">🏘️ ग्राम पंचायत बघरा — मतदाता सूची <span class="pill" style="background:#dcfce7; color:#166534; font-weight:700; padding:4px 12px; border-radius:99px; font-size:14px; vertical-align:middle;">निःशुल्क</span></h1>
  <p>प्रधान वाली ग्राम पंचायत सूची (SIR 2026) — <b>बिना लॉगिन, बिना पैसा</b>। मकान नंबर डालें — 1, 1अ, 1ब, 1स सब उप-नंबर एक साथ खुलेंगे।
  ${stats.total ? `<b>${esc(String(stats.total))} मतदाता • ${esc(String(stats.households || 0))} मकान नंबर</b> — वोटर ID नंबर भी निःशुल्क।` : ''}</p>
</div></section>

<section><div class="wrap">
  <div class="status-card">
    <form method="GET" action="/gram-panchayat" style="text-align:center;">
      <label style="font-weight:700; font-size:16px;">मकान नंबर (House No.)</label>
      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
        <input type="text" name="house" required placeholder="जैसे: 1" value="${esc(house)}"
          style="font-size:22px; text-align:center; max-width:260px; padding:12px;">
        <button class="btn" type="submit" style="font-size:17px; background:var(--green);">🔍 निःशुल्क खोजें</button>
      </div>
      <small style="display:block; margin-top:12px; color:var(--muted);">
        मकान 1 डालेंगे तो 1अ / 1ब / 1स — सब अलग-अलग टेबल में खुल जाएँगे।
      </small>
    </form>
  </div>
  ${resultHtml}
</div></section>`;
  return layout('ग्राम पंचायत बघरा सूची — निःशुल्क', body, 'voterlist');
}

// ---------- wallet (voter user) ----------
function walletPage({ user, txns = [], upiId = '', msg = '', err = '', need = 0, plan = null } = {}) {
  const isAgent = Boolean(plan && plan.isAgent);
  const price = (plan && plan.price) || config.VOTER_SEARCH.EPIC_PRICE;
  const freePerDay = (plan && plan.freePerDay) || 0;
  const freeLeftToday = (plan && plan.freeLeftToday) || 0;
  const balance = Number(user.balance) || 0;
  const upiEnc = encodeURIComponent(upiId || config.DEFAULT_UPI);
  const nameEnc = encodeURIComponent('हर्षिश जन सेवा');

  const txnRows = txns.map((t) => `
      <tr>
        <td style="white-space:nowrap;">${new Date(t.createdAt).toLocaleString('hi-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
        <td>${t.type === 'credit' ? '⬆️ जोड़' : '⬇️ कटौती'}</td>
        <td><b style="color:${t.type === 'credit' ? 'var(--green)' : '#b91c1c'};">₹${esc(String(t.amount))}</b></td>
        <td>${esc(t.reason || '—')}${t.utr ? `<br><small style="color:var(--muted)">UTR: ${esc(t.utr)}</small>` : ''}${t.shot ? `<br><a href="/wallet/shot/${encodeURIComponent(t.shot)}" target="_blank" rel="noopener"><small>📷 स्क्रीनशॉट देखें</small></a>` : ''}</td>
        <td>${t.status === 'pending' ? '<span style="color:#b45309; font-weight:700;">⏳ एडमिन की अपेक्षा</span>'
             : t.status === 'approved' ? '<span style="color:var(--green); font-weight:700;">✅ जुड़ गया</span>'
             : t.status === 'rejected' ? '<span style="color:#b91c1c; font-weight:700;">❌ रद्द</span>'
             : '✅'}</td>
      </tr>`).join('');

  const body = `
<section class="hero" style="padding:30px 0 34px;"><div class="wrap">
  <h1 style="font-size:28px;">💰 मेरा वॉलेट${isAgent ? ' <span class="pill" style="background:#fef9c3; color:#854d0e; font-weight:700; font-size:14px; padding:4px 12px; border-radius:99px; vertical-align:middle;">⭐ एजेंट खाता</span>' : ''}</h1>
  <p>${isAgent
    ? `⭐ एजेंट रेट चालू है: दिन में <b>${freePerDay} खोजें मुफ़्त</b> (EPIC समेत) — उसके बाद सिर्फ <b>₹${price}/नया मकान</b>। EPIC खोलने का पैसा वॉलेट से कटेगा — नीचे से जोड़ें।`
    : `EPIC नंबर खोलने (${price} रुपये/मकान) के लिए यहाँ पैसा रखें। UPI से भेजें, UTR नंबर डालें — एडमिन जाँच कर वॉलेट में जोड़ देगा।`}</p>
</div></section>

<section><div class="wrap">
  ${msg ? `<div class="ok">${esc(msg)}</div>` : ''}
  ${err ? `<div class="err">${esc(err)}</div>` : ''}
  ${need ? `<div class="err">खोज के लिए ₹${esc(String(need))} चाहिए — पहले वॉलेट में पैसा जोड़ें (नीचे तरीका है)।</div>` : ''}

  <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:16px;">

    <div class="status-card">
      <div style="background:linear-gradient(135deg,#1d4ed8,#1e40af); color:#fff; border-radius:14px; padding:20px; text-align:center;">
        <div style="font-size:14px; opacity:.85;">बैलेंस</div>
        <div style="font-size:42px; font-weight:800;">₹${balance}</div>
        <div style="font-size:12px; opacity:.85;">👤 ${esc(user.mobile)} • ${user.unlocked.length ? user.unlocked.length + ' मकान खुले हैं' : 'अभी कोई मकान खुला नहीं'}</div>
      </div>
      <div style="display:flex; gap:10px; margin-top:14px; flex-wrap:wrap;">
        <a class="btn out sm" href="/vidhan-sabha">🔍 EPIC खोजें</a>
        <a class="btn out sm" href="/gram-panchayat">🏘️ मुफ़्त सूची</a>
        <a class="btn out sm" href="/voter-logout">बाहर</a>
      </div>
      <div style="border-top:1px solid var(--line); margin-top:14px; padding-top:10px; font-size:13px; color:var(--muted);">
        ${isAgent
          ? `⭐ एजेंट मुफ़्त खोजें (आज): <b>${freeLeftToday} / ${freePerDay} बाकी</b>${freeLeftToday === 0 ? ' — अब ₹' + price + '/नया मकान वॉलेट से' : ''}`
          : `🎁 पहली खोज: <b>${user.freeUsed ? 'इस्तेमाल हो चुकी' : 'निःशुल्क बाकी है (EPIC समेत)'}</b>`}
      </div>
    </div>

    <div class="status-card">
      <h2 style="font-size:18px; margin:0 0 6px; color:var(--blue);">➕ पैसा जोड़ें (Add Wallet)</h2>
      <ol style="font-size:14px; color:var(--muted); margin:0 0 12px; padding-left:20px;">
        <li>नीचे रकम चुनें → <b>QR स्कैन करके</b> UPI से भेजें (GPay/PhonePe/Paytm)</li>
        <li>भेजने के बाद <b>स्क्रीनशॉट अपलोड करके</b> या <b>UTR/Reference नंबर</b> डालकर नीचे से जमा करें</li>
        <li>एडमिन जाँच कर वॉलेट में जोड़ देगा (कुछ मिनट में)</li>
      </ol>

      <label style="font-weight:700;">1️⃣ रकम चुनें</label>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin:8px 0;">
        ${[10, 20, 50, 100, 200, 500].map((v) => `<button type="button" class="btn sm out js-amt" data-amt="${v}" style="margin:0;">₹${v}</button>`).join('')}
      </div>

      <div style="display:flex; gap:14px; align-items:center; flex-wrap:wrap; background:#eff6ff; border:1.5px dashed #93c5fd; border-radius:12px; padding:12px; margin-bottom:12px;">
        <div class="upi-qr" style="width:150px; height:150px;"><img id="upiqr" src="/qr.png?amt=50&tn=${encodeURIComponent('Wallet Recharge ' + user.mobile)}" alt="UPI QR — रकम चुनने पर बदलेगा"></div>
        <div style="flex:1; min-width:180px;">
          <div style="font-size:13px; color:var(--muted);">QR इसी रकम का बनेगा — स्कैन करके सीधे भेजें:</div>
          <div style="font-size:17px; font-weight:800; font-family:monospace; color:var(--blue); margin:4px 0;">${esc(upiId || config.DEFAULT_UPI)}</div>
          <a id="paylink" class="btn sm green" style="width:100%; justify-content:center; display:none;" href="#" rel="noopener">📲 UPI ऐप में खोलें</a>
          <small style="display:block; color:var(--muted); margin-top:6px; font-size:12px;">मोबाइल पर बटन GPay/PhonePe खोल देगा। कंप्यूटर पर QR स्कैन करें।</small>
        </div>
      </div>

      <label style="font-weight:700;">2️⃣ भुगतान के बाद जमा करें <i style="color:var(--muted); font-weight:500;">— स्क्रीनशॉट <b>या</b> UTR, कोई एक ज़रूरी</i></label>
      <form method="POST" action="/wallet/topup" enctype="multipart/form-data" id="topupForm" style="margin-top:6px;">
        <input type="hidden" name="amount" id="amtHidden" value="50">
        <label>रकम (₹)</label>
        <input type="number" id="amt" name="amountShown" min="${config.VOTER_SEARCH.MIN_TOPUP}" max="5000" value="50" required placeholder="जैसे: 50" style="font-size:17px; padding:10px; margin:6px 0;">
        <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:10px 12px; margin:8px 0;">
          <label style="font-weight:700; color:#166534;">📷 तरीका A — स्क्रीनशॉट अपलोड करें</label>
          <input type="file" name="shot" id="shotIn" accept="image/*,.pdf" class="file-in" style="margin-top:6px;">
          <small style="display:block; color:var(--muted); font-size:12px; margin-top:4px;">Payment का screenshot — जिसमें रकम और UPI ID साफ दिखे (JPG/PNG/PDF, 3 MB तक)।</small>
        </div>
        <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:12px; padding:10px 12px; margin:8px 0;">
          <label style="font-weight:700; color:#1d4ed8;">🔢 तरीका B — UTR / Reference नंबर डालें</label>
          <input type="text" name="utr" id="utrIn" maxlength="24" placeholder="payment app history में मिलेगा (12 अंक जैसा)" style="font-size:15px; padding:10px; margin-top:6px;">
          <small style="display:block; color:var(--muted); font-size:12px; margin-top:4px;">GPay/PhonePe/Paytm → payment history → वही payment खोलें → UTR/Reference नंबर कॉपी करें।</small>
        </div>
        <button class="btn" type="submit" style="width:100%; justify-content:center; margin-top:8px;">✅ जमा करें — एडमिन जाँच कर वॉलेट में जोड़ेगा</button>
        <small id="topupWarn" style="display:none; color:#b91c1c; font-weight:700; margin-top:6px;">⚠️ स्क्रीनशॉट अपलोड करें <b>या</b> UTR नंबर डालें — दोनों में से कोई एक ज़रूरी है।</small>
      </form>
    </div>
  </div>

  <div class="status-card" style="margin-top:16px;">
    <h2 style="font-size:18px; margin:0 0 10px;">📜 वॉलेट इतिहास</h2>
    <div class="table-scroll"><table class="tbl">
      <thead><tr><th>तिथि</th><th>प्रकार</th><th>रकम</th><th>कारण</th><th>स्थिति</th></tr></thead>
      <tbody>${txnRows || `<tr><td colspan="5" style="text-align:center; padding:20px; color:var(--muted);">अभी कुछ नहीं — पहली बार ₹${price} जोड़कर EPIC खोलें।</td></tr>`}</tbody>
    </table></div>
  </div>
</div></section>

<script>
(function(){
  var upi = ${JSON.stringify(upiId || config.DEFAULT_UPI)};
  var mob = ${JSON.stringify(user.mobile)};
  var amt = document.getElementById('amt');
  var amtH = document.getElementById('amtHidden');
  var qr = document.getElementById('upiqr');
  var link = document.getElementById('paylink');
  var shot = document.getElementById('shotIn');
  var utr = document.getElementById('utrIn');
  var warn = document.getElementById('topupWarn');
  var form = document.getElementById('topupForm');
  var t;
  function upd(){
    var a = parseInt((amt && amt.value) || 0, 10) || 0;
    amtH.value = a;
    if (a > 0) {
      var uri = 'upi://pay?pa=' + encodeURIComponent(upi) + '&pn=' + encodeURIComponent('हर्षिश जन सेवा') + '&am=' + a + '&cu=INR&tn=' + encodeURIComponent('Wallet Recharge ' + mob);
      link.href = uri;
      link.style.display = 'flex';
      if (qr) { clearTimeout(t); t = setTimeout(function(){ qr.src = '/qr.png?amt=' + a + '&tn=' + encodeURIComponent('Wallet Recharge ' + mob) + '&v=' + Date.now(); }, 350); }
    } else link.style.display = 'none';
  }
  document.querySelectorAll('.js-amt').forEach(function(b){
    b.addEventListener('click', function(){ amt.value = b.getAttribute('data-amt'); upd(); });
  });
  amt.addEventListener('input', upd);
  form.addEventListener('submit', function(ev){
    var hasShot = shot && shot.files && shot.files.length > 0;
    var hasUtr = utr && utr.value.trim().length > 0;
    if (!hasShot && !hasUtr) { ev.preventDefault(); warn.style.display = 'block'; }
    else warn.style.display = 'none';
  });
  upd();
})();
</script>`;
  return layout('मेरा वॉलेट', body, 'voterlist');
}

module.exports = {
  esc, I, badge, STATUS, css, slideImgUrl,
  homePage, servicesPage, serviceDetailPage, appInstallPage, statusPage, receiptPage, errorPage,
  agentSignupPage,
  voterHubPage, voterLoginPage, vsSearchPage, gpSearchPage, walletPage,
};
