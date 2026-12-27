/**
 * Pure rule-based eligibility evaluator for ScholarNest.
 * Zero hardcoded scheme logic and zero 'ST' defaults.
 */

const resolveValue = (ctx, field) => {
  if (!ctx || !field) return undefined;
  if (ctx[field] !== undefined) return ctx[field];
  if (field === 'marksPercent') return ctx.education?.marksPercent;
  if (field === 'educationLevel') return ctx.educationLevel || ctx.education?.level;
  if (field === 'stream') return ctx.stream || ctx.education?.stream;
  return undefined;
};

export const applyOperator = (operator, actual, expected) => {
  if (actual === undefined || actual === null || actual === '') return false;

  switch (operator) {
    case 'equals':
      if (typeof actual === 'boolean' || typeof expected === 'boolean') {
        return String(actual).toLowerCase() === String(expected).toLowerCase();
      }
      return String(actual).trim().toLowerCase() === String(expected).trim().toLowerCase();
    case 'notEquals':
      return String(actual).trim().toLowerCase() !== String(expected).trim().toLowerCase();
    case 'gt':
      return Number(actual) > Number(expected);
    case 'gte':
      return Number(actual) >= Number(expected);
    case 'lt':
      return Number(actual) < Number(expected);
    case 'lte':
      return Number(actual) <= Number(expected);
    case 'in': {
      const list = Array.isArray(expected) ? expected : String(expected).split(',').map((s) => s.trim());
      return list.some((item) => String(item).trim().toLowerCase() === String(actual).trim().toLowerCase());
    }
    case 'notIn': {
      const list = Array.isArray(expected) ? expected : String(expected).split(',').map((s) => s.trim());
      return !list.some((item) => String(item).trim().toLowerCase() === String(actual).trim().toLowerCase());
    }
    default:
      return false;
  }
};

export const evaluateSchemeRules = (scheme, context) => {
  const rules = scheme?.eligibilityRules || [];
  if (rules.length === 0) {
    return { passed: true, results: [] };
  }

  let passed = true;
  const results = rules.map((rule) => {
    const actual = resolveValue(context, rule.field);
    const ok = applyOperator(rule.operator, actual, rule.value);
    if (!ok) passed = false;
    return {
      field: rule.field,
      operator: rule.operator,
      expected: rule.value,
      actual: actual !== undefined && actual !== null && actual !== '' ? actual : 'Not provided',
      passed: ok,
      message: rule.message
    };
  });

  return { passed, results };
};
