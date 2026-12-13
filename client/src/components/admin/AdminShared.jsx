import React, { useState } from 'react';
import {
  CheckCircle2, AlertCircle, Trash2, Upload, ChevronLeft, ChevronRight, Inbox, X
} from 'lucide-react';
import { uploadAdminImage } from '../../utils/adminApi';

export function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;
  const isErr = toast.type === 'error';
  return (
    <div
      className={`fixed top-4 right-4 z-[9999] max-w-sm px-4 py-3 rounded-xl shadow-lg border flex items-center gap-2.5 text-sm font-medium transition-all ${
        isErr
          ? 'bg-rose-50 border-rose-200 text-rose-800'
          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
      }`}
    >
      {isErr ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
      <span className="flex-1">{toast.message}</span>
      <button type="button" onClick={onDismiss} className="opacity-60 hover:opacity-100">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ConfirmDeleteModal({ open, title = 'Delete Item', message, onCancel, onConfirm, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[9998] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">{title}</h3>
            <p className="text-xs text-slate-500">This action cannot be undone.</p>
          </div>
        </div>
        <p className="text-sm text-slate-600">{message || 'Are you sure you want to delete this record?'}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-16 rounded-xl bg-slate-200/70 animate-pulse" />
      ))}
    </div>
  );
}

export function EmptyState({ title = 'No records found', subtitle = 'Try adjusting your search or add a new item.' }) {
  return (
    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
      <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-3" />
      <h4 className="font-semibold text-slate-800 text-base">{title}</h4>
      <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
    </div>
  );
}

export function Pagination({ page, totalPages, total, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-sm text-slate-600">
      <span>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} total)
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function ImageUploader({ label = 'Image', value, onChange, onError, multiple = false, onMultipleUploaded }) {
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      if (multiple && onMultipleUploaded) {
        const urls = [];
        for (const f of files) {
          const res = await uploadAdminImage(f);
          if (res.url) urls.push(res.url);
        }
        onMultipleUploaded(urls);
      } else {
        const res = await uploadAdminImage(files[0]);
        if (res.url) onChange?.(res.url);
      }
    } catch (err) {
      onError?.(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1.5 min-w-0">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
        {!multiple && value && (
          <img
            src={value}
            alt="Preview"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg object-cover border border-slate-200 bg-slate-100 shrink-0"
          />
        )}
        <div className="flex-1 min-w-0 flex items-center gap-2">
          {!multiple && (
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange?.(e.target.value)}
              placeholder="/images/... or upload"
              className="flex-1 min-w-0 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-800 focus:outline-none focus:border-[#800020]"
            />
          )}
          <label className="px-3 sm:px-3.5 py-2 rounded-lg bg-[#800020] hover:bg-[#660019] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : multiple ? 'Upload Images' : 'Upload'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple={multiple}
              onChange={handleFiles}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </div>
      <p className="text-[11px] text-slate-400">JPG, PNG, WebP only (max 3 MB)</p>
    </div>
  );
}
