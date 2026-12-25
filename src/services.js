// ============================================================
//  सेवाओं का डेटा — 13 Services (har service: naam, fees, documents, form fields)
// ============================================================

// Common form fields (sabhi services me)
const commonFields = [
  { name: 'name',    label: 'पूरा नाम (Full Name)',            type: 'text',  required: true,  ph: 'अपना पूरा नाम लिखें' },
  { name: 'mobile',  label: 'मोबाइल नंबर (Mobile No.)',        type: 'tel',   required: true,  ph: '10 अंक का मोबाइल नंबर', len: 10 },
  { name: 'father',  label: 'पिता / पति का नाम',               type: 'text',  required: true,  ph: 'पिता या पति का नाम' },
  { name: 'dob',     label: 'जन्म तिथि (Date of Birth)',       type: 'date',  required: true },
  { name: 'aadhaar', label: 'आधार नंबर (Aadhaar No.)',         type: 'text',  required: true,  ph: '12 अंक का आधार नंबर', len: 12 },
];

const addressFields = [
  { name: 'village', label: 'गाँव / मोहल्ला',            type: 'text', required: true, ph: 'गाँव या मोहल्ले का नाम' },
  { name: 'block',   label: 'ब्लॉक / नगर पालिका',        type: 'text', required: true, ph: 'विकासखंड या नगर पालिका' },
  { name: 'district',label: 'जिला (District)',           type: 'text', required: true, ph: 'जिले का नाम' },
  { name: 'state',   label: 'राज्य (State)',             type: 'text', required: true, ph: 'उत्तर प्रदेश' },
  { name: 'pincode', label: 'पिन कोड (Pin Code)',        type: 'text', required: true, ph: '6 अंक का पिन कोड', len: 6 },
];

const services = [
  // ---------- 1. आय प्रमाण पत्र ----------
  {
    slug: 'aay-praman',
    icon: 'rupee',
    color: '#F59E0B',
    name: 'आय प्रमाण पत्र',
    nameEn: 'Income Certificate',
    short: 'सरकारी योजनाओं, स्कॉलरशिप और फीस छूट के लिए आय प्रमाण पत्र।',
    fee: '₹180',
    feeNote: 'सरकारी शुल्क ₹30 + सेवा शुल्क ₹150',
    applicantType: true,
    areaType: true,
    docsRural: [
      'प्रधान की लेटर या पुराना निवास प्रमाण या राशन कार्ड — कोई एक',
      'आधार कार्ड (Aadhaar Card)',
      'पासपोर्ट साइज फोटो',
    ],
    docsUrban: [
      'मेयर / नगर पालिका की लेटर',
      'आधार कार्ड (Aadhaar Card)',
      'राशन कार्ड (हो तो दें — वैकल्पिक)',
      'पासपोर्ट साइज फोटो',
    ],
    downloadForms: [{ href: '/forms/selfdeclaration-hindi.pdf', label: 'स्वयम्घोषित घोषणा-पत्र' }],
    desc: 'आय प्रमाण पत्र स्कॉलरशिप, सरकारी योजनाएँ, कॉलेज फीस छूट और अन्य सरकारी कामों में लगता है। हम आपका पूरा ऑनलाइन आवेदन तैयार कर देंगे।',
    portal: { name: 'UP eDistrict', url: 'https://edistrict.up.gov.in', note: 'आवेदन eDistrict पोर्टल पर भरें — क्षेत्र (ग्रामीण/शहरी) के हिसाब से दस्तावेज़ जाँच लें, फिर अपलोड करें।' },
    docUploads: [
      'आधार कार्ड',
      'पासपोर्ट साइज फोटो',
      { label: 'ग्रामीण — प्रधान की लेटर / पुराना निवास / राशन कार्ड (कोई एक)', area: 'rural' },
      { label: 'शहरी — मेयर / नगर पालिका की लेटर', area: 'urban' },
      { label: 'शहरी — राशन कार्ड (वैकल्पिक)', area: 'urban', optional: true },
    ],
    extraFields: [
      { name: 'income_source', label: 'आय का स्रोत (Income Source)', type: 'select', required: true, options: ['कृषि (खेती)', 'वेतन/नौकरी', 'व्यवसाय', 'श्रम/मजदूरी', 'अन्य'] },
      { name: 'annual_income', label: 'वार्षिक आय कितनी है? (₹ में)', type: 'text', required: true, ph: 'जैसे: 120000' },
    ],
  },

  // ---------- 2. जाति प्रमाण पत्र ----------
  {
    slug: 'jati-praman',
    icon: 'doc',
    color: '#EF4444',
    name: 'जाति प्रमाण पत्र',
    nameEn: 'Caste Certificate',
    short: 'स्कॉलरशिप, नौकरी और आरक्षण के लिए जाति प्रमाण पत्र।',
    fee: '₹180',
    feeNote: 'सरकारी शुल्क ₹30 + सेवा शुल्क ₹150',
    applicantType: true,
    areaType: true,
    docsRural: [
      'प्रधान की लेटर या पुराना जाति/निवास प्रमाण या राशन कार्ड — कोई एक',
      'आधार कार्ड (Aadhaar Card)',
      'पासपोर्ट साइज फोटो',
    ],
    docsUrban: [
      'मेयर / नगर पालिका की लेटर',
      'आधार कार्ड (Aadhaar Card)',
      'राशन कार्ड (हो तो दें — वैकल्पिक)',
      'पासपोर्ट साइज फोटो',
    ],
    downloadForms: [{ href: '/forms/selfdeclaration-hindi.pdf', label: 'स्वयम्घोषित घोषणा-पत्र' }],
    desc: 'जाति प्रमाण पत्र स्कॉलरशिप, सरकारी नौकरी, आरक्षण और कॉलेज प्रवेश में लगता है। पुराना जाति प्रमाण या परिवार के सदस्य का जाति प्रमाण होना ज़रूरी है।',
    portal: { name: 'UP eDistrict', url: 'https://edistrict.up.gov.in', note: 'आवेदन eDistrict पोर्टल पर भरें — पुराना जाति/निवास प्रमाण पहले जाँच लें, फिर अपलोड करें।' },
    docUploads: [
      'आधार कार्ड',
      'पासपोर्ट साइज फोटो',
      { label: 'ग्रामीण — प्रधान की लेटर / पुराना जाति-निवास प्रमाण / राशन कार्ड (कोई एक)', area: 'rural' },
      { label: 'शहरी — मेयर / नगर पालिका की लेटर', area: 'urban' },
      { label: 'शहरी — राशन कार्ड (वैकल्पिक)', area: 'urban', optional: true },
    ],
    extraFields: [
      { name: 'caste', label: 'जाति (Caste)', type: 'text', required: true, ph: 'अपनी जाति लिखें' },
      { name: 'category', label: 'श्रेणी (Category)', type: 'select', required: true, options: ['अनुसूचित जाति (SC)', 'अनुसूचित जनजाति (ST)', 'अन्य पिछड़ा वर्ग (OBC)'] },
    ],
  },

  // ---------- 3. मूल निवास प्रमाण पत्र ----------
  {
    slug: 'mool-nivas',
    icon: 'home',
    color: '#10B981',
    name: 'मूल निवास प्रमाण पत्र',
    nameEn: 'Domicile Certificate',
    short: 'UP का स्थायी निवास प्रमाण — नौकरी, कॉलेज और योजनाओं के लिए।',
    fee: '₹180',
    feeNote: 'सरकारी शुल्क ₹30 + सेवा शुल्क ₹150',
    applicantType: true,
    areaType: true,
    docsRural: [
      'प्रधान की लेटर या पुराना निवास प्रमाण या राशन कार्ड — कोई एक',
      'आधार कार्ड (Aadhaar Card)',
      'पासपोर्ट साइज फोटो',
    ],
    docsUrban: [
      'मेयर / नगर पालिका की लेटर',
      'आधार कार्ड (Aadhaar Card)',
      'राशन कार्ड (हो तो दें — वैकल्पिक)',
      'पासपोर्ट साइज फोटो',
    ],
    downloadForms: [{ href: '/forms/selfdeclaration-hindi.pdf', label: 'स्वयम्घोषित घोषणा-पत्र' }],
    desc: 'मूल निवास प्रमाण पत्र से साबित होता है कि आप उत्तर प्रदेश के स्थायी निवासी हैं। सरकारी नौकरी, कॉलेज प्रवेश और कई योजनाओं में यह ज़रूरी है।',
    portal: { name: 'UP eDistrict', url: 'https://edistrict.up.gov.in', note: 'आवेदन eDistrict पोर्टल पर भरें — निवास की अवधि और दस्तावेज़ जाँच लें, फिर अपलोड करें।' },
    docUploads: [
      'आधार कार्ड',
      'पासपोर्ट साइज फोटो',
      { label: 'ग्रामीण — प्रधान की लेटर / पुराना निवास प्रमाण / राशन कार्ड (कोई एक)', area: 'rural' },
      { label: 'शहरी — मेयर / नगर पालिका की लेटर', area: 'urban' },
      { label: 'शहरी — राशन कार्ड (वैकल्पिक)', area: 'urban', optional: true },
    ],
    extraFields: [
      { name: 'living_since', label: 'इस पते पर कितने साल से रह रहे हैं?', type: 'text', required: true, ph: 'जैसे: 15' },
    ],
  },

  // ---------- 4. PAN Card ----------
  {
    slug: 'pan-card',
    icon: 'idcard',
    color: '#3B82F6',
    name: 'PAN कार्ड',
    nameEn: 'PAN Card (New / Correction)',
    short: 'नया PAN कार्ड या PAN में सुधार — नाम, जन्मतिथि, फोटो सुधार।',
    fee: '₹257',
    feeNote: 'सरकारी शुल्क ₹107 + सेवा शुल्क ₹150',
    desc: 'बैंक, आयकर और कई सरकारी कामों के लिए PAN कार्ड ज़रूरी है। नया PAN आवेदन या मौजूदा PAN में नाम/जन्मतिथि/फोटो का सुधार — दोनों के लिए यहाँ आवेदन करें। आवेदन हमारी टीम अपने अधिकृत PAN पोर्टल से भरती है — आपको OTP या ऑनलाइन फॉर्म भरने की ज़रूरत नहीं, सिर्फ दस्तावेज़ भेजें।',
    portal: {
      name: 'MGO PAN MITRA',
      url: 'https://mgopan.com/portallogin/index',
      note: 'बिना OTP PAN — ग्राहक का डेटा (नाम, जन्मतिथि, आधार) + फोटो/हस्ताक्षर पोर्टल पर भरें। पोर्टल रेट ₹250/आवेदन (वॉलेट से कटेगा); ePAN तुरंत मिलता है।',
    },
    docs: [
      'आधार कार्ड (जन्म तिथि सहित)',
      'पासपोर्ट साइज फोटो (सफेद बैकग्राउंड)',
      'सफेद कागज़ पर हस्ताक्षर की साफ फोटो',
      'सुधार के लिए: पुराना PAN कार्ड',
    ],
    docUploads: ['आधार कार्ड', 'पासपोर्ट फोटो', 'हस्ताक्षर (सफेद कागज पर)'],
    extraFields: [
      { name: 'apply_type', label: 'आवेदन का प्रकार', type: 'select', required: true, options: ['नया PAN कार्ड', 'PAN में सुधार (Correction)'] },
      { name: 'old_pan', label: 'पुराना PAN नंबर (सुधार के लिए, नया हो तो खाली छोड़ें)', type: 'text', required: false, ph: 'जैसे: ABCDE1234F' },
      { name: 'correction_in', label: 'क्या सुधार करना है?', type: 'text', required: false, ph: 'जैसे: नाम / जन्म तिथि / फोटो' },
    ],
  },

  // ---------- 4b. PAN नंबर खोज (PAN Find) ----------
  {
    slug: 'pan-find',
    icon: 'idcard',
    color: '#2563EB',
    name: 'PAN नंबर खोज',
    nameEn: 'PAN Find No (Aadhaar se)',
    short: 'PAN नंबर भूल गए? आधार नंबर से PAN खोजवाएँ — नंबर तुरंत WhatsApp पर।',
    fee: '₹100',
    feeNote: 'सेवा शुल्क ₹100 (पूरा — कोई अलग सरकारी शुल्क नहीं)',
    time: 'कुछ मिनटों में तैयार',
    noAddress: true,
    desc: 'PAN कार्ड खो गया है या PAN नंबर याद नहीं? आधार नंबर से हम आपका PAN नंबर खोजकर देंगे। सिर्फ आधार नंबर चाहिए — कोई और कागज़ात नहीं।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'आधार से जुड़ा मोबाइल नंबर',
    ],
    docUploads: ['आधार कार्ड'],
    portal: {
      name: 'MGO PAN MITRA',
      url: 'https://mgopan.com/portallogin/index',
      note: 'PAN Find No — आधार नंबर से PAN खोजें। पोर्टल रेट ₹100/खोज (वॉलेट से कटेगा); नंबर मिलते ही ग्राहक को WhatsApp करें।',
    },
    extraFields: [
      { name: 'pan_hint', label: 'PAN का कोई हिस्सा याद है? (जैसे पहले 3 अक्षर) — वैकल्पिक', type: 'text', required: false, ph: 'जैसे: ABC' },
    ],
  },

  // ---------- 4c. Minor PAN (mgopan portal service) ----------
  {
    slug: 'pan-minor',
    icon: 'idcard',
    color: '#0EA5E9',
    name: 'PAN कार्ड — नाबालिग (Minor)',
    nameEn: 'Minor PAN Card',
    short: 'बच्चों के लिए PAN कार्ड — माता/पिता के दस्तावेज़ से, पूरी तरह paperless।',
    fee: '₹257',
    feeNote: 'सरकारी शुल्क ₹107 + सेवा शुल्क ₹150',
    desc: '18 साल से कम उम्र के बच्चे के लिए PAN कार्ड बनवाना है? माता-पिता के आधार और बच्चे के जन्म प्रमाण से हम पूरा आवेदन भर देते हैं — बिना OTP, बिना झंझट। ePAN सीधे बनकर तैयार, फिजिकल कार्ड डाक से आएगा। बच्चे के भविष्य के निवेश/बचत खातों के लिए PAN ज़रूरी है।',
    portal: {
      name: 'MGO PAN MITRA',
      url: 'https://mgopan.com/portallogin/index',
      note: 'Minor PAN — बच्चे का जन्म प्रमाण + माता/पिता का आधार + फोटो पोर्टल पर भरें। पोर्टल से ePAN paperless बनता है।',
    },
    docs: [
      'बच्चे का जन्म प्रमाण (Birth Certificate)',
      'माता या पिता का आधार कार्ड',
      'बच्चे की पासपोर्ट फोटो (सफेद बैकग्राउंड)',
      'माता/पिता के हस्ताक्षर की साफ फोटो',
    ],
    docUploads: ['जन्म प्रमाण (बच्चे का)', 'माता/पिता का आधार कार्ड', 'बच्चे की फोटो'],
    extraFields: [
      { name: 'parent_name', label: 'माता/पिता का पूरा नाम (जो आधार पर है)', type: 'text', required: true },
      { name: 'child_dob', label: 'बच्चे की जन्म तिथि', type: 'date', required: true },
    ],
  },

  // ---------- 4d. Physical PAN Card (mgopan portal service) ----------
  {
    slug: 'pan-physical',
    icon: 'idcard',
    color: '#6366F1',
    name: 'PAN फिजिकल कार्ड (डाक से)',
    nameEn: 'Physical PAN Card',
    short: 'PVC प्लास्टिक PAN कार्ड घर के पते पर डाक से — ePAN + फिजिकल दोनों।',
    fee: '₹257',
    feeNote: 'सरकारी शुल्क ₹107 + सेवा शुल्क ₹150 — फिजिकल कार्ड 2–3 हफ्ते में',
    desc: 'PAN नंबर तो है लेकिन पक्का कार्ड नहीं? या नया PAN बनवाना है जिसमें प्लास्टिक (PVC) कार्ड भी घर पर डाक से आए? हम आवेदन पोर्टल पर भरकर फिजिकल कार्ड आपके घर के पते पर मंगवाते हैं। ePAN ईमेल पर तुरंत, फिजिकल कार्ड 2–3 हफ्तों में।',
    portal: {
      name: 'MGO PAN MITRA',
      url: 'https://mgopan.com/portallogin/index',
      note: 'Physical PAN Apply — आवेदन पोर्टल पर भरें; फिजिकल कार्ड आवेदक के पते पर डाक से भेजा जाता है।',
    },
    docs: [
      'आधार कार्ड (जन्म तिथि सहित)',
      'पासपोर्ट साइज फोटो (सफेद बैकग्राउंड)',
      'सफेद कागज़ पर हस्ताक्षर की साफ फोटो',
      'पते का प्रमाण (बिजली बिल / आधार पर पता)',
    ],
    docUploads: ['आधार कार्ड', 'पासपोर्ट फोटो', 'हस्ताक्षर (सफेद कागज पर)'],
  },

  // ---------- 5. E-Shram Card ----------
  {
    slug: 'e-shram',
    icon: 'shield',
    color: '#8B5CF6',
    name: 'ई-श्रम कार्ड',
    nameEn: 'E-Shram Card',
    short: 'श्रमिकों का सरकारी कार्ड — ₹2 लाख बीमा और योजनाओं का लाभ।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी शुल्क नहीं लगता',
    desc: 'ई-श्रम कार्ड बिना संगठित (unorganized) काम करने वाले श्रमिकों का सरकारी पंजीकरण है — मजदूर, रिक्शा चालक, दुकानदार, किसान आदि। इससे ₹2 लाख का बीमा और कई सरकारी योजनाओं का लाभ मिलता है।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'बैंक पासबुक (Bank Passbook)',
      'आधार से जुड़ा मोबाइल नंबर',
      'पासपोर्ट साइज फोटो',
    ],
    docUploads: ['आधार कार्ड', 'बैंक पासबुक', 'फोटो'],
    extraFields: [
      { name: 'occupation', label: 'आप क्या काम करते हैं? (व्यवसाय)', type: 'text', required: true, ph: 'जैसे: मजदूरी / खेती / दुकान / ठेला' },
      { name: 'bank_no', label: 'बैंक खाता नंबर', type: 'text', required: true, ph: 'बैंक खाते का नंबर' },
      { name: 'ifsc', label: 'IFSC कोड', type: 'text', required: true, ph: 'जैसे: SBIN0001234' },
    ],
  },

  // ---------- 6. Ration Card ----------
  {
    slug: 'ration-card',
    icon: 'home',
    color: '#D97706',
    name: 'राशन कार्ड',
    nameEn: 'Ration Card (New / Correction)',
    short: 'नया राशन कार्ड, सुधार या सदस्य जोड़ना — सब ऑनलाइन।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी शुल्क अलग से लगेगा',
    desc: 'नया राशन कार्ड बनवाने, नाम/सदस्य जोड़ने-हटाने, पता सुधारने या AAY/बीपीएल श्रेणी बदलने के लिए आवेदन करें।',
    docs: [
      'परिवार के सभी सदस्यों का आधार कार्ड',
      'निवास का प्रमाण — बिजली बिल / पट्टा',
      'पासपोर्ट साइज फोटो (मुखिया की)',
      'सुधार के लिए: पुराना राशन कार्ड',
    ],
    docUploads: ['आधार कार्ड (सभी सदस्य)', 'बिजली बिल / निवास प्रमाण', 'पुराना राशन कार्ड (यदि हो)'],
    extraFields: [
      { name: 'apply_type', label: 'आवेदन का प्रकार', type: 'select', required: true, options: ['नया राशन कार्ड', 'सदस्य जोड़ना / हटाना', 'पता / नाम सुधार', 'श्रेणी बदलना (AAY/बीपीएल)'] },
      { name: 'members', label: 'परिवार में कुल सदस्य', type: 'text', required: true, ph: 'जैसे: 5' },
      { name: 'family_id', label: 'परिवार पहचान पत्र (Family ID) नंबर — यदि हो', type: 'text', required: false, ph: 'Family ID नंबर' },
    ],
  },

  // ---------- 7. MSME / Udyam ----------
  {
    slug: 'msme',
    icon: 'briefcase',
    color: '#0EA5E9',
    name: 'MSME पंजीकरण',
    nameEn: 'MSME / Udyam Registration',
    short: 'छोटे व्यवसाय का सरकारी पंजीकरण — लोन, सब्सिडी और टेंडर का लाभ।',
    fee: '₹500',
    feeNote: 'सेवा शुल्क ₹500 — सरकारी शुल्क नहीं लगता',
    time: '30 मिनट में तैयार',
    desc: 'MSME/उद्यम पंजीकरण से आपके छोटे व्यवसाय को सरकारी मान्यता मिलती है — आसान लोन, सब्सिडी, टेंडर और कई योजनाओं का लाभ।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'PAN कार्ड',
      'बैंक पासबुक',
      'व्यवसाय के पते का प्रमाण — बिजली बिल / किराया एग्रीमेंट',
    ],
    docUploads: ['आधार कार्ड', 'PAN कार्ड', 'बैंक पासबुक'],
    extraFields: [
      { name: 'business_name', label: 'व्यवसाय का नाम', type: 'text', required: true, ph: 'अपने व्यवसाय/दुकान का नाम' },
      { name: 'business_type', label: 'व्यवसाय का प्रकार', type: 'select', required: true, options: ['निर्माण (Manufacturing)', 'सेवा (Service)', 'दोनों'] },
      { name: 'start_date', label: 'व्यवसाय कब से शुरू किया?', type: 'date', required: true },
    ],
  },

  // ---------- 8. GST ----------
  {
    slug: 'gst',
    icon: 'receipt',
    color: '#6366F1',
    name: 'GST पंजीकरण',
    nameEn: 'GST Registration',
    short: 'व्यवसाय के लिए GST नंबर — बिल बनाने और बड़े ग्राहकों के लिए ज़रूरी।',
    fee: '₹5,000',
    feeNote: 'सेवा शुल्क ₹5,000 — सरकारी शुल्क नहीं लगता',
    time: '1 घंटे में तैयार',
    desc: 'GST पंजीकरण से आपके व्यवसाय को GSTIN मिलता है, जिससे आप कानूनी GST बिल बना सकते हैं। बड़े काम, कंपनी सप्लाई और ऑनलाइन बिक्री के लिए ज़रूरी है।',
    docs: [
      'PAN कार्ड (व्यवसाय मालिक का)',
      'आधार कार्ड',
      'व्यवसाय के पते का प्रमाण — बिजली बिल / किराया एग्रीमेंट',
      'बैंक पासबुक / कैंसिल्ड चेक',
      'पासपोर्ट साइज फोटो',
    ],
    docUploads: ['PAN कार्ड', 'आधार कार्ड', 'बैंक पासबुक / चेक'],
    extraFields: [
      { name: 'business_name', label: 'व्यवसाय का नाम', type: 'text', required: true, ph: 'फर्म/दुकान का नाम' },
      { name: 'ownership', label: 'व्यवसाय का स्वामित्व', type: 'select', required: true, options: ['एकल स्वामित्व (Proprietorship)', 'साझेदारी (Partnership)', 'कंपनी (Pvt Ltd / LLP)'] },
      { name: 'owner_pan', label: 'PAN नंबर', type: 'text', required: true, ph: 'जैसे: ABCDE1234F' },
    ],
  },

  // ---------- 9. ITR ----------
  {
    slug: 'itr',
    icon: 'receipt',
    color: '#14B8A6',
    name: 'ITR — आयकर रिटर्न',
    nameEn: 'ITR Filing (Income Tax Return)',
    short: 'आयकर रिटर्न भरवाएँ — वेतनभोगी, व्यवसाय दोनों के लिए।',
    fee: '₹700',
    feeNote: 'प्रति वर्ष (per year)',
    desc: 'ITR भरने से आय का कानूनी प्रमाण बनता है — लोन, वीज़ा, सरकारी टेंडर और टैक्स रिफंड के लिए ज़रूरी। वेतनभोगी, व्यवसायी दोनों के लिए ITR भरवाएँ।',
    docs: [
      'PAN कार्ड',
      'आधार कार्ड',
      'फॉर्म-16 / आय का विवरण (वेतनभोगी के लिए)',
      'बैंक स्टेटमेंट / पासबुक',
    ],
    docUploads: ['PAN कार्ड', 'फॉर्म-16 / आय विवरण', 'बैंक स्टेटमेंट'],
    extraFields: [
      { name: 'owner_pan', label: 'PAN नंबर', type: 'text', required: true, ph: 'जैसे: ABCDE1234F' },
      { name: 'income_type', label: 'आय का प्रकार', type: 'select', required: true, options: ['वेतन/नौकरी', 'व्यवसाय', 'दोनों', 'अन्य'] },
      { name: 'fy', label: 'किस वित्तीय वर्ष का ITR?', type: 'select', required: true, options: ['FY 2025-26', 'FY 2024-25', 'FY 2023-24'] },
    ],
  },

  // ---------- 10. मुख्यमंत्री कमल योजना ----------
  {
    slug: 'kamal-yojana',
    icon: 'heart',
    color: '#E11D48',
    name: 'मुख्यमंत्री कमल योजना',
    nameEn: 'CM-KAMAL Yojana (UP)',
    short: 'पात्र महिलाओं को हर महीने सीधी आर्थिक सहायता (DBT) — UP की नई योजना।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी आवेदन पूरी तरह निःशुल्क',
    badge: 'नई योजना — 15 दिसंबर से आवेदन!',
    desc: 'मुख्यमंत्री कमल योजना (CM-KAMAL) उत्तर प्रदेश सरकार की महिला सशक्तिकरण योजना है। इसमें पात्र महिलाओं को हर महीने सीधे बैंक खाते में आर्थिक सहायता (DBT) मिलती है। आवेदन पूरी तरह आधार eKYC से paperless है और घर बैठे हो सकता है। हम आपका पूरा आवेदन तैयार कर देंगे।',
    note: 'आधार से जुड़ा मोबाइल नंबर होना ज़रूरी है (eKYC के लिए)। आवेदन 15 दिसंबर 2026, सुबह 11:30 बजे से शुरू हो रहा है — आज ही अपना फॉर्म तैयार कराएँ!',
    portal: { name: 'CM-KAMAL (UP सरकार)', url: 'https://cmkamal.up.gov.in', note: 'आवेदन 15 दिसंबर 2026 से — आधार eKYC का OTP ग्राहक के आधार-लिंक्ड मोबाइल पर आएगा, उसी समय आवेदन पूरा करें।' },
    docs: [
      'आधार कार्ड (Aadhaar Card) — आधार eKYC के लिए',
      'वोटर ID कार्ड (Voter ID)',
      'परिवार पहचान पत्र (Family ID)',
      'पते का प्रमाण (Address Proof)',
      'आधार से जुड़ा मोबाइल नंबर — ज़रूरी',
      'बैंक खाता (DBT के लिए)',
    ],
    docUploads: ['आधार कार्ड', 'वोटर ID कार्ड', 'परिवार पहचान पत्र (Family ID)'],
    extraFields: [
      { name: 'bank_no', label: 'बैंक खाता नंबर (DBT के लिए)', type: 'text', required: true, ph: 'बैंक खाते का नंबर' },
      { name: 'ifsc', label: 'IFSC कोड', type: 'text', required: true, ph: 'जैसे: SBIN0001234' },
      { name: 'family_id', label: 'परिवार पहचान पत्र (Family ID) नंबर', type: 'text', required: true, ph: 'Family ID नंबर' },
      { name: 'voter_id', label: 'वोटर ID नंबर', type: 'text', required: true, ph: 'EPIC नंबर (वोटर कार्ड पर लिखा)' },
      { name: 'mobile_linked', label: 'क्या आपका मोबाइल आधार से जुड़ा है?', type: 'select', required: true, options: ['हाँ, जुड़ा है', 'नहीं, जुड़वाना है (पहले बैंक/आधार केंद्र जाएँ)'] },
    ],
  },

  // ---------- 11. कन्या सुमंगला योजना ----------
  {
    slug: 'kanya-sumangala',
    icon: 'heart',
    color: '#DB2777',
    name: 'कन्या सुमंगला योजना',
    nameEn: 'Mukhyamantri Kanya Sumangala Yojana',
    short: 'बेटी के भविष्य के लिए सरकारी आर्थिक सहायता — चरणबद्ध ₹25,000 तक।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी आवेदन निःशुल्क',
    desc: 'मुख्यमंत्री कन्या सुमंगला योजना में बेटी के जन्म से लेकर कॉलेज तक 6 चरणों में आर्थिक सहायता मिलती है। परिवार की वार्षिक आय ₹3 लाख से कम होनी चाहिए।',
    docs: [
      'बच्ची का आधार कार्ड / जन्म प्रमाण',
      'माता-पिता का आधार कार्ड',
      'परिवार पहचान पत्र (Family ID)',
      'बैंक पासबुक (माता के नाम पर)',
      'आय प्रमाण पत्र (₹3 लाख से कम)',
    ],
    docUploads: ['आधार कार्ड', 'जन्म प्रमाण / आधार', 'बैंक पासबुक'],
    extraFields: [
      { name: 'child_name', label: 'बच्ची का नाम', type: 'text', required: true, ph: 'बच्ची का पूरा नाम' },
      { name: 'child_dob', label: 'बच्ची की जन्म तिथि', type: 'date', required: true },
      { name: 'family_id', label: 'परिवार पहचान पत्र (Family ID) नंबर', type: 'text', required: false, ph: 'Family ID नंबर' },
    ],
  },

  // ---------- 12. विश्वकर्मा श्रम सम्मान योजना ----------
  {
    slug: 'vishwakarma',
    icon: 'briefcase',
    color: '#F97316',
    name: 'विश्वकर्मा श्रम सम्मान योजना',
    nameEn: 'Vishwakarma Shram Samman Yojana',
    short: 'मजदूर, रिक्शा चालक, दर्जी आदि के लिए निःशुल्क टूल किट और बीमा।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी आवेदन निःशुल्क',
    desc: 'विश्वकर्मा श्रम सम्मान योजना में पात्र श्रमिकों को उनके काम के हिसाब से निःशुल्क टूल किट, बीमा और अन्य लाभ मिलते हैं — मजदूर, दर्जी, नाई, रिक्शा चालक, हलवाई आदि।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'बैंक पासबुक',
      'आधार से जुड़ा मोबाइल नंबर',
      'पासपोर्ट साइज फोटो',
    ],
    docUploads: ['आधार कार्ड', 'बैंक पासबुक', 'फोटो'],
    extraFields: [
      { name: 'occupation', label: 'आपका काम / पेशा (काम करने वाला वर्ग)', type: 'select', required: true, options: ['मजदूर / कामगार', 'दर्जी', 'नाई', 'रिक्शा चालक', 'हलवाई / मिठाई वाला', 'मोची', 'कुम्हार', 'लोहार / बढ़ई', 'धोबी', 'अन्य'] },
      { name: 'bank_no', label: 'बैंक खाता नंबर', type: 'text', required: true, ph: 'बैंक खाते का नंबर' },
      { name: 'ifsc', label: 'IFSC कोड', type: 'text', required: true, ph: 'जैसे: SBIN0001234' },
    ],
  },

  // ---------- 13. अन्य मुख्यमंत्री योजनाएँ ----------
  {
    slug: 'anya-yojana',
    icon: 'doc',
    color: '#7C3AED',
    name: 'अन्य मुख्यमंत्री योजनाएँ',
    nameEn: 'Other Govt. Schemes',
    short: 'किसी भी सरकारी योजना का आवेदन — यहाँ योजना का नाम लिखें, हम सूची बता देंगे।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी शुल्क योजना अनुसार अलग से',
    desc: 'किसी भी मुख्यमंत्री योजना या सरकारी योजना के लिए आवेदन करें। योजना का नाम लिखें — हम आपको ज़रूरी दस्तावेज़ बताएँगे और पूरा फॉर्म भर देंगे।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'पासपोर्ट साइज फोटो',
      'बैंक पासबुक',
      'बाकी दस्तावेज़ योजना के अनुसार — हम बता देंगे',
    ],
    docUploads: ['आधार कार्ड', 'फोटो', 'बैंक पासबुक'],
    extraFields: [
      { name: 'scheme_name', label: 'किस योजना के लिए आवेदन करना है?', type: 'text', required: true, ph: 'योजना का नाम लिखें' },
    ],
  },

  // ---------- 14. जन्म प्रमाण पत्र ----------
  {
    slug: 'janm-praman',
    icon: 'doc',
    color: '#0EA5E9',
    name: 'जन्म प्रमाण पत्र',
    nameEn: 'Birth Certificate',
    short: 'स्कूल प्रवेश, पासपोर्ट और आधार के लिए जन्म प्रमाण पत्र।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी शुल्क देरी के हिसाब से अलग से',
    desc: 'जन्म प्रमाण पत्र स्कूल प्रवेश, पासपोर्ट, आधार करवाने और कई सरकारी कामों में लगता है। अस्पताल की जन्म रिपोर्ट के साथ आवेदन करें।',
    docs: [
      'अस्पताल की जन्म रिपोर्ट (Birth Report)',
      'माता-पिता का आधार कार्ड',
      'पते का प्रमाण — बिजली बिल / राशन कार्ड',
      'पासपोर्ट साइज फोटो',
    ],
    docUploads: ['जन्म रिपोर्ट', 'आधार कार्ड', 'पते का प्रमाण'],
    extraFields: [
      { name: 'birth_date', label: 'बच्चे की जन्म तिथि', type: 'date', required: true },
      { name: 'birth_place', label: 'जन्म स्थान (अस्पताल/गाँव का नाम)', type: 'text', required: true, ph: 'जन्म कहाँ हुआ' },
      { name: 'reg_no', label: 'जन्म पंजीकरण नंबर (यदि हो)', type: 'text', required: false, ph: 'रिपोर्ट पर लिखा नंबर' },
    ],
  },

  // ---------- 15. मृत्यु प्रमाण पत्र ----------
  {
    slug: 'mrityu-praman',
    icon: 'doc',
    color: '#64748B',
    name: 'मृत्यु प्रमाण पत्र',
    nameEn: 'Death Certificate',
    short: 'पेंशन बंद कराने, बीमा क्लेम और बैंक कामों के लिए मृत्यु प्रमाण पत्र।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी शुल्क देरी के हिसाब से अलग से',
    desc: 'मृत्यु प्रमाण पत्र पेंशन बंद कराने, बीमा क्लेम, संपत्ति और बैंक कामों के लिए ज़रूरी है। अस्पताल की मृत्यु रिपोर्ट या ग्राम पंचायत के प्रमाण से आवेदन होता है।',
    docs: [
      'अस्पताल की मृत्यु रिपोर्ट / ग्राम पंचायत का प्रमाण',
      'मृत व्यक्ति का आधार कार्ड',
      'आवेदक का आधार कार्ड',
      'पते का प्रमाण (बिजली बिल / राशन कार्ड)',
    ],
    docUploads: ['मृत्यु रिपोर्ट', 'मृत व्यक्ति का आधार', 'आवेदक का आधार'],
    extraFields: [
      { name: 'dead_name', label: 'मृत व्यक्ति का नाम', type: 'text', required: true, ph: 'मृत व्यक्ति का पूरा नाम' },
      { name: 'death_date', label: 'मृत्यु की तिथि', type: 'date', required: true },
      { name: 'reg_no', label: 'मृत्यु पंजीकरण नंबर (यदि हो)', type: 'text', required: false, ph: 'रिपोर्ट पर लिखा नंबर' },
    ],
  },

  // ---------- 16. दिव्यांग प्रमाण पत्र ----------
  {
    slug: 'divyang-praman',
    icon: 'shield',
    color: '#7C3AED',
    name: 'दिव्यांग प्रमाण पत्र',
    nameEn: 'Divyang (Handicap) Certificate',
    short: 'दिव्यांग पेंशन, स्कॉलरशिप और रेल/बस छूट के लिए प्रमाण पत्र।',
    fee: '₹180',
    feeNote: 'सरकारी शुल्क ₹30 + सेवा शुल्क ₹150',
    desc: 'दिव्यांग प्रमाण पत्र से दिव्यांग पेंशन, स्कॉलरशिप, रेल/बस यात्रा छूट और कई योजनाओं का लाभ मिलता है। सरकारी अस्पताल की दिव्यांगता रिपोर्ट ज़रूरी है।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'सरकारी अस्पताल की दिव्यांगता रिपोर्ट / प्रमाण',
      'पते का प्रमाण — बिजली बिल / निवास प्रमाण',
      'पासपोर्ट साइज फोटो',
    ],
    docUploads: ['आधार कार्ड', 'अस्पताल की रिपोर्ट', 'फोटो'],
    extraFields: [
      { name: 'disability_type', label: 'दिव्यांगता का प्रकार', type: 'select', required: true, options: ['शारीरिक (Physical)', 'दृष्टि बाधित (Visual)', 'सुनने में बाधित (Hearing)', 'मानसिक (Mental)', 'अन्य'] },
      { name: 'disability_pct', label: 'दिव्यांगता प्रतिशत (रिपोर्ट में लिखा हो तो)', type: 'text', required: false, ph: 'जैसे: 40%' },
    ],
  },

  // ---------- 17. हैसियत प्रमाण पत्र ----------
  {
    slug: 'haisiyat-praman',
    icon: 'rupee',
    color: '#059669',
    name: 'हैसियत प्रमाण पत्र',
    nameEn: 'Haisiyat Certificate',
    short: 'चरित्र और हैसियत का प्रमाण — नौकरी और न्यायालय कामों में लगता है।',
    fee: '₹180',
    feeNote: 'सरकारी शुल्क ₹30 + सेवा शुल्क ₹150',
    downloadForms: [{ href: '/forms/selfdeclaration-hindi.pdf', label: 'स्वयम्घोषित घोषणा-पत्र' }],
    desc: 'हैसियत प्रमाण पत्र (तहसीली हैसियत) व्यक्ति के चरित्र और हैसियत का प्रमाण है — सरकारी नौकरी, न्यायालय और अन्य कामों में लगता है।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'निवास का प्रमाण — बिजली बिल / पट्टा',
      'पासपोर्ट साइज फोटो (2)',
      'स्व-घोषणा पत्र',
    ],
    docUploads: ['आधार कार्ड', 'निवास प्रमाण', 'फोटो', 'स्व-घोषणा पत्र (हस्ताक्षरित)'],
    extraFields: [
      { name: 'purpose', label: 'हैसियत प्रमाण किस काम के लिए चाहिए?', type: 'text', required: false, ph: 'जैसे: नौकरी / न्यायालय / अन्य' },
    ],
  },

  // ---------- 18. भूलेख — खसरा/खतौनी ----------
  {
    slug: 'bhulekh',
    icon: 'home',
    color: '#B45309',
    name: 'भूलेख — खसरा/खतौनी नकल',
    nameEn: 'Bhulekh (Khatauni / Khasra Copy)',
    short: 'ज़मीन की खसरा, खतौनी, फर्द की ऑनलाइन नकल — भू-अभिलेख से।',
    fee: '₹180',
    feeNote: 'सरकारी शुल्क ₹30 + सेवा शुल्क ₹150',
    desc: 'अपनी ज़मीन की खसरा/खतौनी की नकल (फर्द), जमाबंदी या भू-नक्शा भू-अभिलेख पोर्टल से निकलवाएँ — बैंक लोन, फसल बीमा और ज़मीन से जुड़े कामों में लगता है।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'ज़मीन की जानकारी — गाटा/खसरा नंबर',
      'मालिक का नाम और तहसील का नाम',
      'पुरानी खतौनी/कागज़ (हो तो)',
    ],
    docUploads: ['आधार कार्ड', 'पुरानी खतौनी / ज़मीन के कागज़'],
    extraFields: [
      { name: 'tehsil', label: 'तहसील का नाम', type: 'text', required: true, ph: 'तहसील लिखें' },
      { name: 'village_name', label: 'गाँव का नाम', type: 'text', required: true, ph: 'गाँव लिखें' },
      { name: 'gata_no', label: 'गाटा / खसरा नंबर', type: 'text', required: true, ph: 'जैसे: 245, 246' },
      { name: 'owner_name', label: 'ज़मीन मालिक का नाम (खतौनी में लिखा)', type: 'text', required: true, ph: 'मालिक का नाम' },
      { name: 'copy_type', label: 'कौन सी नकल चाहिए?', type: 'select', required: true, options: ['खसरा/खतौनी की नकल', 'फर्द (अधिकार अभिलेख)', 'जमाबंदी', 'भू-नक्शा'] },
    ],
  },

  // ---------- 19. मुख्यमंत्री पेंशन योजनाएँ ----------
  {
    slug: 'pension-yojana',
    icon: 'heart',
    color: '#C026D3',
    name: 'मुख्यमंत्री पेंशन योजनाएँ',
    nameEn: 'Old Age / Widow / Divyang Pension',
    short: 'वृद्धा, विधवा और दिव्यांग पेंशन — हर महीने सीधे बैंक खाते में।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी आवेदन निःशुल्क',
    desc: 'उत्तर प्रदेश सरकार की वृद्धावस्था पेंशन (60 वर्ष से अधिक), विधवा पेंशन और दिव्यांग पेंशन योजनाओं का आवेदन करें — हर महीने पेंशन सीधे बैंक खाते में आती है।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'बैंक पासबुक (Bank Passbook)',
      'आय प्रमाण पत्र + निवास प्रमाण पत्र',
      'वोटर ID कार्ड',
      'विधवा पेंशन के लिए: मृत्यु प्रमाण पत्र (पति का)',
      'दिव्यांग पेंशन के लिए: दिव्यांग प्रमाण पत्र',
    ],
    docUploads: ['आधार कार्ड', 'बैंक पासबुक', 'आय / निवास प्रमाण पत्र'],
    extraFields: [
      { name: 'pension_type', label: 'कौन सी पेंशन योजना?', type: 'select', required: true, options: ['वृद्धावस्था पेंशन (60 वर्ष से अधिक)', 'विधवा पेंशन', 'दिव्यांग पेंशन'] },
      { name: 'bank_no', label: 'बैंक खाता नंबर', type: 'text', required: true, ph: 'बैंक खाते का नंबर' },
      { name: 'ifsc', label: 'IFSC कोड', type: 'text', required: true, ph: 'जैसे: SBIN0001234' },
      { name: 'voter_id', label: 'वोटर ID नंबर (यदि हो)', type: 'text', required: false, ph: 'EPIC नंबर' },
      { name: 'family_id', label: 'परिवार पहचान पत्र (Family ID) नंबर (यदि हो)', type: 'text', required: false, ph: 'Family ID नंबर' },
    ],
  },

  // ---------- 20. मतदाता सूची खोज (instant search — निःशुल्क) ----------
  {
    slug: 'voter-list-find',
    href: '/voter-list',           // card seedha instant search page par khulega
    icon: 'doc',
    color: '#0E7490',
    name: 'मतदाता सूची खोज — मकान नंबर से',
    nameEn: 'Voter List Find — Vidhan Sabha + Gram Panchayat',
    short: 'मकान नंबर डालें — विधान सभा सूची (पहली खोज निःशुल्क) + ग्राम पंचायत बघरा सूची (100% निःशुल्क)। पूरा परिवार तुरंत।',
    fee: 'ग्राम पंचायत सूची निःशुल्क • विधान सभा: पहली खोज निःशुल्क, बाद में EPIC ₹10/मकान',
    feeNote: 'विधान सभा 2027 सूची (बघरा + पीरबड + बघरा पूर्वी) और ग्राम पंचायत बघरा SIR-2026 सूची — दोनों',
    time: 'तुरंत — 2 सेकंड में',
    desc: 'बस अपना मकान नंबर डालें — उस मकान पर रहने वाले पूरे परिवार की सूची तुरंत दिखेगी (नाम, पिता/पति का नाम, आयु, लिंग)। मकान 1 डालेंगे तो 1अ / 1ब / 1स — सब उप-नंबर अलग-अलग टेबल में खुलेंगे। दो सूचियाँ हैं: (1) विधान सभा मतदाता सूची 2027 — सिंपल लॉगिन (मोबाइल + 6 अंक पासवर्ड) के बाद पहली खोज पूरी निःशुल्क, उसके बाद वोटर ID (EPIC) नंबर ₹10 प्रति मकान — वॉलेट से; (2) ग्राम पंचायत बघरा की सूची (प्रधान वाली) — 100% निःशुल्क, बिना लॉगिन, EPIC समेत। नकद में EPIC चाहिए तो दुकान पर आएँ या WhatsApp करें।',
    docs: [
      'कुछ नहीं चाहिए — सिर्फ मकान नंबर याद हो (134 जैसा नंबर)',
      'नहीं पता? WhatsApp करें — हम ढूँढकर बता देंगे',
    ],
    docUploads: [],
  },

  // ---------- 21. विवाह के बाद वोटर ID (शादी के बाद पता बदलें) ----------
  {
    slug: 'voter-vivah',
    icon: 'heart',
    color: '#DB2777',
    name: 'विवाह के बाद वोटर ID — पता बदलें',
    nameEn: 'Voter ID After Marriage (New / Address Update)',
    short: 'शादी के बाद नई वोटर ID या पुरानी ID में पता (ससुराल) बदलवाएँ — घर बैठे आवेदन।',
    fee: '₹150',
    feeNote: 'सेवा शुल्क ₹150 — सरकारी आवेदन निःशुल्क (फॉर्म-6/फॉर्म-8)',
    time: 'वोटर कार्ड 15–30 दिन में',
    desc: 'शादी के बाद लड़की की नई वोटर ID (ससुराल के पते पर) बनवाएँ या पुरानी वोटर ID का पता मायके से ससुराल बदलवाएँ। आवेदन वोटर पोर्टल (voters.eci.gov.in) पर हम भरेंगे। ज़रूरी शर्त: लड़की और पति — दोनों के आधार में मोबाइल नंबर लिंक होना चाहिए और आवेदन में दोनों का मोबाइल नंबर मौजूद होना ज़रूरी है।',
    docs: [
      'लड़की का आधार कार्ड (जिसमें मोबाइल नंबर लिंक हो)',
      'पति का आधार कार्ड (जिसमें मोबाइल नंबर लिंक हो)',
      'पुराना वोटर ID कार्ड (पता बदलवाना हो तो)',
      'शादी की फोटो / विवाह प्रमाण (हो तो)',
      'पासपोर्ट साइज फोटो (लड़की)',
      'ससुराल (नया पता) का पूरा पता — गाँव/मोहल्ला, पोस्ट, थाना, जिला, पिन कोड',
    ],
    docUploads: [
      'लड़की का आधार कार्ड',
      'पति का आधार कार्ड',
      'पुराना वोटर ID कार्ड (पता बदलवाना हो तो)',
      'शादी की फोटो / विवाह प्रमाण',
      'पासपोर्ट फोटो (लड़की)',
    ],
    extraFields: [
      { name: 'vivah_type', label: 'आवेदन किस तरह का है?', type: 'select', required: true, options: ['नई वोटर ID बनवानी है (शादी के बाद पहली बार)', 'पुराने वोटर ID में पता बदलवाना है (मायके → ससुराल)'] },
      { name: 'old_voter_id', label: 'पुराना वोटर ID नंबर (EPIC) — पता बदलवाना हो तो लिखें', type: 'text', required: false, ph: 'जैसे: ZGX1234567' },
      { name: 'husband_name', label: 'पति का पूरा नाम', type: 'text', required: true, ph: 'पति का नाम' },
      { name: 'husband_aadhaar', label: 'पति का आधार नंबर (Aadhaar)', type: 'text', required: true, pattern: '^\\d{12}$', len: 12, ph: '12 अंक का आधार नंबर' },
      { name: 'husband_mobile', label: 'पति का मोबाइल नंबर (जो आधार में लिंक है)', type: 'tel', required: true, pattern: '^\\d{10}$', len: 10, ph: '10 अंक का मोबाइल नंबर' },
      { name: 'vivah_date', label: 'विवाह की तिथि (Shadi Date)', type: 'date', required: true },
      { name: 'old_address', label: 'मायके / पिहर का पूरा पता (गाँव, पोस्ट, थाना, जिला)', type: 'text', required: true, ph: 'पुराना पता पूरा लिखें' },
      { name: 'confirm_aadhaar_self', label: 'मेरा (लड़की का) आधार कार्ड में मोबाइल नंबर लिंक है', type: 'confirm', required: true },
      { name: 'confirm_aadhaar_husband', label: 'पति के आधार कार्ड में मोबाइल नंबर लिंक है', type: 'confirm', required: true },
    ],
  },
];

module.exports = { services, commonFields, addressFields };
