#!/bin/bash
# Harshish Jan Seva — end-to-end test (aay-praman rural + fee jama/baki + admin + agent)
cd /home/z/my-project/janseva
B=http://localhost:3000
CJ=/tmp/hjs_cookies.txt
rm -f $CJ

# 1. test PNG (1x1 blue)
printf '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\xcf\xc0\xf0\x1f\x00\x05\x05\x02\x00b\x9c\xc8\x96\x00\x00\x00\x00IEND\xaeB\x60\x82' > /tmp/test.png

echo "=== 1. POST /api/apply/aay-praman (grahami + docs) ==="
HTTP=$(curl -s -o /dev/null -w "%{http_code}" -X POST $B/api/apply/aay-praman \
  -F "name=टेस्ट आवेदक" -F "mobile=9999999999" -F "father=टेस्ट पिता" -F "dob=1995-01-01" \
  -F "aadhaar=123456789012" -F "village=टेस्ट गाँव" -F "block=टेस्ट ब्लॉक" -F "district=टेस्ट जिला" \
  -F "state=उत्तर प्रदेश" -F "pincode=209101" -F "area=rural" \
  -F "income_source=कृषि (खेती)" -F "annual_income=120000" \
  -F "doc0=@/tmp/test.png" -F "doc1=@/tmp/test.png" -F "doc2=@/tmp/test.png")
echo "apply http: $HTTP (303 expected)"

RECEIPT=$(sqlite3 /dev/null 2>/dev/null; node -e "const db=require('./db'); const s=db.listSubmissions({limit:1})[0]; console.log(s.receipt+'|'+s.id+'|'+s.fields.area+'|'+s.payStatus+'|'+(s.docs||[]).map(d=>d.label).join(' ;; '))")
echo "sub: $RECEIPT"
RID=$(echo "$RECEIPT" | cut -d'|' -f1)
SID=$(echo "$RECEIPT" | cut -d'|' -f2)

echo "=== 2. receipt page ==="
curl -s $B/receipt/$RID | rg -c "$RID|ग्रामीण \(गाँव\)|प्रधान की लेटर" && echo "receipt OK"

echo "=== 3. admin login + dashboard ==="
curl -s -c $CJ -o /dev/null -w "login: %{http_code}\n" -X POST $B/login -d "username=7835908508&password=251306121"
curl -s -b $CJ $B/admin > /tmp/admin.html
rg -c "फीस जमा बाकी|pay-badge" /tmp/admin.html
rg -o "फीस बाकी" /tmp/admin.html | head -1

echo "=== 4. admin pay mark paid (180) ==="
curl -s -b $CJ -o /dev/null -w "pay: %{http_code}\n" -X POST $B/admin/pay/$SID -d "payStatus=paid&payAmount=180&back=detail"
node -e "const db=require('./db'); const s=db.getById('$SID'); console.log('payStatus:', s.payStatus, '| payAmount:', s.payAmount)"

echo "=== 5. admin detail page shows pay box ==="
curl -s -b $CJ $B/admin/detail/$SID | rg -c "फीस / Payment|फीस जमा हो गई|₹180"

echo "=== 6. CSV export columns ==="
curl -s -b $CJ $B/admin/export.csv | head -c 400 | rg -c "फीस स्थिति|फीस राशि|क्षेत्र"

echo "=== 7. pay filter (paid) ==="
curl -s -b $CJ "$B/admin?pay=paid" | rg -c "$RID" && echo "filter paid OK"
curl -s -b $CJ "$B/admin?pay=pending" | rg -c "$RID" || echo "filter pending excludes OK"

echo "=== 8. agent login + own panel + pay ==="
rm -f $CJ; curl -s -c $CJ -o /dev/null -w "agent login: %{http_code}\n" -X POST $B/login -d "username=9643657574&password=4545"
curl -s -b $CJ -o /dev/null -w "agent panel: %{http_code}\n" $B/agent
# agent-owned submission test: agent submits a new form
curl -s -b $CJ -o /dev/null -w "agent apply: %{http_code}\n" -X POST $B/api/apply/msme \
  -F "name=एजेंट टेस्ट" -F "mobile=8888888888" -F "father=एजेंट पिता" -F "dob=1990-05-05" \
  -F "aadhaar=999999999999" -F "village=मोहल्ला" -F "block=नगर" -F "district=जिला" \
  -F "state=उत्तर प्रदेश" -F "pincode=209101" -F "business_name=टेस्ट दुकान" -F "business_type=सेवा (Service)" \
  -F "start_date=2020-01-01" -F "doc0=@/tmp/test.png"
node -e "const db=require('./db'); const s=db.listSubmissions({service:'msme',limit:1})[0]; console.log('agent sub:', s.receipt, '| agent:', s.agent&&s.agent.phone, '| status:', s.status, '| pay:', s.payStatus); require('fs').writeFileSync('/tmp/agent_sid.txt', s.id)"
ASID=$(cat /tmp/agent_sid.txt)
curl -s -b $CJ -o /dev/null -w "agent pay mark: %{http_code}\n" -X POST $B/agent/pay/$ASID -d "payStatus=paid&payAmount=500"
node -e "const db=require('./db'); const s=db.getById('$ASID'); console.log('after agent pay:', s.payStatus, s.payAmount)"
curl -s -b $CJ $B/agent/detail/$ASID | rg -c "फीस जमा हो गई|₹500"

echo "=== 9. cleanup test data ==="
node -e "
const db=require('./db');
['$SID','$ASID'].forEach(id => { if(db.getById(id)) db.deleteSubmission(id); });
const left = db.listSubmissions({limit:500});
console.log('submissions left:', left.length);
"
rm -f /tmp/test.png /tmp/agent_sid.txt /tmp/hjs_cookies.txt /tmp/admin.html /tmp/aay.html
echo "=== DONE ==="
