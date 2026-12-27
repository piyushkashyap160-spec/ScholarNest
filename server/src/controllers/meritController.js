import Scheme from '../models/Scheme.js';
import Application from '../models/Application.js';
import { calculateMeritScore } from '../services/meritService.js';

export const getMeritList = async (req, res, next) => {
  try {
    const scheme = await Scheme.findById(req.params.schemeId).lean();
    if (!scheme) return res.status(404).json({ success: false, message: 'Scholarship not found.' });

    const apps = await Application.find({
      schemeId: scheme._id,
      status: { $in: ['Submitted', 'Approved'] }
    })
      .populate('studentId', 'name email')
      .lean();

    const ranked = apps
      .map((a) => {
        const calc = calculateMeritScore(a.formData || {}, scheme);
        return {
          _id: a._id,
          applicationNo: a.applicationNo,
          studentName: a.studentId?.name || 'Student',
          studentEmail: a.studentId?.email || '',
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

    res.json({ success: true, scheme, ranked });
  } catch (error) {
    next(error);
  }
};
