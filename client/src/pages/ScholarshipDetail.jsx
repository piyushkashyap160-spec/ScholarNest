import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, FileText, Info, Users, Wallet } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import { ErrorState, LoadingState } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const ScholarshipDetail = () => {
  const { id } = useParams();
  const { t, lang } = useLanguage();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get(`/schemes/${id}`);
      setScheme(res.data.scheme);
    } catch {
      setError(t('detail.notFound'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-16"><LoadingState /></div>;
  if (error || !scheme) return <div className="max-w-3xl mx-auto px-4 py-16"><ErrorState message={error} onRetry={load} /></div>;

  const loc = getSchemeLocalized(scheme, t);
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#0F766E]">
        <ArrowLeft className="w-4 h-4" /> {t('detail.back')}
      </Link>

      <div className="card-sn p-7 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="badge-teal">{scheme.code}</span>
          <span className="badge-coral">{loc.schemeType}</span>
          <span className="text-xs font-medium text-slate-500">{loc.category}</span>
        </div>

        <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white">{loc.name}</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-3 leading-relaxed max-w-3xl">{loc.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-7 pt-6 border-t border-stone-100 dark:border-slate-800">
          <div>
            <p className="text-xs text-slate-500 flex items-center gap-1"><Wallet className="w-3.5 h-3.5" /> {t('detail.annualGrant')}</p>
            <p className="font-heading font-extrabold text-xl text-[#0F766E] mt-1">₹{Number(scheme.stipendAmountPerYear || 0).toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {t('detail.totalSeats')}</p>
            <p className="font-heading font-extrabold text-xl text-slate-900 dark:text-white mt-1">{scheme.totalSeats}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {t('detail.deadline')}</p>
            <p className="font-heading font-bold text-base text-slate-900 dark:text-white mt-1.5">
              {new Date(scheme.closeDate).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">{t('detail.certificate')}</p>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1.5">
              {scheme.requiresCategoryCert ? t('schemesSection.catCert') : scheme.requiresDisabilityCert ? t('schemesSection.pwdCert') : t('schemesSection.noCatCert')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-7">
          <Link to={`/apply/${scheme._id}`} className="btn-primary py-3 px-6">{t('detail.applyNow')} <ArrowRight className="w-4 h-4" /></Link>
          <Link to={`/eligibility?scheme=${scheme.code}`} className="btn-outline py-3 px-6">{t('detail.checkFirst')}</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-sn p-6">
          <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white mb-4">{t('detail.criteriaTitle')}</h2>
          <ul className="space-y-3">
            {(scheme.eligibilityRules || []).map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <span>{String(r.message || '').replace(/Rs\.\s*/g, '₹')}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 p-3 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>{t('detail.eligibleCats')}: <strong>{(scheme.eligibleCategories || []).map((c) => optLabel('categories', c, t)).join(', ')}</strong></span>
          </div>
        </div>

        <div className="card-sn p-6">
          <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white mb-4">{t('detail.docsTitle')}</h2>
          <div className="space-y-3">
            {(scheme.requiredDocuments || []).map((doc) => (
              <div key={doc.key} className="p-3.5 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/60 border border-stone-200/70 dark:border-slate-700 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{t(`options.docs.${doc.key}`, doc.label)}</p>
                    <p className="text-[11px] text-slate-500">{(doc.acceptedTypes || ['pdf']).join(', ').toUpperCase()}</p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${doc.required ? 'bg-coral-50 text-coral-700 dark:bg-coral-700/20 dark:text-coral-300' : 'bg-stone-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                  {doc.required ? t('detail.required') : t('detail.optional')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScholarshipDetail;
