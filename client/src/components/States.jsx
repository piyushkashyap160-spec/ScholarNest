import React from 'react';
import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const LoadingState = ({ label }) => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Loader2 className="w-8 h-8 text-[#0F766E] dark:text-tealbrand-400 animate-spin mb-3" />
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label || t('common.loading')}</p>
    </div>
  );
};

export const SkeletonCard = () => (
  <div className="card-sn p-6 animate-pulse space-y-4">
    <div className="flex items-center justify-between">
      <div className="h-5 w-20 bg-stone-200 dark:bg-slate-800 rounded-full" />
      <div className="h-5 w-16 bg-stone-200 dark:bg-slate-800 rounded-full" />
    </div>
    <div className="h-6 w-3/4 bg-stone-200 dark:bg-slate-800 rounded-lg" />
    <div className="space-y-2">
      <div className="h-4 w-full bg-stone-200 dark:bg-slate-800 rounded" />
      <div className="h-4 w-5/6 bg-stone-200 dark:bg-slate-800 rounded" />
    </div>
    <div className="pt-3 flex justify-between items-center border-t border-stone-100 dark:border-slate-800">
      <div className="h-5 w-24 bg-stone-200 dark:bg-slate-800 rounded" />
      <div className="h-9 w-28 bg-stone-200 dark:bg-slate-800 rounded-xl" />
    </div>
  </div>
);

export const EmptyState = ({ title = 'Nothing here yet', description = '', action = null, icon: Icon = Inbox }) => (
  <div className="card-sn py-14 px-6 text-center flex flex-col items-center">
    <div className="w-12 h-12 rounded-2xl bg-tealbrand-50 dark:bg-tealbrand-900/30 text-[#0F766E] dark:text-tealbrand-300 flex items-center justify-center mb-4">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{title}</h3>
    {description && <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => {
  const { t } = useLanguage();
  return (
    <div className="card-sn py-12 px-6 text-center flex flex-col items-center border-coral-200 dark:border-coral-700/50">
      <div className="w-12 h-12 rounded-2xl bg-coral-50 dark:bg-coral-700/20 text-[#E55A47] dark:text-coral-300 flex items-center justify-center mb-4">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{t('common.unableToLoad')}</h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md">{message || t('common.error')}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline mt-5">
          <RefreshCw className="w-4 h-4" />
          {t('common.retry')}
        </button>
      )}
    </div>
  );
};
