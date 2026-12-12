import React, { useState, useEffect, useMemo } from 'react';
import {
  X, RefreshCw, Phone, MessageSquare, Database, Search, Calendar, MapPin,
  Lock, ShieldCheck, LogOut, KeyRound, Download, Trash2, CheckCircle2,
  Clock, Users, Star, Inbox, Sparkles, UserCheck, Eye, EyeOff
} from 'lucide-react';

const BOOKING_STATUSES = [
  'Pending Confirmation',
  'Confirmed',
  'Completed',
  'Cancelled'
];

const INQUIRY_STATUSES = ['New', 'Contacted', 'Resolved'];

const STATUS_BADGE_STYLES = {
  'Pending Confirmation': 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  'Confirmed': 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
  'Completed': 'bg-sky-500/20 text-sky-200 border-sky-400/40',
  'Cancelled': 'bg-rose-500/20 text-rose-200 border-rose-400/40',
  'New': 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  'Contacted': 'bg-sky-500/20 text-sky-200 border-sky-400/40',
  'Resolved': 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
};

export default function AdminModal({ isOpen, onClose }) {
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'inquiries' | 'reviews'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem('pandit_admin_key') || '');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [authError, setAuthError] = useState('');
  const [toast, setToast] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [panditDrafts, setPanditDrafts] = useState({});

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const fetchAllData = async (keyToUse = adminKey) => {
    if (!keyToUse) return;
    setLoading(true);
    setAuthError('');
    try {
      const headers = { 'x-admin-key': keyToUse };
      const [bRes, iRes, rRes] = await Promise.all([
        fetch('/api/bookings', { headers }),
        fetch('/api/inquiries', { headers }),
        fetch('/api/reviews')
      ]);

      if (bRes.ok) {
        const bData = await bRes.json();
        const list = Array.isArray(bData) ? bData : [];
        setBookings(list);
        const drafts = {};
        list.forEach((b) => {
          const id = b.bookingId || b._id;
          if (id) drafts[id] = b.assignedPandit || '';
        });
        setPanditDrafts(drafts);

        if (iRes.ok) {
          const iData = await iRes.json();
          setInquiries(Array.isArray(iData) ? iData : []);
        }
        if (rRes.ok) {
          const rData = await rRes.json();
          setReviews(Array.isArray(rData) ? rData : []);
        }

        setIsAuthenticated(true);
        sessionStorage.setItem('pandit_admin_key', keyToUse);
      } else if (bRes.status === 401 || bRes.status === 403) {
        setIsAuthenticated(false);
        sessionStorage.removeItem('pandit_admin_key');
        setAuthError('Access Denied: Invalid Security Key.');
      } else {
        setIsAuthenticated(false);
        setAuthError(`Backend server not reachable (HTTP ${bRes.status}). Make sure "npm run server" is running on port 5000.`);
      }
    } catch (err) {
      console.error('Error fetching admin data', err);
      setAuthError('Network error connecting to database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const savedKey = sessionStorage.getItem('pandit_admin_key');
      if (savedKey) {
        setAdminKey(savedKey);
        fetchAllData(savedKey);
      } else {
        setIsAuthenticated(false);
        setKeyInput('');
        setAuthError('');
      }
    }
  }, [isOpen]);

  // Lock background html + body scroll when admin modal is open (desktop & mobile)
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevTouchAction = document.body.style.touchAction;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.touchAction = prevTouchAction;
    };
  }, [isOpen]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setAuthError('Please enter the Admin Security Key.');
      return;
    }
    setAdminKey(keyInput.trim());
    fetchAllData(keyInput.trim());
  };

  const handleLogout = () => {
    sessionStorage.removeItem('pandit_admin_key');
    setAdminKey('');
    setKeyInput('');
    setIsAuthenticated(false);
    setBookings([]);
    setInquiries([]);
    setReviews([]);
  };

  const handleBookingUpdate = async (id, payload) => {
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBookings((prev) =>
          prev.map((b) => ((b.bookingId || b._id) === id ? { ...b, ...payload } : b))
        );
        showToast('Booking updated successfully');
      } else {
        showToast(data.message || 'Update failed', 'error');
      }
    } catch {
      showToast('Network error updating booking', 'error');
    }
  };

  const handleDeleteBooking = async (id) => {
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey }
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => (b.bookingId || b._id) !== id));
        setConfirmDeleteId(null);
        showToast('Booking deleted');
      }
    } catch {
      showToast('Failed to delete booking', 'error');
    }
  };

  const handleInquiryStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setInquiries((prev) =>
          prev.map((inq) => ((inq.inquiryId || inq._id) === id ? { ...inq, status } : inq))
        );
        showToast(`Inquiry marked as ${status}`);
      }
    } catch {
      showToast('Failed to update inquiry', 'error');
    }
  };

  const handleDeleteInquiry = async (id) => {
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey }
      });
      if (res.ok) {
        setInquiries((prev) => prev.filter((inq) => (inq.inquiryId || inq._id) !== id));
        setConfirmDeleteId(null);
        showToast('Inquiry removed');
      }
    } catch {
      showToast('Failed to delete inquiry', 'error');
    }
  };

  const handleDeleteReview = async (id) => {
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': adminKey }
      });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => (r.id || r._id) !== id));
        setConfirmDeleteId(null);
        showToast('Review deleted');
      }
    } catch {
      showToast('Failed to delete review', 'error');
    }
  };

  const filteredBookings = useMemo(() => {
    const q = search.toLowerCase().trim();
    return bookings.filter((b) => {
      const status = b.status || 'Pending Confirmation';
      if (statusFilter !== 'All' && status !== statusFilter) return false;
      if (!q) return true;
      return (
        (b.devoteeName && b.devoteeName.toLowerCase().includes(q)) ||
        (b.phoneNumber && b.phoneNumber.includes(q)) ||
        (b.pujaType && b.pujaType.toLowerCase().includes(q)) ||
        (b.cityArea && b.cityArea.toLowerCase().includes(q)) ||
        (b.bookingId && b.bookingId.toLowerCase().includes(q))
      );
    });
  }, [bookings, search, statusFilter]);

  const filteredInquiries = useMemo(() => {
    const q = search.toLowerCase().trim();
    return inquiries.filter((inq) => {
      if (!q) return true;
      return (
        (inq.name && inq.name.toLowerCase().includes(q)) ||
        (inq.phone && inq.phone.includes(q)) ||
        (inq.preferredPuja && inq.preferredPuja.toLowerCase().includes(q)) ||
        (inq.message && inq.message.toLowerCase().includes(q))
      );
    });
  }, [inquiries, search]);

  const filteredReviews = useMemo(() => {
    const q = search.toLowerCase().trim();
    return reviews.filter((r) => {
      if (!q) return true;
      return (
        (r.name && r.name.toLowerCase().includes(q)) ||
        (r.loc && r.loc.toLowerCase().includes(q)) ||
        (r.puja && r.puja.toLowerCase().includes(q)) ||
        (r.text && r.text.toLowerCase().includes(q))
      );
    });
  }, [reviews, search]);

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => !b.status || b.status === 'Pending Confirmation').length;
    const confirmed = bookings.filter(
      (b) => b.status === 'Confirmed' || b.status === 'Completed'
    ).length;
    return {
      totalBookings: bookings.length,
      pending,
      confirmed,
      inquiriesCount: inquiries.length
    };
  }, [bookings, inquiries]);

  const exportBookingsCSV = () => {
    const headers = ['Booking ID', 'Devotee Name', 'Phone', 'Puja Type', 'Puja Date', 'City/Area', 'Status', 'Assigned Pandit', 'Created At'];
    const rows = filteredBookings.map((b) => [
      b.bookingId || '',
      `"${(b.devoteeName || '').replace(/"/g, '""')}"`,
      `"${(b.phoneNumber || '').replace(/"/g, '""')}"`,
      `"${(b.pujaType || '').replace(/"/g, '""')}"`,
      `"${(b.pujaDate || '').replace(/"/g, '""')}"`,
      `"${(b.cityArea || '').replace(/"/g, '""')}"`,
      `"${(b.status || 'Pending Confirmation').replace(/"/g, '""')}"`,
      `"${(b.assignedPandit || '').replace(/"/g, '""')}"`,
      b.createdAt ? new Date(b.createdAt).toLocaleString('en-IN') : ''
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pandit-bookings-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Bookings CSV downloaded');
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center sm:p-4 bg-[#140307]/85 backdrop-blur-md admin-backdrop-in overscroll-none"
      style={{ touchAction: 'none' }}
    >
      <div
        className={`w-full h-full sm:h-auto sm:max-h-[92vh] ${
          isAuthenticated ? 'sm:max-w-6xl' : 'sm:max-w-lg'
        } bg-gradient-to-b from-[#3A0B16] via-[#2B060F] to-[#1E040A] sm:rounded-2xl shadow-2xl border border-[#E8C37D]/30 overflow-hidden flex flex-col text-white admin-panel-in`}
        style={{ fontFamily: 'var(--font-sans)', touchAction: 'auto' }}
      >
        {/* Top Royal Maroon & Temple Gold Header */}
        <div
          className="bg-gradient-to-r from-[#4A0E1B] via-[#5C1222] to-[#3B0813] border-b border-[#E8C37D]/25 flex items-center justify-between gap-3 shrink-0"
          style={{ padding: '14px 20px' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F3D58D] to-[#C8963E] text-[#2A040C] flex items-center justify-center shadow-lg shrink-0">
              {isAuthenticated ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h3
                className="font-bold text-base sm:text-lg text-[#F7E3B5] truncate flex items-center gap-2"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                <span>ॐ Acharya Admin Portal</span>
              </h3>
              <p className="text-[11px] sm:text-xs text-[#E8C37D]/75 truncate">
                {isAuthenticated
                  ? 'North Hindi Pandit • Live Bookings, Inquiries & Reviews'
                  : 'Authorized Access Only • Protected Database'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && (
              <>
                <button
                  onClick={() => fetchAllData(adminKey)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-[#E8C37D]/20 border border-[#E8C37D]/25 text-[#F7E3B5] transition-all"
                  title="Refresh Data"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  onClick={handleLogout}
                  className="px-2.5 sm:px-3 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/30 text-rose-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                  title="Lock Portal"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/85 hover:text-white transition-all"
              aria-label="Close Admin Portal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`mx-4 sm:mx-6 mt-3 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 border shadow-lg admin-card-in ${
              toast.type === 'error'
                ? 'bg-rose-500/20 border-rose-400/40 text-rose-100'
                : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-100'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast.msg}</span>
          </div>
        )}

        {/* Auth Gate vs Full Dashboard */}
        {!isAuthenticated ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center overflow-y-auto" style={{ padding: '28px 20px' }}>
            <div
              className="w-full max-w-md bg-white/[0.06] backdrop-blur-md border border-[#E8C37D]/30 rounded-2xl shadow-2xl admin-card-in"
              style={{ padding: '28px 24px' }}
            >
              <div
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F3D58D] to-[#C8963E] text-[#2A040C] flex items-center justify-center shadow-lg"
                style={{ margin: '0 auto 16px' }}
              >
                <KeyRound className="w-7 h-7" />
              </div>
              <h4
                className="text-xl sm:text-2xl font-bold text-[#F7E3B5]"
                style={{ fontFamily: 'var(--font-serif)', marginBottom: '8px' }}
              >
                Admin Security Verification
              </h4>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed" style={{ marginBottom: '22px' }}>
                Devotee bookings, phone numbers, aur inquiries ko dekhne ke liye apna private Admin Security Key darj karein.
              </p>

              <form onSubmit={handleLogin} className="text-left" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label
                    className="block text-[11px] font-bold uppercase tracking-wider text-[#E8C37D]"
                    style={{ marginBottom: '6px' }}
                  >
                    Admin Security Key
                  </label>
                  <div className="relative">
                    <input
                      type={showKey ? 'text' : 'password'}
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      placeholder="Enter security key..."
                      className="w-full rounded-xl bg-[#1A0308]/80 border border-[#E8C37D]/35 text-white placeholder-white/40 text-sm focus:outline-none focus:border-[#E8C37D] focus:ring-2 focus:ring-[#E8C37D]/25 transition-all"
                      style={{ padding: '11px 42px 11px 14px' }}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#E8C37D]/80 hover:text-[#F7E3B5]"
                      aria-label={showKey ? 'Hide key' : 'Show key'}
                    >
                      {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <div
                    className="rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-medium"
                    style={{ padding: '10px 12px' }}
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-gradient-to-r from-[#EA580C] via-[#E89B3C] to-[#D4AF37] text-[#1A0408] font-bold text-sm shadow-lg hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
                  style={{ padding: '12px 16px' }}
                >
                  {loading ? 'Verifying...' : 'Unlock Admin Dashboard'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Summary KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 px-4 sm:px-6 pt-4 pb-3 shrink-0">
              <div className="bg-white/[0.06] border border-[#E8C37D]/20 rounded-xl p-3 flex items-center gap-3 admin-card-in">
                <div className="w-9 h-9 rounded-lg bg-[#E8C37D]/15 text-[#F3D58D] flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-white/65 truncate">Total Bookings</p>
                  <p className="text-lg sm:text-xl font-bold text-white leading-tight">{stats.totalBookings}</p>
                </div>
              </div>

              <div className="bg-white/[0.06] border border-amber-400/25 rounded-xl p-3 flex items-center gap-3 admin-card-in" style={{ animationDelay: '50ms' }}>
                <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-white/65 truncate">Pending Action</p>
                  <p className="text-lg sm:text-xl font-bold text-amber-300 leading-tight">{stats.pending}</p>
                </div>
              </div>

              <div className="bg-white/[0.06] border border-emerald-400/25 rounded-xl p-3 flex items-center gap-3 admin-card-in" style={{ animationDelay: '100ms' }}>
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-white/65 truncate">Confirmed / Done</p>
                  <p className="text-lg sm:text-xl font-bold text-emerald-300 leading-tight">{stats.confirmed}</p>
                </div>
              </div>

              <div className="bg-white/[0.06] border border-sky-400/25 rounded-xl p-3 flex items-center gap-3 admin-card-in" style={{ animationDelay: '150ms' }}>
                <div className="w-9 h-9 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center shrink-0">
                  <Inbox className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-white/65 truncate">Inquiries</p>
                  <p className="text-lg sm:text-xl font-bold text-sky-300 leading-tight">{stats.inquiriesCount}</p>
                </div>
              </div>
            </div>

            {/* Tabs + Search + Export Bar */}
            <div className="px-4 sm:px-6 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 border-b border-[#E8C37D]/15 shrink-0">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
                {[
                  { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Calendar },
                  { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: Inbox },
                  { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setConfirmDeleteId(null);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#F3D58D] to-[#D4AF37] text-[#2A040C] shadow-md'
                          : 'bg-white/[0.06] text-white/75 hover:bg-white/10 hover:text-white border border-white/10'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-4 h-4 text-[#E8C37D]/70 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, phone, puja, city..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#190308]/80 border border-[#E8C37D]/25 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#E8C37D]"
                  />
                </div>

                {activeTab === 'bookings' && (
                  <button
                    onClick={exportBookingsCSV}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-[#E8C37D]/20 border border-[#E8C37D]/30 text-[#F7E3B5] text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all"
                    title="Export filtered bookings to Excel/CSV"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">CSV</span>
                  </button>
                )}
              </div>
            </div>

            {/* Status Filter Pills (Bookings Tab) */}
            {activeTab === 'bookings' && (
              <div className="px-4 sm:px-6 py-2.5 flex items-center gap-1.5 overflow-x-auto border-b border-white/10 bg-black/15 shrink-0">
                {['All', ...BOOKING_STATUSES].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                      statusFilter === st
                        ? 'bg-[#E8C37D] text-[#2A040C]'
                        : 'bg-white/[0.06] text-white/70 hover:bg-white/15'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}

            {/* Main Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
              {loading && bookings.length === 0 ? (
                <div className="py-16 text-center text-white/70 text-sm">
                  <RefreshCw className="w-7 h-7 animate-spin mx-auto mb-3 text-[#E8C37D]" />
                  Loading records...
                </div>
              ) : activeTab === 'bookings' ? (
                filteredBookings.length === 0 ? (
                  <div className="py-16 text-center text-white/60 text-sm">
                    Koi booking record nahi mila.
                  </div>
                ) : (
                  filteredBookings.map((b, idx) => {
                    const id = b.bookingId || b._id;
                    const status = b.status || 'Pending Confirmation';
                    const waText = `Namaste ${b.devoteeName || ''} Ji! North Hindi Pandit se aapki ${b.pujaType || 'Puja'} (${b.pujaDate || 'Scheduled'}) ke liye confirmation call/message hai.`;
                    return (
                      <div
                        key={id || idx}
                        className="bg-white/[0.06] hover:bg-white/[0.09] border border-[#E8C37D]/20 rounded-2xl p-4 transition-all admin-card-in"
                        style={{ animationDelay: `${Math.min(idx * 35, 250)}ms` }}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-base text-[#F7E3B5]">
                                {b.devoteeName || 'Devotee'}
                              </span>
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-black/30 text-[#E8C37D] border border-[#E8C37D]/20">
                                {b.bookingId || 'REF'}
                              </span>
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                  STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES['Pending Confirmation']
                                }`}
                              >
                                {status}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/80">
                              <span className="flex items-center gap-1 font-medium text-white">
                                <Sparkles className="w-3.5 h-3.5 text-[#E8C37D]" />
                                {b.pujaType || 'Vedic Puja'}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-[#E8C37D]/80" />
                                {b.pujaDate || 'Flexible'} {b.preferredTime ? `(${b.preferredTime})` : ''}
                              </span>
                              {b.cityArea && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-[#E8C37D]/80" />
                                  {b.cityArea}
                                </span>
                              )}
                              {b.createdAt && (
                                <span className="text-white/50">
                                  {new Date(b.createdAt).toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Controls: Status + Assign Pandit + Call/WA/Delete */}
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              value={status}
                              onChange={(e) => handleBookingUpdate(id, { status: e.target.value })}
                              className="px-2.5 py-1.5 rounded-lg bg-[#1A0308] border border-[#E8C37D]/35 text-xs text-white focus:outline-none focus:border-[#E8C37D]"
                              aria-label="Booking Status"
                            >
                              {BOOKING_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center bg-[#1A0308] border border-[#E8C37D]/25 rounded-lg overflow-hidden">
                              <UserCheck className="w-3.5 h-3.5 text-[#E8C37D]/70 ml-2 shrink-0" />
                              <input
                                type="text"
                                value={panditDrafts[id] ?? ''}
                                onChange={(e) =>
                                  setPanditDrafts((prev) => ({ ...prev, [id]: e.target.value }))
                                }
                                onBlur={() => {
                                  if ((panditDrafts[id] || '') !== (b.assignedPandit || '')) {
                                    handleBookingUpdate(id, { assignedPandit: panditDrafts[id] || '' });
                                  }
                                }}
                                placeholder="Assign Pandit..."
                                className="w-28 sm:w-32 px-2 py-1.5 bg-transparent text-xs text-white placeholder-white/35 focus:outline-none"
                              />
                            </div>

                            {b.phoneNumber && (
                              <>
                                <a
                                  href={`tel:${b.phoneNumber}`}
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 transition-all"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                  <span>Call</span>
                                </a>
                                <a
                                  href={`https://wa.me/91${b.phoneNumber.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(waText)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 rounded-lg bg-[#25D366]/85 hover:bg-[#25D366] text-[#082414] text-xs font-bold flex items-center gap-1 transition-all"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  <span>WA</span>
                                </a>
                              </>
                            )}

                            {confirmDeleteId === id ? (
                              <button
                                onClick={() => handleDeleteBooking(id)}
                                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all"
                              >
                                Confirm?
                              </button>
                            ) : (
                              <button
                                onClick={() => setConfirmDeleteId(id)}
                                className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/35 text-rose-300 border border-rose-400/25 transition-all"
                                title="Delete Booking"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )
              ) : activeTab === 'inquiries' ? (
                filteredInquiries.length === 0 ? (
                  <div className="py-16 text-center text-white/60 text-sm">
                    Abhi koi inquiry nahi hai.
                  </div>
                ) : (
                  filteredInquiries.map((inq, idx) => {
                    const id = inq.inquiryId || inq._id;
                    const status = inq.status || 'New';
                    return (
                      <div
                        key={id || idx}
                        className="bg-white/[0.06] border border-[#E8C37D]/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 admin-card-in"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm sm:text-base text-[#F7E3B5]">
                              {inq.name || 'Devotee'}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                                STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.New
                              }`}
                            >
                              {status}
                            </span>
                            {inq.preferredPuja && (
                              <span className="text-xs text-[#E8C37D]/90">{inq.preferredPuja}</span>
                            )}
                          </div>
                          {inq.message && (
                            <p className="text-xs text-white/75 line-clamp-2">{inq.message}</p>
                          )}
                          <p className="text-[11px] text-white/45">
                            {inq.phone} {inq.createdAt ? `• ${new Date(inq.createdAt).toLocaleString('en-IN')}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            value={status}
                            onChange={(e) => handleInquiryStatus(id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1A0308] border border-[#E8C37D]/35 text-xs text-white focus:outline-none"
                          >
                            {INQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          {inq.phone && (
                            <a
                              href={`tel:${inq.phone}`}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              <span>Call</span>
                            </a>
                          )}
                          {confirmDeleteId === id ? (
                            <button
                              onClick={() => handleDeleteInquiry(id)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                            >
                              Confirm?
                            </button>
                          ) : (
                            <button
                              onClick={() => setConfirmDeleteId(id)}
                              className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/35 text-rose-300 border border-rose-400/25"
                              title="Delete Inquiry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )
              ) : filteredReviews.length === 0 ? (
                <div className="py-16 text-center text-white/60 text-sm">
                  Koi review nahi mila.
                </div>
              ) : (
                filteredReviews.map((r, idx) => {
                  const id = r.id || r._id;
                  return (
                    <div
                      key={id || idx}
                      className="bg-white/[0.06] border border-[#E8C37D]/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 admin-card-in"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#F7E3B5]">{r.name}</span>
                          <span className="text-xs text-amber-300 font-semibold">
                            {'★'.repeat(Math.min(5, Math.max(1, Number(r.rating) || 5)))}
                          </span>
                          <span className="text-[11px] text-white/55">
                            {r.loc || 'Hyderabad'} • {r.puja || 'Vedic Puja'}
                          </span>
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed">{r.text}</p>
                      </div>

                      <div className="shrink-0">
                        {confirmDeleteId === id ? (
                          <button
                            onClick={() => handleDeleteReview(id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                          >
                            Confirm?
                          </button>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(id)}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/35 text-rose-300 border border-rose-400/25"
                            title="Delete Review"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
