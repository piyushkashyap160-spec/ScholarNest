import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ExternalLink, FileText, Trash2 } from 'lucide-react';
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

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('applications.title')}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('applications.subtitle')}</p>
      </div>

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

                <div>
                  <p className="text-xs font-bold uppercase text-slate-500 mb-2">{t('applications.documents')}</p>
                  {app.documents?.length === 0 ? (
                    <p className="text-xs text-slate-400">{t('applications.noDocs')}</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {app.documents.map((doc) => (
                        <div key={doc._id} className="p-3 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-[#0F766E] shrink-0" />
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{t(`options.docs.${doc.docKey}`, doc.docKey)}</p>
                              <p className={`inline-flex items-center gap-1 text-[11px] ${doc.mismatches?.length ? 'text-coral-700' : 'text-emerald-700'}`}>
                                {doc.mismatches?.length ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                                {doc.mismatches?.length ? t('applications.ocrIssues') : t('applications.ocrOk')} ({doc.confidence}%)
                              </p>
                            </div>
                          </div>
                          <a href={`${API_ORIGIN}/api/documents/${doc._id}/file`} target="_blank" rel="noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 shrink-0 hover:underline">
                            {t('applications.viewFile')} <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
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
