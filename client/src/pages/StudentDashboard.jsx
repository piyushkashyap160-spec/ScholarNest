import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, FileText, Save, Sparkles, XCircle } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ALL_INDIAN_STATES_AND_UTS, CATEGORIES, EDUCATION_LEVELS, GENDERS, STREAMS } from '../constants/indianStates';
import { LoadingState } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const StudentDashboard = () => {
  const { user, updateProfile } = useAuth();
  const { t, setLang } = useLanguage();
  const [apps, setApps] = useState([]);
  const [mlRec, setMlRec] = useState(null);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    preferredLanguage: user?.preferredLanguage || 'en',
    gender: user?.profile?.gender || 'female',
    category: user?.profile?.category || 'General',
    state: user?.profile?.state || 'Karnataka',
    age: user?.profile?.age || 20,
    disability: Boolean(user?.profile?.disability),
    disabilityPercent: user?.profile?.disabilityPercent || 0,
    familyIncome: user?.profile?.familyIncome || 0,
    level: user?.profile?.education?.level || 'bachelors',
    stream: user?.profile?.education?.stream || 'STEM',
    customStream: user?.profile?.education?.customStream || '',
    course: user?.profile?.education?.course || '',
    university: user?.profile?.education?.university || '',
    marksPercent: user?.profile?.education?.marksPercent || 0
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [saveErr, setSaveErr] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [aRes, rRes] = await Promise.all([
        axiosClient.get('/applications/mine'),
        axiosClient.get('/eligibility/recommend')
      ]);
      setApps(aRes.data.applications || []);
      setMlRec(rRes.data);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setSaveErr('');
    try {
      await updateProfile({
        name: profileForm.name,
        preferredLanguage: profileForm.preferredLanguage,
        profile: {
          gender: profileForm.gender,
          category: profileForm.category,
          state: profileForm.state,
          age: Number(profileForm.age),
          disability: profileForm.disability,
          disabilityPercent: profileForm.disability ? Number(profileForm.disabilityPercent) : 0,
          familyIncome: Number(profileForm.familyIncome),
          education: {
            level: profileForm.level,
            stream: profileForm.stream,
            customStream: profileForm.stream === 'Other' ? profileForm.customStream.trim() : '',
            course: profileForm.course,
            university: profileForm.university,
            marksPercent: Number(profileForm.marksPercent)
          }
        }
      });
      setLang(profileForm.preferredLanguage);
      setSavedMsg(t('student.savedMsg'));
      loadData();
    } catch (err) {
      setSaveErr(err.response?.data?.message || t('student.saveError'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;

  const counts = {
    total: apps.length,
    approved: apps.filter((a) => a.status === 'Approved').length,
    submitted: apps.filter((a) => a.status === 'Submitted').length,
    rejected: apps.filter((a) => a.status === 'Rejected').length
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">
            {t('student.welcome')}, {user?.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t('student.subtitle')}</p>
        </div>
        <Link to="/applications" className="btn-outline">{t('student.viewApps')} <ArrowRight className="w-4 h-4" /></Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('student.totalApps')}</p><p className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">{counts.total}</p></div></div>
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0"><Clock className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('student.submittedApps')}</p><p className="font-heading font-extrabold text-2xl text-amber-600">{counts.submitted}</p></div></div>
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-tealbrand-50 dark:bg-tealbrand-900/40 text-[#0F766E] flex items-center justify-center shrink-0"><CheckCircle2 className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('student.approvedApps')}</p><p className="font-heading font-extrabold text-2xl text-[#0F766E]">{counts.approved}</p></div></div>
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-coral-50 dark:bg-coral-700/20 text-[#F97360] flex items-center justify-center shrink-0"><XCircle className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('student.rejectedApps')}</p><p className="font-heading font-extrabold text-2xl text-[#F97360]">{counts.rejected}</p></div></div>
      </div>

      {/* ML Recommendations */}
      {mlRec?.ranked?.length > 0 && (
        <div className="card-sn p-6 border-[#0F766E]/30">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-[#F97360]" />
            <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white">{t('student.recTitle')}</h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">{t('student.recSub')}</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {mlRec.ranked.map((r) => (
              <div key={r.scheme._id} className="rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 border border-stone-200/70 dark:border-slate-700 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex justify-between text-[11px] font-bold text-[#0F766E] mb-1">
                    <span>{r.scheme.code}</span>
                    <span>{Math.round(r.probability * 100)}%</span>
                  </div>
                  <p className="font-heading font-bold text-sm text-slate-900 dark:text-white">{getSchemeLocalized(r.scheme, t).name}</p>
                  <p className="text-xs text-slate-500 mt-1">₹{Number(r.scheme.stipendAmountPerYear || 0).toLocaleString('en-IN')}{t('schemesSection.perYear')}</p>
                </div>
                <Link to={`/apply/${r.scheme._id}`} className="btn-primary py-2 text-xs">{t('student.apply')} <ArrowRight className="w-3.5 h-3.5" /></Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editable Profile */}
      <form onSubmit={handleSave} className="card-sn p-6 space-y-4">
        <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white">{t('student.profileTitle')}</h2>
        {savedMsg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{savedMsg}</div>}
        {saveErr && <div className="p-3 rounded-xl bg-coral-50 text-coral-700 text-xs">{saveErr}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div><label className="label-sn">{t('auth.name')}</label><input className="input-sn" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} /></div>
          <div><label className="label-sn">{t('auth.language')}</label><select className="input-sn" value={profileForm.preferredLanguage} onChange={(e) => setProfileForm({ ...profileForm, preferredLanguage: e.target.value })}><option value="en">English</option><option value="hi">हिन्दी</option><option value="kn">ಕನ್ನಡ</option></select></div>
          <div><label className="label-sn">{t('quickCheck.category')}</label><select className="input-sn" value={profileForm.category} onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{optLabel('categories', c, t)}</option>)}</select></div>
          <div><label className="label-sn">{t('quickCheck.gender')}</label><select className="input-sn" value={profileForm.gender} onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}>{GENDERS.map((g) => <option key={g.value} value={g.value}>{optLabel('genders', g.value, t)}</option>)}</select></div>
          <div><label className="label-sn">{t('quickCheck.stream')}</label><select className="input-sn" value={profileForm.stream} onChange={(e) => setProfileForm({ ...profileForm, stream: e.target.value, customStream: e.target.value === 'Other' ? profileForm.customStream : '' })}>{STREAMS.map((s) => <option key={s.value} value={s.value}>{optLabel('streams', s.value, t)}</option>)}</select></div>
          {profileForm.stream === 'Other' && (
            <div><label className="label-sn">{t('quickCheck.specifyStream')} *</label><input className="input-sn" required minLength={2} placeholder={t('quickCheck.specifyStreamPh')} value={profileForm.customStream} onChange={(e) => setProfileForm({ ...profileForm, customStream: e.target.value })} /></div>
          )}
          <div><label className="label-sn">{t('quickCheck.level')}</label><select className="input-sn" value={profileForm.level} onChange={(e) => setProfileForm({ ...profileForm, level: e.target.value })}>{EDUCATION_LEVELS.map((l) => <option key={l.value} value={l.value}>{optLabel('levels', l.value, t)}</option>)}</select></div>
          <div><label className="label-sn">{t('student.course')}</label><input className="input-sn" value={profileForm.course} onChange={(e) => setProfileForm({ ...profileForm, course: e.target.value })} /></div>
          <div><label className="label-sn">{t('student.university')}</label><input className="input-sn" value={profileForm.university} onChange={(e) => setProfileForm({ ...profileForm, university: e.target.value })} /></div>
          <div><label className="label-sn">{t('auth.state')}</label><select className="input-sn" value={profileForm.state} onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}>{ALL_INDIAN_STATES_AND_UTS.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
          <div><label className="label-sn">{t('student.marks')}</label><input type="number" min="0" max="100" step="0.1" className="input-sn" value={profileForm.marksPercent} onChange={(e) => setProfileForm({ ...profileForm, marksPercent: e.target.value })} /></div>
          <div><label className="label-sn">{t('student.income')}</label><input type="number" min="0" step="1000" className="input-sn" value={profileForm.familyIncome} onChange={(e) => setProfileForm({ ...profileForm, familyIncome: e.target.value })} /></div>
          <div><label className="label-sn">{t('student.age')}</label><input type="number" min="12" max="60" className="input-sn" value={profileForm.age} onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })} /></div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 px-4 py-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" className="rounded text-[#0F766E]" checked={profileForm.disability} onChange={(e) => setProfileForm({ ...profileForm, disability: e.target.checked })} />
            {t('quickCheck.disability')}
          </label>
          {profileForm.disability && (
            <input type="number" min="0" max="100" className="input-sn w-24 py-1 text-xs" value={profileForm.disabilityPercent} onChange={(e) => setProfileForm({ ...profileForm, disabilityPercent: e.target.value })} />
          )}
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="w-4 h-4" /> {saving ? t('student.saving') : t('student.saveProfile')}
        </button>
      </form>
    </div>
  );
};

export default StudentDashboard;
