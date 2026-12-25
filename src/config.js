// ============================================================
//  HARSHISH JAN SEVA - Central Config (yahan sab kuch badal sakte hain)
// ============================================================
const path = require('path');

module.exports = {
  BRAND: {
    hi: 'हर्षिश जन सेवा',
    en: 'Harshish Jan Seva',
    tagline: 'घर बैठे सरकारी काम — अब सब ऑनलाइन!',
    sub: 'All Government Forms & Services at your Home',
  },

  // APNA NUMBER (sirf WhatsApp)
  PHONE_DISPLAY: '7835908508',          // website par dikhne wala number
  PHONE_TEL: '917835908508',            // backup (ab website par call button nahi hai)
  WHATSAPP: '917835908508',             // WhatsApp number (91 + number)
  ONLY_WHATSAPP: true,                  // sirf WhatsApp button dikhega

  ADDRESS: '',                          // pata ho to likhein, blank chhodne par nahi dikhega
  TIMING: 'सोमवार – रविवार, सुबह 9:00 – शाम 7:00',
  STATE_DEFAULT: 'उत्तर प्रदेश',

  // LOGIN ACCOUNTS
  // admin = sab kuch dekh sakta hai (approve/reject/CSV/agents banana)
  // AGENTS ab config me NAHI hain — admin panel ke "एजेंट प्रबंधन" page se
  // banaye jaate hain aur data/db.json me save hote hain (db.js DEFAULT_AGENTS
  // me 2 default agents hain: 9528183874/251306 aur 6398951587/251306).
  USERS: {
    '7835908508': { password: '251306121', role: 'admin', name: 'हर्षिश — सुपर एडमिन' },
  },
  // Backup admin password (login dono accept karega — lockout se bachav)
  ADMIN_BACKUP_PASSWORD: '251306',
  ADMIN_SECRET: 'hjs-9f4c2e71a8b35d06-secret',

  // ---------- Online payment (UPI) ----------
  // Website se (bina agent login) aavedan par ye UPI ID dikhega —
  // customer pehle pay karega, phir screenshot upload karke submit karega.
  // Admin panel ke "सेटिंग्स" page se bhi badla ja sakta hai.
  DEFAULT_UPI: 'harishmugal@oksbi',

  // ---------- Agent commission ----------
  // Har agent ko har form (aavedan) par itne rupaye ka commission milega.
  // Admin panel me har agent ka alag rate set kiya ja sakta hai.
  // Ye hi rate website ke "एजेंट बनें" page par bhi dikhta hai.
  DEFAULT_COMMISSION: 20,

  // ---------- मतदाता सूची search pricing (विधान सभा list) ----------
  // Pehli search FREE (EPIC number ke saath). Uske baad har naye makan
  // number par EPIC number dekhne ke ₹10 — wallet se katenge.
  // Gram Panchayat (प्रधान वाली) list hamesha FREE hai — koi login/charge nahi.
  VOTER_SEARCH: {
    FREE_SEARCHES: 1,     // 1 search mufat — poora (EPIC samet)
    EPIC_PRICE: 10,       // ₹10 per naya makan — EPIC unlock
    MIN_TOPUP: 10,        // wallet me minimum ₹10 jodein
    // OTP/passkey nahi — simple login: mobile + 6-ank ka password (kuch bhi)
  },

  // ---------- AGENT pricing (मतदाता सूची) ----------
  // Agent (db.agents wale — active) ko voter search me:
  //  - din me 5 searches FREE (har din reset, EPIC samet)
  //  - uske baad sirf ₹5 per naya makan (normal user ₹10 deta hai)
  // Agent ki pehchan = uska agent username (10-ank mobile) hi voter login ka
  // mobile hoga — same number se login karte hi agent rate lag jayega.
  AGENT_VOTER_SEARCH: {
    FREE_PER_DAY: 5,      // din me 5 searches mufat
    EPIC_PRICE: 5,        // uske baad ₹5 per naya makan
  },

  // ---------- Storage ----------
  DATA_DIR: path.join(__dirname, 'data'),
  UPLOAD_DIR: path.join(__dirname, 'data', 'uploads'),

  PORT: process.env.PORT ? Number(process.env.PORT) : 3000,
};
