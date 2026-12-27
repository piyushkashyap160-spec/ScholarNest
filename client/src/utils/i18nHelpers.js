/**
 * Localization helpers so DB schemes, dropdown labels, and types follow active language (EN / HI / KN).
 */
export const getSchemeLocalized = (scheme, t) => {
  if (!scheme) return { name: '', description: '', category: '', schemeType: '' };
  const code = scheme.code;
  return {
    name: t(`schemesData.${code}.name`, scheme.name),
    description: t(`schemesData.${code}.description`, scheme.description),
    category: t(`schemesData.${code}.category`, scheme.category),
    schemeType: t(`options.schemeTypes.${scheme.schemeType}`, scheme.schemeType)
  };
};

export const optLabel = (group, value, t) => t(`options.${group}.${value}`, value);
