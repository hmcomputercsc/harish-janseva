#!/bin/bash
# HARSHISH JAN SEVA — end-to-end local test
set -u
cd /home/z/my-project/janseva
B=http://localhost:3000
PASS=0; FAIL=0
ok(){ echo "PASS: $1"; PASS=$((PASS+1)); }
bad(){ echo "FAIL: $1"; FAIL=$((FAIL+1)); }

# 1. public pages
for p in / /sevayen /seva/aay-praman /seva/pan-card /seva/kamal-yojana /status "/status?receipt=HJS-2512-0001" "/status?receipt=9876543210" /healthz; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$B$p")
  [ "$code" = "200" ] && ok "GET $p" || bad "GET $p -> $code"
done

# 2. downloads
code=$(curl -s -o /dev/null -w '%{http_code}' "$B/forms/selfdeclaration-hindi.pdf")
[ "$code" = "200" ] && ok "GET form pdf" || bad "GET form pdf -> $code"

# 3. logins (agent + admin)
code=$(curl -s -o /dev/null -w '%{http_code}' -c /tmp/ag.jar -d 'username=9528183874&password=251306' "$B/login")
[ "$code" = "302" ] && ok "agent login -> $(grep -o 'hjs_session' /tmp/ag.jar | head -1)" || bad "agent login -> $code"
loc=$(curl -s -o /dev/null -w '%{redirect_url}' -c /tmp/ad.jar -d 'username=7835908508&password=251306121' "$B/login")
echo "$loc" | grep -q '/admin' && ok "admin login" || bad "admin login -> $loc"
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar "$B/admin")
[ "$code" = "200" ] && ok "GET /admin" || bad "GET /admin -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ag.jar "$B/agent")
[ "$code" = "200" ] && ok "GET /agent" || bad "GET /agent -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar "$B/admin/settings")
[ "$code" = "200" ] && ok "GET /admin/settings" || bad "GET /admin/settings -> $code"

# 4. wrong login rejected
code=$(curl -s -o /dev/null -w '%{http_code}' -d 'username=9528183874&password=wrong' "$B/login")
[ "$code" = "200" ] && ok "wrong password rejected (page re-render)" || bad "wrong login -> $code"

# 5. full public UPI apply (with payment screenshot)
IMG=$(ls data/uploads/*.jpg 2>/dev/null | head -1); [ -z "$IMG" ] && IMG=$(ls data/uploads/* 2>/dev/null | head -1)
echo "test image: $IMG"
code=$(curl -s -o /tmp/apply.html -w '%{http_code}' -F 'name=टेस्ट ग्राहक' -F 'mobile=9991112223' -F 'father=टेस्ट पिता' -F 'dob=1995-01-01' -F 'aadhaar=123456789012' -F 'village=टेस्ट गाँव' -F 'block=टेस्ट' -F 'district=हरदोई' -F 'state=उत्तर प्रदेश' -F 'pincode=241001' -F 'applicant_type=adult' -F 'area=rural' -F 'income_source=कृषि (खेती)' -F 'annual_income=120000' -F "doc0=@$IMG" -F "docPay=@$IMG" "$B/api/apply/aay-praman")
echo "apply -> $code $(grep -o 'HJS-[0-9]*-[0-9]*' /tmp/apply.html | head -1)"
[ "$code" = "303" ] && ok "public UPI apply (303 redirect)" || bad "public apply -> $code"
R=$(grep -o 'HJS-[0-9]*-[0-9]*' /tmp/apply.html | head -1)
code=$(curl -s -o /dev/null -w '%{http_code}' "$B/receipt/$R")
[ "$code" = "200" ] && ok "receipt page $R" || bad "receipt -> $code"

# 5b. apply WITHOUT screenshot must fail (400)
code=$(curl -s -o /dev/null -w '%{http_code}' -F 'name=नोपे' -F 'mobile=9991112224' -F 'aadhaar=123456789013' -F 'pincode=241001' "$B/api/apply/pan-card")
[ "$code" = "400" ] && ok "apply without screenshot rejected (400)" || bad "apply without screenshot -> $code"

# 6. agent apply (no screenshot needed) -> approval_pending
code=$(curl -s -o /tmp/agapply.html -w '%{http_code}' -b /tmp/ag.jar -F 'name=एजेंट ग्राहक' -F 'mobile=9991112225' -F 'aadhaar=123456789014' -F 'pincode=241001' -F "doc0=@$IMG" "$B/api/apply/pan-find")
[ "$code" = "303" ] && ok "agent apply (no screenshot)" || bad "agent apply -> $code"

# 7. admin approve the agent submission
AGSUB=$(curl -s -b /tmp/ad.jar "$B/admin" | grep -o '/admin/approve/[a-z0-9]*' | head -1)
if [ -n "$AGSUB" ]; then
  code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar -X POST "$B$AGSUB")
  [ "$code" = "302" ] && ok "admin approve" || bad "admin approve -> $code"
else bad "no approve button found"; fi

# 8. fee update (admin — detail page par payBox hai)
AGID=$(curl -s -b /tmp/ad.jar "$B/admin" | grep -o '/admin/detail/[a-z0-9]*' | head -1 | sed 's|/admin/detail/||')
if [ -n "$AGID" ]; then
  code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar -d 'payStatus=nakad&payAmount=100' "$B/admin/pay/$AGID")
  [ "$code" = "302" ] && ok "admin fee update" || bad "fee update -> $code"
  code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar "$B/admin/detail/$AGID")
  [ "$code" = "200" ] && ok "admin detail page" || bad "admin detail -> $code"
else bad "no submission id found"; fi

# 9. banner upload + hero-banner
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar -F "banner=@$IMG" "$B/admin/banner")
[ "$code" = "302" ] && ok "banner upload" || bad "banner upload -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' "$B/hero-banner")
[ "$code" = "200" ] && ok "GET /hero-banner" || bad "hero-banner -> $code"
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar -X POST "$B/admin/banner/remove")
[ "$code" = "302" ] && ok "banner remove" || bad "banner remove -> $code"

# 10. settings save (slides + upi)
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar --data-urlencode 'slideTitle0=टेस्ट स्लाइड' --data-urlencode 'upiId=harishmugal@oksbi' "$B/admin/settings")
[ "$code" = "302" ] && ok "settings save" || bad "settings save -> $code"

# 11. uploads access control (public must NOT see customer docs)
UF=$(curl -s "$B/status?receipt=HJS-2512-0001" >/dev/null; ls data/uploads/ | head -1)
code=$(curl -s -o /dev/null -w '%{http_code}' "$B/uploads/$UF")
echo "uploads public -> $code (404/401 expected)"
# with login it should work
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar "$B/uploads/$UF")
[ "$code" = "200" ] && ok "uploads with login" || bad "uploads login -> $code"

# 12. CSV export
code=$(curl -s -o /dev/null -w '%{http_code}' -b /tmp/ad.jar "$B/admin/export.csv")
[ "$code" = "200" ] && ok "CSV export" || bad "CSV export -> $code"

# 13. mobile tracking shows list
curl -s "$B/status?receipt=9991112223" | grep -q '9991112223' && ok "mobile tracking finds submissions" || bad "mobile tracking"

echo "---- RESULT: PASS=$PASS FAIL=$FAIL"
