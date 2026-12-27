import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useLanguage } from '../context/LanguageContext';
import { EmptyState, ErrorState, LoadingState } from '../components/States';
import { getSchemeLocalized, optLabel } from '../utils/i18nHelpers';

const FIELDS = ['marksPercent', 'familyIncome', 'category', 'gender', 'stream', 'educationLevel', 'disability', 'disabilityPercent', 'age'];
const OPS = ['gte', 'lte', 'gt', 'lt', 'equals', 'notEquals', 'in', 'notIn'];
const DOC_KEYS = ['marksheet', 'income_certificate', 'caste_certificate', 'disability_certificate', 'offer_letter', 'college_id'];
const LEVELS = ['all', '10th', '12th', 'bachelors', 'masters', 'phd', 'postdoc'];
const TYPES = ['Merit Scholarship', 'Need-Based Grant', 'Inclusion Scholarship', 'Research Fellowship'];

const emptyScheme = () => ({
  code: '',
  name: '',
  description: '',
  schemeType: 'Merit Scholarship',
  level: 'all',
  category: 'All Categories',
  stipendAmountPerYear: 60000,
  totalSeats: 100,
  closeDate: '2027-06-30',
  isActive: true,
  requiresCategoryCert: false,
  requiresDisabilityCert: false,
  eligibilityRules: [{ field: 'marksPercent', operator: 'gte', value: '60', message: 'Minimum 60% marks required' }],
  requiredDocuments: [{ key: 'marksheet', label: 'Latest Academic Marksheet', required: true }]
});

const AdminScholarships = () => {
  const { t } = useLanguage();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosClient.get('/schemes');
      setSchemes(res.data.schemes || []);
    } catch {
      setError(t('schemesSection.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (s) => {
    setEditingId(s._id);
    setForm({
      ...s,
      closeDate: s.closeDate ? new Date(s.closeDate).toISOString().slice(0, 10) : '2027-06-30',
      eligibilityRules: (s.eligibilityRules || []).map((r) => ({
        ...r,
        value: Array.isArray(r.value) ? r.value.join(', ') : String(r.value)
      })),
      requiredDocuments: (s.requiredDocuments || []).map((d) => ({ ...d }))
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        stipendAmountPerYear: Number(form.stipendAmountPerYear),
        totalSeats: Number(form.totalSeats),
        eligibilityRules: form.eligibilityRules.map((r) => {
          let val = r.value;
          if (['in', 'notIn'].includes(r.operator)) val = String(val).split(',').map((x) => x.trim()).filter(Boolean);
          else if (['gt', 'gte', 'lt', 'lte'].includes(r.operator)) val = Number(val);
          else if (val === 'true') val = true;
          else if (val === 'false') val = false;
          return { ...r, value: val };
        }),
        requiredDocuments: form.requiredDocuments.map((d) => ({
          ...d,
          label: d.label || t(`options.docs.${d.key}`, d.key),
          acceptedTypes: ['pdf', 'jpg', 'png']
        }))
      };

      if (editingId) await axiosClient.put(`/schemes/${editingId}`, payload);
      else await axiosClient.post('/schemes', payload);

      setForm(null);
      setEditingId(null);
      await load();
    } catch {
      setError(t('adminSchemes.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('adminSchemes.confirmDelete'))) return;
    await axiosClient.delete(`/schemes/${id}`);
    load();
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">{t('adminSchemes.title')}</h1>
          <p className="text-sm text-slate-500 mt-1">{t('adminSchemes.subtitle')}</p>
        </div>
        <button onClick={() => { setEditingId(null); setForm(emptyScheme()); }} className="btn-primary">
          <Plus className="w-4 h-4" /> {t('adminSchemes.newBtn')}
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {/* Combined Scholarship + Rules + Documents Form */}
      {form && (
        <form onSubmit={handleSave} className="card-sn p-6 space-y-5 border-2 border-[#0F766E]/40">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
              {editingId ? t('adminSchemes.formEdit') : t('adminSchemes.formNew')}
            </h2>
            <button type="button" onClick={() => setForm(null)} className="p-1.5 rounded-lg hover:bg-stone-100"><X className="w-5 h-5" /></button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="label-sn">{t('adminSchemes.code')}</label><input required className="input-sn uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></div>
            <div className="sm:col-span-2"><label className="label-sn">{t('adminSchemes.name')}</label><input required className="input-sn" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="sm:col-span-3"><label className="label-sn">{t('adminSchemes.description')}</label><textarea rows={2} required className="input-sn" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div><label className="label-sn">{t('adminSchemes.schemeType')}</label><select className="input-sn" value={form.schemeType} onChange={(e) => setForm({ ...form, schemeType: e.target.value })}>{TYPES.map((x) => <option key={x} value={x}>{optLabel('schemeTypes', x, t)}</option>)}</select></div>
            <div><label className="label-sn">{t('adminSchemes.level')}</label><select className="input-sn" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>{LEVELS.map((l) => <option key={l} value={l}>{optLabel('levels', l, t)}</option>)}</select></div>
            <div><label className="label-sn">{t('adminSchemes.categoryLabel')}</label><input className="input-sn" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
            <div><label className="label-sn">{t('adminSchemes.stipend')}</label><input type="number" className="input-sn" value={form.stipendAmountPerYear} onChange={(e) => setForm({ ...form, stipendAmountPerYear: e.target.value })} /></div>
            <div><label className="label-sn">{t('adminSchemes.seats')}</label><input type="number" className="input-sn" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} /></div>
            <div><label className="label-sn">{t('adminSchemes.closeDate')}</label><input type="date" required className="input-sn" value={form.closeDate} onChange={(e) => setForm({ ...form, closeDate: e.target.value })} /></div>
          </div>

          <div className="flex flex-wrap gap-5 text-xs font-medium">
            <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> {t('adminSchemes.isActive')}</label>
            <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.requiresCategoryCert} onChange={(e) => setForm({ ...form, requiresCategoryCert: e.target.checked })} /> {t('adminSchemes.reqCatCert')}</label>
            <label className="inline-flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.requiresDisabilityCert} onChange={(e) => setForm({ ...form, requiresDisabilityCert: e.target.checked })} /> {t('adminSchemes.reqPwdCert')}</label>
          </div>

          {/* Inline Eligibility Rules */}
          <div className="space-y-2.5 pt-3 border-t border-stone-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm">{t('adminSchemes.rulesTitle')}</h3>
              <button type="button" onClick={() => setForm({ ...form, eligibilityRules: [...form.eligibilityRules, { field: 'marksPercent', operator: 'gte', value: '50', message: '' }] })} className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> {t('adminSchemes.addRule')}
              </button>
            </div>
            {form.eligibilityRules.map((rule, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#FAF7F2] dark:bg-slate-800/60 p-2.5 rounded-xl">
                <select className="input-sn py-1.5 text-xs sm:col-span-3" value={rule.field} onChange={(e) => { const next = [...form.eligibilityRules]; next[idx].field = e.target.value; setForm({ ...form, eligibilityRules: next }); }}>
                  {FIELDS.map((f) => <option key={f} value={f}>{optLabel('fields', f, t)}</option>)}
                </select>
                <select className="input-sn py-1.5 text-xs sm:col-span-2" value={rule.operator} onChange={(e) => { const next = [...form.eligibilityRules]; next[idx].operator = e.target.value; setForm({ ...form, eligibilityRules: next }); }}>
                  {OPS.map((o) => <option key={o} value={o}>{optLabel('operators', o, t)}</option>)}
                </select>
                <input className="input-sn py-1.5 text-xs sm:col-span-2" placeholder={t('adminSchemes.ruleValue')} value={rule.value} onChange={(e) => { const next = [...form.eligibilityRules]; next[idx].value = e.target.value; setForm({ ...form, eligibilityRules: next }); }} />
                <input className="input-sn py-1.5 text-xs sm:col-span-4" placeholder={t('adminSchemes.ruleMsg')} value={rule.message} onChange={(e) => { const next = [...form.eligibilityRules]; next[idx].message = e.target.value; setForm({ ...form, eligibilityRules: next }); }} />
                <button type="button" onClick={() => setForm({ ...form, eligibilityRules: form.eligibilityRules.filter((_, i) => i !== idx) })} className="p-1.5 text-coral-600 justify-self-end sm:col-span-1"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>

          {/* Inline Required Documents */}
          <div className="space-y-2.5 pt-3 border-t border-stone-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-sm">{t('adminSchemes.docsTitle')}</h3>
              <button type="button" onClick={() => setForm({ ...form, requiredDocuments: [...form.requiredDocuments, { key: 'marksheet', label: 'Latest Academic Marksheet', required: true }] })} className="text-xs font-semibold text-[#0F766E] inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> {t('adminSchemes.addDoc')}
              </button>
            </div>
            {form.requiredDocuments.map((d, idx) => (
              <div key={idx} className="flex flex-wrap sm:flex-nowrap gap-2 items-center bg-[#FAF7F2] dark:bg-slate-800/60 p-2.5 rounded-xl">
                <select className="input-sn py-1.5 text-xs flex-1" value={d.key} onChange={(e) => { const next = [...form.requiredDocuments]; next[idx].key = e.target.value; next[idx].label = t(`options.docs.${e.target.value}`, e.target.value); setForm({ ...form, requiredDocuments: next }); }}>
                  {DOC_KEYS.map((k) => <option key={k} value={k}>{optLabel('docs', k, t)}</option>)}
                </select>
                <label className="inline-flex items-center gap-1.5 text-xs shrink-0"><input type="checkbox" checked={d.required} onChange={(e) => { const next = [...form.requiredDocuments]; next[idx].required = e.target.checked; setForm({ ...form, requiredDocuments: next }); }} /> {t('adminSchemes.docRequired')}</label>
                <button type="button" onClick={() => setForm({ ...form, requiredDocuments: form.requiredDocuments.filter((_, i) => i !== idx) })} className="p-1.5 text-coral-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setForm(null)} className="btn-outline">{t('adminSchemes.cancel')}</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? t('adminSchemes.saving') : t('adminSchemes.save')}</button>
          </div>
        </form>
      )}

      {/* Scheme cards list */}
      {schemes.length === 0 ? (
        <EmptyState title={t('adminSchemes.emptyTitle')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schemes.map((s) => (
            <div key={s._id} className="card-sn p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="badge-teal">{s.code}</span>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${s.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-200 text-slate-600'}`}>
                    {s.isActive ? t('adminSchemes.active') : t('adminSchemes.inactive')}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-white">{getSchemeLocalized(s, t).name}</h3>
                <p className="text-xs text-slate-500 mt-1">{s.eligibilityRules?.length || 0} {t('adminSchemes.rulesTitle')} · {s.requiredDocuments?.length || 0} {t('adminSchemes.docsTitle')} · ₹{Number(s.stipendAmountPerYear || 0).toLocaleString('en-IN')}{t('schemesSection.perYear')}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(s)} className="btn-outline py-1.5 px-3 text-xs"><Edit2 className="w-3.5 h-3.5" /> {t('adminSchemes.editBtn')}</button>
                <button onClick={() => handleDelete(s._id)} className="btn-outline py-1.5 px-3 text-xs text-coral-700 border-coral-200"><Trash2 className="w-3.5 h-3.5" /> {t('adminSchemes.deleteBtn')}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminScholarships;
