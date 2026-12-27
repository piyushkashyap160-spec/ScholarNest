import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, ExternalLink, FileUp, Send } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { CATEGORIES, EDUCATION_LEVELS, GENDERS, STREAMS } from '../constants/indianStates';
import { ErrorState, LoadingState } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace(/\/api$/, '');

const Apply = () => {
  const { schemeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    category: user?.profile?.category || 'General',
    gender: user?.profile?.gender || 'female',
    state: user?.profile?.state || 'Karnataka',
    age: user?.profile?.age || 20,
    educationLevel: user?.profile?.education?.level || 'bachelors',
    stream: user?.profile?.education?.stream || 'STEM',
    customStream: user?.profile?.education?.customStream || '',
    course: user?.profile?.education?.course || '',
    university: user?.profile?.education?.university || '',
    marksPercent: user?.profile?.education?.marksPercent || 75,
    familyIncome: user?.profile?.familyIncome || 300000,
    disability: Boolean(user?.profile?.disability),
    disabilityPercent: user?.profile?.disabilityPercent || 40,
    statement: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [createdApp, setCreatedApp] = useState(null);
  const [docsByKey, setDocsByKey] = useState({});
  const [uploadingKey, setUploadingKey] = useState('');
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    axiosClient.get(`/schemes/${schemeId}`)
      .then((res) => setScheme(res.data.scheme))
      .catch(() => setError(t('detail.notFound')))
      .finally(() => setLoading(false));
  }, [schemeId]);

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await axiosClient.post('/applications', {
        schemeId,
        formData: {
          ...form,
          customStream: form.stream === 'Other' ? form.customStream.trim() : '',
          age: Number(form.age),
          marksPercent: Number(form.marksPercent),
          familyIncome: Number(form.familyIncome),
          disabilityPercent: form.disability ? Number(form.disabilityPercent) : 0
        }
      });
      setCreatedApp(res.data.application);
    } catch (err) {
      setError(err.response?.data?.message || t('apply.error'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpload = async (docKey, file) => {
    if (!file || !createdApp) return;
    setUploadingKey(docKey);
    setUploadError('');
    try {
      const fd = new FormData();
      fd.append('docKey', docKey);
      fd.append('file', file);
      const res = await axiosClient.post(`/documents/upload/${createdApp._id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setDocsByKey((prev) => ({ ...prev, [docKey]: res.data.document }));
    } catch (err) {
      setUploadError(err.response?.data?.message || t('apply.uploadError'));
    } finally {
      setUploadingKey('');
    }
  };

  if (loading) return <LoadingState />;
  if (error && !scheme) return <ErrorState message={error} />;

  const loc = getSchemeLocalized(scheme, t);
  const missingRequiredDocs = (scheme.requiredDocuments || []).filter((d) => d.required && !docsByKey[d.key]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to={`/scholarships/${schemeId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#0F766E]">
        <ArrowLeft className="w-4 h-4" /> {t('apply.back')}
      </Link>

      <div>
        <span className="badge-teal mb-2">{scheme.code}</span>
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('apply.title')} {loc.name}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('apply.subtitle')}</p>
      </div>

      {error && <div className="p-3 rounded-xl bg-coral-50 text-coral-700 text-xs">{error}</div>}

      {!createdApp ? (
        <form onSubmit={handleSubmitForm} className="card-sn p-6 sm:p-8 space-y-4">
          <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white">1. {t('apply.step1')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="label-sn">{t('quickCheck.category')}</label><select className="input-sn" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{optLabel('categories', c, t)}</option>)}</select></div>
            <div><label className="label-sn">{t('quickCheck.gender')}</label><select className="input-sn" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>{GENDERS.map((g) => <option key={g.value} value={g.value}>{optLabel('genders', g.value, t)}</option>)}</select></div>
            <div><label className="label-sn">{t('quickCheck.stream')}</label><select className="input-sn" value={form.stream} onChange={(e) => setForm({ ...form, stream: e.target.value, customStream: e.target.value === 'Other' ? form.customStream : '' })}>{STREAMS.map((s) => <option key={s.value} value={s.value}>{optLabel('streams', s.value, t)}</option>)}</select></div>
            {form.stream === 'Other' && (
              <div><label className="label-sn">{t('quickCheck.specifyStream')} *</label><input className="input-sn" required minLength={2} placeholder={t('quickCheck.specifyStreamPh')} value={form.customStream} onChange={(e) => setForm({ ...form, customStream: e.target.value })} /></div>
            )}
            <div><label className="label-sn">{t('quickCheck.level')}</label><select className="input-sn" value={form.educationLevel} onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}>{EDUCATION_LEVELS.map((l) => <option key={l.value} value={l.value}>{optLabel('levels', l.value, t)}</option>)}</select></div>
            <div><label className="label-sn">{t('student.marks')}</label><input type="number" min="0" max="100" step="0.1" required className="input-sn" value={form.marksPercent} onChange={(e) => setForm({ ...form, marksPercent: e.target.value })} /></div>
            <div><label className="label-sn">{t('student.income')}</label><input type="number" min="0" step="1000" required className="input-sn" value={form.familyIncome} onChange={(e) => setForm({ ...form, familyIncome: e.target.value })} /></div>
            <div><label className="label-sn">{t('student.course')}</label><input className="input-sn" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label-sn">{t('student.university')}</label><input className="input-sn" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} /></div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 px-4 py-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" className="rounded text-[#0F766E]" checked={form.disability} onChange={(e) => setForm({ ...form, disability: e.target.checked })} />
              {t('quickCheck.disability')}
            </label>
            {form.disability && <input type="number" min="0" max="100" className="input-sn w-24 py-1 text-xs" value={form.disabilityPercent} onChange={(e) => setForm({ ...form, disabilityPercent: e.target.value })} />}
          </div>

          <div>
            <label className="label-sn">{t('apply.statement')}</label>
            <textarea rows={3} className="input-sn" placeholder={t('apply.statementPh')} value={form.statement} onChange={(e) => setForm({ ...form, statement: e.target.value })} />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary py-3 px-6">
            <Send className="w-4 h-4" /> {submitting ? t('apply.submitting') : t('apply.submitForm')}
          </button>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 p-4 flex items-center gap-3 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{t('apply.submittedBanner')} <strong>({createdApp.applicationNo})</strong></span>
          </div>

          <div className="card-sn p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white">2. {t('apply.step2')}</h2>
              <span className="text-[11px] text-slate-400">{t('apply.missingHint')}</span>
            </div>
            {uploadError && <div className="p-3 rounded-xl bg-coral-50 text-coral-700 text-xs">{uploadError}</div>}

            {(scheme.requiredDocuments || []).map((doc) => {
              const uploaded = docsByKey[doc.key];
              return (
                <div key={doc.key} className="rounded-xl bg-[#FAF7F2] dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">{t(`options.docs.${doc.key}`, doc.label)}</p>
                      <p className="text-[11px] text-slate-500">{doc.required ? t('detail.required') : t('detail.optional')} · PDF / JPG / PNG</p>
                    </div>
                    <label className="btn-outline py-2 px-4 text-xs cursor-pointer">
                      <FileUp className="w-4 h-4" />
                      {uploadingKey === doc.key ? t('apply.uploading') : uploaded ? t('apply.uploaded') : t('apply.uploadBtn')}
                      <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" disabled={uploadingKey === doc.key} onChange={(e) => handleUpload(doc.key, e.target.files?.[0])} />
                    </label>
                  </div>

                  {uploaded && (
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 p-3 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {t('apply.confidence')}: <strong>{uploaded.confidence}%</strong> · {t('apply.detectedType')}: <strong>{uploaded.detectedDocType}</strong>
                        </span>
                        <a href={`${API_ORIGIN}/api/documents/${uploaded._id}/file`} target="_blank" rel="noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 hover:underline">
                          {t('apply.viewFile')} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      {uploaded.mismatches?.length > 0 ? (
                        <div className="p-2 rounded-lg bg-coral-50 dark:bg-coral-700/20 text-coral-700 dark:text-coral-300 space-y-1">
                          <p className="font-bold flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> {t('apply.mismatches')}:</p>
                          {uploaded.mismatches.map((m, idx) => <p key={idx}>• {m.message}</p>)}
                        </div>
                      ) : (
                        <p className="text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {t('apply.noMismatches')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {missingRequiredDocs.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{t('apply.missingRequired').replace('{count}', String(missingRequiredDocs.length))}</span>
              </div>
            )}

            <button
              type="button"
              disabled={missingRequiredDocs.length > 0}
              onClick={() => navigate('/applications')}
              className="btn-primary py-3 px-6"
            >
              {t('apply.finishBtn')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Apply;
