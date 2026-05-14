import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen, Menu, X, LogOut, User, Crown, LayoutDashboard,
  Library, CalendarDays, Shield, CreditCard, Moon, Sun
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isPremium, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const navLink = (to, label, icon) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200
          ${active
            ? 'bg-primary-100 text-primary-700'
            : 'text-slate-600 hover:text-primary-600 hover:bg-primary-50'
          }`}
      >
        {icon}
        {label}
      </Link>
    );
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-slate-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2 sm:gap-3 group" onClick={() => setMobileOpen(false)}>
            <img src="/logo.png" alt="PaperVault Logo" className="w-10 h-10 object-cover rounded-xl drop-shadow-md group-hover:scale-105 transition-transform duration-300" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
            <div className="hidden w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl items-center justify-center shadow-lg shadow-primary-500/25 group-hover:scale-105 transition-transform duration-300">
              <Library className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
              Paper<span className="text-primary-600">Vault</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {isAuthenticated && (
              <>
                {navLink('/dashboard', 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
                {navLink('/vault', 'The Vault', <Library className="w-4 h-4" />)}
                {navLink('/planner', 'Planner', <CalendarDays className="w-4 h-4" />)}
                {navLink('/pricing', 'Pricing', <CreditCard className="w-4 h-4" />)}
                {isAdmin && navLink('/admin', 'Admin', <Shield className="w-4 h-4" />)}
              </>
            )}
          </div>

          {/* Desktop right */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {isPremium && (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-900 text-xs font-bold rounded-full">
                    <Crown className="w-3 h-3" /> PREMIUM
                  </span>
                )}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-xl">
                  <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-violet-600 rounded-lg flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">{user?.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all duration-200"
                >
                  Get Started
                </Link>
              </>
            )}
            {/* Theme Toggle */}
            <button 
              onClick={() => setIsDark(!isDark)} 
              className="hidden md:flex p-2 ml-1 text-slate-500 hover:text-primary-600 bg-slate-100 hover:bg-primary-50 rounded-xl transition-colors"
              title="Toggle Dark Mode"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-slate-600 hover:text-primary-600 rounded-xl hover:bg-primary-50 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          {/* Mobile Theme Toggle */}
          <button 
            onClick={() => setIsDark(!isDark)} 
            className="md:hidden p-2 text-slate-500 hover:text-primary-600 rounded-xl transition-colors"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/50 bg-white/95 backdrop-blur-lg">
          <div className="px-4 py-4 space-y-1">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 px-3 py-3 mb-3 bg-slate-50 rounded-xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-violet-600 rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  {isPremium && (
                    <span className="ml-auto flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-900 text-xs font-bold rounded-full">
                      <Crown className="w-3 h-3" /> PRO
                    </span>
                  )}
                </div>
                {navLink('/dashboard', 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
                {navLink('/vault', 'The Vault', <Library className="w-4 h-4" />)}
                {navLink('/planner', 'Planner', <CalendarDays className="w-4 h-4" />)}
                {navLink('/pricing', 'Pricing', <CreditCard className="w-4 h-4" />)}
                {isAdmin && navLink('/admin', 'Admin', <Shield className="w-4 h-4" />)}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-3 py-2 mt-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-primary-50 rounded-xl"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2.5 text-sm font-semibold text-center text-white bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
