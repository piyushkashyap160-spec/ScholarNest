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
    const context = {
      category: profile.category || 'General',
      gender: String(profile.gender || 'female').toLowerCase(),
      stream: profile.stream || profile.education?.stream || 'STEM',
      educationLevel: String(profile.educationLevel || profile.education?.level || 'bachelors').toLowerCase(),
      marksPercent: Number(profile.marksPercent ?? profile.education?.marksPercent ?? 0),
      familyIncome: Number(profile.familyIncome ?? 0),
      age: Number(profile.age ?? 20),
      disability: Boolean(profile.disability),
      disabilityPercent: Boolean(profile.disability) ? Number(profile.disabilityPercent || 40) : 0
    };

    const ml = await recommendWithML(context);
    const schemes = await Scheme.find({ isActive: true });
    const byCode = Object.fromEntries(schemes.map((s) => [s.code, s]));

    // Always verify every recommendation against actual deterministic eligibility rules
    const eligibleCodes = new Set(
      schemes.filter((s) => evaluateSchemeRules(s, context).passed).map((s) => s.code)
    );

    let ranked = (ml.top_recommendations || [])
      .map((item) => ({
        scheme: byCode[item.code] || null,
        probability: item.probability
      }))
      .filter((r) => r.scheme && eligibleCodes.has(r.scheme.code));

    // If ML suggested only ineligible schemes, surface actual eligible schemes cleanly instead
    if (ranked.length === 0 && eligibleCodes.size > 0) {
      ranked = schemes
        .filter((s) => eligibleCodes.has(s.code))
        .slice(0, 3)
        .map((s) => ({ scheme: s, probability: 0.75 }));
    }

    const primary =
      ml.recommended_code && eligibleCodes.has(ml.recommended_code)
        ? byCode[ml.recommended_code]
        : ranked[0]?.scheme || null;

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
