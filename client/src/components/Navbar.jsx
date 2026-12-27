import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Home, LayoutDashboard, LogOut, Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  const { pathname } = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, setLang, t, languages } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const homeTarget = user?.role === 'admin' ? '/admin' : '/student';
  const navItems = [
    { to: '/', label: t('nav.home'), icon: Home, end: true },
    { to: '/eligibility', label: t('nav.eligibility'), icon: Sparkles }
  ];

  useEffect(() => {
    setMenuOpen(false);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !open) return;
    const onDocClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMenuOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('touchstart', onDocClick);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('touchstart', onDocClick);
    };
  }, [menuOpen, open]);

  const handleLogout = () => {
    logout();
    setOpen(false);
    setMenuOpen(false);
    navigate('/');
  };

  const linkCls = ({ isActive }) =>
    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? 'text-[#0F766E] dark:text-tealbrand-300 bg-tealbrand-50 dark:bg-tealbrand-900/30 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:text-[#0F766E] dark:hover:text-tealbrand-300 hover:bg-stone-100 dark:hover:bg-slate-800'
    }`;

  return (
    <header ref={headerRef} className="sticky top-0 z-40 bg-[#FAF7F2]/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-stone-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={menuOpen}
              className={`p-2 rounded-xl border transition-colors ${
                menuOpen
                  ? 'border-[#0F766E] bg-tealbrand-50 dark:bg-tealbrand-900/30 text-[#0F766E] dark:text-tealbrand-300'
                  : 'border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-[#0F766E] hover:border-[#0F766E]/50'
              }`}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {menuOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 shadow-lift p-2 space-y-1">
                {navItems.map(({ to, label, icon: Icon, end }) => (
                  <NavLink key={to} to={to} end={end} className={linkCls} onClick={() => setMenuOpen(false)}>
                    <Icon className="w-4 h-4 shrink-0" /> {label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#0F766E] flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <span className="font-heading font-extrabold text-lg text-slate-900 dark:text-white">
                Scholar<span className="text-[#0F766E] dark:text-tealbrand-400">Nest</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('brand.portalSub')}
              </span>
            </div>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
            {languages.map((l) => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                title={l.name}
                className={`h-7 min-w-[2.1rem] px-2 inline-flex items-center justify-center rounded-lg font-semibold leading-none transition-colors ${
                  l.code === 'kn' ? 'text-[13px]' : 'text-xs'
                } ${
                  lang === l.code ? 'bg-[#0F766E] text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            onClick={toggleTheme}
            aria-label={isDark ? t('common.lightMode') : t('common.darkMode')}
            className="p-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-[#0F766E]"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAuthenticated ? (
            <>
              <Link to={homeTarget} className="btn-primary py-2 px-4">
                <LayoutDashboard className="w-4 h-4" /> {t('nav.dashboard')}
              </Link>
              <button onClick={handleLogout} className="btn-outline py-2 px-3" aria-label={t('nav.logout')}>
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => isActive ? 'btn-primary py-2 px-4' : 'btn-outline py-2 px-4'}>{t('nav.login')}</NavLink>
              <NavLink to="/register" className={({ isActive }) => isActive ? 'btn-accent py-2 px-4' : 'btn-primary py-2 px-4'}>{t('nav.register')}</NavLink>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <button onClick={toggleTheme} aria-label={isDark ? t('common.lightMode') : t('common.darkMode')} className="p-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setOpen((v) => !v)} aria-label="Menu" className="p-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-3">
          <div className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={linkCls} onClick={() => setOpen(false)}>
                <Icon className="w-4 h-4 shrink-0" /> {label}
              </NavLink>
            ))}
          </div>
          <div className="flex gap-1.5 pt-2 border-t border-stone-100 dark:border-slate-800">
            {languages.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${lang === l.code ? 'bg-[#0F766E] text-white' : 'bg-stone-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                {l.name}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 pt-2 border-t border-stone-100 dark:border-slate-800">
            {isAuthenticated ? (
              <>
                <Link to={homeTarget} onClick={() => setOpen(false)} className="btn-primary w-full">{t('nav.dashboard')}</Link>
                <button onClick={handleLogout} className="btn-outline w-full">{t('nav.logout')}</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn-outline w-full">{t('nav.login')}</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full">{t('nav.register')}</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
