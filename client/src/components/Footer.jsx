import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-stone-200 dark:border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F766E] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-extrabold text-lg text-slate-900 dark:text-white">
              Scholar<span className="text-[#0F766E] dark:text-tealbrand-400">Nest</span>
            </span>
          </Link>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">{t('footer.about')}</p>
        </div>

        <div>
          <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3">{t('footer.links')}</h4>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li><Link to="/" className="hover:text-[#0F766E]">{t('nav.home')}</Link></li>
            <li><a href="/#scholarships" className="hover:text-[#0F766E]">{t('nav.scholarships')}</a></li>
            <li><Link to="/eligibility" className="hover:text-[#0F766E]">{t('nav.eligibility')}</Link></li>
            <li><Link to="/register" className="hover:text-[#0F766E]">{t('nav.register')}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white mb-3">{t('footer.noticeTitle')}</h4>
          <div className="rounded-xl bg-[#FAF7F2] dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700 p-3.5 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
            <span>{t('footer.noticeBody')}</span>
          </div>
        </div>
      </div>
      <div className="border-t border-stone-100 dark:border-slate-800 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
        © {new Date().getFullYear()} {t('footer.copyright')}
      </div>
    </footer>
  );
};

export default Footer;
