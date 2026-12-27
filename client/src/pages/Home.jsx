import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, FileSearch, Filter, Search, Send, Sparkles, ShieldCheck } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES, EDUCATION_LEVELS, GENDERS, STREAMS } from '../constants/indianStates';
import SchemeCard from '../components/SchemeCard';
import { EmptyState, ErrorState, SkeletonCard } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const Home = () => {
  const { t } = useLanguage();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');

  const [form, setForm] = useState({
    category: 'General',
    gender: 'female',
    stream: 'STEM',
    educationLevel: 'bachelors',
    marksPercent: 78,
    familyIncome: 300000,
    disability: false,
    disabilityPercent: 40
  });
  const [checking, setChecking] = useState(false);
  const [matches, setMatches] = useState(null);
  const [checkError, setCheckError] = useState('');

  const loadSchemes = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/schemes?active=true');
      setSchemes(res.data.schemes || []);
    } catch {
      setError(t('schemesSection.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchemes();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return schemes.filter((s) => {
      const loc = getSchemeLocalized(s, t);
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        loc.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q);
      const matchType = typeFilter === 'all' || s.schemeType === typeFilter;
      const matchLevel = levelFilter === 'all' || s.level === 'all' || s.level === levelFilter;
      return matchQ && matchType && matchLevel;
    });
  }, [schemes, search, typeFilter, levelFilter, t]);

  const handleQuickCheck = async (e) => {
    e.preventDefault();
    setChecking(true);
    setCheckError('');
    try {
      const results = await Promise.all(
        schemes.map((s) =>
          axiosClient.post('/eligibility/check', {
            ...form,
            schemeId: s._id,
            age: 21,
            marksPercent: Number(form.marksPercent),
            familyIncome: Number(form.familyIncome),
            disabilityPercent: form.disability ? Number(form.disabilityPercent) : 0
          }).then((r) => r.data)
        )
      );
      setMatches(results.filter((r) => r.isEligible));
    } catch {
      setCheckError(t('quickCheck.error'));
    } finally {
      setChecking(false);
    }
  };

  const types = ['all', 'Merit Scholarship', 'Need-Based Grant', 'Inclusion Scholarship', 'Research Fellowship'];
  const steps = [
    { icon: ClipboardCheck, title: t('howItWorks.s1Title'), body: t('howItWorks.s1Body'), num: '01' },
    { icon: Send, title: t('howItWorks.s2Title'), body: t('howItWorks.s2Body'), num: '02' },
    { icon: FileSearch, title: t('howItWorks.s3Title'), body: t('howItWorks.s3Body'), num: '03' },
    { icon: ShieldCheck, title: t('howItWorks.s4Title'), body: t('howItWorks.s4Body'), num: '04' }
  ];

  return (
    <div>
      {/* HERO + QUICK ELIGIBILITY CHECK */}
      <section className="relative overflow-hidden bg-dots border-b border-stone-200/70 dark:border-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-tealbrand-200/40 dark:bg-tealbrand-900/25 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-coral-200/35 dark:bg-coral-700/15 blur-3xl animate-float-delayed" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-tealbrand-900/40 border border-tealbrand-200 dark:border-tealbrand-800 text-[#0F766E] dark:text-tealbrand-300 text-xs font-bold shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#C94A38]" /> {t('hero.eyebrow')}
            </span>
            <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] tracking-tight text-slate-900 dark:text-white">
              {t('hero.title')}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#scholarships" className="btn-primary py-3 px-6">{t('hero.ctaPrimary')} <ArrowRight className="w-4 h-4" /></a>
              <Link to="/eligibility" className="btn-outline py-3 px-6">{t('hero.ctaSecondary')}</Link>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-md">
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 p-3.5 shadow-sm">
                <p className="font-heading font-extrabold text-2xl text-[#0F766E]">6</p>
                <p className="text-[11px] font-medium text-slate-500">{t('hero.statSchemes')}</p>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 p-3.5 shadow-sm">
                <p className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">6</p>
                <p className="text-[11px] font-medium text-slate-500">{t('hero.statCategories')}</p>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 p-3.5 shadow-sm">
                <p className="font-heading font-extrabold text-2xl text-[#C94A38]">3</p>
                <p className="text-[11px] font-medium text-slate-500">{t('hero.statLanguages')}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="card-glass">
              <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between gap-2 mb-5">
                <div>
                  <h2 className="font-heading font-extrabold text-xl text-slate-900 dark:text-white">{t('quickCheck.title')}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t('quickCheck.subtitle')}</p>
                </div>
                <span className="badge-coral shrink-0">{t('quickCheck.badge')}</span>
              </div>

              <form onSubmit={handleQuickCheck} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    <label className="label-sn">{t('quickCheck.stream')}</label>
                    <select className="input-sn" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value })}>
                      {STREAMS.map((s) => <option key={s.value} value={s.value}>{optLabel('streams', s.value, t)}</option>)}
                    </select>
                  </div>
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

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 px-3.5 py-2.5 border border-stone-200/70 dark:border-slate-700">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input type="checkbox" className="rounded text-[#0F766E]" checked={form.disability} onChange={(e) => setForm({ ...form, disability: e.target.checked })} />
                    {t('quickCheck.disability')}
                  </label>
                  {form.disability && (
                    <input type="number" min="0" max="100" className="input-sn py-1 px-2 w-20 text-xs" value={form.disabilityPercent} onChange={(e) => setForm({ ...form, disabilityPercent: e.target.value })} aria-label={t('quickCheck.disabilityPct')} />
                  )}
                </div>

                <button type="submit" disabled={checking || loading} className="btn-accent w-full py-3">
                  {checking ? t('quickCheck.checking') : t('quickCheck.submit')} <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {checkError && <p className="mt-3 text-xs text-coral-700 dark:text-coral-300">{checkError}</p>}

              {matches !== null && (
                <div className="mt-4 pt-4 border-t border-stone-200 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-bold uppercase text-[#0F766E]">{t('quickCheck.matchesFound')} ({matches.length})</p>
                    <Link to="/eligibility" className="text-xs font-semibold text-slate-500 hover:text-[#0F766E]">{t('quickCheck.fullChecker')}</Link>
                  </div>
                  {matches.length === 0 ? (
                    <p className="text-xs text-slate-500">{t('quickCheck.noMatches')}</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {matches.map((m) => (
                        <Link key={m.scheme._id} to={`/scholarships/${m.scheme._id}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-tealbrand-50 dark:bg-tealbrand-900/30 border border-tealbrand-200 dark:border-tealbrand-800 text-xs font-semibold text-[#0F766E] dark:text-tealbrand-300">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {getSchemeLocalized(m.scheme, t).name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FILTERABLE SCHOLARSHIPS */}
      <section id="scholarships" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('schemesSection.title')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t('schemesSection.subtitle')}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input className="input-sn pl-10" placeholder={t('schemesSection.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="input-sn sm:w-48" value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
              <option value="all">{t('schemesSection.allLevels')}</option>
              <option value="bachelors">{optLabel('levels', 'bachelors', t)}</option>
              <option value="masters">{optLabel('levels', 'masters', t)}</option>
              <option value="phd">{optLabel('levels', 'phd', t)}</option>
              <option value="postdoc">{optLabel('levels', 'postdoc', t)}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-7">
          <Filter className="w-4 h-4 text-slate-400 mr-1" />
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                typeFilter === type ? 'bg-[#0F766E] text-white' : 'bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {optLabel('schemeTypes', type, t)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadSchemes} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={t('schemesSection.emptyTitle')}
            description={t('schemesSection.emptyBody')}
            action={<button className="btn-outline" onClick={() => { setSearch(''); setTypeFilter('all'); setLevelFilter('all'); }}>{t('schemesSection.clearFilters')}</button>}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((s) => <SchemeCard key={s._id} scheme={s} />)}
          </div>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white dark:bg-slate-900 border-y border-stone-200/80 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('howItWorks.title')}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t('howItWorks.subtitle')}</p>
          </div>
          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 border-t-2 border-dashed border-tealbrand-300/70 dark:border-tealbrand-800" />
            {steps.map(({ icon: Icon, title, body, num }, idx) => (
              <div key={num} className="relative rounded-2xl bg-[#FAF7F2] dark:bg-slate-800/60 border border-stone-200/80 dark:border-slate-700 p-6 hover:-translate-y-1 hover:shadow-soft transition-all">
                <span className="font-heading font-extrabold text-3xl text-[#0F766E]/15 dark:text-tealbrand-400/20 absolute top-4 right-5">{num}</span>
                <div className={`relative z-10 w-12 h-12 rounded-2xl ${idx % 2 === 0 ? 'bg-[#0F766E]' : 'bg-[#C94A38]'} text-white flex items-center justify-center mb-4 shadow-sm`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#134E4A] via-[#0F766E] to-[#0D9488] text-white px-8 py-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lift">
          <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" />
          <div className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-[#F97360]/35 blur-3xl" />
          <div className="relative">
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl">{t('cta.title')}</h2>
            <p className="text-tealbrand-100 text-sm mt-1.5">{t('cta.subtitle')}</p>
          </div>
          <div className="relative flex gap-3 shrink-0">
            <Link to="/register" className="btn-accent py-3 px-6">{t('cta.register')}</Link>
            <Link to="/login" className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-sm border border-white/35 hover:bg-white/15 backdrop-blur-sm transition-colors">{t('cta.demo')}</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
