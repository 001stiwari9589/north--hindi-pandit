import React, { useState, useEffect } from 'react';
import { Phone, MessageSquare, Clock, Sparkles, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function DynamicServicePage({ slug, onGoHome, onBookNow, siteSettings }) {
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setLoading(true);
    setNotFound(false);
    fetch(`/api/public/services/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => {
        setService(data.item);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!service) return;
    document.title = service.metaTitle || `${service.title} | North Hindi Pandit`;
    const setMeta = (selector, attr, val) => {
      if (!val) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('name=')) el.setAttribute('name', selector.match(/name="([^"]+)"/)[1]);
        if (selector.includes('property=')) el.setAttribute('property', selector.match(/property="([^"]+)"/)[1]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', service.metaDescription || service.shortDescription);
    setMeta('meta[property="og:image"]', 'content', service.ogImage || service.image);

    if (service.canonicalUrl) {
      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', service.canonicalUrl);
    }
  }, [service]);

  const phone = siteSettings?.primaryPhone || '+91 91830 89880';
  const waNum = (siteSettings?.whatsappNumber || '919183089880').replace(/\D/g, '');

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-4 min-h-[80vh]">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
        <div className="h-24 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (notFound || !service) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#400A15]">Service Not Found</h1>
        <p className="text-slate-600 text-sm">The requested puja service could not be found.</p>
        <button
          type="button"
          onClick={onGoHome}
          className="px-5 py-2.5 rounded-xl bg-[#800020] text-white text-sm font-semibold"
        >
          ← Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF7F2] py-10 sm:py-14 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#800020] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Puja Services
        </button>

        <div className="bg-white rounded-3xl border border-[#C59A4E]/30 shadow-lg overflow-hidden">
          {service.image && (
            <img
              src={service.image}
              alt={service.title}
              className="w-full h-64 sm:h-80 object-cover"
            />
          )}

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              {service.duration && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5" /> {service.duration}
                </span>
              )}
              {service.price && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" /> {service.price}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
              {service.title}
            </h1>

            {service.shortDescription && (
              <p className="text-base text-slate-700 leading-relaxed">{service.shortDescription}</p>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onBookNow?.(service.title)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#D4AF37] text-[#1A0408] font-bold text-sm shadow-md hover:brightness-105"
              >
                Book Pandit Ji Now
              </button>
              <a
                href={`tel:${phone.replace(/\s+/g, '')}`}
                className="px-5 py-3 rounded-xl bg-[#800020] text-white font-semibold text-sm inline-flex items-center gap-2"
              >
                <Phone className="w-4 h-4" /> Call {phone}
              </a>
              <a
                href={`https://wa.me/${waNum}?text=${encodeURIComponent(`Namaste! I want to book ${service.title} in Hyderabad.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl bg-[#25D366] text-slate-950 font-bold text-sm inline-flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {service.fullDescription && (
          <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#400A15] mb-3" style={{ fontFamily: 'var(--font-serif)' }}>
              Vedic Vidhi &amp; Ritual Details
            </h2>
            <div
              className="prose prose-sm sm:prose max-w-none text-slate-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: service.fullDescription }}
            />
          </div>
        )}

        {Array.isArray(service.samagriList) && service.samagriList.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#400A15] mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              Samagri Included
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {service.samagriList.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {Array.isArray(service.faqs) && service.faqs.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
              Frequently Asked Questions
            </h2>
            {service.faqs.map((f, idx) => (
              <div key={idx} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{f.q}</h3>
                <p className="text-sm text-slate-600 mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
