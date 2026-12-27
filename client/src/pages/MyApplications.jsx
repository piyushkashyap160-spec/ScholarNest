import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ExternalLink, FileText, FileUp, Trash2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { getSchemeLocalized } from '../utils/i18nHelpers';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace(/\/api$/, '');

const MyApplications = () => {
  const { t, lang } = useLanguage();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploadingKey, setUploadingKey] = useState('');
  const [notice, setNotice] = useState('');
  const [uploadErr, setUploadErr] = useState('');
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN';

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/applications/mine');
      setApps(res.data.applications || []);
    } catch {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleWithdraw = async (id) => {
    if (!window.confirm(t('applications.confirmWithdraw'))) return;
    await axiosClient.delete(`/applications/${id}`);
    load();
  };

  const handleReupload = async (appId, docKey, file) => {
    if (!file) return;
    setUploadingKey(`${appId}:${docKey}`);
    setUploadErr('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('docKey', docKey);
      fd.append('file', file);
      const res = await axiosClient.post(`/documents/upload/${appId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.resubmitted) {
        setNotice(t('applications.resubmittedMsg'));
      }
      await load();
    } catch (err) {
      setUploadErr(err.response?.data?.message || t('apply.uploadError'));
    } finally {
      setUploadingKey('');
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('applications.title')}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('applications.subtitle')}</p>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {notice}
        </div>
      )}
      {uploadErr && (
        <div className="p-3 rounded-xl bg-coral-50 dark:bg-coral-700/20 border border-coral-200 dark:border-coral-700 text-coral-700 dark:text-coral-300 text-xs font-medium">
          {uploadErr}
        </div>
      )}

      {apps.length === 0 ? (
        <EmptyState
          title={t('applications.emptyTitle')}
          description={t('applications.emptyBody')}
          action={<Link to="/" className="btn-primary">{t('applications.browse')}</Link>}
        />
      ) : (
        <div className="space-y-4">
          {apps.map((app) => {
            const loc = getSchemeLocalized(app.schemeId, t);
            const docsByKey = Object.fromEntries((app.documents || []).map((d) => [d.docKey, d]));
            const schemeDocs = app.schemeId?.requiredDocuments || [];
            const docSlots = app.status === 'Rejected' && schemeDocs.length > 0
              ? schemeDocs.map((sd) => ({ key: sd.key, label: sd.label, uploaded: docsByKey[sd.key] }))
              : (app.documents || []).map((d) => ({ key: d.docKey, label: d.docKey, uploaded: d }));
            return (
              <div key={app._id} className="card-sn p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-[#0F766E]">{app.applicationNo}</span>
                      <StatusBadge status={app.status} />
                    </div>
                    <h2 className="font-heading font-bold text-xl text-slate-900 dark:text-white">{loc.name}</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {t('applications.appliedOn')}: {new Date(app.submittedAt || app.createdAt).toLocaleDateString(locale)} ·{' '}
                      {t('applications.meritScore')}: <strong>{app.meritScore ?? 0}</strong> ·{' '}
                      {t('applications.eligibility')}: <strong>{app.eligibilityPassed ? t('applications.eligible') : t('applications.notEligible')}</strong>
                    </p>
                  </div>
                  {app.status === 'Submitted' && (
                    <button onClick={() => handleWithdraw(app._id)} className="btn-outline py-1.5 px-3 text-xs text-coral-700 border-coral-200 hover:border-coral-500">
                      <Trash2 className="w-3.5 h-3.5" /> {t('applications.withdraw')}
                    </button>
                  )}
                </div>

                {/* Simple 2-step status bar: Submitted -> Approved / Rejected */}
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="px-3 py-1 rounded-full bg-[#0F766E] text-white">{t('options.statuses.Submitted')}</span>
                  <div className={`h-1 flex-1 rounded-full ${app.status !== 'Submitted' ? (app.status === 'Approved' ? 'bg-emerald-500' : 'bg-[#F97360]') : 'bg-stone-200 dark:bg-slate-700'}`} />
                  <span className={`px-3 py-1 rounded-full ${app.status === 'Approved' ? 'bg-emerald-600 text-white' : app.status === 'Rejected' ? 'bg-[#F97360] text-white' : 'bg-stone-100 dark:bg-slate-800 text-slate-400'}`}>
                    {app.status === 'Rejected' ? t('options.statuses.Rejected') : t('options.statuses.Approved')}
                  </span>
                </div>

                {app.adminRemark && (
                  <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 text-xs text-slate-700 dark:text-slate-200">
                    <strong>{t('applications.adminRemark')}:</strong> {app.adminRemark}
                  </div>
                )}

                {app.status === 'Rejected' && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{t('applications.resubmitHint')}</span>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold uppercase text-slate-500 mb-2">{t('applications.documents')}</p>
                  {docSlots.length === 0 ? (
                    <p className="text-xs text-slate-400">{t('applications.noDocs')}</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {docSlots.map((slot) => {
                        const doc = slot.uploaded;
                        const busy = uploadingKey === `${app._id}:${slot.key}`;
                        return (
                          <div key={slot.key} className="p-3 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <FileText className="w-4 h-4 text-[#0F766E] shrink-0" />
                                <div className="min-w-0">
                                  <p className="font-semibold break-words leading-snug">{t(`options.docs.${slot.key}`, slot.label)}</p>
                                  {doc ? (
                                    <p className={`inline-flex items-center gap-1 text-[11px] ${doc.mismatches?.length ? 'text-coral-700' : 'text-emerald-700'}`}>
                                      {doc.mismatches?.length ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                                      {doc.mismatches?.length ? t('applications.ocrIssues') : t('applications.ocrOk')} ({doc.confidence}%)
                                    </p>
                                  ) : (
                                    <p className="text-[11px] text-amber-700">{t('applications.noDocs')}</p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {doc && (
                                  <a href={`${API_ORIGIN}/api/documents/${doc._id}/file`} target="_blank" rel="noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 hover:underline">
                                    {t('applications.viewFile')} <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                                {app.status === 'Rejected' && (
                                  <label className="btn-outline py-1 px-2.5 text-[11px] cursor-pointer">
                                    <FileUp className="w-3.5 h-3.5" />
                                    {busy ? t('applications.reuploading') : t('applications.reupload')}
                                    <input
                                      type="file"
                                      accept=".pdf,.jpg,.jpeg,.png"
                                      className="hidden"
                                      disabled={busy}
                                      onChange={(e) => handleReupload(app._id, slot.key, e.target.files?.[0])}
                                    />
                                  </label>
                                )}
                              </div>
                            </div>
                            {app.status === 'Rejected' && doc?.mismatches?.length > 0 && (
                              <div className="p-2 rounded-lg bg-coral-50 dark:bg-coral-700/20 text-coral-700 dark:text-coral-300 text-[11px] space-y-0.5">
                                {doc.mismatches.map((m, idx) => <p key={idx}>• {m.message}</p>)}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyApplications;
