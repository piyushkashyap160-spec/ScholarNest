import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, FileText, Sparkles, XCircle } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';
import { LoadingState } from '../components/States';
import { getSchemeLocalized } from '../utils/i18nHelpers';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [apps, setApps] = useState([]);
  const [mlRec, setMlRec] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    loadData();
  }, []);

  if (loading) return <LoadingState />;

  const counts = {
    total: apps.length,
    approved: apps.filter((a) => a.status === 'Approved').length,
    submitted: apps.filter((a) => a.status === 'Submitted').length,
    rejected: apps.filter((a) => a.status === 'Rejected').length
  };

  const statusByScheme = {};
  for (const a of apps) {
    const sid = a.schemeId?._id || a.schemeId;
    if (sid && !statusByScheme[sid]) statusByScheme[sid] = a.status;
  }

  const recentApps = apps.slice(0, 3);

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
            {mlRec.ranked.map((r) => {
              const existingStatus = statusByScheme[r.scheme._id];
              return (
                <div key={r.scheme._id} className="rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 border border-stone-200/70 dark:border-slate-700 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-[#0F766E] mb-1">
                      <span>{r.scheme.code}</span>
                      <span>{Math.round(r.probability * 100)}%</span>
                    </div>
                    <p className="font-heading font-bold text-sm text-slate-900 dark:text-white">{getSchemeLocalized(r.scheme, t).name}</p>
                    <p className="text-xs text-slate-500 mt-1">₹{Number(r.scheme.stipendAmountPerYear || 0).toLocaleString('en-IN')}{t('schemesSection.perYear')}</p>
                  </div>
                  {existingStatus === 'Approved' ? (
                    <Link to="/applications" className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {t('options.statuses.Approved')}
                    </Link>
                  ) : existingStatus === 'Submitted' ? (
                    <Link to="/applications" className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      <Clock className="w-3.5 h-3.5" /> {t('options.statuses.Submitted')}
                    </Link>
                  ) : existingStatus === 'Rejected' ? (
                    <Link to="/applications" className="btn-outline py-2 text-xs text-coral-700 border-coral-200 hover:border-coral-500">
                      {t('applications.reupload')} <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <Link to={`/apply/${r.scheme._id}`} className="btn-primary py-2 text-xs">{t('student.apply')} <ArrowRight className="w-3.5 h-3.5" /></Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Recent Applications Summary */}
      <div className="card-sn p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white">{t('student.recentTitle')}</h2>
          <Link to="/applications" className="text-xs font-semibold text-[#0F766E] dark:text-tealbrand-300 inline-flex items-center gap-1 hover:underline">
            {t('student.viewAll')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentApps.length === 0 ? (
          <div className="rounded-xl bg-[#FAF7F2] dark:bg-slate-800/60 border border-stone-200/70 dark:border-slate-700 p-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">{t('student.noRecent')}</p>
            <Link to="/" className="btn-outline py-2 px-4 text-xs">{t('applications.browse')}</Link>
          </div>
        ) : (
          <div className="divide-y divide-stone-100 dark:divide-slate-800">
            {recentApps.map((a) => (
              <div key={a._id} className="py-3 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-heading font-semibold text-sm text-slate-900 dark:text-white truncate">
                    {getSchemeLocalized(a.schemeId, t).name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <span className="font-mono">{a.applicationNo}</span> · {t('applications.meritScore')}: <strong>{a.meritScore ?? 0}</strong>
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
