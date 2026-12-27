import React, { useEffect, useState } from 'react';
import { Award, Medal } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingState } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const MeritList = () => {
  const { t } = useLanguage();
  const [schemes, setSchemes] = useState([]);
  const [schemeId, setSchemeId] = useState('all');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient.get('/schemes').then((res) => {
      setSchemes(res.data.schemes || []);
    });
  }, []);

  useEffect(() => {
    if (!schemeId) return;
    setLoading(true);
    axiosClient.get(`/merit/${schemeId}`)
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, [schemeId]);

  const w = data?.scheme?.meritWeights || { marks: 50, incomeNeed: 30, diversity: 10, disability: 10 };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="badge-teal mb-2"><Award className="w-3.5 h-3.5" /> {t('merit.title')}</span>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('merit.title')}</h1>
          <p className="text-sm text-slate-500 mt-1">{t('merit.subtitle')}</p>
        </div>
        <select className="input-sn sm:w-80 pr-8" value={schemeId} onChange={(e) => setSchemeId(e.target.value)} aria-label={t('merit.selectScheme')}>
          <option value="all">{t('merit.allSchemes')}</option>
          {schemes.map((s) => <option key={s._id} value={s._id}>{getSchemeLocalized(s, t).name} ({s.code})</option>)}
        </select>
      </div>

      {data?.scheme && (
        <div className="rounded-xl bg-tealbrand-50/70 dark:bg-tealbrand-900/25 border border-tealbrand-200 dark:border-tealbrand-800 px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
          <strong>{t('merit.formulaNote')}:</strong> {t('merit.marks')} {w.marks}% · {t('merit.income')} {w.incomeNeed}% · {t('quickCheck.gender')} {w.diversity}% · {t('quickCheck.disabilityPct')} {w.disability}%
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : !data?.ranked?.length ? (
        <EmptyState title={t('merit.emptyTitle')} />
      ) : (
        <div className="card-sn overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF7F2] dark:bg-slate-800/70 text-left text-xs uppercase text-slate-500">
              <tr>
                {schemeId !== 'all' && <th className="p-4">{t('merit.rank')}</th>}
                <th className="p-4">{t('merit.student')}</th>
                {schemeId === 'all' && <th className="p-4">{t('merit.scheme')}</th>}
                <th className="p-4">{t('merit.category')}</th>
                <th className="p-4">{t('merit.stream')}</th>
                <th className="p-4">{t('merit.marks')}</th>
                <th className="p-4">{t('merit.income')}</th>
                <th className="p-4">{t('merit.total')}</th>
                <th className="p-4">{t('merit.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
              {data.ranked.map((row) => {
                const medalColor =
                  row.rank === 1
                    ? 'bg-amber-100 text-amber-700 border-amber-300'
                    : row.rank === 2
                    ? 'bg-slate-200 text-slate-700 border-slate-300'
                    : row.rank === 3
                    ? 'bg-coral-100 text-coral-700 border-coral-300'
                    : '';
                return (
                <tr key={row._id} className={schemeId !== 'all' && row.rank <= 3 ? 'bg-tealbrand-50/25 dark:bg-tealbrand-900/10' : 'hover:bg-stone-50/60 dark:hover:bg-slate-800/40'}>
                  {schemeId !== 'all' && (
                    <td className="p-4">
                      {row.rank <= 3 ? (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border ${medalColor}`}>
                          <Medal className="w-3.5 h-3.5" /> #{row.rank}
                        </span>
                      ) : (
                        <span className="font-heading font-extrabold text-[#0F766E]">#{row.rank}</span>
                      )}
                    </td>
                  )}
                  <td className="p-4"><p className="font-semibold text-slate-900 dark:text-white">{row.studentName}</p><p className="font-mono text-[11px] text-slate-400">{row.applicationNo}</p></td>
                  {schemeId === 'all' && (
                    <td className="p-4 text-xs">
                      <span className="badge-teal">{row.schemeCode}</span>
                    </td>
                  )}
                  <td className="p-4 text-xs">{optLabel('categories', row.category, t)}</td>
                  <td className="p-4 text-xs">{row.stream}</td>
                  <td className="p-4 text-xs">{row.marksPercent}%</td>
                  <td className="p-4 text-xs">₹{Number(row.familyIncome).toLocaleString('en-IN')}</td>
                  <td className="p-4 font-heading font-extrabold text-slate-900 dark:text-white">{row.meritScore}</td>
                  <td className="p-4"><StatusBadge status={row.status} /></td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MeritList;
