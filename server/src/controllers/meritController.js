import Scheme from '../models/Scheme.js';
import Application from '../models/Application.js';
import Document from '../models/Document.js';
import { calculateMeritScore } from '../services/meritService.js';

const hasAllRequiredDocs = (scheme, uploadedDocs = []) => {
  const requiredKeys = (scheme?.requiredDocuments || [])
    .filter((d) => d.required !== false)
    .map((d) => d.key);
  if (requiredKeys.length === 0) return true;
  const uploadedKeys = new Set(uploadedDocs.map((d) => d.docKey));
  return requiredKeys.every((k) => uploadedKeys.has(k));
};

export const getMeritList = async (req, res, next) => {
  try {
    const isAll = req.params.schemeId === 'all';
    let scheme = null;

    if (!isAll) {
      scheme = await Scheme.findById(req.params.schemeId).lean();
      if (!scheme) return res.status(404).json({ success: false, message: 'Scholarship not found.' });
    }

    const query = isAll
      ? { status: 'Approved' }
      : { schemeId: scheme._id, status: 'Approved' };

    const apps = await Application.find(query)
      .populate('studentId', 'name email')
      .populate('schemeId', 'name code meritWeights requiredDocuments')
      .lean();

    const appIds = apps.map((a) => a._id);
    const docs = await Document.find({ applicationId: { $in: appIds } }).select('applicationId docKey').lean();
    const docsByApp = {};
    for (const d of docs) {
      const k = String(d.applicationId);
      if (!docsByApp[k]) docsByApp[k] = [];
      docsByApp[k].push(d);
    }

    const ranked = apps
      .filter((a) => hasAllRequiredDocs(isAll ? a.schemeId : scheme, docsByApp[String(a._id)] || []))
      .map((a) => {
        const targetScheme = isAll ? a.schemeId : scheme;
        const calc = calculateMeritScore(a.formData || {}, targetScheme || {});
        return {
          _id: a._id,
          applicationNo: a.applicationNo,
          studentName: a.studentId?.name || 'Student',
          studentEmail: a.studentId?.email || '',
          schemeCode: targetScheme?.code || '',
          schemeName: targetScheme?.name || '',
          category: a.formData?.category || 'General',
          stream: a.formData?.stream || '',
          marksPercent: a.formData?.marksPercent ?? 0,
          familyIncome: a.formData?.familyIncome ?? 0,
          status: a.status,
          eligibilityPassed: a.eligibilityPassed,
          meritScore: calc.meritScore,
          meritBreakdown: calc.meritBreakdown
        };
      })
      .sort((a, b) => b.meritScore - a.meritScore)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));

    res.json({ success: true, scheme, isAll, ranked });
  } catch (error) {
    next(error);
  }
};
