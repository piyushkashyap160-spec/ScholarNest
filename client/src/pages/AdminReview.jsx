import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, ExternalLink, FileText, X, XCircle } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api').replace(/\/api$/, '');

const AdminReview = () => {
  const { t } = useLanguage();
  const [apps, setApps] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [schemeFilter, setSchemeFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [remark, setRemark] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [aRes, sRes] = await Promise.all([
        axiosClient.get('/applications'),
        axiosClient.get('/schemes')
      ]);
      setApps(aRes.data.applications || []);
      setSchemes(sRes.data.schemes || []);
    } catch {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = apps.filter((a) => {
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (schemeFilter !== 'all' && a.schemeId?._id !== schemeFilter) return false;
    return true;
  });

  const handleDecision = async (status) => {
    if (!selected) return;
    setUpdating(true);
    try {
      await axiosClient.patch(`/applications/${selected._id}/status`, { status, adminRemark: remark });
      setSelected(null);
      setRemark('');
      await load();
    } catch {
      setError(t('adminReview.updateError'));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('adminReview.title')}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('adminReview.subtitle')}</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0"><FileText className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('adminReview.total')}</p><p className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white">{apps.length}</p></div></div>
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center shrink-0"><Clock className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('adminReview.submitted')}</p><p className="font-heading font-extrabold text-2xl text-amber-600">{apps.filter((a) => a.status === 'Submitted').length}</p></div></div>
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-tealbrand-50 dark:bg-tealbrand-900/40 text-[#0F766E] flex items-center justify-center shrink-0"><CheckCircle2 className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('adminReview.approved')}</p><p className="font-heading font-extrabold text-2xl text-[#0F766E]">{apps.filter((a) => a.status === 'Approved').length}</p></div></div>
        <div className="card-sn p-5 flex items-center gap-3.5 hover:-translate-y-0.5"><div className="w-11 h-11 rounded-2xl bg-coral-50 dark:bg-coral-700/20 text-[#F97360] flex items-center justify-center shrink-0"><XCircle className="w-5 h-5" /></div><div><p className="text-xs font-semibold text-slate-500">{t('adminReview.rejected')}</p><p className="font-heading font-extrabold text-2xl text-[#F97360]">{apps.filter((a) => a.status === 'Rejected').length}</p></div></div>
      </div>

      {/* Filters */}
      <div className="card-sn p-4 flex flex-wrap gap-3">
        <select className="input-sn sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">{optLabel('statuses', 'all', t)}</option>
          <option value="Submitted">{optLabel('statuses', 'Submitted', t)}</option>
          <option value="Approved">{optLabel('statuses', 'Approved', t)}</option>
          <option value="Rejected">{optLabel('statuses', 'Rejected', t)}</option>
        </select>
        <select className="input-sn sm:w-72" value={schemeFilter} onChange={(e) => setSchemeFilter(e.target.value)}>
          <option value="all">{t('adminReview.allSchemes')}</option>
          {schemes.map((s) => <option key={s._id} value={s._id}>{getSchemeLocalized(s, t).name}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t('adminReview.emptyTitle')} />
      ) : (
        <div className="card-sn overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF7F2] dark:bg-slate-800/70 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">{t('adminReview.student')}</th>
                <th className="p-4">{t('adminReview.scheme')}</th>
                <th className="p-4">{t('adminReview.merit')}</th>
                <th className="p-4">{t('adminReview.docs')}</th>
                <th className="p-4">{t('adminReview.status')}</th>
                <th className="p-4 text-right">{t('adminReview.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
              {filtered.map((app) => (
                <tr key={app._id} className="hover:bg-stone-50/60 dark:hover:bg-slate-800/40">
                  <td className="p-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{app.studentId?.name}</p>
                    <p className="text-xs text-slate-500">{app.formData?.category} · {app.formData?.stream}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-slate-800 dark:text-slate-200">{getSchemeLocalized(app.schemeId, t).name}</p>
                    <p className="font-mono text-[11px] text-slate-400">{app.applicationNo}</p>
                  </td>
                  <td className="p-4 font-bold text-[#0F766E]">{app.meritScore ?? 0}</td>
                  <td className="p-4 text-xs">{app.documents?.length || 0}</td>
                  <td className="p-4"><StatusBadge status={app.status} /></td>
                  <td className="p-4 text-right">
                    {app.status === 'Submitted' ? (
                      <button onClick={() => { setSelected(app); setRemark(app.adminRemark || ''); }} className="btn-outline py-1.5 px-3 text-xs">
                        {t('adminReview.review')}
                      </button>
                    ) : app.status === 'Approved' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t('adminReview.finalized')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                        <Clock className="w-3.5 h-3.5" /> {t('adminReview.awaitingResubmit')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Drawer / Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="card-sn w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#0F766E]">{selected.applicationNo}</p>
                <h2 className="font-heading font-extrabold text-xl text-slate-900 dark:text-white">{selected.studentId?.name}</h2>
                <p className="text-xs text-slate-500">{getSchemeLocalized(selected.schemeId, t).name}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800" aria-label={t('adminReview.close')}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">{t('adminReview.ruleSummary')}</h3>
              <div className="space-y-1.5">
                {(selected.eligibilityResults || []).map((r, i) => (
                  <div key={i} className="text-xs flex items-center justify-between p-2 rounded-lg bg-[#FAF7F2] dark:bg-slate-800/60">
                    <span>{r.message} ({String(r.actual)})</span>
                    {r.passed ? <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" /> : <XCircle className="w-4 h-4 text-[#F97360] shrink-0" />}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">{t('adminReview.ocrSummary')}</h3>
              {selected.documents?.length === 0 ? (
                <p className="text-xs text-slate-400">{t('adminReview.noDocs')}</p>
              ) : (
                <div className="space-y-2.5">
                  {selected.documents.map((doc) => (
                    <div key={doc._id} className="p-3 rounded-xl border border-stone-200 dark:border-slate-700 text-xs space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold">{t(`options.docs.${doc.docKey}`, doc.docKey)} ({doc.confidence}%)</span>
                        <a href={`${API_ORIGIN}/api/documents/${doc._id}/file`} target="_blank" rel="noreferrer" className="text-[#0F766E] font-semibold inline-flex items-center gap-1 hover:underline">
                          {t('adminReview.viewFile')} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      {doc.mismatches?.length > 0 && (
                        <div className="p-2 rounded-lg bg-coral-50 dark:bg-coral-700/20 text-coral-700 dark:text-coral-300 space-y-0.5">
                          {doc.mismatches.map((m, idx) => (
                            <p key={idx} className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 shrink-0" /> {m.message}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="label-sn">{t('applications.adminRemark')}</label>
              <textarea rows={2} className="input-sn" placeholder={t('adminReview.remarkPh')} value={remark} onChange={(e) => setRemark(e.target.value)} />
            </div>

            <div className="flex flex-wrap gap-3 justify-end">
              <button disabled={updating} onClick={() => handleDecision('Rejected')} className="btn-accent">
                <XCircle className="w-4 h-4" /> {t('adminReview.reject')}
              </button>
              <button disabled={updating} onClick={() => handleDecision('Approved')} className="btn-primary">
                <CheckCircle2 className="w-4 h-4" /> {t('adminReview.approve')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReview;
