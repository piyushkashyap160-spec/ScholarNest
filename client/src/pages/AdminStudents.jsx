import React, { useEffect, useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { optLabel } from '../utils/i18nHelpers';

const AdminStudents = () => {
  const { t, lang } = useLanguage();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-IN';

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/auth/students');
      setStudents(res.data.students || []);
    } catch {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((u) => {
      const edu = u.profile?.education || {};
      return (
        String(u.name || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.profile?.category || '').toLowerCase().includes(q) ||
        String(edu.stream || '').toLowerCase().includes(q) ||
        String(edu.customStream || '').toLowerCase().includes(q)
      );
    });
  }, [students, search]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="badge-teal mb-2"><Users className="w-3.5 h-3.5" /> {t('adminStudents.badge')}</span>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('adminStudents.title')}</h1>
          <p className="text-sm text-slate-500 mt-1">{t('adminStudents.subtitle')}</p>
        </div>

        <div className="card-sn px-5 py-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-tealbrand-50 dark:bg-tealbrand-900/40 text-[#0F766E] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500">{t('adminStudents.total')}</p>
            <p className="font-heading font-extrabold text-2xl text-slate-900 dark:text-white leading-tight">{students.length}</p>
          </div>
        </div>
      </div>

      <div className="card-sn p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            className="input-sn pl-10"
            placeholder={t('adminStudents.searchPh')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t('adminStudents.emptyTitle')} />
      ) : (
        <div className="card-sn overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF7F2] dark:bg-slate-800/70 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="p-4">{t('adminStudents.student')}</th>
                <th className="p-4">{t('adminStudents.category')}</th>
                <th className="p-4">{t('adminStudents.stream')}</th>
                <th className="p-4">{t('adminStudents.level')}</th>
                <th className="p-4">{t('adminStudents.marks')}</th>
                <th className="p-4">{t('adminStudents.income')}</th>
                <th className="p-4">{t('adminStudents.apps')}</th>
                <th className="p-4">{t('adminStudents.joined')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-slate-800">
              {filtered.map((u) => {
                const edu = u.profile?.education || {};
                const streamText = edu.stream === 'Other' && edu.customStream
                  ? `${optLabel('streams', 'Other', t)} (${edu.customStream})`
                  : edu.stream ? optLabel('streams', edu.stream, t) : '—';
                return (
                  <tr key={u._id} className="hover:bg-stone-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="p-4 text-xs">{u.profile?.category ? optLabel('categories', u.profile.category, t) : '—'}</td>
                    <td className="p-4 text-xs">{streamText}</td>
                    <td className="p-4 text-xs">{edu.level ? optLabel('levels', edu.level, t) : '—'}</td>
                    <td className="p-4 text-xs font-medium">{edu.marksPercent ?? 0}%</td>
                    <td className="p-4 text-xs">₹{Number(u.profile?.familyIncome || 0).toLocaleString('en-IN')}</td>
                    <td className="p-4 text-xs">
                      <span className="badge-teal">{u.applicationCount || 0}</span>
                    </td>
                    <td className="p-4 text-xs text-slate-500 whitespace-nowrap">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString(locale) : '—'}
                    </td>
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

export default AdminStudents;
