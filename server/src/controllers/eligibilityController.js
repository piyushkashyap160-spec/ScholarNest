import Scheme from '../models/Scheme.js';
import { evaluateSchemeRules } from '../services/rulesEngine.js';
import { recommendWithML } from '../services/mlService.js';

export const checkEligibility = async (req, res, next) => {
  try {
    const {
      schemeId,
      schemeCode,
      category,
      gender,
      stream,
      educationLevel,
      marksPercent,
      familyIncome,
      age,
      disability,
      disabilityPercent
    } = req.body;

    let scheme = null;
    if (schemeId) scheme = await Scheme.findById(schemeId);
    else if (schemeCode) scheme = await Scheme.findOne({ code: schemeCode.toUpperCase(), isActive: true });
    else scheme = await Scheme.findOne({ isActive: true });

    if (!scheme) return res.status(404).json({ success: false, message: 'Scholarship not found.' });

    const context = {
      category,
      gender,
      stream,
      educationLevel,
      marksPercent: marksPercent !== '' && marksPercent !== undefined ? Number(marksPercent) : undefined,
      familyIncome: familyIncome !== '' && familyIncome !== undefined ? Number(familyIncome) : undefined,
      age: age !== '' && age !== undefined ? Number(age) : undefined,
      disability: Boolean(disability),
      disabilityPercent: disability ? Number(disabilityPercent || 40) : 0
    };

    const evalResult = evaluateSchemeRules(scheme, context);

    let alternativeSchemes = [];
    if (!evalResult.passed) {
      const others = await Scheme.find({ _id: { $ne: scheme._id }, isActive: true });
      for (const other of others) {
        if (evaluateSchemeRules(other, context).passed) {
          alternativeSchemes.push({ _id: other._id, code: other.code, name: other.name });
        }
      }
    }

    res.json({
      success: true,
      scheme: { _id: scheme._id, code: scheme.code, name: scheme.name },
      isEligible: evalResult.passed,
      criteriaResults: evalResult.results,
      alternativeSchemes
    });
  } catch (error) {
    next(error);
  }
};

export const recommendScholarships = async (req, res, next) => {
  try {
    const profile = req.body && Object.keys(req.body).length > 0 ? req.body : req.user?.profile || {};
    const ml = await recommendWithML(profile);
    const schemes = await Scheme.find({ isActive: true });
    const byCode = Object.fromEntries(schemes.map((s) => [s.code, s]));

    const ranked = (ml.top_recommendations || [])
      .map((item) => ({
        scheme: byCode[item.code] || null,
        probability: item.probability
      }))
      .filter((r) => r.scheme);

    const primary = byCode[ml.recommended_code] || ranked[0]?.scheme || schemes[0] || null;

    res.json({
      success: true,
      source: ml.source,
      recommended: primary,
      ranked
    });
  } catch (error) {
    next(error);
  }
};
