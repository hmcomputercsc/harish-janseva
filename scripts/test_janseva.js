// End-to-end test for Harshish Jan Seva website
const { services } = require('/home/z/my-project/janseva/services');
const BASE = 'http://localhost:3000';

(async () => {
  let fail = 0;

  // 1. Home + services list + status
  for (const p of ['/', '/sevayen', '/status']) {
    const r = await fetch(BASE + p);
    if (r.status !== 200) { console.log('FAIL', p, r.status); fail++; }
  }
  console.log('basic pages OK');

  // 2. All 19 service pages
  for (const s of services) {
    const r = await fetch(`${BASE}/seva/${s.slug}`);
    if (r.status !== 200) { console.log('FAIL service', s.slug, r.status); fail++; }
    const html = await r.text();
    if (!html.includes('आवेदन फॉर्म') || !html.includes('दस्तावेज़')) { console.log('MISSING content', s.slug); fail++; }
  }
  console.log('all', services.length, 'service pages OK');

  // 3. Apply flow (PAN card with upload)
  const fd = new FormData();
  const fields = { name: 'राम कुमार', mobile: '9876543210', father: 'श्याम लाल', dob: '1990-05-15',
    aadhaar: '123456789012', village: 'नई बस्ती', block: 'सदर', district: 'लखनऊ', state: 'उत्तर प्रदेश',
    pincode: '226001', apply_type: 'नया PAN कार्ड' };
  Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
  const png = new Blob([Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082', 'hex')], { type: 'image/png' });
  fd.append('doc0', png, 'aadhaar.png');
  fd.append('doc1', png, 'photo.png');
  fd.append('docExtra', png, 'extra.png');

  const applyRes = await fetch(`${BASE}/api/apply/pan-card`, { method: 'POST', body: fd, redirect: 'manual' });
  const receiptUrl = applyRes.headers.get('location');
  console.log('apply:', applyRes.status, receiptUrl);
  if (applyRes.status !== 303 || !receiptUrl.includes('/receipt/HJS-')) { console.log('FAIL apply'); fail++; }
  const receipt = receiptUrl.split('/receipt/')[1];

  // 4. Receipt page + status page
  const recRes = await fetch(`${BASE}/receipt/${receipt}`);
  const recHtml = await recRes.text();
  console.log('receipt page:', recRes.status, recHtml.includes('राम कुमार') ? 'has name' : 'NO NAME');
  if (recRes.status !== 200 || !recHtml.includes('राम कुमार')) fail++;
  const stRes = await fetch(`${BASE}/status?receipt=${receipt}`);
  const stHtml = await stRes.text();
  console.log('status page:', stRes.status, stHtml.includes('स्वीकार हुआ') ? 'has status' : 'NO STATUS');
  if (!stHtml.includes('स्वीकार हुआ')) fail++;

  // 5. Admin login
  const loginRes = await fetch(`${BASE}/admin/login`, { method: 'POST', body: new URLSearchParams({ password: 'harish@123' }), redirect: 'manual' });
  const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
  console.log('login:', loginRes.status, cookie.startsWith('hjs_admin=') ? 'cookie OK' : 'NO COOKIE');
  if (!cookie.startsWith('hjs_admin=')) fail++;

  // 6. Admin dashboard shows submission
  const dashRes = await fetch(`${BASE}/admin`, { headers: { cookie } });
  const dashHtml = await dashRes.text();
  console.log('dashboard:', dashRes.status, dashHtml.includes(receipt) ? 'shows receipt' : 'RECEIPT MISSING', dashHtml.includes('राम कुमार') ? 'shows name' : '');
  if (dashRes.status !== 200 || !dashHtml.includes(receipt)) fail++;

  // 7. Admin detail page
  const detailId = decodeURIComponent(dashHtml.match(/\/admin\/detail\/(s\d+\d*)/)[1]);
  const detRes = await fetch(`${BASE}/admin/detail/${detailId}`, { headers: { cookie } });
  const detHtml = await detRes.text();
  console.log('detail:', detRes.status, detHtml.includes('आधार कार्ड') ? 'has doc links' : 'NO DOC', detHtml.includes('नई बस्ती') ? 'has address' : '');
  if (detRes.status !== 200 || !detHtml.includes('आधार कार्ड')) fail++;

  // 8. Status update
  const updRes = await fetch(`${BASE}/admin/status/${detailId}`, { method: 'POST', headers: { cookie }, body: new URLSearchParams({ status: 'processing', back: 'detail' }), redirect: 'manual' });
  console.log('status update:', updRes.status);
  const st2 = await fetch(`${BASE}/status?receipt=${receipt}`);
  const st2h = await st2.text();
  console.log('status now:', st2h.includes('प्रक्रिया में') ? 'processing OK' : 'NOT UPDATED');
  if (!st2h.includes('प्रक्रिया में')) fail++;

  // 9. CSV export
  const csvRes = await fetch(`${BASE}/admin/export.csv`, { headers: { cookie } });
  const csv = await csvRes.text();
  console.log('csv:', csvRes.status, csv.includes('राम कुमार') && csv.includes('Receipt No') ? 'rows OK' : 'CSV BAD');
  if (csvRes.status !== 200 || !csv.includes('राम कुमार')) fail++;

  // 10. Wrong password rejected
  const bad = await fetch(`${BASE}/admin/login`, { method: 'POST', body: new URLSearchParams({ password: 'wrong' }), redirect: 'manual' });
  const badHtml = await bad.text();
  console.log('bad login:', badHtml.includes('गलत password') ? 'rejected OK' : 'SECURITY FAIL');
  if (!badHtml.includes('गलत password')) fail++;

  // 11. Uploads protected (no cookie)
  const upl = await fetch(`${BASE}/uploads/test_doc.png`, { redirect: 'manual' });
  console.log('uploads protection:', upl.status === 302 ? 'protected OK' : 'status ' + upl.status);
  if (upl.status !== 302) fail++;

  console.log(fail === 0 ? '\nALL TESTS PASSED' : `\n${fail} TESTS FAILED`);
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
