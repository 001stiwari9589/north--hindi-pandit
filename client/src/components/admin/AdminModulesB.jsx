import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Eye, EyeOff, Save, KeyRound, Megaphone, ArrowUp, ArrowDown } from 'lucide-react';
import { adminFetch } from '../../utils/adminApi';
import RichTextEditor from './RichTextEditor';
import { LoadingSkeleton, EmptyState, ConfirmDeleteModal, ImageUploader } from './AdminShared';

// ==========================================
// 5. REVIEWS / TESTIMONIALS VIEW
// ==========================================
export function ReviewsView({ notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', loc: 'Hyderabad', puja: 'Vedic Puja', rating: 5, text: '', photo: '', approved: true });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/reviews');
      setItems(res.items || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveReview = async (e) => {
    e.preventDefault();
    try {
      if (editing === 'new') {
        await adminFetch('/reviews', { method: 'POST', body: form });
        notify('Review added');
      } else {
        await adminFetch(`/reviews/${encodeURIComponent(editing)}`, { method: 'PUT', body: form });
        notify('Review updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const toggleApprove = async (r) => {
    const id = r.id || r._id;
    const next = r.approved === false;
    try {
      await adminFetch(`/reviews/${encodeURIComponent(id)}`, { method: 'PUT', body: { approved: next } });
      setItems((prev) => prev.map((x) => ((x.id || x._id) === id ? { ...x, approved: next } : x)));
      notify(next ? 'Review approved' : 'Review hidden');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (editing) {
    return (
      <form onSubmit={saveReview} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200 pb-3">
          <h3 className="font-bold text-slate-900">{editing === 'new' ? 'Add Review' : 'Edit Review'}</h3>
          <button type="button" onClick={() => setEditing(null)} className="text-sm text-slate-500">← Back</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Devotee Name *" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <input value={form.loc} onChange={(e) => setForm({ ...form, loc: e.target.value })} placeholder="City / Area" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
          </select>
        </div>
        <input value={form.puja} onChange={(e) => setForm({ ...form, puja: e.target.value })} placeholder="Puja Performed" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        <ImageUploader label="Optional Photo" value={form.photo} onChange={(url) => setForm({ ...form, photo: url })} onError={(m) => notify(m, 'error')} />
        <textarea required rows={3} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="Review text..." className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.approved} onChange={(e) => setForm({ ...form, approved: e.target.checked })} className="accent-[#800020]" />
          Approved (Visible on Website)
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-lg bg-[#800020] text-white text-sm font-semibold">Save Review</button>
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
            setForm({ name: '', loc: 'Hyderabad', puja: 'Vedic Puja', rating: 5, text: '', photo: '', approved: true });
          }}
          className="px-4 py-2 rounded-lg bg-[#800020] text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Review
        </button>
      </div>
      {loading ? <LoadingSkeleton rows={4} /> : items.length === 0 ? <EmptyState title="No reviews yet" /> : (
        <div className="space-y-3">
          {items.map((r) => {
            const id = r.id || r._id;
            const approved = r.approved !== false;
            return (
              <div key={id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row justify-between gap-3 shadow-xs">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">{r.name}</span>
                    <span className="text-amber-500 text-xs font-bold">{'★'.repeat(r.rating || 5)}</span>
                    <span className="text-xs text-slate-400">{r.loc} • {r.puja}</span>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${approved ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {approved ? 'Approved' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{r.text}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => toggleApprove(r)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1">
                    {approved ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {approved ? 'Hide' : 'Approve'}
                  </button>
                  <button type="button" onClick={() => { setEditing(id); setForm({ name: r.name, loc: r.loc || '', puja: r.puja || '', rating: r.rating || 5, text: r.text, photo: r.photo || '', approved }); }} className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Review"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await adminFetch(`/reviews/${encodeURIComponent(deleteTarget)}`, { method: 'DELETE' });
          notify('Review deleted');
          setDeleteTarget(null);
          load();
        }}
      />
    </div>
  );
}

// ==========================================
// 6. GALLERY VIEW
// ==========================================
export function GalleryView({ notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Puja Ceremony');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/gallery');
      setItems(res.items || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMultiUpload = async (urls) => {
    for (let i = 0; i < urls.length; i++) {
      await adminFetch('/gallery', {
        method: 'POST',
        body: { imageUrl: urls[i], caption: caption || 'Vedic Puja Ceremony', category, sortOrder: items.length + i + 1 }
      });
    }
    setCaption('');
    notify(`${urls.length} image(s) added to gallery`);
    load();
  };

  const moveOrder = async (item, delta) => {
    const id = item.id || item._id;
    await adminFetch(`/gallery/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: { sortOrder: (item.sortOrder || 0) + delta }
    });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
        <h3 className="font-bold text-slate-900 text-base">Upload Gallery Photos</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption (optional)" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category (e.g. Griha Pravesh, Hawan)" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <ImageUploader label="Select one or multiple images" multiple onMultipleUploaded={handleMultiUpload} onError={(m) => notify(m, 'error')} />
      </div>

      {loading ? <LoadingSkeleton rows={3} /> : items.length === 0 ? <EmptyState title="Gallery is empty" /> : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((g) => {
            const id = g.id || g._id;
            return (
              <div key={id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
                <img src={g.imageUrl} alt={g.caption} className="w-full h-40 object-cover" />
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-800 line-clamp-1">{g.caption || 'Puja Photo'}</p>
                    <p className="text-[11px] text-slate-400">{g.category}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex gap-1">
                      <button type="button" onClick={() => moveOrder(g, -1)} className="p-1 rounded bg-slate-100 hover:bg-slate-200" title="Move Up"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => moveOrder(g, 1)} className="p-1 rounded bg-slate-100 hover:bg-slate-200" title="Move Down"><ArrowDown className="w-3.5 h-3.5" /></button>
                    </div>
                    <button type="button" onClick={() => setDeleteTarget(id)} className="p-1 rounded bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Gallery Image"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await adminFetch(`/gallery/${encodeURIComponent(deleteTarget)}`, { method: 'DELETE' });
          notify('Image deleted');
          setDeleteTarget(null);
          load();
        }}
      />
    </div>
  );
}

// ==========================================
// 7 & 10. SITE SETTINGS & ANNOUNCEMENT BANNER
// ==========================================
export function SettingsView({ notify }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch('/settings')
      .then((res) => setForm(res.settings || {}))
      .catch((err) => notify(err.message, 'error'));
  }, []);

  if (!form) return <LoadingSkeleton rows={6} />;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminFetch('/settings', { method: 'PUT', body: form });
      notify('Site settings & announcement banner saved!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Announcement Banner Card */}
      <div className="bg-orange-50/70 rounded-2xl border border-orange-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#800020]" /> Announcement Banner (Diwali / Navratri Offers)
          </h3>
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={Boolean(form.announcementEnabled)}
              onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#800020]"
            />
            Show Banner on Website
          </label>
        </div>
        <input
          type="text"
          value={form.announcementText || ''}
          onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
          placeholder="e.g. Navratri & Diwali Puja Bookings Open — Book Early for Shubh Muhurat!"
          className="w-full px-3.5 py-2.5 rounded-lg border border-orange-200 bg-white text-sm"
        />
      </div>

      {/* Business & Contact Details */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
        <h3 className="font-bold text-slate-900 text-base border-b border-slate-200 pb-2">Business & Contact Info</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
            <input value={form.businessName || ''} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Phone</label>
            <input value={form.primaryPhone || ''} onChange={(e) => setForm({ ...form, primaryPhone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary Phone</label>
            <input value={form.secondaryPhone || ''} onChange={(e) => setForm({ ...form, secondaryPhone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number (with 91)</label>
            <input value={form.whatsappNumber || ''} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Working Hours</label>
            <input value={form.workingHours || ''} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
        </div>

        <ImageUploader label="Website Logo" value={form.logoUrl} onChange={(url) => setForm({ ...form, logoUrl: url })} onError={(m) => notify(m, 'error')} />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
          <input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Service Areas</label>
          <textarea rows={2} value={form.serviceAreas || ''} onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>

        <h4 className="font-bold text-slate-900 text-sm pt-2">Hero & Footer Text</h4>
        <div className="space-y-3">
          <input value={form.heroHeading || ''} onChange={(e) => setForm({ ...form, heroHeading: e.target.value })} placeholder="Hero Heading" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <textarea rows={2} value={form.heroSubheading || ''} onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })} placeholder="Hero Subheading" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <input value={form.heroCtaText || ''} onChange={(e) => setForm({ ...form, heroCtaText: e.target.value })} placeholder="Hero CTA Button Text" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <textarea rows={2} value={form.footerText || ''} onChange={(e) => setForm({ ...form, footerText: e.target.value })} placeholder="Footer Description" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>

        <h4 className="font-bold text-slate-900 text-sm pt-2">Social Links</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input value={form.socialLinks?.facebook || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...(form.socialLinks || {}), facebook: e.target.value } })} placeholder="Facebook URL" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <input value={form.socialLinks?.instagram || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...(form.socialLinks || {}), instagram: e.target.value } })} placeholder="Instagram URL" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <input value={form.socialLinks?.youtube || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...(form.socialLinks || {}), youtube: e.target.value } })} placeholder="YouTube URL" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>

        <div className="flex justify-end pt-3">
          <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-[#800020] hover:bg-[#660019] text-white text-sm font-semibold inline-flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </form>
  );
}

// ==========================================
// 8. SEO MANAGER VIEW
// ==========================================
export function SeoView({ notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminFetch('/seo')
      .then((res) => setItems(res.items || []))
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (id, field, val) => {
    setItems((prev) => prev.map((it) => ((it.id || it.pageKey) === id ? { ...it, [field]: val } : it)));
  };

  const saveSeo = async (item) => {
    const id = item.id || item.pageKey;
    try {
      await adminFetch(`/seo/${encodeURIComponent(id)}`, { method: 'PUT', body: item });
      notify(`SEO saved for ${item.pageLabel}`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const id = item.id || item.pageKey;
        return (
          <div key={id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="font-bold text-slate-900 text-sm">{item.pageLabel}</h4>
              <button type="button" onClick={() => saveSeo(item)} className="px-3.5 py-1.5 rounded-lg bg-[#800020] text-white text-xs font-semibold inline-flex items-center gap-1">
                <Save className="w-3.5 h-3.5" /> Save SEO
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Meta Title</label>
                <input value={item.metaTitle || ''} onChange={(e) => updateField(id, 'metaTitle', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Canonical URL</label>
                <input value={item.canonicalUrl || ''} onChange={(e) => updateField(id, 'canonicalUrl', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Meta Description</label>
              <textarea rows={2} value={item.metaDescription || ''} onChange={(e) => updateField(id, 'metaDescription', e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
            </div>
            <ImageUploader label="OG Image" value={item.ogImage} onChange={(url) => updateField(id, 'ogImage', url)} onError={(m) => notify(m, 'error')} />
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// 9. BLOG / ARTICLES VIEW
// ==========================================
export function BlogView({ notify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', slug: '', coverImage: '', excerpt: '', content: '', published: true, metaTitle: '', metaDescription: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/blog');
      setItems(res.items || []);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const savePost = async (e) => {
    e.preventDefault();
    try {
      if (editing === 'new') {
        await adminFetch('/blog', { method: 'POST', body: form });
        notify('Article published');
      } else {
        await adminFetch(`/blog/${encodeURIComponent(editing)}`, { method: 'PUT', body: form });
        notify('Article updated');
      }
      setEditing(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (editing) {
    return (
      <form onSubmit={savePost} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200 pb-3">
          <h3 className="font-bold text-slate-900">{editing === 'new' ? 'New Article' : 'Edit Article'}</h3>
          <button type="button" onClick={() => setEditing(null)} className="text-sm text-slate-500">← Back</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article Title *" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Slug (auto if blank)" className="px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        </div>
        <ImageUploader label="Cover Image" value={form.coverImage} onChange={(url) => setForm({ ...form, coverImage: url })} onError={(m) => notify(m, 'error')} />
        <textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Short excerpt..." className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
        <RichTextEditor value={form.content} onChange={(html) => setForm({ ...form, content: html })} />
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="accent-[#800020]" />
          Published (Uncheck for Draft)
        </label>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-lg bg-[#800020] text-white text-sm font-semibold">Save Article</button>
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
            setForm({ title: '', slug: '', coverImage: '', excerpt: '', content: '', published: true, metaTitle: '', metaDescription: '' });
          }}
          className="px-4 py-2 rounded-lg bg-[#800020] text-white text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> New Article
        </button>
      </div>
      {loading ? <LoadingSkeleton rows={3} /> : items.length === 0 ? <EmptyState title="No articles yet" /> : (
        <div className="space-y-3">
          {items.map((post) => {
            const id = post.id || post._id;
            return (
              <div key={id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4 shadow-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 text-sm truncate">{post.title}</h4>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${post.published !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {post.published !== false ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">/blog/{post.slug}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => { setEditing(id); setForm(post); }} className="p-1.5 rounded-lg bg-slate-100 text-slate-700"><Edit3 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => setDeleteTarget(id)} className="p-1.5 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Article"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await adminFetch(`/blog/${encodeURIComponent(deleteTarget)}`, { method: 'DELETE' });
          notify('Article deleted');
          setDeleteTarget(null);
          load();
        }}
      />
    </div>
  );
}

// ==========================================
// 11. CHANGE PASSWORD VIEW
// ==========================================
export function ChangePasswordView({ notify }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) return notify('New password must be at least 8 characters', 'error');
    if (newPassword !== confirmPassword) return notify('New passwords do not match', 'error');
    setSaving(true);
    try {
      await adminFetch('/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword }
      });
      notify('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-md space-y-4 shadow-xs">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
        <div className="w-10 h-10 rounded-xl bg-[#800020]/10 text-[#800020] flex items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Change Admin Password</h3>
          <p className="text-xs text-slate-500">Minimum 8 characters required</p>
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
        <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
        <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
        <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
      </div>
      <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-[#800020] hover:bg-[#660019] text-white text-sm font-semibold">
        {saving ? 'Updating...' : 'Update Password'}
      </button>
    </form>
  );
}
