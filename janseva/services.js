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
    fee: '₹50',
    feeNote: 'सरकारी शुल्क अलग से लगेगा',
    desc: 'आय प्रमाण पत्र स्कॉलरशिप, सरकारी योजनाएँ, कॉलेज फीस छूट और अन्य सरकारी कामों में लगता है। हम आपका पूरा ऑनलाइन आवेदन तैयार कर देंगे।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'निवास का प्रमाण — बिजली बिल / पट्टा / पासपोर्ट (कोई एक)',
      'आय का प्रमाण — फॉर्म-16 / किराया रसीद / स्व-घोषणा पत्र',
      'पासपोर्ट साइज फोटो',
      'आधार से जुड़ा मोबाइल नंबर',
    ],
    docUploads: ['आधार कार्ड', 'निवास प्रमाण (बिजली बिल/पट्टा)', 'आय का प्रमाण'],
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
    fee: '₹50',
    feeNote: 'सरकारी शुल्क अलग से लगेगा',
    desc: 'जाति प्रमाण पत्र स्कॉलरशिप, सरकारी नौकरी, आरक्षण और कॉलेज प्रवेश में लगता है। पुराना जाति प्रमाण या परिवार के सदस्य का जाति प्रमाण होना ज़रूरी है।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'निवास का प्रमाण — बिजली बिल / पट्टा / राशन कार्ड',
      'जाति का पुराना प्रमाण — पिता/चाचा/भाई का जाति प्रमाण पत्र या स्कूल सर्टिफिकेट',
      'स्व-घोषणा पत्र (Self Declaration)',
      'पासपोर्ट साइज फोटो',
    ],
    docUploads: ['आधार कार्ड', 'जाति का पुराना प्रमाण', 'निवास प्रमाण'],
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
    fee: '₹50',
    feeNote: 'सरकारी शुल्क अलग से लगेगा',
    desc: 'मूल निवास प्रमाण पत्र से साबित होता है कि आप उत्तर प्रदेश के स्थायी निवासी हैं। सरकारी नौकरी, कॉलेज प्रवेश और कई योजनाओं में यह ज़रूरी है।',
    docs: [
      'आधार कार्ड (Aadhaar Card)',
      'निवास का प्रमाण — बिजली बिल / पट्टा / किराया रसीद',
      'स्व-घोषणा पत्र (Self Declaration)',
      'पासपोर्ट साइज फोटो',
    ],
    docUploads: ['आधार कार्ड', 'निवास का प्रमाण', 'पुराना निवास प्रमाण (यदि हो)'],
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
    fee: '₹150',
    feeNote: 'सरकारी शुल्क (₹107) सम्मिलित',
    desc: 'बैंक, आयकर और कई सरकारी कामों के लिए PAN कार्ड ज़रूरी है। नया PAN आवेदन या मौजूदा PAN में नाम/जन्मतिथि/फोटो का सुधार — दोनों के लिए यहाँ आवेदन करें।',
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

  // ---------- 5. E-Shram Card ----------
  {
    slug: 'e-shram',
    icon: 'shield',
    color: '#8B5CF6',
    name: 'ई-श्रम कार्ड',
    nameEn: 'E-Shram Card',
    short: 'श्रमिकों का सरकारी कार्ड — ₹2 लाख बीमा और योजनाओं का लाभ।',
    fee: '₹50',
    feeNote: 'सरकारी शुल्क नहीं लगता',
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
    fee: '₹50',
    feeNote: 'सरकारी शुल्क अलग से लगेगा',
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
    fee: '₹100',
    feeNote: 'सरकारी शुल्क नहीं लगता',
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
    fee: '₹300',
    feeNote: 'सरकारी शुल्क नहीं लगता',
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
    fee: '₹300',
    feeNote: 'टैक्स कैलकुलेशन सम्मिलित',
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
    fee: '₹50',
    feeNote: 'आवेदन पूरी तरह निःशुल्क है, यह सेवा शुल्क है',
    badge: 'नई योजना — 15 दिसंबर से आवेदन!',
    desc: 'मुख्यमंत्री कमल योजना (CM-KAMAL) उत्तर प्रदेश सरकार की महिला सशक्तिकरण योजना है। इसमें पात्र महिलाओं को हर महीने सीधे बैंक खाते में आर्थिक सहायता (DBT) मिलती है। आवेदन पूरी तरह आधार eKYC से paperless है और घर बैठे हो सकता है। हम आपका पूरा आवेदन तैयार कर देंगे।',
    note: 'आधार से जुड़ा मोबाइल नंबर होना ज़रूरी है (eKYC के लिए)। आवेदन 15 दिसंबर 2026, सुबह 11:30 बजे से शुरू हो रहा है — आज ही अपना फॉर्म तैयार कराएँ!',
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
    fee: '₹50',
    feeNote: 'आवेदन सरकार में निःशुल्क है, यह सेवा शुल्क है',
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
    fee: '₹50',
    feeNote: 'आवेदन सरकार में निःशुल्क है, यह सेवा शुल्क है',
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
    fee: '₹50',
    feeNote: 'योजना के अनुसार',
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
];

module.exports = { services, commonFields, addressFields };
