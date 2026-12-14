// ============================================================
//  MGO PAN MITRA — Seva list + rate chart (offline copy)
//  Harshish Jan Seva — dukaan reference sheet (Hindi)
// ============================================================
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, PageNumber, AlignmentType, HeadingLevel, WidthType,
  BorderStyle, ShadingType, ExternalHyperlink, LevelFormat,
} = require("docx");
const fs = require("fs");

// Devanagari font (Windows: Nirmala UI; Word/LibreOffice fallback handles the rest)
const H = { ascii: "Nirmala UI", hAnsi: "Nirmala UI", eastAsia: "Nirmala UI", cs: "Nirmala UI" };

const BLUE = "1E40AF";
const BODY = "1F2937";
const MUTED = "64748B";
const HEAD_FILL = "EFF6FF";
const LINE = "CBD5E1";

function run(text, opts = {}) {
  const o = {
    text,
    font: H,
    size: opts.size || 21,
    sizeComplexScript: true,
    bold: !!opts.bold,
    boldComplexScript: !!opts.bold,
    italics: !!opts.italics,
    color: opts.color || BODY,
  };
  if (opts.link) o.style = "Hyperlink";
  return new TextRun(o);
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 120, line: 312 },
    children: [run(text, { bold: true, size: 26, color: BLUE })],
  });
}

function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: 312, before: opts.before || 0, after: opts.after || 80 },
    children: Array.isArray(text) ? text : [run(text, opts)],
  });
}

function note(text) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: 312, before: 60, after: 100 },
    children: [run(text, { size: 19, color: MUTED })],
  });
}

function cellPara(content, opts = {}) {
  return new Paragraph({
    alignment: opts.center ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { line: 312 },
    children: Array.isArray(content) ? content : [run(content, opts)],
  });
}

function cell(content, pct, opts = {}) {
  return new TableCell({
    width: { size: pct, type: WidthType.PERCENTAGE },
    shading: opts.fill ? { type: ShadingType.CLEAR, fill: opts.fill } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [cellPara(content, opts)],
  });
}

const tableBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: LINE },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE },
  left: { style: BorderStyle.SINGLE, size: 2, color: LINE },
  right: { style: BorderStyle.SINGLE, size: 2, color: LINE },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: "D8E0EA" },
  insideVertical: { style: BorderStyle.SINGLE, size: 2, color: "D8E0EA" },
};

function makeTable(headerCells, rows, pcts) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: [
      new TableRow({
        tableHeader: true,
        cantSplit: true,
        children: headerCells.map((t, i) => cell(t, pcts[i], { bold: true, fill: HEAD_FILL, size: 20, color: BLUE, center: true })),
      }),
      ...rows.map((r) => new TableRow({
        cantSplit: true,
        children: r.map((c, i) => (c instanceof TableCell ? c : cell(c, pcts[i], { size: 20 }))),
      })),
    ],
  });
}

// ---------- content ----------
const children = [];

// Title block (no cover page — short reference sheet)
children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { line: 460, lineRule: "atLeast", before: 120, after: 40 },
  children: [run("MGO PAN MITRA पोर्टल — सेवा सूची एवं रेट चार्ट", { bold: true, size: 34, color: BLUE })],
}));
children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { line: 312, after: 160 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLUE, space: 8 } },
  children: [run("हर्षिश जन सेवा · दुकान के लिए ऑफलाइन कॉपी · 14 दिसंबर 2026", { size: 20, color: MUTED })],
}));

// ---- 1. Portal info ----
children.push(h1("1. पोर्टल की जानकारी"));
children.push(body("PAN कार्ड और PAN से जुड़े सारे काम अब MGO PAN MITRA पोर्टल से होंगे। ग्राहक का डेटा हमारी वेबसाइट से आएगा और भरना हम इसी पोर्टल पर करेंगे। ज़रूरी पोर्टल जानकारी नीचे दी है।"));
children.push(makeTable(
  ["विवरण", "जानकारी"],
  [
    ["पोर्टल का नाम", "MGO PAN MITRA — PAN कार्ड सेवाओं का एजेंट/रिटेलर पोर्टल"],
    ["मुख्य वेबसाइट", "mgopan.com"],
    ["लॉगिन पेज", [new ExternalHyperlink({ link: "https://mgopan.com/portallogin/index", children: [run("https://mgopan.com/portallogin/index", { link: true, size: 20 })] })]],
    ["लॉगिन आईडी (Username)", "MPM7835908508"],
    ["पासवर्ड", "आपके Google Password Manager में सुरक्षित है — सुरक्षा के लिए इस चार्ट में नहीं लिखा गया है"],
    ["लॉगिन की प्रक्रिया", "पासवर्ड डालने के बाद रजिस्टर्ड मोबाइल/ईमेल पर OTP आता है (दो-चरण लॉगिन)"],
    ["पोर्टल सपोर्ट", "WhatsApp/मोबाइल: 7000852558 · ईमेल: MGOPANMITRA@GMAIL.COM · समय: सुबह 10 बजे – शाम 7 बजे"],
    ["मोबाइल ऐप", "Android ऐप वेबसाइट से डाउनलोड उपलब्ध है — उसमें भी वही लॉगिन चलेगा"],
  ],
  [30, 70]
));
children.push(note("लॉगिन आईडी MPM के बाद आपका दुकान नंबर (7835908508) है — आगे कोई नई आईडी बनवानी हो तो पोर्टल के Register से बनेगी।"));

// ---- 2. Rate chart ----
children.push(h1("2. सेवा और रेट चार्ट"));
children.push(body("नीचे पोर्टल की सेवाएँ और रेट हैं। पोर्टल रेट = हमारा खर्च (वॉलेट से कटेगा); ग्राहक से हमारी वेबसाइट के शुल्क के हिसाब से लिया जाएगा।"));
const dash = "—";
children.push(makeTable(
  ["क्र.", "पोर्टल की सेवा", "पोर्टल रेट (हमारा खर्च)", "हमारी वेबसाइट पर सेवा", "ग्राहक से शुल्क"],
  [
    ["1", "बिना OTP PAN कार्ड (Without OTP PAN Card)", "₹250", "PAN कार्ड (नया / सुधार)", "₹257 (सरकारी ₹107 + सेवा ₹150)"],
    ["2", "PAN नंबर खोज (PAN Find No)", "₹100", "PAN नंबर खोज (आधार से)", "₹100"],
    ["3", "नया PAN आवेदन (New PAN Apply)", "लॉगिन कर देखें", "PAN कार्ड सेवा में शामिल", dash],
    ["4", "PAN सुधार (Correction PAN)", "लॉगिन कर देखें", "PAN कार्ड सेवा में शामिल", dash],
    ["5", "माइनर PAN (Minor PAN)", "लॉगिन कर देखें", dash, dash],
    ["6", "डिजिटल PAN (Digital / ePAN)", "लॉगिन कर देखें", dash, dash],
    ["7", "फिजिकल PAN कार्ड (Physical PAN Apply)", "लॉगिन कर देखें", dash, dash],
  ],
  [7, 28, 17, 26, 22]
));
children.push(note("पोर्टल का पूरा रेट चार्ट लॉगिन करने के बाद डैशबोर्ड/सेवा पेज पर दिखता है (OTP आपके मोबाइल पर आता है)। सेवा पेज की स्क्रीनशॉट भेजेंगे तो इस चार्ट को पूरा कर दिया जाएगा। — का मतलब: अभी हमारी साइट पर लागू नहीं है।"));

// ---- 3. Workflow ----
children.push(h1("3. काम कैसे होता है — चरण दर चरण"));
const steps = [
  "ग्राहक घर बैठे हमारी वेबसाइट पर PAN कार्ड या PAN नंबर खोज का फॉर्म भरता है और आधार/फोटो/हस्ताक्षर अपलोड करता है — उसे रसीद नंबर (HJS-...) मिल जाता है।",
  "एडमिन या एजेंट पैनल में आवेदन खोलें — ग्राहक का पूरा डेटा और दस्तावेज़ के लिंक तैयार मिलते हैं। हर PAN आवेदन पर ऊपर नीले बॉक्स में पोर्टल का लिंक दिखेगा।",
  "mgopan.com पर लॉगिन करें (आईडी + पासवर्ड + OTP) और डैशबोर्ड से सेवा चुनें — बिना OTP PAN कार्ड या PAN नंबर खोज।",
  "ग्राहक का डेटा पोर्टल के फॉर्म में भरें, आधार/फोटो/हस्ताक्षर अपलोड करें और वॉलेट से भुगतान करें (पोर्टल की 4-स्टेप प्रक्रिया: Register → Payment → Add Money → Start Transacting)।",
  "ePAN या PAN नंबर मिलते ही ग्राहक को WhatsApp करें और पैनल में Status = पूर्ण हुए तथा फीस = जमा कर दें।",
  "पोर्टल पर submit करने के बाद मिला ePAN/आवेदन नंबर रसीद के साथ नोट कर लें — आगे स्टेटस देखने में काम आएगा।",
];
steps.forEach((s) => {
  children.push(new Paragraph({
    numbering: { reference: "steps-workflow", level: 0 },
    spacing: { line: 312, after: 60 },
    children: [run(s)],
  }));
});

// ---- 4. Membership plans ----
children.push(h1("4. मेंबरशिप प्लान (पोर्टल की सार्वजनिक जानकारी)"));
children.push(body("पोर्टल के प्लान और उनके रेट नीचे हैं — यह सिर्फ जानकारी के लिए है, आपका खाता (MPM7835908508) पहले से बना हुआ है।"));
children.push(makeTable(
  ["प्लान", "रेट (Lifetime)", "नोट"],
  [
    ["Retailer", "₹149", "रिटेलर खाता — सीधे PAN सेवाएँ चलाने के लिए"],
    ["Distributor", "₹249", "पोर्टल पर सबसे लोकप्रिय (Most Popular) प्लान"],
    ["Super Distributor", "₹399", "आगे रिटेलर जोड़कर नेटवर्क बनाने के लिए"],
  ],
  [28, 22, 50]
));

// ---- 5. Cautions ----
children.push(h1("5. ध्यान रखने वाली बातें"));
const cautions = [
  "ग्राहक से पहले फीस लें, फिर पोर्टल पर काम करें — काम पूरा होते ही पैनल में फीस का रिकॉर्ड जमा करें।",
  "OTP सिर्फ आपके रजिस्टर्ड मोबाइल/ईमेल पर आता है — OTP किसी को न बताएँ, पोर्टल सपोर्ट को भी नहीं।",
  "पासवर्ड कहीं लिखकर न रखें — Google Password Manager ही सबसे सुरक्षित जगह है।",
  "फेल हुए ट्रांजैक्शन का पोर्टल से ऑटो रिफंड मिलता है (पोर्टल की नीति के अनुसार)।",
  "ग्राहक का आधार और दस्तावेज़ सिर्फ सरकारी फॉर्म भरने के काम में इस्तेमाल होंगे — यह हमारी वेबसाइट पर भी लिखा है।",
];
cautions.forEach((s) => {
  children.push(new Paragraph({
    bullet: { level: 0 },
    spacing: { line: 312, after: 60 },
    children: [run(s)],
  }));
});

// ---- 6. Portal mapping ----
children.push(h1("6. हमारी वेबसाइट की सेवाएँ — कौन सा पोर्टल"));
children.push(body("हर सेवा का काम किस सरकारी/पार्टनर पोर्टल से होगा, उसकी सूची नीचे है। यही जानकारी एडमिन/एजेंट पैनल में हर आवेदन के अंदर नीले बॉक्स में अपने-आप दिखेगी — वहीं से लिंक पर क्लिक करके काम करें।"));
children.push(makeTable(
  ["हमारी साइट की सेवा", "काम करने का पोर्टल"],
  [
    ["PAN कार्ड (नया/सुधार) और PAN नंबर खोज", "MGO PAN MITRA — mgopan.com/portallogin/index"],
    ["आय / जाति / मूल निवास प्रमाण पत्र", "UP eDistrict — edistrict.up.gov.in"],
    ["मुख्यमंत्री कमल योजना", "CM-KAMAL — cmkamal.up.gov.in"],
    ["बाकी सेवाएँ (ई-श्रम, राशन, पेंशन आदि)", "संबंधित सरकारी पोर्टल — आवेदन के वक्त बताया जाएगा"],
  ],
  [45, 55]
));
children.push(note("यह चार्ट हर्षिश जन सेवा की दुकान के लिए बनाया गया है — पोर्टल के रेट बदलने पर इसे अपडेट करते रहें।"));

// ---------- document ----------
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: H, size: 21, color: BODY },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: H, size: 26, bold: true, color: BLUE },
        paragraph: { spacing: { before: 320, after: 120, line: 312 } },
      },
    },
  },
  numbering: {
    config: [{
      reference: "steps-workflow",
      levels: [{
        level: 0,
        format: LevelFormat.DECIMAL,
        text: "%1.",
        alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 640, hanging: 360 } } },
      }],
    }],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1300, bottom: 1200, left: 1400, right: 1300 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          spacing: { line: 240 },
          children: [run("हर्षिश जन सेवा — दुकान रेफरेंस शीट", { size: 17, color: MUTED })],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { line: 240 },
          children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, font: H, color: MUTED })],
        })],
      }),
    },
    children,
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("/home/z/my-project/download/MGO-PAN-MITRA-Seva-Rate-Chart.docx", buf);
  console.log("written OK,", buf.length, "bytes");
});
