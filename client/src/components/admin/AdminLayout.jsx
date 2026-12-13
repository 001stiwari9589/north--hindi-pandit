import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Calendar, Sparkles, Users, Star, Image as ImageIcon,
  Settings, Globe, FileText, KeyRound, LogOut, Menu, X, Eye, EyeOff, ShieldCheck, ExternalLink
} from 'lucide-react';
import { adminFetch } from '../../utils/adminApi';
import { ToastBanner, LoadingSkeleton } from './AdminShared';
import { DashboardView, BookingsView, ServicesView, PanditsView } from './AdminModulesA';
import {
  ReviewsView, GalleryView, SettingsView, SeoView, BlogView, ChangePasswordView
} from './AdminModulesB';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings & Enquiries', icon: Calendar },
  { id: 'services', label: 'Services / Pujas', icon: Sparkles },
  { id: 'pandits', label: 'Pandits', icon: Users },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'settings', label: 'Settings & Banner', icon: Settings },
  { id: 'seo', label: 'SEO Manager', icon: Globe },
  { id: 'blog', label: 'Blog / Articles', icon: FileText },
  { id: 'password', label: 'Change Password', icon: KeyRound }
];

export default function AdminLayout() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Login form state (no hardcoded password)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Inject noindex, nofollow meta tag & remove public body bottom-padding on /admin
  useEffect(() => {
    document.title = 'Admin Panel | North Hindi Pandit';
    const prevPaddingBottom = document.body.style.paddingBottom;
    document.body.style.paddingBottom = '0px';
    let robotsMeta = document.querySelector('meta[name="robots"]');
    const prevContent = robotsMeta?.getAttribute('content') || '';
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');
    return () => {
      document.body.style.paddingBottom = prevPaddingBottom;
      if (prevContent) robotsMeta?.setAttribute('content', prevContent);
    };
  }, []);

  useEffect(() => {
    adminFetch('/me')
      .then((res) => setUser(res.user || null))
      .catch(() => setUser(null))
      .finally(() => setCheckingAuth(false));
  }, []);

  // Lock background scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevBody = document.body.style.overflow;
    const prevHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBody;
      document.documentElement.style.overflow = prevHtml;
    };
  }, [mobileMenuOpen]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await adminFetch('/login', {
        method: 'POST',
        body: { username: username.trim(), password }
      });
      setUser(res.user);
      setPassword('');
      notify('Welcome back!');
    } catch (err) {
      setLoginError(err.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await adminFetch('/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    notify('Logged out');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <LoadingSkeleton rows={3} />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#800020] text-white flex items-center justify-center shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">North Hindi Pandit Admin</h1>
            <p className="text-xs text-slate-500">Sign in with your administrator credentials</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#800020] focus:ring-2 focus:ring-[#800020]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-xl bg-[#800020] hover:bg-[#660019] text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <a href="/" className="text-xs text-slate-500 hover:text-[#800020] inline-flex items-center gap-1">
              ← Back to Public Website
            </a>
          </div>
        </div>
      </div>
    );
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="h-dvh overflow-hidden bg-slate-50 flex flex-col lg:flex-row text-slate-900">
      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      {/* Desktop Sidebar (Fixed height, never scrolls with main dashboard) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-slate-200 shrink-0 h-full overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#800020] text-white flex items-center justify-center font-bold">
            ॐ
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-slate-900 truncate">North Hindi Pandit</p>
            <p className="text-[11px] text-slate-500 truncate">Admin CMS • {user.username}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2.5 transition-colors ${
                  active
                    ? 'bg-[#800020] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-1.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-2"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Live Website
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg border border-slate-200 text-slate-700"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-slate-900">{currentNav.label}</span>
        </div>
        <button type="button" onClick={handleLogout} className="text-xs font-semibold text-rose-600 px-2.5 py-1.5 rounded-lg bg-rose-50">
          Logout
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl z-10">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-900">ॐ Admin Menu</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2.5 ${
                      active ? 'bg-[#800020] text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area (Independent vertical scroll) */}
      <main className="flex-1 min-w-0 h-full overflow-y-auto overflow-x-hidden p-3.5 sm:p-6 lg:p-8 pb-20 lg:pb-8">
        <div className="max-w-6xl mx-auto space-y-5 min-w-0">
          <div className="hidden lg:flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{currentNav.label}</h1>
              <p className="text-xs text-slate-500">Manage North Hindi Pandit website content &amp; enquiries</p>
            </div>
          </div>

          {activeTab === 'dashboard' && <DashboardView onNavigate={setActiveTab} notify={notify} />}
          {activeTab === 'bookings' && <BookingsView notify={notify} />}
          {activeTab === 'services' && <ServicesView notify={notify} />}
          {activeTab === 'pandits' && <PanditsView notify={notify} />}
          {activeTab === 'reviews' && <ReviewsView notify={notify} />}
          {activeTab === 'gallery' && <GalleryView notify={notify} />}
          {activeTab === 'settings' && <SettingsView notify={notify} />}
          {activeTab === 'seo' && <SeoView notify={notify} />}
          {activeTab === 'blog' && <BlogView notify={notify} />}
          {activeTab === 'password' && <ChangePasswordView notify={notify} />}
        </div>
      </main>

      {/* Mobile Bottom Quick Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex justify-around py-1.5 z-30">
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'bookings', label: 'Leads', icon: Calendar },
          { id: 'services', label: 'Pujas', icon: Sparkles },
          { id: 'settings', label: 'Settings', icon: Settings }
        ].map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold ${
                active ? 'text-[#800020]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
