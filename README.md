# हर्षिश जन सेवा (Harshish Jan Seva)

**Live: https://harshish-jan-seva.vercel.app**

UP की सरकारी सेवाओं के लिए एजेंट वेबसाइट — ग्राहक घर बैठे फॉर्म भरता है, एजेंट सरकारी पोर्टल पर आवेदन भरता है।

## Features

- **22 सेवाएँ** — आय/जाति/मूल निवास, PAN (बिना OTP — MGO PAN MITRA पोर्टल), PAN नंबर खोज, ई-श्रम, राशन कार्ड, MSME, GST, ITR, मुख्यमंत्री कमल योजना, कन्या सुमंगला, विश्वकर्मा, जन्म/मृत्यु/दिव्यांग/हैसियत प्रमाण, भूलेख, पेंशन और अन्य योजना
- **मोबाइल APP (APK)** — `/app` पेज से ग्राहक असली **Android APP (APK)** डाउनलोड करके इंस्टॉल कर लेते हैं (`public/harshish-jan-seva.apk`, CDN से पूरा फाइल serve होता है)। वैकल्पिक PWA (Add to Home screen) भी उपलब्ध — manifest + service worker + offline पेज शामिल
- **एजेंट फॉर्म भराई** — एजेंट लॉगिन के बाद एजेंट पैनल से कोई भी फॉर्म अपनी Agent ID से भर सकता है (फॉर्म पर एजेंट बैनर दिखता है, UPI पेमेंट ज़रूरी नहीं; फीस नकद/उधार बाद में)
- **Hero बैनर स्लाइडर** — योजनाएँ घूमती रहती हैं; एडमिन पैनल → सेटिंग्स से स्लाइड बदलें
- **UPI Online Payment** — बिना एजेंट लॉगिन (बाहर से) आवेदन में UPI भुगतान (QR + UPI ID + भुगतान स्क्रीनशॉट अपलोड) ज़रूरी
- **फीस ट्रैकिंग** — नकद / उधार (एजेंट + एडमिन दोनों मार्क कर सकते हैं)
- **स्टेटस ट्रैकिंग** — रसीद नंबर (HJS-YYMM-NNNN) या मोबाइल नंबर से
- **ग्रामीण/शहरी** — आय/जाति/निवास में दस्तावेज़ क्षेत्र के हिसाब से
- **एजेंट + सुपर एडमिन** — एजेंट के आवेदन की एडमिन से स्वीकृति (approve/reject), CSV एक्सपोर्ट
- **सर्वर-साइड रेंडरिंग** — कोई heavy framework नहीं; Express + JSON db

## Structure (Vercel zero-config)

- `api/index.js` — serverless function (poora Express app)
- `src/` — सारा सर्वर कोड (config, db, views, services…) — `/src/*` URLs redirects से block हैं
- `public/` — स्टैटिक फाइलें (APK, banner photos, icons, manifest) सीधे CDN से serve होती हैं (`vercel.json` rewrites)
- स्वयं घोषणा PDF bundle में embed है (`src/pdf-b64.js`)

## Deploy (Vercel)

- Data + uploads **Vercel Blob** पर सुरक्षित (AES-256-GCM encrypted) रहते हैं
- Blob store connect karne par `BLOB_READ_WRITE_TOKEN` env var अपने आप set हो जाता है
- Deploy: `vercel --prod` (project framework setting "Other/null" होनी चाहिए)

## Local run

```bash
npm install
npm start        # http://localhost:3000
```

Login: `/login` — username = मोबाइल नंबर, password = एजेंट/एडमिन का पासवर्ड (`src/config.js` में सेट)

