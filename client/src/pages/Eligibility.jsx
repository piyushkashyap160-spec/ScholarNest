import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES, EDUCATION_LEVELS, GENDERS, STREAMS } from '../constants/indianStates';
import { ErrorState, LoadingState } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const Eligibility = () => {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    schemeCode: params.get('scheme') || '',
    category: 'General',
    gender: 'female',
    stream: 'STEM',
    customStream: '',
    educationLevel: 'bachelors',
    marksPercent: 80,
    familyIncome: 300000,
    age: 20,
    disability: false,
    disabilityPercent: 40
  });
  const [submitting, setSubmitting] = useState(false);
  const [ruleRes, setRuleRes] = useState(null);
  const [mlRes, setMlRes] = useState(null);

  useEffect(() => {
    axiosClient.get('/schemes?active=true')
      .then((res) => {
        const list = res.data.schemes || [];
        setSchemes(list);
        if (!form.schemeCode && list.length > 0) setForm((p) => ({ ...p, schemeCode: list[0].code }));
      })
      .catch(() => setError(t('schemesSection.loadError')))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        ...form,
        marksPercent: Number(form.marksPercent),
        familyIncome: Number(form.familyIncome),
        age: Number(form.age),
        disabilityPercent: form.disability ? Number(form.disabilityPercent) : 0
      };
      const [check, rec] = await Promise.all([
        axiosClient.post('/eligibility/check', payload),
        axiosClient.post('/eligibility/recommend', payload)
      ]);
      setRuleRes(check.data);
      setMlRes(rec.data);
    } catch {
      setError(t('quickCheck.error'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-16"><LoadingState /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="badge-teal mb-3"><Sparkles className="w-3.5 h-3.5" /> {t('eligibility.badge')}</span>
        <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white">{t('eligibility.title')}</h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">{t('eligibility.subtitle')}</p>
      </div>

      {error && <ErrorState message={error} onRetry={() => setError('')} />}

      <form onSubmit={handleSubmit} className="card-sn p-6 sm:p-8 space-y-5">
        <div>
          <label className="label-sn">{t('eligibility.selectScheme')}</label>
          <select className="input-sn" value={form.schemeCode} onChange={(e) => setForm({ ...form, schemeCode: e.target.value })}>
            {schemes.map((s) => (
              <option key={s._id} value={s.code}>{getSchemeLocalized(s, t).name} ({s.code})</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label-sn">{t('quickCheck.category')}</label>
            <select className="input-sn" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{optLabel('categories', c, t)}</option>)}
            </select>
          </div>
          <div>
            <label className="label-sn">{t('quickCheck.gender')}</label>
            <select className="input-sn" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              {GENDERS.map((g) => <option key={g.value} value={g.value}>{optLabel('genders', g.value, t)}</option>)}
            </select>
          </div>
          <div>
            <label className="label-sn">{t('eligibility.age')}</label>
            <input type="number" min="12" max="60" className="input-sn" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label-sn">{t('quickCheck.stream')}</label>
            <select className="input-sn" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value, customStream: e.target.value === 'Other' ? form.customStream : '' })}>
              {STREAMS.map((s) => <option key={s.value} value={s.value}>{optLabel('streams', s.value, t)}</option>)}
            </select>
          </div>
          {form.stream === 'Other' && (
            <div>
              <label className="label-sn">{t('quickCheck.specifyStream')} *</label>
              <input className="input-sn" required minLength={2} placeholder={t('quickCheck.specifyStreamPh')} value={form.customStream} onChange={(e) => setForm({ ...form, customStream: e.target.value })} />
            </div>
          )}
          <div>
            <label className="label-sn">{t('quickCheck.level')}</label>
            <select className="input-sn" value={form.educationLevel} onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}>
              {EDUCATION_LEVELS.map((l) => <option key={l.value} value={l.value}>{optLabel('levels', l.value, t)}</option>)}
            </select>
          </div>
          <div>
            <label className="label-sn">{t('quickCheck.marks')}</label>
            <input type="number" min="0" max="100" step="0.1" className="input-sn" value={form.marksPercent} onChange={(e) => setForm({ ...form, marksPercent: e.target.value })} required />
          </div>
          <div>
            <label className="label-sn">{t('quickCheck.income')}</label>
            <input type="number" min="0" step="10000" className="input-sn" value={form.familyIncome} onChange={(e) => setForm({ ...form, familyIncome: e.target.value })} required />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 px-4 py-3 border border-stone-200/70 dark:border-slate-700">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" className="rounded text-[#0F766E]" checked={form.disability} onChange={(e) => setForm({ ...form, disability: e.target.checked })} />
            {t('quickCheck.disability')}
          </label>
          {form.disability && (
            <input type="number" min="0" max="100" className="input-sn w-24 py-1.5" value={form.disabilityPercent} onChange={(e) => setForm({ ...form, disabilityPercent: e.target.value })} />
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          <CheckCircle2 className="w-4 h-4" />
          {submitting ? t('eligibility.evaluating') : t('eligibility.submit')}
        </button>
      </form>

      {/* ML RECOMMENDATION CARD */}
      {mlRes && (
        mlRes.recommended ? (
          <div className="card-sn p-6 border-2 border-[#0F766E]/40 bg-tealbrand-50/40 dark:bg-tealbrand-900/20">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="badge-teal mb-2"><Sparkles className="w-3.5 h-3.5" /> {t('eligibility.mlTitle')}</span>
                <h2 className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">
                  {getSchemeLocalized(mlRes.recommended, t).name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{t('eligibility.mlSubtitle')}</p>
              </div>
              <Link to={`/apply/${mlRes.recommended._id}`} className="btn-accent py-2.5 px-5">
                {t('eligibility.applyFor')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            {mlRes.ranked?.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                {mlRes.ranked.map((r) => {
                  const pct = Math.round(r.probability * 100);
                  return (
                    <div key={r.scheme._id} className="rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 p-4 space-y-2.5 shadow-sm hover:-translate-y-0.5 transition-transform">
                      <div className="flex justify-between items-start gap-2">
                        <p className="font-heading font-bold text-sm text-slate-900 dark:text-white leading-snug">{getSchemeLocalized(r.scheme, t).name}</p>
                        <span className="text-xs font-extrabold text-[#0F766E] shrink-0">{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-stone-100 dark:bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#14B8A6] transition-all duration-500" style={{ width: `${Math.max(8, pct)}%` }} />
                      </div>
                      <p className="text-[11px] text-slate-500">{t('eligibility.matchLabel')}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="card-sn p-6 border-2 border-coral-200 dark:border-coral-700/40 bg-coral-50/40 dark:bg-coral-700/10 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-[#E55A47] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading font-bold text-base text-slate-900 dark:text-white">{t('eligibility.noRecTitle')}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{t('eligibility.noRecBody')}</p>
            </div>
          </div>
        )
      )}

      {/* PLAIN RULE BREAKDOWN */}
      {ruleRes && (
        <div className={`card-sn overflow-hidden border-2 ${ruleRes.isEligible ? 'border-[#0F766E]/40' : 'border-coral-300'}`}>
          <div className={`p-5 flex items-center justify-between gap-3 ${ruleRes.isEligible ? 'bg-tealbrand-50/70 dark:bg-tealbrand-900/25' : 'bg-coral-50/70 dark:bg-coral-700/15'}`}>
            <div className="flex items-center gap-3">
              {ruleRes.isEligible ? <CheckCircle2 className="w-6 h-6 text-[#0F766E]" /> : <XCircle className="w-6 h-6 text-[#E55A47]" />}
              <h3 className="font-heading font-extrabold text-lg text-slate-900 dark:text-white">
                {ruleRes.isEligible ? t('eligibility.eligible') : t('eligibility.notEligible')} — {getSchemeLocalized(ruleRes.scheme, t).name}
              </h3>
            </div>
            <span className="badge-teal">{ruleRes.scheme.code}</span>
          </div>

          <div className="p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase text-slate-500">{t('eligibility.breakdown')}</h4>
            {ruleRes.criteriaResults.map((r, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/60">
                <div className="flex items-start gap-2">
                  {r.passed ? <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-[#E55A47] shrink-0 mt-0.5" />}
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{String(r.message || '').replace(/Rs\.\s*/g, '₹')}</p>
                    <p className="text-xs text-slate-500">
                      {t('eligibility.yourValue')}: <strong>{
                        r.field === 'educationLevel' ? optLabel('levels', r.actual, t)
                        : r.field === 'familyIncome' ? `₹${Number(r.actual || 0).toLocaleString('en-IN')}`
                        : r.field === 'marksPercent' ? `${r.actual}%`
                        : r.field === 'gender' ? optLabel('genders', r.actual, t)
                        : r.field === 'stream' ? optLabel('streams', r.actual, t)
                        : r.field === 'category' ? optLabel('categories', r.actual, t)
                        : String(r.actual)
                      }</strong> · {t('eligibility.required')}: <strong>{
                        Array.isArray(r.expected)
                          ? r.expected.map((v) => r.field === 'educationLevel' ? optLabel('levels', v, t) : String(v)).join(', ')
                          : r.field === 'familyIncome' ? `₹${Number(r.expected || 0).toLocaleString('en-IN')}`
                          : r.field === 'marksPercent' ? `${r.expected}%`
                          : r.field === 'gender' ? optLabel('genders', r.expected, t)
                          : r.field === 'stream' ? optLabel('streams', r.expected, t)
                          : String(r.expected)
                      }</strong>
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${r.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-coral-100 text-coral-700'}`}>
                  {r.passed ? t('eligibility.passed') : t('eligibility.notMet')}
                </span>
              </div>
            ))}

            {ruleRes.isEligible ? (
              <Link to={`/apply/${ruleRes.scheme._id}`} className="btn-primary mt-2">{t('eligibility.applyFor')} <ArrowRight className="w-4 h-4" /></Link>
            ) : ruleRes.alternativeSchemes?.length > 0 && (
              <div className="pt-3 border-t border-stone-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-[#0F766E] mb-2">{t('eligibility.alternatives')}</p>
                <div className="flex flex-wrap gap-2">
                  {ruleRes.alternativeSchemes.map((a) => (
                    <Link key={a._id} to={`/scholarships/${a._id}`} className="badge-teal py-1.5 px-3">{getSchemeLocalized(a, t).name}</Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Eligibility;
