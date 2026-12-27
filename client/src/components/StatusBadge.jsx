import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const STYLES = {
  Submitted: 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800',
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800',
  Rejected: 'bg-coral-50 text-coral-700 border border-coral-200 dark:bg-coral-700/20 dark:text-coral-300 dark:border-coral-700/50'
};

const StatusBadge = ({ status }) => {
  const { t } = useLanguage();
  const cls = STYLES[status] || STYLES.Submitted;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {t(`options.statuses.${status}`, status)}
    </span>
  );
};

export default StatusBadge;
