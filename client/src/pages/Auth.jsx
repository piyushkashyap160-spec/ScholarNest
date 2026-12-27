import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileSearch,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ALL_INDIAN_STATES_AND_UTS, CATEGORIES, EDUCATION_LEVELS, GENDERS, STREAMS } from '../constants/indianStates';
import { optLabel } from '../utils/i18nHelpers';

const DEMOS = [
  { key: 'Admin', initials: 'AD', color: 'bg-[#0F766E]', email: 'admin@example.com', pass: 'Admin@123' },
  { key: 'Ananya', initials: 'AS', color: 'bg-[#C94A38]', email: 'ananya.sharma@example.com', pass: 'Student@123' },
  { key: 'Priya', initials: 'PN', color: 'bg-sky-700', email: 'priya.nair@example.com', pass: 'Student@123' },
  { key: 'Arjun', initials: 'AK', color: 'bg-indigo-700', email: 'arjun.kulkarni@example.com', pass: 'Student@123' },
  { key: 'Rohan', initials: 'RV', color: 'bg-amber-700', email: 'rohan.verma@example.com', pass: 'Student@123' }
];

const Auth = () => {
  const { pathname } = useLocation();
  const tab = pathname === '/register' ? 'register' : 'login';
  const { login, register } = useAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    name: '', email: '', password: '', preferredLanguage: lang || 'en',
    category: 'General', gender: 'female', state: 'Karnataka', age: 20,
    educationLevel: 'bachelors', stream: 'STEM', marksPercent: 75, familyIncome: 300000,
    disability: false, disabilityPercent: 40
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setError('');
  }, [pathname]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(loginForm.email, loginForm.password);
      navigate(res.user.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      setError(err.response?.data?.message || t('auth.loginError'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        name: regForm.name,
        email: regForm.email,
        password: regForm.password,
        preferredLanguage: regForm.preferredLanguage,
        profile: {
          gender: regForm.gender,
          category: regForm.category,
          state: regForm.state,
          age: Number(regForm.age),
          disability: regForm.disability,
          disabilityPercent: regForm.disability ? Number(regForm.disabilityPercent) : 0,
          familyIncome: Number(regForm.familyIncome),
          education: {
            level: regForm.educationLevel,
            stream: regForm.stream,
            marksPercent: Number(regForm.marksPercent)
          }
        }
      });
      navigate('/student');
    } catch (err) {
      setError(err.response?.data?.message || t('auth.registerError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-dots py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-lift border border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        {/* LEFT: Compact Deep-Teal Panel (shows BELOW form on mobile) */}
        <div className="order-2 lg:order-1 lg:col-span-5 relative overflow-hidden bg-gradient-to-br from-[#0B3B38] via-[#0F766E] to-[#115E59] text-white p-7 sm:p-8 flex flex-col justify-between gap-6">
          <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" />

          <div className="relative space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
              {t('hero.eyebrow')}
            </div>

            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl leading-snug text-white">
              {t('hero.title')}
            </h2>

            <p className="text-sm text-teal-50/95 leading-relaxed">
              {t('hero.subtitle')}
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-white">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-[#99F6E4]" />
                </div>
                <span className="font-medium">{t('howItWorks.s1Title')}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-white">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <FileSearch className="w-4 h-4 text-[#99F6E4]" />
                </div>
                <span className="font-medium">{t('howItWorks.s3Title')}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-white">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#99F6E4]" />
                </div>
                <span className="font-medium">{t('howItWorks.s4Title')}</span>
              </div>
            </div>
          </div>

          <div className="relative grid grid-cols-3 gap-2.5 pt-5 border-t border-white/20">
            <div className="rounded-xl bg-black/20 p-3 text-center">
              <p className="font-heading font-extrabold text-xl text-white">6</p>
              <p className="text-[11px] text-teal-100 mt-0.5">{t('hero.statSchemes')}</p>
            </div>
            <div className="rounded-xl bg-black/20 p-3 text-center">
              <p className="font-heading font-extrabold text-xl text-white">6</p>
              <p className="text-[11px] text-teal-100 mt-0.5">{t('hero.statCategories')}</p>
            </div>
            <div className="rounded-xl bg-black/20 p-3 text-center">
              <p className="font-heading font-extrabold text-xl text-white">3</p>
              <p className="text-[11px] text-teal-100 mt-0.5">{t('hero.statLanguages')}</p>
            </div>
          </div>
        </div>

        {/* RIGHT: Form + Compact Demo Logins Grid (shows FIRST on mobile!) */}
        <div className="order-1 lg:order-2 lg:col-span-7 p-7 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F766E] flex items-center justify-center shadow-sm shrink-0">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="font-heading font-extrabold text-xl text-slate-900 dark:text-white leading-tight">
                    {tab === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tab === 'login' ? t('auth.loginSub') : t('auth.registerSub')}
                  </p>
                </div>
              </div>

              <div className="flex rounded-xl bg-[#FAF7F2] dark:bg-slate-800 p-1 border border-stone-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    tab === 'login' ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t('auth.loginTab')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    tab === 'register' ? 'bg-[#0F766E] text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t('auth.registerTab')}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-coral-50 dark:bg-coral-700/20 border border-coral-200 dark:border-coral-700/50 text-[#B23E2E] dark:text-coral-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="label-sn">{t('auth.email')}</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      className="input-sn pl-10"
                      required
                      placeholder={t('auth.emailPh')}
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="label-sn">{t('auth.password')}</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      className="input-sn pl-10"
                      required
                      placeholder={t('auth.passwordPh')}
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  <LogIn className="w-4 h-4" /> {loading ? t('auth.submitting') : t('auth.loginBtn')}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><label className="label-sn">{t('auth.name')}</label><input className="input-sn" required placeholder={t('auth.namePh')} value={regForm.name} onChange={(e) => setRegForm({ ...regForm, name: e.target.value })} /></div>
                  <div><label className="label-sn">{t('auth.email')}</label><input type="email" className="input-sn" required placeholder={t('auth.emailPh')} value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} /></div>
                  <div><label className="label-sn">{t('auth.password')}</label><input type="password" minLength={6} className="input-sn" required placeholder={t('auth.passwordPh')} value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} /></div>
                  <div>
                    <label className="label-sn">{t('auth.language')}</label>
                    <select className="input-sn" value={regForm.preferredLanguage} onChange={(e) => setRegForm({ ...regForm, preferredLanguage: e.target.value })}>
                      <option value="en">English</option><option value="hi">हिन्दी</option><option value="kn">ಕನ್ನಡ</option>
                    </select>
                  </div>
                  <div><label className="label-sn">{t('quickCheck.category')}</label><select className="input-sn" value={regForm.category} onChange={(e) => setRegForm({ ...regForm, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{optLabel('categories', c, t)}</option>)}</select></div>
                  <div><label className="label-sn">{t('quickCheck.gender')}</label><select className="input-sn" value={regForm.gender} onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}>{GENDERS.map((g) => <option key={g.value} value={g.value}>{optLabel('genders', g.value, t)}</option>)}</select></div>
                  <div><label className="label-sn">{t('quickCheck.stream')}</label><select className="input-sn" value={regForm.stream} onChange={(e) => setRegForm({ ...regForm, stream: e.target.value })}>{STREAMS.map((s) => <option key={s.value} value={s.value}>{optLabel('streams', s.value, t)}</option>)}</select></div>
                  <div><label className="label-sn">{t('quickCheck.level')}</label><select className="input-sn" value={regForm.educationLevel} onChange={(e) => setRegForm({ ...regForm, educationLevel: e.target.value })}>{EDUCATION_LEVELS.map((l) => <option key={l.value} value={l.value}>{optLabel('levels', l.value, t)}</option>)}</select></div>
                  <div><label className="label-sn">{t('quickCheck.marks')}</label><input type="number" min="0" max="100" step="0.1" className="input-sn" value={regForm.marksPercent} onChange={(e) => setRegForm({ ...regForm, marksPercent: e.target.value })} /></div>
                  <div><label className="label-sn">{t('quickCheck.income')}</label><input type="number" min="0" step="1000" className="input-sn" value={regForm.familyIncome} onChange={(e) => setRegForm({ ...regForm, familyIncome: e.target.value })} /></div>
                  <div className="sm:col-span-2"><label className="label-sn">{t('auth.state')}</label><select className="input-sn" value={regForm.state} onChange={(e) => setRegForm({ ...regForm, state: e.target.value })}>{ALL_INDIAN_STATES_AND_UTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 px-3.5 py-2.5 border border-stone-200/70 dark:border-slate-700">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input type="checkbox" className="rounded text-[#0F766E]" checked={regForm.disability} onChange={(e) => setRegForm({ ...regForm, disability: e.target.checked })} />
                    {t('quickCheck.disability')}
                  </label>
                  {regForm.disability && <input type="number" min="0" max="100" className="input-sn w-20 h-8 text-xs" value={regForm.disabilityPercent} onChange={(e) => setRegForm({ ...regForm, disabilityPercent: e.target.value })} />}
                </div>
                <button type="submit" disabled={loading} className="btn-accent w-full py-3">
                  <UserPlus className="w-4 h-4" /> {loading ? t('auth.submitting') : t('auth.registerBtn')}
                </button>
              </form>
            )}
          </div>

          {/* Balanced Demo Logins directly under form */}
          <div className="pt-5 border-t border-stone-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">{t('auth.demoTitle')}</p>
              <p className="text-[11px] text-slate-400">{t('auth.demoSub')}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMOS.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => { setTab('login'); setLoginForm({ email: d.email, password: d.pass }); setError(''); }}
                  className="text-left flex items-center gap-2.5 p-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-[#FAF7F2] dark:bg-slate-800/60 hover:border-[#0F766E] hover:bg-tealbrand-50/40 dark:hover:bg-tealbrand-900/20 transition-colors"
                >
                  <div className={`w-8 h-8 rounded-lg ${d.color} flex items-center justify-center text-[11px] font-bold text-white shrink-0`}>
                    {d.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading font-bold text-xs text-slate-900 dark:text-white truncate">{t(`auth.demo${d.key}`)}</span>
                      <span className="text-[10px] font-mono font-semibold text-[#0F766E] dark:text-tealbrand-300 shrink-0">{d.pass}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{t(`auth.demo${d.key}Note`)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
