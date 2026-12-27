import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckSquare,
  Compass,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  Sparkles,
  Sun,
  User,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const navByRole = {
  student: [
    { to: '/student', key: 'sidebar.studentHome', icon: LayoutDashboard, end: true },
    { to: '/applications', key: 'sidebar.myApplications', icon: FileText },
    { to: '/eligibility', key: 'sidebar.checkEligibility', icon: Sparkles },
    { to: '/', key: 'sidebar.browse', icon: Compass, end: true },
    { to: '/profile', key: 'sidebar.profile', icon: User }
  ],
  admin: [
    { to: '/admin', key: 'sidebar.adminReview', icon: CheckSquare, end: true },
    { to: '/admin/scholarships', key: 'sidebar.adminScholarships', icon: FolderKanban },
    { to: '/admin/merit-list', key: 'sidebar.meritList', icon: Award },
    { to: '/admin/students', key: 'sidebar.adminStudents', icon: Users },
    { to: '/', key: 'sidebar.browse', icon: Compass, end: true }
  ]
};

const Sidebar = ({ mobileOpen = false, onClose }) => {
  const { user, logout } = useAuth();
  const { lang, setLang, t, languages } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const items = navByRole[user?.role] || navByRole.student;

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate('/');
  };

  const content = (
    <div className="flex flex-col h-full w-64 bg-white dark:bg-slate-900 border-r border-stone-200 dark:border-slate-800">
      <div className="h-16 px-5 flex items-center justify-between border-b border-stone-100 dark:border-slate-800">
        <Link to="/" onClick={onClose} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0F766E] flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <span className="font-heading font-extrabold text-base text-slate-900 dark:text-white">
            Scholar<span className="text-[#0F766E] dark:text-tealbrand-400">Nest</span>
          </span>
        </Link>
        {onClose && (
          <button onClick={onClose} aria-label="Close" className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-stone-100 dark:hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="px-4 pt-4 pb-2">
        <div className="rounded-xl bg-[#FAF7F2] dark:bg-slate-800/70 p-3 border border-stone-200/70 dark:border-slate-700">
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{user?.name}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {t(`sidebar.${user?.role || 'student'}`)} · {t('sidebar.portal')}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 hover:text-[#0F766E]'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t(item.key)}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-stone-100 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                title={l.name}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold ${
                  lang === l.code ? 'bg-[#0F766E] text-white' : 'bg-stone-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            onClick={toggleTheme}
            aria-label={isDark ? t('common.lightMode') : t('common.darkMode')}
            className="p-1.5 rounded-lg bg-stone-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0F766E]"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-coral-700 dark:text-coral-300 bg-coral-50 dark:bg-coral-700/20 hover:bg-coral-100 transition-colors"
        >
          <LogOut className="w-4 h-4" /> {t('nav.logout')}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">{content}</aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={onClose} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
