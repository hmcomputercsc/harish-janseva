// ============================================================
//  HARSHISH JAN SEVA - Central Config (yahan sab kuch badal sakte hain)
// ============================================================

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

  // ADMIN PANEL (yahan password badal sakte hain)
  ADMIN_PASSWORD: 'harish@123',
  ADMIN_SECRET: 'hjs-9f4c2e71a8b35d06-secret',

  PORT: 3000,
};
