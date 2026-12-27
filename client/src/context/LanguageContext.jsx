import React, { createContext, useContext, useState, useEffect } from 'react';
import enTranslations from '../i18n/en.json';
import hiTranslations from '../i18n/hi.json';
import knTranslations from '../i18n/kn.json';

const LanguageContext = createContext();

const translationsMap = {
  en: enTranslations,
  hi: hiTranslations,
  kn: knTranslations
};

export const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'hi', label: 'हिं', name: 'हिन्दी' },
  { code: 'kn', label: 'ಕ', name: 'ಕನ್ನಡ' }
];

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('scholarnest_lang');
    return translationsMap[saved] ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('scholarnest_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLanguage = (selectedLang) => {
    if (translationsMap[selectedLang]) {
      setLang(selectedLang);
    }
  };

  const t = (pathKey, fallback = '') => {
    const currentDict = translationsMap[lang] || enTranslations;
    const parts = pathKey.split('.');
    let cur = currentDict;

    for (const p of parts) {
      if (cur && cur[p] !== undefined) {
        cur = cur[p];
      } else {
        // Fallback to English before returning raw key
        let enCur = enTranslations;
        for (const ep of parts) {
          if (enCur && enCur[ep] !== undefined) enCur = enCur[ep];
          else return fallback || pathKey;
        }
        return enCur !== undefined ? enCur : (fallback || pathKey);
      }
    }

    return cur !== undefined ? cur : (fallback || pathKey);
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang: toggleLanguage, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
