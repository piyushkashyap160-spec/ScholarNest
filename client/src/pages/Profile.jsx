import React, { useState } from 'react';
import { CheckCircle2, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ALL_INDIAN_STATES_AND_UTS, CATEGORIES, EDUCATION_LEVELS, GENDERS, STREAMS } from '../constants/indianStates';
import { optLabel } from '../utils/i18nHelpers';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { t, setLang } = useLanguage();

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
    } catch (err) {
      setSaveErr(err.response?.data?.message || t('student.saveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="badge-teal mb-2"><User className="w-3.5 h-3.5" /> {t('sidebar.profile')}</span>
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('student.profileTitle')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{user?.email}</p>
      </div>

      <form onSubmit={handleSave} className="card-sn p-6 space-y-4">
        {savedMsg && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{savedMsg}</div>}
        {saveErr && <div className="p-3 rounded-xl bg-coral-50 dark:bg-coral-700/20 text-coral-700 dark:text-coral-300 text-xs">{saveErr}</div>}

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

export default Profile;
