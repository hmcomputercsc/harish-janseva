#!/bin/bash
# Harshish Jan Seva — full end-to-end test + cleanup
BASE=http://localhost:3000
echo "=== 1. make tiny test PNG ==="
python3 -c "
import base64
png = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
open('/tmp/test_doc.png','wb').write(png)
print('png created')
"

echo "=== 2. POST /api/apply/pan-card (with file upload) ==="
resp=$(curl -s -o /dev/null -w "%{http_code} %{redirect_url}" -X POST $BASE/api/apply/pan-card \
  -F "name=टेस्ट आवेदक" \
  -F "mobile=9999911111" \
  -F "father=टेस्ट पिता" \
  -F "dob=1990-01-01" \
  -F "aadhaar=123456789012" \
  -F "village=टेस्ट गाँव" \
  -F "block=टेस्ट ब्लॉक" \
  -F "district=टेस्ट जिला" \
  -F "state=उत्तर प्रदेश" \
  -F "pincode=208001" \
  -F "apply_type=नया PAN कार्ड" \
  -F "doc0=@/tmp/test_doc.png;type=image/png" \
  -F "doc1=@/tmp/test_doc.png;type=image/png")
echo "POST -> $resp"
receipt=$(echo "$resp" | sed 's|.*/receipt/||')
echo "receipt = $receipt"

echo "=== 3. receipt + status pages ==="
curl -s -o /dev/null -w "receipt page -> %{http_code}\n" "$BASE/receipt/$receipt"
curl -s "$BASE/status?receipt=$receipt" | grep -o "टेस्ट आवेदक" | head -1 && echo "status page OK"

echo "=== 4. admin login ==="
curl -s -c /tmp/hjs_cookies.txt -o /dev/null -w "login -> %{http_code}\n" -X POST $BASE/admin/login --data-urlencode "password=harish@123"
curl -s -b /tmp/hjs_cookies.txt $BASE/admin > /tmp/admin.html
grep -q "टेस्ट आवेदक" /tmp/admin.html && echo "dashboard shows test row OK"

SUB=$(node -e "const db=require('/home/z/my-project/janseva/data/db.json'); console.log(JSON.stringify(db.submissions[0]))")
id=$(node -e "console.log(JSON.parse(process.argv[1]).id)" "$SUB")
fname=$(node -e "console.log(JSON.parse(process.argv[1]).docs[0].filename)" "$SUB")
echo "submission id=$id  file=$fname"

echo "=== 5. uploaded file access (admin only) ==="
curl -s -b /tmp/hjs_cookies.txt -o /dev/null -w "upload w/ cookie -> %{http_code}\n" "$BASE/uploads/$fname"
curl -s -o /dev/null -w "upload no cookie -> %{http_code} (expect 302/403)\n" "$BASE/uploads/$fname"

echo "=== 6. admin status change ==="
curl -s -b /tmp/hjs_cookies.txt -o /dev/null -w "status change -> %{http_code}\n" -X POST $BASE/admin/status/$id -d "status=processing"
curl -s "$BASE/status?receipt=$receipt" | grep -o "प्रक्रिया में" | head -1 && echo "timeline updated OK"

echo "=== 7. admin detail + CSV export ==="
curl -s -b /tmp/hjs_cookies.txt -o /dev/null -w "detail page -> %{http_code}\n" "$BASE/admin/detail/$id"
curl -s -b /tmp/hjs_cookies.txt "$BASE/admin/export.csv" | head -2

echo "=== 8. cleanup: delete test submission ==="
curl -s -b /tmp/hjs_cookies.txt -o /dev/null -w "delete -> %{http_code}\n" -X POST $BASE/admin/delete/$id
curl -s "$BASE/status?receipt=$receipt" | grep -o "कोई आवेदन नहीं मिला" | head -1 && echo "submission gone OK"
echo -n "uploads left: "; ls /home/z/my-project/janseva/data/uploads/ 2>/dev/null | wc -l
echo -n "db submissions left: "; node -e "console.log(require('/home/z/my-project/janseva/data/db.json').submissions.length)"
rm -f /tmp/test_doc.png /tmp/hjs_cookies.txt /tmp/admin.html
echo "=== TEST DONE ==="
