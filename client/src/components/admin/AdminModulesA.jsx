import React, { useState, useEffect } from 'react';
import {
  Calendar, Clock, CheckCircle2, Inbox, Plus, Search, Download, Phone,
  MessageSquare, Trash2, Edit3, ExternalLink, Sparkles, Users
} from 'lucide-react';
import { adminFetch } from '../../utils/adminApi';
import RichTextEditor from './RichTextEditor';
import {
  LoadingSkeleton, EmptyState, Pagination, ConfirmDeleteModal, ImageUploader
} from './AdminShared';

const STATUS_OPTIONS = ['New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'];
const STATUS_STYLES = {
  New: 'bg-amber-50 text-amber-800 border-amber-200',
  'Pending Confirmation': 'bg-amber-50 text-amber-800 border-amber-200',
  Contacted: 'bg-sky-50 text-sky-800 border-sky-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Completed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200'
};

// ==========================================
// 1. DASHBOARD VIEW
// ==========================================
export function DashboardView({ onNavigate, notify }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/dashboard')
      .then((res) => setData(res))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={5} />;

  const stats = data?.stats || {};
  const latest = data?.latestEnquiries || [];
  const isTemporaryStorage =
    data?.storageMode === 'temporary' &&
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1';

  return (
    <div className="space-y-5">
      {isTemporaryStorage && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-900 leading-relaxed">
          <strong>Important Database Notice:</strong> Live site abhi temporary serverless memory par chal rahi hai, isliye page refresh karne par nayi enquiries hat sakti hain. Bookings ko hamesha save rakhne ke liye Vercel → Environment Variables mein <strong>MONGODB_URI</strong> (MongoDB Atlas) add karein.
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: 'Total Leads', value: stats.totalEnquiries || 0, icon: Inbox, color: 'text-[#800020] bg-[#800020]/10' },
          { label: 'New Today', value: stats.newToday || 0, icon: Sparkles, color: 'text-orange-600 bg-orange-50' },
          { label: 'Pending', value: stats.pending || 0, icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Confirmed', value: stats.completed || 0, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' }
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-5 shadow-xs flex items-center gap-3 sm:gap-4">
              <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0 ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-slate-500 leading-tight">{card.label}</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {[
          { label: 'All Bookings', tab: 'bookings', icon: Calendar },
          { label: `Services (${stats.totalServices || 0})`, tab: 'services', icon: Sparkles },
          { label: `Pandits (${stats.totalPandits || 0})`, tab: 'pandits', icon: Users },
          { label: 'Site Settings', tab: 'settings', icon: ExternalLink }
        ].map((q) => {
          const Icon = q.icon;
          return (
            <button
              key={q.tab}
              type="button"
              onClick={() => onNavigate(q.tab)}
              className="bg-white hover:bg-[#800020] hover:text-white group border border-slate-200 hover:border-[#800020] rounded-xl px-3.5 py-3 text-left flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-xs transition-all"
            >
              <Icon className="w-4 h-4 text-[#800020] group-hover:text-white shrink-0 transition-colors" />
              <span className="leading-tight">{q.label}</span>
            </button>
          );
        })}
      </div>

      {/* Recent Puja Bookings & Enquiries */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm sm:text-base">Recent Puja Bookings &amp; Enquiries</h3>
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className="text-xs font-semibold text-[#800020] hover:underline shrink-0"
          >
            View All →
          </button>
        </div>

        {latest.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No enquiries yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {latest.map((item) => {
              const cleanPhone = String(item.phone || '').replace(/\D/g, '').slice(-10);
              const waMsg = `Namaste ${item.name || ''} Ji! North Hindi Pandit se aapki ${item.pujaType || 'Puja'} enquiry ke liye sampark kar rahe hain.`;
              return (
                <div key={item.id} className="p-4 sm:px-5 hover:bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm sm:text-base">{item.name}</span>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[item.status] || STATUS_STYLES.New}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      <span className="font-semibold text-[#800020]">{item.pujaType}</span> • {item.pujaDate} • {item.area || 'Hyderabad'}
                    </p>
                  </div>

                  {item.phone && (
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`tel:${item.phone}`}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" /> Call
                      </a>
                      <a
                        href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(waMsg)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 2. ALL BOOKINGS & ENQUIRIES VIEW (Unified + Bulk Clear)
// ==========================================
export function BookingsView({ notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkConfirm, setBulkConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [notesDraft, setNotesDraft] = useState({});

  const loadBookings = async (p = page) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ search, status, date: dateFilter, page: String(p), limit: '15' });
      const res = await adminFetch(`/all-leads?${qs}`);
      setItems(res.items || []);
      setMeta({ total: res.total || 0, totalPages: res.totalPages || 1 });
      setSelectedIds([]);
      const drafts = {};
      (res.items || []).forEach((b) => {
        drafts[b.id] = b.notes || '';
      });
      setNotesDraft(drafts);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings(1);
    setPage(1);
  }, [search, status, dateFilter]);

  const updateLead = async (item, payload) => {
    try {
      const endpoint = item.leadType === 'inquiry' ? `/inquiries/${encodeURIComponent(item.id)}` : `/bookings/${encodeURIComponent(item.id)}`;
      await adminFetch(endpoint, { method: 'PATCH', body: payload });
      setItems((prev) => prev.map((b) => (b.id === item.id ? { ...b, ...payload } : b)));
      notify('Updated successfully');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint = deleteTarget.leadType === 'inquiry'
        ? `/inquiries/${encodeURIComponent(deleteTarget.id)}`
        : `/bookings/${encodeURIComponent(deleteTarget.id)}`;
      await adminFetch(endpoint, { method: 'DELETE' });
      setItems((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      notify('Lead deleted');
      setDeleteTarget(null);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkConfirm) return;
    setDeleting(true);
    try {
      const res = await adminFetch('/leads/bulk-delete', {
        method: 'POST',
        body: bulkConfirm.type === 'selected'
          ? { ids: selectedIds }
          : { clearStatuses: ['Completed', 'Cancelled'] }
      });
      notify(`Cleared ${res.deletedCount || 0} record(s) from database`);
      setBulkConfirm(null);
      loadBookings(1);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const exportCsv = () => {
    const headers = ['ID', 'Type', 'Name', 'Phone', 'Puja', 'Date', 'Area', 'Status', 'Notes', 'Created'];
    const rows = items.map((b) => [
      b.id || '',
      b.leadType || 'booking',
      `"${(b.devoteeName || '').replace(/"/g, '""')}"`,
      `"${(b.phoneNumber || '').replace(/"/g, '""')}"`,
      `"${(b.pujaType || '').replace(/"/g, '""')}"`,
      `"${(b.pujaDate || '').replace(/"/g, '""')}"`,
      `"${(b.cityArea || '').replace(/"/g, '""')}"`,
      `"${b.status || 'New'}"`,
      `"${(b.notes || '').replace(/"/g, '""')}"`,
      b.createdAt ? new Date(b.createdAt).toLocaleString('en-IN') : ''
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `enquiries-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('CSV exported');
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, puja, area..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#800020]"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#800020]"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#800020]"
        />
        <button
          type="button"
          onClick={exportCsv}
          className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setBulkConfirm({ type: 'selected', msg: `Delete ${selectedIds.length} selected lead(s)?` })}
            className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
          >
            Delete Selected ({selectedIds.length})
          </button>
        )}
        <button
          type="button"
          onClick={() => setBulkConfirm({ type: 'completed', msg: 'Clear all Completed and Cancelled enquiries from database?' })}
          className="px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold"
        >
          Clear Completed/Cancelled
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : items.length === 0 ? (
        <EmptyState title="No bookings or enquiries found" subtitle="Public consultation, booking, and contact submissions appear here." />
      ) : (
        <div className="space-y-3">
          {items.map((b) => {
            const st = b.status || 'New';
            const cleanPhone = String(b.phoneNumber || '').replace(/\D/g, '').slice(-10);
            const waMsg = `Namaste ${b.devoteeName || ''} Ji! North Hindi Pandit se aapki ${b.pujaType || 'Puja'} booking ke liye sampark kar rahe hain.`;
            return (
              <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(b.id)}
                      onChange={() => toggleSelect(b.id)}
                      className="mt-1.5 w-4 h-4 accent-[#800020] shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-base">{b.devoteeName}</h4>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">{b.id}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-orange-50 text-orange-700 uppercase">
                          {b.leadType === 'inquiry' ? 'Contact Enquiry' : 'Puja Booking'}
                        </span>
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[st] || STATUS_STYLES.New}`}>
                          {st}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">
                        <strong>{b.pujaType}</strong> • Date: {b.pujaDate || 'Flexible'} • Area: {b.cityArea || 'Hyderabad'}
                        {b.createdAt ? ` • ${new Date(b.createdAt).toLocaleString('en-IN')}` : ''}
                      </p>
                      {b.message && <p className="text-xs text-slate-500 mt-1">Message: {b.message}</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={STATUS_OPTIONS.includes(st) ? st : 'New'}
                      onChange={(e) => updateLead(b, { status: e.target.value })}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-white"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    {b.phoneNumber && (
                      <>
                        <a
                          href={`tel:${b.phoneNumber}`}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" /> Call
                        </a>
                        <a
                          href={`https://wa.me/91${cleanPhone}?text=${encodeURIComponent(waMsg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(b)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {b.leadType !== 'inquiry' && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                    <input
                      type="text"
                      value={notesDraft[b.id] ?? ''}
                      onChange={(e) => setNotesDraft((prev) => ({ ...prev, [b.id]: e.target.value }))}
                      placeholder="Add internal pandit notes..."
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#800020]"
                    />
                    <button
                      type="button"
                      onClick={() => updateLead(b, { notes: notesDraft[b.id] || '' })}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Save Note
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          <Pagination
            page={page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={(p) => {
              setPage(p);
              loadBookings(p);
            }}
          />
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        message="Are you sure you want to permanently remove this enquiry?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />

      <ConfirmDeleteModal
        open={Boolean(bulkConfirm)}
        title="Clear Database Records"
        message={bulkConfirm?.msg}
        onCancel={() => setBulkConfirm(null)}
        onConfirm={handleBulkAction}
        loading={deleting}
      />
    </div>
  );
}

// ==========================================
// 3. SERVICES / PUJAS VIEW
// ==========================================
const EMPTY_SERVICE = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  image: '',
  price: '',
  duration: '',
  samagriText: '',
  faqsText: '',
  active: true,
  sortOrder: 0,
  metaTitle: '',
  metaDescription: '',
  ogImage: '',
  canonicalUrl: ''
};

export function ServicesView({ notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await adminFetch(`/services?search=${encodeURIComponent(search)}`);
      setItems(res.items || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, [search]);

  const openCreate = () => {
    setEditing('new');
    setForm(EMPTY_SERVICE);
  };

  const openEdit = (s) => {
    setEditing(s.id || s._id);
    setForm({
      ...EMPTY_SERVICE,
      ...s,
      samagriText: Array.isArray(s.samagriList) ? s.samagriList.join(', ') : '',
      faqsText: Array.isArray(s.faqs) ? s.faqs.map((f) => `${f.q} | ${f.a}`).join('\n') : ''
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return notify('Title is required', 'error');
    setSaving(true);
    const payload = {
      title: form.title,
      slug: form.slug,
      shortDescription: form.shortDescription,
      fullDescription: form.fullDescription,
      image: form.image,
      price: form.price,
      duration: form.duration,
      samagriList: form.samagriText.split(',').map((x) => x.trim()).filter(Boolean),
      faqs: form.faqsText
        .split('\n')
        .map((line) => line.split('|'))
        .filter((parts) => parts.length >= 2 && parts[0].trim())
        .map(([q, ...rest]) => ({ q: q.trim(), a: rest.join('|').trim() })),
      active: Boolean(form.active),
      sortOrder: Number(form.sortOrder) || 0,
      metaTitle: form.metaTitle,
      metaDescription: form.metaDescription,
      ogImage: form.ogImage,
      canonicalUrl: form.canonicalUrl
    };

    try {
      if (editing === 'new') {
        await adminFetch('/services', { method: 'POST', body: payload });
        notify('Service added!');
      } else {
        await adminFetch(`/services/${encodeURIComponent(editing)}`, { method: 'PUT', body: payload });
        notify('Service updated!');
      }
      setEditing(null);
      loadServices();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminFetch(`/services/${encodeURIComponent(deleteTarget)}`, { method: 'DELETE' });
      notify('Service deleted');
      setDeleteTarget(null);
      loadServices();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="font-bold text-slate-900 text-lg">
            {editing === 'new' ? 'Add New Puja / Service' : 'Edit Puja / Service'}
          </h3>
          <button type="button" onClick={() => setEditing(null)} className="text-sm text-slate-500 hover:text-slate-800">
            ← Back to List
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Service Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Griha Pravesh & Vastu Shanti"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">URL Slug (auto if blank)</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="griha-pravesh-pandit-hyderabad"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Price (Optional)</label>
            <input
              type="text"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="₹3,100 onwards"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Duration</label>
            <input
              type="text"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              placeholder="2 - 3 Hours"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <ImageUploader
          label="Service Image"
          value={form.image}
          onChange={(url) => setForm({ ...form, image: url })}
          onError={(msg) => notify(msg, 'error')}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
          <textarea
            rows={2}
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Full Description (Rich Text)</label>
          <RichTextEditor
            value={form.fullDescription}
            onChange={(html) => setForm({ ...form, fullDescription: html })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Samagri List (comma-separated)</label>
            <input
              type="text"
              value={form.samagriText}
              onChange={(e) => setForm({ ...form, samagriText: e.target.value })}
              placeholder="Kalash, Mango Leaves, Pure Cow Ghee, Gangajal"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="flex items-center gap-6 pt-5">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="w-4 h-4 accent-[#800020]"
              />
              Active on Website
            </label>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-700">Sort Order</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">FAQs (one per line: Question | Answer)</label>
          <textarea
            rows={3}
            value={form.faqsText}
            onChange={(e) => setForm({ ...form, faqsText: e.target.value })}
            placeholder="Do you bring Samagri? | Yes, 100% pure Vedic Samagri is included."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="border-t border-slate-200 pt-4 space-y-3">
          <h4 className="font-semibold text-sm text-slate-800">SEO Settings (for /services/{form.slug || '...'})</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={form.metaTitle}
              onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
              placeholder="Meta Title"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              value={form.canonicalUrl}
              onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
              placeholder="Canonical URL"
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={form.metaDescription}
            onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
            placeholder="Meta Description"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-[#800020] hover:bg-[#660019] text-white text-sm font-semibold disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Service'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2 rounded-lg bg-[#800020] hover:bg-[#660019] text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState title="No services found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((s) => (
            <div key={s.id || s._id} className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 flex gap-3 sm:gap-4 shadow-xs overflow-hidden min-w-0">
              {s.image && (
                <img src={s.image} alt={s.title} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-slate-200" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-900 text-sm sm:text-base truncate">{s.title}</h4>
                    <p className="text-xs text-slate-400 truncate">/services/{s.slug}</p>
                  </div>
                  <span className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${s.active !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {s.active !== false ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{s.shortDescription}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <a
                    href={`/services/${s.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-md bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View
                  </a>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(s.id || s._id)}
                    className="px-2.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold inline-flex items-center gap-1 ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Service"
        message="Are you sure you want to delete this puja service?"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

// ==========================================
// 4. PANDITS VIEW
// ==========================================
const EMPTY_PANDIT = {
  name: '',
  photo: '',
  experience: '',
  languagesText: '',
  specialitiesText: '',
  areasText: '',
  active: true,
  sortOrder: 0
};

export function PanditsView({ notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PANDIT);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadPandits = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/pandits');
      setItems(res.items || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPandits();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      photo: form.photo,
      experience: form.experience,
      languages: form.languagesText.split(',').map((x) => x.trim()).filter(Boolean),
      specialities: form.specialitiesText.split(',').map((x) => x.trim()).filter(Boolean),
      areasCovered: form.areasText.split(',').map((x) => x.trim()).filter(Boolean),
      active: Boolean(form.active),
      sortOrder: Number(form.sortOrder) || 0
    };
    try {
      if (editing === 'new') {
        await adminFetch('/pandits', { method: 'POST', body: payload });
        notify('Pandit added!');
      } else {
        await adminFetch(`/pandits/${encodeURIComponent(editing)}`, { method: 'PUT', body: payload });
        notify('Pandit updated!');
      }
      setEditing(null);
      loadPandits();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200 pb-3">
          <h3 className="font-bold text-slate-900 text-lg">{editing === 'new' ? 'Add Pandit Ji' : 'Edit Pandit Ji'}</h3>
          <button type="button" onClick={() => setEditing(null)} className="text-sm text-slate-500">← Back</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Pandit Name *" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <input value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="Experience (e.g. 20+ Years)" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <ImageUploader label="Photo" value={form.photo} onChange={(url) => setForm({ ...form, photo: url })} onError={(m) => notify(m, 'error')} />
        <input value={form.languagesText} onChange={(e) => setForm({ ...form, languagesText: e.target.value })} placeholder="Languages (comma-separated: Hindi, Sanskrit, English)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        <input value={form.specialitiesText} onChange={(e) => setForm({ ...form, specialitiesText: e.target.value })} placeholder="Specialities (comma-separated: Griha Pravesh, Rudrabhishek)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        <input value={form.areasText} onChange={(e) => setForm({ ...form, areasText: e.target.value })} placeholder="Areas Covered (comma-separated: Gachibowli, Kondapur, Madhapur)" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#800020]" />
          Active on Website
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-lg bg-[#800020] text-white text-sm font-semibold">Save Pandit</button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setEditing('new');
            setForm(EMPTY_PANDIT);
          }}
          className="px-4 py-2 rounded-lg bg-[#800020] text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Pandit
        </button>
      </div>
      {loading ? <LoadingSkeleton rows={3} /> : items.length === 0 ? <EmptyState title="No pandits added" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((p) => (
            <div key={p.id || p._id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 shadow-xs overflow-hidden min-w-0">
              <div className="flex items-center gap-3 min-w-0">
                {p.photo && <img src={p.photo} alt={p.name} className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0" />}
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-900 text-sm truncate">{p.name}</h4>
                  <p className="text-xs text-[#800020] font-medium">{p.experience}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500">Languages: {(p.languages || []).join(', ')}</p>
              <p className="text-xs text-slate-500">Areas: {(p.areasCovered || []).join(', ')}</p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(p.id || p._id);
                    setForm({
                      ...EMPTY_PANDIT,
                      ...p,
                      languagesText: (p.languages || []).join(', '),
                      specialitiesText: (p.specialities || []).join(', '),
                      areasText: (p.areasCovered || []).join(', ')
                    });
                  }}
                  className="text-xs font-semibold text-slate-700 hover:text-[#800020]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p.id || p._id)}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Pandit"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await adminFetch(`/pandits/${encodeURIComponent(deleteTarget)}`, { method: 'DELETE' });
          notify('Pandit deleted');
          setDeleteTarget(null);
          loadPandits();
        }}
      />
    </div>
  );
}
