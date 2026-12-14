import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { X, AlertCircle, Check } from 'lucide-react';
import { translations } from '../translations';
import { validateDevoteeName, validateDevoteePhone } from '../data/security';
import { trackFormLead, trackConversionAction } from '../utils/analytics';

const DEFAULT_PUJA_OPTIONS = [
  'Satyanarayan Puja',
  'Grihapravesh Puja',
  'Rudrabhishek Puja',
  'Ganesh Puja',
  'Lakshmi Puja',
  'Navgraha Hawan',
  'Marriage Puja & Rituals',
  'Business / Office Puja',
  'Vastu Shanti Puja',
  'Any Other Puja & Hawan'
];

export default function BookingPopupModal({
  open,
  onClose,
  initialPuja = '',
  initialPandit = '',
  currentLang = 'en',
  dynamicServices = [],
  onBookingSuccess
}) {
  const t = translations[currentLang] || translations.en;
  const [isMobileView, setIsMobileView] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 768 : false));

  const pujaOptionsList = useMemo(() => {
    if (currentLang === 'en' && Array.isArray(dynamicServices) && dynamicServices.length > 0) {
      return [...dynamicServices.map((s) => s.title), 'Any Other Puja & Hawan'];
    }
    return t.pujaOptions || DEFAULT_PUJA_OPTIONS;
  }, [currentLang, dynamicServices, t.pujaOptions]);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    puja_type: '',
    hp_trap: ''
  });
  const [errors, setErrors] = useState({ name: '', phone: '', location: '', puja_type: '' });
  const [touched, setTouched] = useState({ name: false, phone: false, location: false, puja_type: false });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [pendingWaUrl, setPendingWaUrl] = useState('');

  useEffect(() => {
    const onResize = () => setIsMobileView(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const raw = (initialPuja || '').trim();
    const norm = raw.toLowerCase();
    const match = norm
      ? pujaOptionsList.find((opt) => {
          const o = opt.toLowerCase();
          return o.includes(norm) || norm.includes(o);
        })
      : '';
    setFormData({
      name: '',
      phone: '',
      location: '',
      puja_type: match || raw || '',
      hp_trap: ''
    });
    setErrors({ name: '', phone: '', location: '', puja_type: '' });
    setTouched({ name: false, phone: false, location: false, puja_type: false });
    setSubmitted(false);
    setBookingRef('');
  }, [open, initialPuja, pujaOptionsList]);

  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyLeft = document.body.style.left;
    const prevBodyRight = document.body.style.right;
    const prevBodyWidth = document.body.style.width;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.left = prevBodyLeft;
      document.body.style.right = prevBodyRight;
      document.body.style.width = prevBodyWidth;
      window.scrollTo({ top: scrollY, behavior: 'instant' });
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const validateLocation = (val) => {
    if (!val || !val.trim()) return 'Please enter your city / locality.';
    if (val.trim().length < 2) return 'Location must be at least 2 characters.';
    return '';
  };

  const validatePuja = (val) => (!val || !val.trim() ? 'Please select a puja ceremony.' : '');

  const handleNameChange = (e) => {
    const raw = e.target.value;
    const cleaned = raw.replace(/[0-9]/g, '');
    setFormData((p) => ({ ...p, name: cleaned }));
    if (/\d/.test(raw)) {
      setErrors((p) => ({ ...p, name: 'Letters only, numbers not allowed!' }));
    } else if (touched.name) {
      setErrors((p) => ({ ...p, name: validateDevoteeName(cleaned) }));
    }
  };

  const handlePhoneChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData((p) => ({ ...p, phone: digits }));
    if (touched.phone) {
      setErrors((p) => ({ ...p, phone: validateDevoteePhone(digits) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, location: true, puja_type: true });

    const nameErr = validateDevoteeName(formData.name);
    const phoneErr = validateDevoteePhone(formData.phone);
    const locErr = isMobileView ? '' : validateLocation(formData.location);
    const pujaErr = validatePuja(formData.puja_type);

    if (nameErr || phoneErr || locErr || pujaErr) {
      setErrors({ name: nameErr, phone: phoneErr, location: locErr, puja_type: pujaErr });
      return;
    }

    setLoading(true);
    const chosenLocation = formData.location.trim() || 'Hyderabad / Secunderabad';
    const chosenPuja = formData.puja_type || 'Satyanarayan Puja';
    const panditNote = initialPandit ? `Requested Pandit: ${initialPandit}` : 'Puja Card Quick Popup';

    const message =
      `Namaste Acharya Ji! I want to book a verified North Indian Hindi Pandit for Puja.\n\n` +
      `*Name:* ${formData.name.trim()}\n` +
      `*Phone:* ${formData.phone.trim()}\n` +
      (isMobileView ? '' : `*Location / City:* ${chosenLocation}\n`) +
      `*Puja Type:* ${chosenPuja}` +
      (initialPandit ? `\n*Preferred Acharya:* ${initialPandit}` : '');

    const waUrl = `https://wa.me/919183089880?text=${encodeURIComponent(message)}`;
    setPendingWaUrl(waUrl);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          devoteeName: formData.name.trim(),
          phoneNumber: formData.phone.trim(),
          pujaType: chosenPuja,
          pujaDate: new Date().toISOString().split('T')[0],
          cityArea: chosenLocation,
          notes: panditNote,
          brij_hp_check: formData.hp_trap || ''
        })
      });
      const data = await res.json();
      const ref = data?.booking?.bookingId || 'NHP-' + Math.floor(100000 + Math.random() * 900000);
      setBookingRef(ref);
      if (onBookingSuccess && data?.booking) {
        onBookingSuccess(data.booking);
      }
      trackFormLead({ pujaType: chosenPuja, cityArea: chosenLocation, bookingId: ref });
    } catch {
      setBookingRef('NHP-' + Math.floor(100000 + Math.random() * 900000));
    } finally {
      setLoading(false);
      setSubmitted(true);
      try {
        confetti({ particleCount: 55, spread: 60, origin: { y: 0.6 } });
      } catch {}
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4"
      style={{
        backgroundColor: 'rgba(20, 4, 8, 0.72)',
        backdropFilter: 'blur(4px)',
        overscrollBehavior: 'contain',
        touchAction: 'none'
      }}
      onClick={onClose}
    >
      <div
        className="form-card w-full max-w-[430px] relative animate-in fade-in zoom-in-95 duration-200"
        style={{ maxHeight: '92vh', overflowY: 'auto', overscrollBehavior: 'contain', touchAction: 'pan-y' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking popup"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            width: '32px',
            height: '32px',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.12)',
            color: '#FFFFFF',
            border: '1px solid rgba(232, 195, 125, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 5
          }}
        >
          <X size={18} />
        </button>

        <div className="form-header">
          <div className="form-om">ॐ</div>
          <h3 className="form-title">{t.formTitle || 'Book Verified Vedic Pandit'}</h3>
          <p className="form-sub">
            {initialPandit
              ? `Booking with ${initialPandit}`
              : (t.formSub || 'Get instant callback & samagri details in 2 mins')}
          </p>
        </div>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '14px 6px 8px' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '999px',
                background: 'rgba(37, 211, 102, 0.18)',
                border: '1.5px solid #25D366',
                color: '#25D366',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '10px'
              }}
            >
              <Check size={26} />
            </div>
            <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#FFFFFF', marginBottom: '6px' }}>
              Booking Request Received!
            </h4>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', marginBottom: '12px' }}>
              Reference ID: <strong style={{ color: '#E8C37D' }}>{bookingRef}</strong>
            </p>
            <a
              href={pendingWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackConversionAction('whatsapp_click', 'booking_popup')}
              className="btn-form-consult"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
                background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                marginBottom: '10px'
              }}
            >
              Send Details on WhatsApp
            </a>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.75)',
                fontSize: '13px',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <input
              type="text"
              name="brij_hp_check"
              value={formData.hp_trap}
              onChange={(e) => setFormData((p) => ({ ...p, hp_trap: e.target.value }))}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ display: 'none', position: 'absolute', left: '-9999px' }}
            />

            <div className={`form-group ${errors.name && touched.name ? 'has-error' : ''}`}>
              <label>{t.labelName || 'YOUR NAME'}</label>
              <input
                type="text"
                placeholder={t.placeholderName || 'Enter your full name'}
                value={formData.name}
                onChange={handleNameChange}
                onBlur={() => {
                  setTouched((p) => ({ ...p, name: true }));
                  setErrors((p) => ({ ...p, name: validateDevoteeName(formData.name) }));
                }}
                maxLength={50}
                autoComplete="off"
              />
              {errors.name && touched.name && (
                <div className="form-error-msg">
                  <AlertCircle size={12} />
                  <span>{errors.name}</span>
                </div>
              )}
            </div>

            <div className={`form-group ${errors.phone && touched.phone ? 'has-error' : ''}`}>
              <label>{t.labelPhone || 'PHONE NUMBER'}</label>
              <input
                type="tel"
                placeholder="Enter your number"
                value={formData.phone}
                onChange={handlePhoneChange}
                onBlur={() => {
                  setTouched((p) => ({ ...p, phone: true }));
                  setErrors((p) => ({ ...p, phone: validateDevoteePhone(formData.phone) }));
                }}
                maxLength={10}
                autoComplete="off"
              />
              {errors.phone && touched.phone && (
                <div className="form-error-msg">
                  <AlertCircle size={12} />
                  <span>{errors.phone}</span>
                </div>
              )}
            </div>

            {!isMobileView && (
              <div className={`form-group ${errors.location && touched.location ? 'has-error' : ''}`}>
                <label>{t.labelLocation || 'YOUR LOCATION / CITY'}</label>
                <input
                  type="text"
                  placeholder={t.placeholderLocation || 'Enter your location'}
                  value={formData.location}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData((p) => ({ ...p, location: val }));
                    if (touched.location) setErrors((p) => ({ ...p, location: validateLocation(val) }));
                  }}
                  onBlur={() => {
                    setTouched((p) => ({ ...p, location: true }));
                    setErrors((p) => ({ ...p, location: validateLocation(formData.location) }));
                  }}
                  maxLength={80}
                  autoComplete="off"
                />
                {errors.location && touched.location && (
                  <div className="form-error-msg">
                    <AlertCircle size={12} />
                    <span>{errors.location}</span>
                  </div>
                )}
              </div>
            )}

            <div className={`form-group ${errors.puja_type && touched.puja_type ? 'has-error' : ''}`}>
              <label>{t.labelPuja || 'SELECT PUJA CEREMONY'}</label>
              <select
                value={formData.puja_type}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, puja_type: e.target.value }));
                  setErrors((p) => ({ ...p, puja_type: '' }));
                }}
                onBlur={() => {
                  setTouched((p) => ({ ...p, puja_type: true }));
                  setErrors((p) => ({ ...p, puja_type: validatePuja(formData.puja_type) }));
                }}
              >
                <option value="">{t.placeholderPuja || 'Select Puja Ceremony'}</option>
                {pujaOptionsList.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                {formData.puja_type && !pujaOptionsList.includes(formData.puja_type) && (
                  <option value={formData.puja_type}>{formData.puja_type}</option>
                )}
              </select>
              {errors.puja_type && touched.puja_type && (
                <div className="form-error-msg">
                  <AlertCircle size={12} />
                  <span>{errors.puja_type}</span>
                </div>
              )}
            </div>

            <button type="submit" className="btn-form-consult" disabled={loading}>
              {loading ? 'Submitting...' : (t.btnConsult || 'Confirm Free Consultation')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
