import Scheme from '../models/Scheme.js';
import Application from '../models/Application.js';

const SCHEME_LABELS = {
  en: {
    MERIT01: 'Merit Excellence Scholarship',
    NEED01: 'Need-Based Support Grant',
    WSTEM01: 'Women in STEM Scholarship',
    AFFIRM01: 'SC/ST/OBC Support Scholarship',
    PWD01: 'Disability Support Scholarship',
    RSCH01: 'Research Fellowship'
  },
  hi: {
    MERIT01: 'मेरिट उत्कृष्टता छात्रवृत्ति',
    NEED01: 'आवश्यकता-आधारित सहायता अनुदान',
    WSTEM01: 'विज्ञान एवं तकनीक में महिला छात्रवृत्ति',
    AFFIRM01: 'SC/ST/OBC सहायता छात्रवृत्ति',
    PWD01: 'दिव्यांग सहायता छात्रवृत्ति',
    RSCH01: 'शोध फेलोशिप'
  },
  kn: {
    MERIT01: 'ಮೆರಿಟ್ ಉತ್ಕೃಷ್ಟತೆ ವಿದ್ಯಾರ್ಥಿವೇತನ',
    NEED01: 'ಅಗತ್ಯ ಆಧಾರಿತ ಸಹಾಯ ಅನುದಾನ',
    WSTEM01: 'STEM ಮಹಿಳಾ ವಿದ್ಯಾರ್ಥಿವೇತನ',
    AFFIRM01: 'SC/ST/OBC ಸಹಾಯ ವಿದ್ಯಾರ್ಥಿವೇತನ',
    PWD01: 'ಅಂಗವಿಕಲ ಸಹಾಯ ವಿದ್ಯಾರ್ಥಿವೇತನ',
    RSCH01: 'ಸಂಶೋಧನಾ ಫೆಲೋಶಿಪ್'
  }
};

const T = {
  en: {
    source: 'ScholarNest Live Database',
    suggSchemes: 'List all scholarships',
    suggDocs: 'Required documents',
    suggStatus: 'Check my application status',
    suggDeadlines: 'When are the deadlines?',
    suggOcr: 'How does OCR check work?',
    activeHeader: 'Active scholarships on ScholarNest:',
    seats: 'seats',
    yr: '/yr',
    deadlineHeader: 'Application deadlines:',
    closes: 'closes',
    docsHeader: 'Common required documents by scheme:',
    docsNote: 'Category certificate is required ONLY for schemes like SC/ST/OBC Support.',
    ocrReply: 'When you upload a PDF or image, our local OCR engine (Tesseract.js / pdf-parse) extracts key fields like marks, income, disability %, or category and flags mismatches against your form for admin review.',
    loginPrompt: 'Please log in as a student to check your application status.',
    noApps: 'You have not submitted any applications yet. Open Scholarships to apply!',
    statusHeader: 'Your latest applications:',
    fallback: 'I am your ScholarNest Assistant. Ask me about scholarships, required documents, deadlines, OCR checks, or your application status!'
  },
  hi: {
    source: 'ScholarNest लाइव डेटाबेस',
    suggSchemes: 'सभी छात्रवृत्तियाँ दिखाएँ',
    suggDocs: 'आवश्यक दस्तावेज़',
    suggStatus: 'मेरे आवेदन की स्थिति',
    suggDeadlines: 'अंतिम तिथियाँ क्या हैं?',
    suggOcr: 'OCR जाँच कैसे काम करती है?',
    activeHeader: 'ScholarNest पर सक्रिय छात्रवृत्तियाँ:',
    seats: 'सीटें',
    yr: '/वर्ष',
    deadlineHeader: 'आवेदन की अंतिम तिथियाँ:',
    closes: 'अंतिम तिथि',
    docsHeader: 'योजना के अनुसार आवश्यक दस्तावेज़:',
    docsNote: 'श्रेणी प्रमाणपत्र केवल SC/ST/OBC सहायता जैसी योजनाओं के लिए आवश्यक है।',
    ocrReply: 'PDF या छवि अपलोड करने पर हमारा लोकल OCR इंजन (Tesseract.js / pdf-parse) अंक, आय, दिव्यांगता % या श्रेणी पढ़कर फ़ॉर्म से मिलाता है और अंतर होने पर एडमिन को सूचना देता है।',
    loginPrompt: 'अपने आवेदन की स्थिति देखने के लिए कृपया छात्र खाते से लॉग इन करें।',
    noApps: 'आपने अभी कोई आवेदन जमा नहीं किया है। आवेदन करने के लिए छात्रवृत्तियाँ खोलें!',
    statusHeader: 'आपके हाल के आवेदन:',
    fallback: 'मैं आपका ScholarNest सहायक हूँ। छात्रवृत्तियों, दस्तावेज़ों, अंतिम तिथियों, OCR जाँच या आवेदन स्थिति के बारे में पूछें!'
  },
  kn: {
    source: 'ScholarNest ಲೈವ್ ಡೇಟಾಬೇಸ್',
    suggSchemes: 'ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    suggDocs: 'ಅಗತ್ಯ ದಾಖಲೆಗಳು',
    suggStatus: 'ನನ್ನ ಅರ್ಜಿ ಸ್ಥಿತಿ',
    suggDeadlines: 'ಕೊನೆಯ ದಿನಾಂಕಗಳು?',
    suggOcr: 'OCR ಪರಿಶೀಲನೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?',
    activeHeader: 'ScholarNest ನಲ್ಲಿರುವ ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು:',
    seats: 'ಸೀಟುಗಳು',
    yr: '/ವರ್ಷ',
    deadlineHeader: 'ಅರ್ಜಿ ಕೊನೆಯ ದಿನಾಂಕಗಳು:',
    closes: 'ಮುಕ್ತಾಯ',
    docsHeader: 'ಯೋಜನೆ ಪ್ರಕಾರ ಅಗತ್ಯ ದಾಖಲೆಗಳು:',
    docsNote: 'ವರ್ಗ ಪ್ರಮಾಣಪತ್ರವು SC/ST/OBC ಸಹಾಯದಂತಹ ಯೋಜನೆಗಳಿಗೆ ಮಾತ್ರ ಅಗತ್ಯ.',
    ocrReply: 'ನೀವು PDF ಅಥವಾ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದಾಗ, ನಮ್ಮ ಸ್ಥಳೀಯ OCR ಎಂಜಿನ್ ಅಂಕಗಳು, ಆದಾಯ, ಅಂಗವಿಕಲತೆ % ಅಥವಾ ವರ್ಗವನ್ನು ಓದಿ ಫಾರ್ಮ್ ಜೊತೆ ಹೋಲಿಸುತ್ತದೆ.',
    loginPrompt: 'ನಿಮ್ಮ ಅರ್ಜಿ ಸ್ಥಿತಿಯನ್ನು ನೋಡಲು ದಯವಿಟ್ಟು ವಿದ್ಯಾರ್ಥಿ ಖಾತೆಯಿಂದ ಲಾಗಿನ್ ಮಾಡಿ.',
    noApps: 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿಲ್ಲ. ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ತೆರೆಯಿರಿ!',
    statusHeader: 'ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಅರ್ಜಿಗಳು:',
    fallback: 'ನಾನು ನಿಮ್ಮ ScholarNest ಸಹಾಯಕ. ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು, ದಾಖಲೆಗಳು, ಕೊನೆಯ ದಿನಾಂಕಗಳು, OCR ಪರಿಶೀಲನೆ ಅಥವಾ ಅರ್ಜಿ ಸ್ಥಿತಿಯ ಬಗ್ಗೆ ಕೇಳಿ!'
  }
};

export const processChatbotMessage = async (userId, message, rawLang = 'en') => {
  const lang = T[rawLang] ? rawLang : 'en';
  const copy = T[lang];
  const labels = SCHEME_LABELS[lang];
  const q = String(message || '').toLowerCase();
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN';
  const suggestions = [copy.suggSchemes, copy.suggDocs, copy.suggDeadlines, copy.suggStatus];

  const isStatus = /status|track|application|स्थिति|आवेदन|ಸ್ಥಿತಿ|ಅರ್ಜಿ/.test(q);
  const isDocs = /document|upload|cert|दस्तावेज़|प्रमाणपत्र|ದಾಖಲೆ|ಪ್ರಮಾಣ/.test(q);
  const isDeadline = /deadline|last date|close|तिथि|अंतिम|ದಿನಾಂಕ|ಕೊನೆ/.test(q);
  const isOcr = /ocr|scan|verify|जाँच|ಪರಿಶೀಲನೆ/.test(q);
  const isList = /scheme|scholarship|list|recommend|which|available|छात्रवृत्ति|योजना|ವಿದ್ಯಾರ್ಥಿವೇತನ|ಯೋಜನೆ/.test(q);

  if (isStatus) {
    if (!userId) return { reply: copy.loginPrompt, source: copy.source, suggestions };
    const apps = await Application.find({ studentId: userId }).populate('schemeId').sort({ createdAt: -1 }).limit(5);
    if (apps.length === 0) return { reply: copy.noApps, source: copy.source, suggestions };
    const lines = apps.map((a) => {
      const sName = labels[a.schemeId?.code] || a.schemeId?.name || '';
      return `• **${sName}** (${a.applicationNo}) — **${a.status}**`;
    });
    return { reply: `${copy.statusHeader}\n\n${lines.join('\n')}`, source: copy.source, suggestions };
  }

  if (isDocs) {
    const schemes = await Scheme.find({ isActive: true }).sort({ code: 1 });
    const lines = schemes.map((s) => {
      const sName = labels[s.code] || s.name;
      const docs = (s.requiredDocuments || []).map((d) => d.label).join(', ');
      return `• **${sName}**: ${docs}`;
    });
    return { reply: `${copy.docsHeader}\n\n${lines.join('\n')}\n\n*${copy.docsNote}*`, source: copy.source, suggestions };
  }

  if (isDeadline) {
    const schemes = await Scheme.find({ isActive: true }).sort({ closeDate: 1 });
    const lines = schemes.map((s) => {
      const d = new Date(s.closeDate).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
      return `• **${labels[s.code] || s.name}** — ${copy.closes}: **${d}**`;
    });
    return { reply: `${copy.deadlineHeader}\n\n${lines.join('\n')}`, source: copy.source, suggestions };
  }

  if (isOcr) {
    return { reply: copy.ocrReply, source: copy.source, suggestions };
  }

  if (isList) {
    const schemes = await Scheme.find({ isActive: true }).sort({ stipendAmountPerYear: -1 });
    const lines = schemes.map(
      (s) => `• **${labels[s.code] || s.name}** (${s.code}) — ₹${Number(s.stipendAmountPerYear || 0).toLocaleString('en-IN')}${copy.yr} · ${s.totalSeats} ${copy.seats}`
    );
    return { reply: `${copy.activeHeader}\n\n${lines.join('\n')}`, source: copy.source, suggestions };
  }

  return { reply: copy.fallback, source: copy.source, suggestions };
};
