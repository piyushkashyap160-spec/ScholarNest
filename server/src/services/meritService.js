/**
 * Plain rule-based merit score calculator (0 - 100).
 * No ML model used for merit scoring.
 */
export const calculateMeritScore = (formData = {}, scheme = {}) => {
  const w = scheme.meritWeights || { marks: 50, incomeNeed: 30, diversity: 10, disability: 10 };
  const totalW = (Number(w.marks) || 0) + (Number(w.incomeNeed) || 0) + (Number(w.diversity) || 0) + (Number(w.disability) || 0) || 100;

  const marksPct = Math.max(0, Math.min(100, Number(formData.marksPercent) || 0));
  const income = Math.max(0, Number(formData.familyIncome) || 0);
  const isFemale = String(formData.gender || '').toLowerCase() === 'female';
  const isPwd = Boolean(formData.disability) && Number(formData.disabilityPercent || 0) >= 40;

  // Normalized component scores (0..1)
  const marksNorm = marksPct / 100;
  const incomeNorm = income <= 150000 ? 1.0 : income <= 300000 ? 0.8 : income <= 500000 ? 0.55 : income <= 800000 ? 0.3 : 0.1;
  const diversityNorm = isFemale ? 1.0 : 0.4;
  const disabilityNorm = isPwd ? 1.0 : 0.0;

  const marksPts = (marksNorm * (Number(w.marks) || 0) * 100) / totalW;
  const incomePts = (incomeNorm * (Number(w.incomeNeed) || 0) * 100) / totalW;
  const diversityPts = (diversityNorm * (Number(w.diversity) || 0) * 100) / totalW;
  const disabilityPts = (disabilityNorm * (Number(w.disability) || 0) * 100) / totalW;

  const score = Math.round((marksPts + incomePts + diversityPts + disabilityPts) * 100) / 100;

  return {
    meritScore: Math.min(100, Math.max(0, score)),
    meritBreakdown: {
      marks: Math.round(marksPts * 100) / 100,
      incomeNeed: Math.round(incomePts * 100) / 100,
      diversity: Math.round(diversityPts * 100) / 100,
      disability: Math.round(disabilityPts * 100) / 100
    }
  };
};
