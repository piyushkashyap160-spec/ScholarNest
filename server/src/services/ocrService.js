import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { createWorker } from 'tesseract.js';

const require = createRequire(import.meta.url);

// Use bundled PDFJS directly with Uint8Array.from() to prevent Node 22 Buffer pool corruption in pdf-parse 1.1.1
const extractPdfText = async (filePath) => {
  const PDFJS = require('pdf-parse/lib/pdf.js/v1.10.100/build/pdf.js');
  PDFJS.disableWorker = true;
  const rawBuffer = fs.readFileSync(filePath);
  const doc = await PDFJS.getDocument({ data: Uint8Array.from(rawBuffer) });
  let text = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent({ normalizeWhitespace: false, disableCombineTextItems: false });
    let lastY = null;
    for (const item of tc.items) {
      if (lastY === item.transform[5] || lastY === null) text += item.str;
      else text += '\n' + item.str;
      lastY = item.transform[5];
    }
    text += '\n\n';
  }
  await doc.destroy();
  return text;
};

export const fuzzyNameMatch = (nameA, nameB) => {
  if (!nameA || !nameB) return true;
  const clean = (s) =>
    String(s).toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
  const a = clean(nameA);
  const b = clean(nameB);
  if (!a || !b) return true;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  return a.split(' ').sort().join(' ') === b.split(' ').sort().join(' ');
};

export const classifyDocumentType = (rawText) => {
  if (!rawText) return 'unknown';
  const text = rawText.toLowerCase();
  const scores = {
    caste_certificate: 0,
    income_certificate: 0,
    disability_certificate: 0,
    marksheet: 0,
    offer_letter: 0,
    college_id: 0,
    bank_passbook: 0
  };

  if (text.includes('category certificate') || text.includes('caste certificate') || text.includes('community certificate') || text.includes('scheduled tribe') || text.includes('scheduled caste') || text.includes('other backward class') || text.includes('economically weaker') || text.includes('sub-divisional magistrate')) {
    scores.caste_certificate += 8;
  }
  if (text.includes('disability certificate') || text.includes('person with disability') || text.includes('udid') || text.includes('benchmark disability') || text.includes('percentage of disability') || text.includes('medical board')) {
    scores.disability_certificate += 9;
  }
  if (text.includes('income certificate') || text.includes('annual income') || text.includes('family income') || text.includes('tahsildar') || text.includes('revenue officer')) {
    scores.income_certificate += 8;
  }
  if (text.includes('statement of marks') || text.includes('marksheet') || text.includes('aggregate percentage') || text.includes('cgpa') || text.includes('grade sheet')) {
    scores.marksheet += 8;
  }
  if (text.includes('offer letter') || text.includes('admission offer') || text.includes('unconditional offer') || text.includes('letter of acceptance')) {
    scores.offer_letter += 8;
  }
  if (text.includes('passbook') || text.includes('account number') || text.includes('ifsc') || text.includes('savings account')) {
    scores.bank_passbook += 8;
  }
  if (text.includes('identity card') || text.includes('student id') || text.includes('college id')) {
    scores.college_id += 8;
  }

  let best = 'unknown';
  let top = 0;
  for (const [k, v] of Object.entries(scores)) {
    if (v > top) {
      top = v;
      best = k;
    }
  }
  return top >= 3 ? best : 'unknown';
};

export const extractFields = (docKey, rawText) => {
  const out = {};
  if (!rawText) return out;

  const nameMatch = rawText.match(/(?:this[ \t]+is[ \t]+to[ \t]+certify[ \t]+that|certified[ \t]+that|account[ \t]+holder|name[ \t]*[:])[ \t]+([A-Z][a-z]+(?:[ \t]+[A-Z][a-z]+){1,3})/);
  if (nameMatch) out.holder_name = nameMatch[1].trim();

  if (docKey === 'caste_certificate') {
    const cert = rawText.match(/(?:certificate[ \t]*(?:no|number)|cert[ \t]*no)[:\t .]+([A-Z0-9\/-]+)/i);
    if (cert) out.certificate_no = cert[1].trim();
    if (/scheduled\s*tribe|\(\s*ST\s*\)|category\s*[:\-]?\s*ST\b/i.test(rawText)) out.category = 'ST';
    else if (/scheduled\s*caste|\(\s*SC\s*\)|category\s*[:\-]?\s*SC\b/i.test(rawText)) out.category = 'SC';
    else if (/other\s*backward|\bOBC\b/i.test(rawText)) out.category = 'OBC';
    else if (/economically\s*weaker|\bEWS\b/i.test(rawText)) out.category = 'EWS';
    else if (/\bminority\b/i.test(rawText)) out.category = 'Minority';
    else if (/\bgeneral\b/i.test(rawText)) out.category = 'General';
  } else if (docKey === 'income_certificate') {
    const norm = rawText.replace(/[¥%Z]\s*(?=[0-9])/g, '₹');
    const inc = norm.match(/(?:annual[ \t]*(?:family[ \t]*)?income(?:[ \t]*of)?|family[ \t]*income|rs\.?|₹)[ \t]*[:\t ]*(?:₹|rs\.?)?[ \t]*([0-9]{1,3}(?:,[0-9]{2,3})+(?:\.[0-9]{1,2})?|[0-9]{4,9}(?:\.[0-9]{1,2})?)/i);
    if (inc) {
      const val = parseFloat(inc[1].replace(/,/g, ''));
      if (!isNaN(val) && val > 1000) out.annual_income = val;
    }
  } else if (docKey === 'disability_certificate') {
    const pct = rawText.match(/(?:percentage[ \t]*of[ \t]*disability|disability[ \t]*(?:percentage|percent)?)[:\t .]+([0-9]{1,3})[ \t]*%/i);
    if (pct) out.disability_percent = parseInt(pct[1], 10);
  } else if (docKey === 'marksheet') {
    const pct = rawText.match(/(?:aggregate[ \t]*percentage|percentage|marks[ \t]*obtained)[:\t .]+([0-9]{2}(?:\.[0-9]{1,2})?)[ \t]*%/i);
    if (pct) out.percentage = parseFloat(pct[1]);
    else {
      const cgpa = rawText.match(/(?:cgpa|gpa)[:\t .]+([0-9](?:\.[0-9]{1,2})?)/i);
      if (cgpa) out.percentage = parseFloat((parseFloat(cgpa[1]) * 9.5).toFixed(2));
    }
  } else if (docKey === 'bank_passbook') {
    const ifsc = rawText.match(/\b([A-Z]{4}0[A-Z0-9]{6})\b/i);
    if (ifsc) out.ifsc = ifsc[1].toUpperCase();
  }

  return out;
};

export const runOcrCheck = async (filePath, docKey, declaredData = {}, scheme = null) => {
  const ext = path.extname(filePath).toLowerCase();
  let rawText = '';
  let confidence = 0;

  try {
    if (ext === '.pdf') {
      rawText = await extractPdfText(filePath);
      confidence = rawText.trim().length > 50 ? 94 : 70;
    } else if (['.jpg', '.jpeg', '.png', '.bmp', '.webp'].includes(ext)) {
      const worker = await createWorker('eng');
      const ret = await worker.recognize(filePath);
      rawText = ret.data.text || '';
      confidence = Math.round(ret.data.confidence || 80);
      await worker.terminate();
    } else {
      rawText = fs.readFileSync(filePath, 'utf-8');
      confidence = 85;
    }
  } catch (err) {
    console.warn(`[OCR Warning]: ${err.message}`);
    return {
      ocrStatus: 'failed',
      confidence: 0,
      detectedDocType: 'unknown',
      ocrExtracted: {},
      mismatches: [{ field: 'file', severity: 'warning', message: 'Could not read text automatically. Admin will inspect manually.' }]
    };
  }

  const detectedDocType = classifyDocumentType(rawText);
  const extracted = extractFields(docKey, rawText);
  const mismatches = [];

  const requiresCatCert = Boolean(
    scheme?.requiresCategoryCert ||
      (scheme?.requiredDocuments || []).some((d) => d.key === 'caste_certificate' && d.required !== false)
  );

  // If no readable text was found (e.g. blank or image-only PDF), mark failed with low confidence
  if (rawText.trim().length < 20) {
    return {
      ocrStatus: 'failed',
      confidence: 15,
      detectedDocType: 'unknown',
      ocrExtracted: {},
      mismatches: [
        {
          field: 'document_type',
          declared: docKey,
          extracted: 'unknown',
          severity: 'critical',
          message: `No readable text found. Could not verify this file as a "${docKey.replace(/_/g, ' ')}".`
        }
      ]
    };
  }

  // Flag unknown/unrelated documents instead of passing them silently
  if (detectedDocType === 'unknown') {
    confidence = Math.min(confidence, 25);
    mismatches.push({
      field: 'document_type',
      declared: docKey,
      extracted: 'unknown',
      severity: 'critical',
      message: `Unrecognized document. Could not verify this file as a "${docKey.replace(/_/g, ' ')}".`
    });
  } else if (detectedDocType !== docKey) {
    confidence = Math.min(confidence, 30);
    mismatches.push({
      field: 'document_type',
      declared: docKey,
      extracted: detectedDocType,
      severity: 'critical',
      message: `Detected "${detectedDocType.replace(/_/g, ' ')}" instead of "${docKey.replace(/_/g, ' ')}".`
    });
  }

  if (extracted.holder_name && declaredData.name && !fuzzyNameMatch(declaredData.name, extracted.holder_name)) {
    confidence = Math.min(confidence, 45);
    mismatches.push({
      field: 'holder_name',
      declared: declaredData.name,
      extracted: extracted.holder_name,
      severity: 'critical',
      message: `Name mismatch: form says "${declaredData.name}", document shows "${extracted.holder_name}".`
    });
  }

  // Check category certificate ONLY when the scheme requires it
  if (docKey === 'caste_certificate' && requiresCatCert) {
    if (extracted.category) {
      const declaredCat = String(declaredData.category || '').toUpperCase();
      const extractedCat = String(extracted.category).toUpperCase();
      if (declaredCat && extractedCat !== declaredCat) {
        confidence = Math.min(confidence, 40);
        mismatches.push({
          field: 'category',
          declared: declaredData.category,
          extracted: extracted.category,
          severity: 'critical',
          message: `Certificate category (${extracted.category}) does not match declared (${declaredData.category}).`
        });
      }
    } else if (detectedDocType === docKey) {
      confidence = Math.min(confidence, 65);
      mismatches.push({
        field: 'category',
        declared: declaredData.category,
        extracted: 'not found',
        severity: 'warning',
        message: 'Could not detect category (SC/ST/OBC) in this certificate. Admin will inspect manually.'
      });
    }
  }

  if (docKey === 'income_certificate') {
    if (extracted.annual_income !== undefined && declaredData.familyIncome !== undefined) {
      const dInc = Number(declaredData.familyIncome);
      if (Math.abs(dInc - extracted.annual_income) > 1000) {
        confidence = Math.min(confidence, 40);
        mismatches.push({
          field: 'familyIncome',
          declared: `₹${dInc.toLocaleString('en-IN')}`,
          extracted: `₹${extracted.annual_income.toLocaleString('en-IN')}`,
          severity: 'critical',
          message: `Income mismatch: declared ₹${dInc.toLocaleString('en-IN')} vs document ₹${extracted.annual_income.toLocaleString('en-IN')}.`
        });
      }
    } else if (detectedDocType === docKey) {
      confidence = Math.min(confidence, 65);
      mismatches.push({
        field: 'familyIncome',
        declared: declaredData.familyIncome,
        extracted: 'not found',
        severity: 'warning',
        message: 'Could not extract annual income amount. Admin will inspect manually.'
      });
    }
  }

  if (docKey === 'marksheet') {
    if (extracted.percentage !== undefined && declaredData.marksPercent !== undefined) {
      const dMarks = Number(declaredData.marksPercent);
      if (Math.abs(dMarks - extracted.percentage) > 2) {
        confidence = Math.min(confidence, 55);
        mismatches.push({
          field: 'marksPercent',
          declared: `${dMarks}%`,
          extracted: `${extracted.percentage}%`,
          severity: 'warning',
          message: `Marks differ: declared ${dMarks}% vs marksheet ${extracted.percentage}%.`
        });
      }
    } else if (detectedDocType === docKey) {
      confidence = Math.min(confidence, 65);
      mismatches.push({
        field: 'marksPercent',
        declared: declaredData.marksPercent,
        extracted: 'not found',
        severity: 'warning',
        message: 'Could not extract percentage/CGPA from this marksheet. Admin will inspect manually.'
      });
    }
  }

  if (docKey === 'disability_certificate') {
    if (extracted.disability_percent !== undefined) {
      if (extracted.disability_percent < 40) {
        confidence = Math.min(confidence, 40);
        mismatches.push({
          field: 'disabilityPercent',
          declared: `${declaredData.disabilityPercent || 40}%`,
          extracted: `${extracted.disability_percent}%`,
          severity: 'critical',
          message: `Disability percentage (${extracted.disability_percent}%) is below the 40% benchmark.`
        });
      }
    } else if (detectedDocType === docKey) {
      confidence = Math.min(confidence, 65);
      mismatches.push({
        field: 'disabilityPercent',
        declared: declaredData.disabilityPercent,
        extracted: 'not found',
        severity: 'warning',
        message: 'Could not extract disability percentage. Admin will inspect manually.'
      });
    }
  }

  return {
    ocrStatus: 'done',
    confidence,
    detectedDocType,
    ocrExtracted: extracted,
    mismatches
  };
};
