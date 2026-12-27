import React from 'react';
import { Link } from 'react-router-dom';
import {
  Accessibility,
  ArrowRight,
  Atom,
  Calendar,
  FileCheck2,
  FlaskConical,
  HeartHandshake,
  Sparkles,
  Trophy,
  Users
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getSchemeLocalized } from '../utils/i18nHelpers';

const SCHEME_THEME = {
  MERIT01: { iconBg: 'bg-tealbrand-50 text-[#0F766E] dark:bg-tealbrand-900/40 dark:text-tealbrand-300', icon: Trophy },
  NEED01: { iconBg: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300', icon: HeartHandshake },
  WSTEM01: { iconBg: 'bg-coral-50 text-[#B23E2E] dark:bg-coral-700/25 dark:text-coral-300', icon: Atom },
  AFFIRM01: { iconBg: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300', icon: Users },
  PWD01: { iconBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300', icon: Accessibility },
  RSCH01: { iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', icon: FlaskConical }
};

const SchemeCard = ({ scheme }) => {
  const { t, lang } = useLanguage();
  const loc = getSchemeLocalized(scheme, t);
  const theme = SCHEME_THEME[scheme.code] || SCHEME_THEME.MERIT01;
  const Icon = theme.icon;
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN';
  const deadline = scheme.closeDate
    ? new Date(scheme.closeDate).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';

  return (
    <article className="card-sn p-6 flex flex-col h-full hover:-translate-y-1 hover:shadow-lift hover:border-[#0F766E]/45 group">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className={`w-11 h-11 rounded-xl ${theme.iconBg} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="text-right">
          <span className="inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {scheme.code}
          </span>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">{loc.schemeType}</p>
        </div>
      </div>

      <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white group-hover:text-[#0F766E] dark:group-hover:text-tealbrand-300 transition-colors leading-snug">
        {loc.name}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed min-h-[3.9rem]">
        {loc.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mt-4 mb-5">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FAF7F2] dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-stone-200/70 dark:border-slate-700">
          <Sparkles className="w-3 h-3 text-[#0F766E]" />
          {loc.category}
        </span>
        {scheme.requiresCategoryCert && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-coral-50 dark:bg-coral-700/20 text-[#B23E2E] dark:text-coral-300 border border-coral-200/70 dark:border-coral-700/40">
            <FileCheck2 className="w-3 h-3" /> {t('schemesSection.catCert')}
          </span>
        )}
        {scheme.requiresDisabilityCert && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800">
            <FileCheck2 className="w-3 h-3" /> {t('schemesSection.pwdCert')}
          </span>
        )}
      </div>

      <div className="mt-auto pt-4 border-t border-stone-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#0F766E]" /> {scheme.totalSeats} {t('schemesSection.seats')}</span>
          <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#C94A38]" /> {deadline}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="font-heading font-extrabold text-lg text-[#0F766E] dark:text-tealbrand-400 whitespace-nowrap">
            ₹{Number(scheme.stipendAmountPerYear || 0).toLocaleString('en-IN')}
            <span className="text-[11px] font-sans font-medium text-slate-500 ml-1">{t('schemesSection.perYear')}</span>
          </p>
          <Link to={`/scholarships/${scheme._id}`} className="btn-primary py-2 px-3.5 text-xs shrink-0">
            {t('schemesSection.viewDetails')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default SchemeCard;
